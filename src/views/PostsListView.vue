<script setup>
import { onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { usePostsStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import SearchBar from '../components/SearchBar.vue'

const store = usePostsStore()
const auth = useAuthStore()

// Use storeToRefs so reactive getters work properly
const { pagedItems, computedTotalPages, loading, error } = storeToRefs(store)

let controller = null

function load() {
  // Cancel-previous: abort any in-flight list request before starting a new one
  controller?.abort()
  controller = new AbortController()
  store.fetchList({ signal: controller.signal }).catch(() => {})
}

function onSearch(term) {
  store.setSearch(term)
}

async function onDelete(id) {
  if (!confirm('Delete this post?')) return
  try {
    await store.deletePost(id) // optimistic; rolls back on failure
  } catch {
    // error surfaced via store.error banner
  }
}

function goToPage(page) {
  if (page < 1 || page > computedTotalPages.value) return
  store.setPage(page)
}

onMounted(load)
onUnmounted(() => controller?.abort())
</script>

<template>
  <section>
    <h1>Blog Posts</h1>
    <SearchBar @search="onSearch" />

    <p v-if="error" class="error-banner">{{ error }}</p>

    <!-- Loading state (only on initial load) -->
    <template v-if="loading && store.items.length === 0">
      <div class="skeleton" v-for="n in 5" :key="n"></div>
    </template>

    <!-- Empty / success states -->
    <template v-else>
      <p v-if="pagedItems.length === 0">No posts found.</p>

      <div class="card" v-for="post in pagedItems" :key="post.id">
        <router-link :to="{ name: 'post-detail', params: { id: post.id } }">
          <h3>{{ post.title }}</h3>
        </router-link>
        <p>{{ post.body.slice(0, 120) }}…</p>
        <div v-if="auth.isAuthenticated" style="display:flex; gap:8px;">
          <router-link :to="{ name: 'post-edit', params: { id: post.id } }">
            <button class="secondary">Edit</button>
          </router-link>
          <button class="danger" @click="onDelete(post.id)">Delete</button>
        </div>
      </div>

      <div class="pagination">
        <button :disabled="store.page <= 1" @click="goToPage(store.page - 1)">Prev</button>
        <span>Page {{ store.page }} / {{ computedTotalPages }}</span>
        <button :disabled="store.page >= computedTotalPages" @click="goToPage(store.page + 1)">Next</button>
      </div>
    </template>
  </section>
</template>
