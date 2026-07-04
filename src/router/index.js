import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/', name: 'posts-list', component: () => import('../views/PostsListView.vue') },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  { path: '/posts/:id(-?\\d+)', name: 'post-detail', component: () => import('../views/PostDetailView.vue'), props: true },
  {
    path: '/posts/new',
    name: 'post-new',
    component: () => import('../views/PostFormView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/posts/:id(-?\\d+)/edit',
    name: 'post-edit',
    component: () => import('../views/PostFormView.vue'),
    props: true,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  return true
})

export default router
