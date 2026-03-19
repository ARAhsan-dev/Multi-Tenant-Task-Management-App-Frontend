import api from './axios'

const tasksAPI = {
  // ── List with filters + pagination ──────────────────
  getAll: (params = {}) => api.get('/tasks', { params }),

  // ── Single task ──────────────────────────────────────
  get: (taskId) => api.get(`/tasks/${taskId}`),

  // ── Create ───────────────────────────────────────────
  create: (payload) => api.post('/tasks', payload),

  // ── Partial update ───────────────────────────────────
  update: (taskId, payload) => api.patch(`/tasks/${taskId}`, payload),

  // ── Soft delete ──────────────────────────────────────
  delete: (taskId) => api.delete(`/tasks/${taskId}`),

  // ── Restore soft-deleted task ────────────────────────
  restore: (taskId) => api.patch(`/tasks/restore/${taskId}`),

  // ── Bulk create ──────────────────────────────────────
  createBulk: (tasks) => api.post('/tasks/bulk', { tasks }),

  // ── Bulk update ──────────────────────────────────────
  updateBulk: (updates) => api.patch('/tasks/bulk', updates),

  //── Fetch Soft Deleted Tasks ──────────────────────────
  getDeleted: (params = {}) => api.get('/tasks/deleted', { params }),

}

export default tasksAPI