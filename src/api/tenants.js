import api from './axios'

const tenantsAPI = {
  // Create new tenant — no auth required
  create: (payload) => api.post('/tenants', payload),

  // Get tenant by ID
  get: (tenantId) => api.get(`/tenants/${tenantId}`),
}

export default tenantsAPI