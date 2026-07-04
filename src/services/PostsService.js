import http from './http'

const PostsService = {
  /**
   * Fetch paginated list of posts, optionally filtered by search term.
   * JSONPlaceholder doesn't support server-side search, so we filter client-side.
   */
  async list({ page = 1, limit = 10, search = '' } = {}, { signal } = {}) {
    const res = await http.get('/posts', { signal })
    let data = res.data

    // Client-side search by title
    if (search) {
      const lower = search.toLowerCase()
      data = data.filter((p) => p.title.toLowerCase().includes(lower))
    }

    const total = data.length
    const start = (page - 1) * limit
    const paged = data.slice(start, start + limit)

    return { data: paged, total }
  },

  get(id, { signal } = {}) {
    return http.get(`/posts/${id}`, { signal }).then((r) => r.data)
  },

  getComments(postId, { signal } = {}) {
    return http.get(`/posts/${postId}/comments`, { signal }).then((r) => r.data)
  },

  create(payload) {
    return http.post('/posts', payload).then((r) => r.data)
  },

  update(id, payload) {
    return http.put(`/posts/${id}`, payload).then((r) => r.data)
  },

  remove(id) {
    return http.delete(`/posts/${id}`).then((r) => r.data)
  }
}

export default PostsService