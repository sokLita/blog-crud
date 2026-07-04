import { defineStore } from 'pinia'
import UsersService from '../services/UsersService'

export const useUsersStore = defineStore('users', {
  state: () => ({
    cache: {} // { [id]: user }
  }),

  actions: {
    async fetchUser(id, { signal } = {}) {
      // Return cached user if available
      if (this.cache[id]) return this.cache[id]

      const user = await UsersService.get(id, { signal })
      this.cache[id] = user
      return user
    },

    async fetchAll({ signal } = {}) {
      const users = await UsersService.list({ signal })
      users.forEach((u) => {
        this.cache[u.id] = u
      })
      return users
    }
  }
})