import { defineStore } from 'pinia'
import PostsService from '../services/PostsService'

export const usePostsStore = defineStore('posts', {
  state: () => ({
    items: [],
    total: 0,
    page: 1,
    limit: 10,
    search: '',

    currentPost: null,

    loading: false,
    error: null,

    // CACHE: once fetched from API, never re-fetch unless explicitly asked
    fetched: false,
    // Track IDs of locally created posts so we know not to look them up from API
    localIds: [],
    // Track IDs of locally deleted posts so we skip them on list renders
    deletedIds: []
  }),

  getters: {
    totalPages: (state) => Math.max(1, Math.ceil(state.total / state.limit)),

    filteredItems: (state) => {
      let data = state.items

      // Remove deleted posts
      data = data.filter((p) => !state.deletedIds.includes(p.id))

      // Apply search filter (client-side)
      if (state.search) {
        const lower = state.search.toLowerCase()
        data = data.filter((p) => p.title.toLowerCase().includes(lower))
      }

      return data
    },

    filteredTotal: (state) => {
      let data = state.items.filter((p) => !state.deletedIds.includes(p.id))
      if (state.search) {
        const lower = state.search.toLowerCase()
        data = data.filter((p) => p.title.toLowerCase().includes(lower))
      }
      return data.length
    },

    pagedItems: (state) => {
      const data = state.filteredItems
      const start = (state.page - 1) * state.limit
      return data.slice(start, start + state.limit)
    },

    computedTotalPages: (state) => Math.max(1, Math.ceil(state.filteredTotal / state.limit))
  },

  actions: {
    async fetchList({ signal } = {}) {
      // Use cached data if we've already fetched from the API
      if (this.fetched) {
        return
      }

      this.loading = true
      this.error = null
      try {
        const { data } = await PostsService.list(
          { page: 1, limit: 100 }, // Fetch ALL posts so we have the complete data locally
          { signal }
        )
        this.items = data
        this.total = data.length
        this.fetched = true
      } catch (err) {
        if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
          this.error = err.friendlyMessage || err.message || 'Failed to load posts'
        }
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchOne(id, { signal } = {}) {
      this.loading = true
      this.error = null
      try {
        // Normalize id to a number for consistent comparison (route params come as strings)
        const numericId = Number(id)
        // First check if we already have this post in local items
        const localPost = this.items.find((p) => p.id === numericId)
        if (localPost) {
          this.currentPost = localPost
          return this.currentPost
        }

        // Otherwise fetch from API (but only if it wasn't locally deleted)
        if (!this.deletedIds.includes(numericId)) {
          this.currentPost = await PostsService.get(numericId, { signal })
          return this.currentPost
        }

        throw new Error('Post not found')
      } catch (err) {
        if (err?.name !== 'CanceledError') {
          this.error = err.friendlyMessage || err.message || 'Failed to load post'
        }
        throw err
      } finally {
        this.loading = false
      }
    },

    async createPost(payload) {
      this.error = null
      try {
        let created
        try {
          created = await PostsService.create(payload)
        } catch {
          // If API create fails, generate a local post with a unique ID
          created = null
        }

        if (!created) {
          // Generate a local post with negative ID to avoid conflicts
          const localId = -Date.now()
          created = { id: localId, ...payload }
        }

        // JSONPlaceholder always returns id: 101 for creates; give a unique negative ID
        if (created.id === 101) {
          const localId = -Date.now()
          created = { ...created, id: localId }
        }

        // Track as locally created
        this.localIds.push(created.id)
        this.items = [created, ...this.items]
        this.total += 1
        return created
      } catch (err) {
        this.error = err.friendlyMessage || 'Failed to create post'
        throw err
      }
    },

    async updatePost(id, payload) {
      const numericId = Number(id)
      const index = this.items.findIndex((p) => p.id === numericId)
      const previous = index !== -1 ? { ...this.items[index] } : null
      const previousCurrent = this.currentPost ? { ...this.currentPost } : null

      // Optimistic apply
      if (index !== -1) this.items[index] = { ...this.items[index], ...payload }
      if (this.currentPost?.id === numericId) this.currentPost = { ...this.currentPost, ...payload }

      try {
        // Only call API if it's not a locally created post
        if (!this.localIds.includes(numericId)) {
          const saved = await PostsService.update(numericId, { id: numericId, ...payload })
          if (index !== -1) this.items[index] = saved
          if (this.currentPost?.id === numericId) this.currentPost = saved
        }
        return this.items[index] || this.currentPost
      } catch (err) {
        // Rollback
        if (index !== -1 && previous) this.items[index] = previous
        if (previousCurrent) this.currentPost = previousCurrent
        this.error = err.friendlyMessage || 'Failed to update post'
        throw err
      }
    },

    async deletePost(id) {
      const numericId = Number(id)
      const index = this.items.findIndex((p) => p.id === numericId)
      const removed = index !== -1 ? this.items[index] : null

      // Track as deleted
      if (!this.deletedIds.includes(numericId)) {
        this.deletedIds.push(numericId)
      }

      try {
        // Only call API if it's not a locally created post
        if (!this.localIds.includes(numericId)) {
          await PostsService.remove(numericId)
        } else {
          // For local posts, remove from localIds too
          this.localIds = this.localIds.filter((lid) => lid !== numericId)
        }

        // Also remove from items array for immediate feedback
        if (index !== -1) {
          this.items.splice(index, 1)
          this.total -= 1
        }
      } catch (err) {
        // Rollback
        this.deletedIds = this.deletedIds.filter((did) => did !== numericId)
        if (removed && index !== -1) {
          this.items.splice(index, 0, removed)
          this.total += 1
        }
        this.error = err.friendlyMessage || 'Failed to delete post'
        throw err
      }
    },

    setPage(page) {
      this.page = page
    },

    setSearch(term) {
      this.search = term
      this.page = 1
    },

    resetCache() {
      this.fetched = false
      this.localIds = []
      this.deletedIds = []
    }
  }
})