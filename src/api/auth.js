import api from './axios'

const authAPI = {
  // OAuth2 password flow — must send as form data not JSON
  login: (username, password) => {
    const formData = new URLSearchParams()
    formData.append('username', username)
    formData.append('password', password)
    return api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  },

  // Register user under an existing tenant
  register: (payload) => api.post('/auth/register', payload),
}

export default authAPI