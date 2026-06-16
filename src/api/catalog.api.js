import { apiClient } from './client'

export const catalogApi = {
  list:            (params)            => apiClient.get('/catalog/', { params }).then((r) => r.data),
  detail:          (id)                => apiClient.get(`/catalog/${id}/`).then((r) => r.data),
  create:          (data)              => apiClient.post('/catalog/', data).then((r) => r.data),
  update:          (id, data)          => apiClient.patch(`/catalog/${id}/`, data).then((r) => r.data),
  submitForReview: (id)                => apiClient.post(`/catalog/${id}/submit/`).then((r) => r.data),
  publish:         (id, data)          => apiClient.post(`/catalog/${id}/publish/`, data).then((r) => r.data),
  archive:         (id)                => apiClient.post(`/catalog/${id}/archive/`).then((r) => r.data),
  download:        (id)                => apiClient.post(`/catalog/${id}/download/`).then((r) => r.data),
  versions:        (id)                => apiClient.get(`/catalog/${id}/versions/`).then((r) => r.data),
  preview:         (id)                => apiClient.get(`/catalog/${id}/preview/`).then((r) => r.data),
  listPlans:       (id)                => apiClient.get(`/catalog/${id}/plans/`).then((r) => r.data),
  createPlan:      (id, data)          => apiClient.post(`/catalog/${id}/plans/`, data).then((r) => r.data),
  updatePlan:      (id, planId, data)  => apiClient.patch(`/catalog/${id}/plans/${planId}/`, data).then((r) => r.data),
  deletePlan:      (id, planId)        => apiClient.delete(`/catalog/${id}/plans/${planId}/`).then((r) => r.data),
  requestAccess:   (data)              => apiClient.post('/catalog/grants/', data).then((r) => r.data),
  myGrants:        (params)            => apiClient.get('/catalog/my-grants/', { params }).then((r) => r.data),
}
