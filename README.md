# Full CRUD Blog with a Real API

Vue 3 + Pinia + Vue Router SPA against JSONPlaceholder (`https://jsonplaceholder.typicode.com`).

## Setup
```bash
npm install
npm run dev
```

## Where each rubric item lives

**A · Service Layer**
- `src/services/http.js` — shared axios instance, request interceptor (attaches auth token), response interceptor (503 retry with exponential backoff, friendly error normalization)
- `src/services/PostsService.js`, `UsersService.js`, `AuthService.js`

**B · Pinia Stores**
- `src/stores/posts.js` — `usePostsStore`: pagination (`page`/`limit`/`total`), full CRUD, optimistic `updatePost` and `deletePost` (with rollback)
- `src/stores/users.js` — `useUsersStore`, cached by id
- `src/stores/auth.js` — `useAuthStore`, persisted to `localStorage`

**C · Views & UX**
- `src/views/PostsListView.vue` — list, pagination, search, loading/error/success states
- `src/views/PostDetailView.vue` — `Promise.all` for post + comments, then author
- `src/views/PostFormView.vue` — protected via router guard, shared create/edit form, optimistic save
- `src/router/index.js` — `beforeEach` guard redirects unauthenticated users to `/login`

**D · Cancellation**
- `AbortController` created and aborted on unmount in `PostsListView.vue` and `PostDetailView.vue`
- `src/components/SearchBar.vue` — 300ms debounce; each new keystroke cancels the previous pending search via the list view's `controller.abort()`

**Bonus**
- Optimistic delete with rollback — `usePostsStore.deletePost`
- 503 retry with backoff — `src/services/http.js`
- `useFetch` composable — `src/composables/useFetch.js`

## Demo login
JSONPlaceholder has no real auth, so login looks up a matching username from `/users`
(any password works). Try `Bret`, `Antonette`, or `Samantha`.
