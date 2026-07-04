<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import PostsService from '../services/PostsService'
import { useUsersStore } from '../stores/users'
import { usePostsStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'

const props = defineProps({ id: { type: [String, Number], required: true } })
const router = useRouter()
const usersStore = useUsersStore()
const postsStore = usePostsStore()
const auth = useAuthStore()

const post = ref(null)
const comments = ref([])
const author = ref(null)
const loading = ref(true)
const error = ref(null)

let controller = null

async function load() {
  controller?.abort()
  controller = new AbortController()
  const { signal } = controller

  loading.value = true
  error.value = null

  try {
    // First try to get the post from the store (cached data)
    // This ensures locally-created / locally-modified posts show up
    const postData = await postsStore.fetchOne(Number(props.id), { signal })

    post.value = postData

    // Fetch comments + author in parallel
    const [commentsData] = await Promise.all([
      PostsService.getComments(props.id, { signal })
    ])
    comments.value = commentsData

    // Fetch author if we have a userId
    if (postData.userId) {
      author.value = await usersStore.fetchUser(postData.userId, { signal })
    }
  } catch (err) {
    if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
      error.value = err.friendlyMessage || err.message || 'Failed to load post'
    }
  } finally {
    loading.value = false
  }
}

async function onDelete() {
  if (!confirm('Delete this post?')) return
  try {
    await postsStore.deletePost(Number(props.id))
    router.push({ name: 'posts-list' })
  } catch {
    error.value = postsStore.error
  }
}

onMounted(load)
onUnmounted(() => controller?.abort())
</script>

<template>
  <section>
    <router-link to="/">&larr; Back to posts</router-link>

    <p v-if="error" class="error-banner">{{ error }}</p>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>

    <template v-else-if="post">
      <h1>{{ post.title }}</h1>
      <p v-if="author"><em>by {{ author.name }} ({{ author.email }})</em></p>
      <p>{{ post.body }}</p>

      <div v-if="auth.isAuthenticated" style="display:flex; gap:8px; margin: 12px 0;">
        <router-link :to="{ name: 'post-edit', params: { id: post.id } }">
          <button class="secondary">Edit</button>
        </router-link>
        <button class="danger" @click="onDelete">Delete</button>
      </div>

      <h3>Comments ({{ comments.length }})</h3>
      <div class="card" v-for="c in comments" :key="c.id">
        <strong>{{ c.name }}</strong>
        <p>{{ c.body }}</p>
      </div>
    </template>
  </section>
</template>
