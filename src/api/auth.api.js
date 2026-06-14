import { apiClient } from './client'

export const authApi = {
  login: (email, password) =>
    apiClient.post('/auth/token/', { email, password }).then((r) => r.data),

  refresh: (refresh) =>
    apiClient.post('/auth/token/refresh/', { refresh }).then((r) => r.data),

  verify: (token) =>
    apiClient.post('/auth/token/verify/', { token }).then((r) => r.data),
}
