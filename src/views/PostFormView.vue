<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePostsStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'

const props = defineProps({ id: { type: [String, Number], default: null } })
const router = useRouter()
const store = usePostsStore()
const auth = useAuthStore()

const isEdit = computed(() => !!props.id)
const title = ref('')
const body = ref('')
const loading = ref(false)
const error = ref(null)

onMounted(async () => {
  if (isEdit.value) {
    loading.value = true
    try {
      const post = await store.fetchOne(props.id)
      title.value = post.title
      body.value = post.body
    } catch (err) {
      error.value = 'Could not load post for editing.'
    } finally {
      loading.value = false
    }
  }
})

async function onSubmit() {
  error.value = null
  loading.value = true
  try {
    if (isEdit.value) {
      // Optimistic update lives in the store; UI just awaits the confirmation
      await store.updatePost(Number(props.id), { title: title.value, body: body.value })
      router.push({ name: 'post-detail', params: { id: props.id } })
    } else {
      const created = await store.createPost({
        title: title.value,
        body: body.value,
        userId: auth.user?.id || 1
      })
      router.push({ name: 'posts-list' })
    }
  } catch (err) {
    error.value = store.error || 'Save failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section>
    <h1>{{ isEdit ? 'Edit Post' : 'New Post' }}</h1>
    <p v-if="error" class="error-banner">{{ error }}</p>

    <form @submit.prevent="onSubmit">
      <label>Title</label>
      <input v-model="title" required />

      <label>Body</label>
      <textarea v-model="body" rows="6" required></textarea>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Saving…' : 'Save' }}
      </button>
    </form>
  </section>
</template>
