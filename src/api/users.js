import api from './axios'

const usersAPI = {
    list: () => api.get('/users'),
  // Create user under current user's tenant
  create: (payload) => api.post('/users', payload),

  // Get user by ID — scoped to tenant automatically by backend
  get: (userId) => api.get(`/users/${userId}`),

  // Get all tasks assigned to a user
  getTasks: (userId) => api.get(`/users/${userId}/tasks`),

  // Partial update
  update: (userId, payload) => api.patch(`/users/${userId}`, payload),

  // Delete user
  delete: (userId) => api.delete(`/users/${userId}`),
}

export default usersAPI