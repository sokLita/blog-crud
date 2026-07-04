import http from './http'

/**
 * JSONPlaceholder has no real auth, so we simulate it by looking up
 * a matching username from /users. Any password is accepted.
 */
const AuthService = {
  async login({ username, password }) {
    // Fetch all users and find one with a matching username
    const users = await http.get('/users').then((r) => r.data)
    const user = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    )

    if (!user) {
      const err = new Error('User not found')
      err.friendlyMessage = `No user found with username "${username}". Try Bret, Antonette, or Samantha.`
      throw err
    }

    // Simulate a token
    const token = `simulated-jwt-${user.id}-${Date.now()}`

    return { user, token }
  }
}

export default AuthService