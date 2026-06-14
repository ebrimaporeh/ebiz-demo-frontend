import { apiClient } from './client'

export const pipelineApi = {
  // Validation runs
  listRuns: (params) =>
    apiClient.get('/pipeline/runs/', { params }).then((r) => r.data),

  getRun: (id) =>
    apiClient.get(`/pipeline/runs/${id}/`).then((r) => r.data),

  createRun: (data) =>
    apiClient.post('/pipeline/runs/', data).then((r) => r.data),

  // Quality summary
  qualitySummary: (datasetId) =>
    apiClient
      .get(`/pipeline/datasets/${datasetId}/summary/`)
      .then((r) => r.data),

  // Promotion requests
  listPromotions: (params) =>
    apiClient.get('/pipeline/promotions/', { params }).then((r) => r.data),

  getPromotion: (id) =>
    apiClient.get(`/pipeline/promotions/${id}/`).then((r) => r.data),

  createPromotion: (data) =>
    apiClient.post('/pipeline/promotions/', data).then((r) => r.data),

  reviewPromotion: (id, data) =>
    apiClient
      .post(`/pipeline/promotions/${id}/review/`, data)
      .then((r) => r.data),
}
