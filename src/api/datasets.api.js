import { apiClient } from './client'

export const datasetsApi = {
  list: (params) => apiClient.get('/datasets/', { params }).then((r) => r.data),

  detail: (id) =>
    apiClient.get(`/datasets/${id}/`).then((r) => r.data),

  create: (data) => apiClient.post('/datasets/', data).then((r) => r.data),

  update: (id, data) =>
    apiClient.patch(`/datasets/${id}/`, data).then((r) => r.data),

  promote: (id, notes = '') =>
    apiClient.post(`/datasets/${id}/promote/`, { notes }).then((r) => r.data),

  archive: (id) =>
    apiClient.post(`/datasets/${id}/archive/`).then((r) => r.data),

  // Files
  listFiles: (datasetId) =>
    apiClient.get(`/datasets/${datasetId}/files/`).then((r) => r.data),

  uploadFile: (datasetId, formData) =>
    apiClient
      .post(`/datasets/${datasetId}/files/`, formData)
      .then((r) => r.data),

  deleteFile: (datasetId, fileId) =>
    apiClient.delete(`/datasets/${datasetId}/files/${fileId}/`),

  // Columns
  listColumns: (datasetId) =>
    apiClient.get(`/datasets/${datasetId}/columns/`).then((r) => r.data),

  addColumn: (datasetId, data) =>
    apiClient.post(`/datasets/${datasetId}/columns/`, data).then((r) => r.data),

  // Rows
  listRows: (datasetId, params) =>
    apiClient.get(`/datasets/${datasetId}/rows/`, { params }).then((r) => r.data),

  bulkIngestRows: (datasetId, rows) =>
    apiClient
      .post(`/datasets/${datasetId}/rows/`, { rows })
      .then((r) => r.data),

  // Ingestion jobs
  submitIngestion: (datasetId, formData) =>
    apiClient
      .post(`/datasets/${datasetId}/ingest/`, formData)
      .then((r) => r.data),

  getIngestionJob: (datasetId, jobId) =>
    apiClient
      .get(`/datasets/${datasetId}/ingest/`, { params: { job_id: jobId } })
      .then((r) => r.data),
}
