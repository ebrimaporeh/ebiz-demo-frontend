import { apiClient } from './client'

export const auditApi = {
  list: (params) => apiClient.get('/audit/', { params }).then((r) => r.data),

  stats: () => apiClient.get('/audit/stats/').then((r) => r.data),

  detail: (id) => apiClient.get(`/audit/${id}/`).then((r) => r.data),

  entityHistory: (entityType, entityId, params) =>
    apiClient
      .get(`/audit/entity/${entityType}/${entityId}/`, { params })
      .then((r) => r.data),

  exportUrl: (params) => {
    const qs = new URLSearchParams(params).toString()
    return `/api/v1/audit/export/${qs ? `?${qs}` : ''}`
  },
}
