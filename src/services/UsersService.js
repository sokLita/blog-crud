import http from './http'

const UsersService = {
  list({ signal } = {}) {
    return http.get('/users', { signal }).then((r) => r.data)
  },

  get(id, { signal } = {}) {
    return http.get(`/users/${id}`, { signal }).then((r) => r.data)
  }
}

export default UsersService