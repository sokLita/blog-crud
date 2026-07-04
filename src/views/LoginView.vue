<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref('Bret') // a real username from JSONPlaceholder's /users, for convenience
const password = ref('demo')
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

async function onSubmit() {
  try {
    await auth.login({ username: username.value, password: password.value })
    router.push(route.query.redirect || { name: 'posts-list' })
  } catch {
    // error is available via auth.error
  }
}
</script>

<template>
  <section style="max-width: 360px;">
    <h1>Log in</h1>
    <p v-if="auth.error" class="error-banner">{{ auth.error }}</p>
    <p style="opacity:.7; font-size: 0.9em;">
      Demo tip: try username <code>Bret</code>, <code>Antonette</code>, or <code>Samantha</code>
      (real JSONPlaceholder usernames). Any password works.
    </p>
    <form @submit.prevent="onSubmit">
      <label>Username</label>
      <input v-model="username" required />
      <label>Password</label>
      <input v-model="password" type="password" required />
      <button type="submit" :disabled="auth.loading">
        {{ auth.loading ? 'Logging in…' : 'Log in' }}
      </button>
    </form>
  </section>
</template>
