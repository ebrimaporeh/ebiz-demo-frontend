import { apiClient } from './client'

export const taxonomyApi = {
  // Sectors
  listSectors: (params) =>
    apiClient.get('/taxonomy/sectors/', { params }).then((r) => r.data),

  sectorTree: (params) =>
    apiClient.get('/taxonomy/sectors/tree/', { params }).then((r) => r.data),

  getSector: (id) =>
    apiClient.get(`/taxonomy/sectors/${id}/`).then((r) => r.data),

  sectorChildren: (id, params) =>
    apiClient
      .get(`/taxonomy/sectors/${id}/children/`, { params })
      .then((r) => r.data),

  createSector: (data) =>
    apiClient.post('/taxonomy/sectors/', data).then((r) => r.data),

  updateSector: (id, data) =>
    apiClient.patch(`/taxonomy/sectors/${id}/`, data).then((r) => r.data),

  deactivateSector: (id) =>
    apiClient.delete(`/taxonomy/sectors/${id}/`),

  // Geographies
  listGeographies: (params) =>
    apiClient.get('/taxonomy/geographies/', { params }).then((r) => r.data),

  geoTree: (params) =>
    apiClient.get('/taxonomy/geographies/tree/', { params }).then((r) => r.data),

  getGeo: (id) =>
    apiClient.get(`/taxonomy/geographies/${id}/`).then((r) => r.data),

  geoChildren: (id, params) =>
    apiClient
      .get(`/taxonomy/geographies/${id}/children/`, { params })
      .then((r) => r.data),

  createGeo: (data) =>
    apiClient.post('/taxonomy/geographies/', data).then((r) => r.data),

  updateGeo: (id, data) =>
    apiClient.patch(`/taxonomy/geographies/${id}/`, data).then((r) => r.data),

  deactivateGeo: (id) =>
    apiClient.delete(`/taxonomy/geographies/${id}/`),
}
