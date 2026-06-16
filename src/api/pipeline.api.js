import { apiClient } from './client'

export const pipelineApi = {
  // Pipeline queue (Bronze backlog + Silver ready)
  getQueue: (layer) =>
    apiClient.get('/pipeline/queue/', { params: layer ? { layer } : undefined }).then((r) => r.data),

  // Validation runs
  listRuns: (params) =>
    apiClient.get('/pipeline/runs/', { params }).then((r) => r.data),

  getRun: (id) =>
    apiClient.get(`/pipeline/runs/${id}/`).then((r) => r.data),

  createRun: (data) =>
    apiClient.post('/pipeline/runs/', data).then((r) => r.data),

  // Dataset analysis (read-only, no DB write)
  analyzeDataset: (datasetId) =>
    apiClient.get(`/pipeline/datasets/${datasetId}/analyze/`).then((r) => r.data),

  // Auto-validate (runs analysis + creates ValidationRun)
  autoValidate: (datasetId, data) =>
    apiClient
      .post(`/pipeline/datasets/${datasetId}/auto-validate/`, data)
      .then((r) => r.data),

  // Quality summary
  qualitySummary: (datasetId) =>
    apiClient.get(`/pipeline/datasets/${datasetId}/summary/`).then((r) => r.data),

  // Promotion and demotion requests
  listPromotions: (params) =>
    apiClient.get('/pipeline/promotions/', { params }).then((r) => r.data),

  getPromotion: (id) =>
    apiClient.get(`/pipeline/promotions/${id}/`).then((r) => r.data),

  createPromotion: (data) =>
    apiClient.post('/pipeline/promotions/', data).then((r) => r.data),

  createDemotion: (data) =>
    apiClient.post('/pipeline/demotions/', data).then((r) => r.data),

  reviewPromotion: (id, data) =>
    apiClient
      .post(`/pipeline/promotions/${id}/review/`, data)
      .then((r) => r.data),
}
