import { apiClient } from './client'

export const usersApi = {
  me: () => apiClient.get('/users/me/').then((r) => r.data),

  updateMe: (data) => apiClient.patch('/users/me/', data).then((r) => r.data),

  changePassword: (data) =>
    apiClient.post('/users/me/change-password/', data).then((r) => r.data),

  uploadAvatar: (formData) =>
    apiClient
      .post('/users/me/avatar/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),

  deleteAvatar: () => apiClient.delete('/users/me/avatar/'),

  register: (data) => apiClient.post('/users/register/', data).then((r) => r.data),

  // Admin
  list: (params) => apiClient.get('/users/', { params }).then((r) => r.data),

  detail: (id) => apiClient.get(`/users/${id}/`).then((r) => r.data),

  update: (id, data) =>
    apiClient.patch(`/users/${id}/`, data).then((r) => r.data),

  deactivate: (id) =>
    apiClient.post(`/users/${id}/deactivate/`).then((r) => r.data),

  reactivate: (id) =>
    apiClient.post(`/users/${id}/reactivate/`).then((r) => r.data),
}
