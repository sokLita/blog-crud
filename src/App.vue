<script setup>
import { useAuthStore } from './stores/auth'
const auth = useAuthStore()
</script>

<template>
  <div id="layout">
    <header class="topbar">
      <nav>
        <router-link to="/">Posts</router-link>
        <router-link v-if="auth.isAuthenticated" to="/posts/new">New Post</router-link>
      </nav>
      <div class="auth-box">
        <span v-if="auth.isAuthenticated">
          Hi, {{ auth.user?.name }}
          <button @click="auth.logout()">Log out</button>
        </span>
        <router-link v-else to="/login">Log in</router-link>
      </div>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>
