import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { datasetsApi } from '@/api/datasets.api'
import { QK } from '@/constants'

export function useDatasets(filters = {}) {
  return useQuery({
    queryKey: QK.DATASETS(filters),
    queryFn: () => datasetsApi.list(filters),
  })
}

export function useDataset(id) {
  return useQuery({
    queryKey: QK.DATASET(id),
    queryFn: () => datasetsApi.detail(id),
    enabled: !!id,
  })
}

export function useCreateDataset() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: datasetsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['datasets', 'list'] }),
  })
}

export function useUpdateDataset() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => datasetsApi.update(id, data),
    onSuccess: (data) => {
      qc.setQueryData(QK.DATASET(data.id), data)
      qc.invalidateQueries({ queryKey: ['datasets', 'list'] })
    },
  })
}

export function usePromoteDataset() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, notes }) => datasetsApi.promote(id, notes),
    onSuccess: (data) => {
      qc.setQueryData(QK.DATASET(data.id), data)
      qc.invalidateQueries({ queryKey: ['datasets', 'list'] })
    },
  })
}

export function useArchiveDataset() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: datasetsApi.archive,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['datasets'] }),
  })
}

// Files
export function useDatasetFiles(datasetId) {
  return useQuery({
    queryKey: QK.DATASET_FILES(datasetId),
    queryFn: () => datasetsApi.listFiles(datasetId),
    enabled: !!datasetId,
  })
}

export function useUploadDatasetFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ datasetId, formData }) =>
      datasetsApi.uploadFile(datasetId, formData),
    onSuccess: (_, { datasetId }) =>
      qc.invalidateQueries({ queryKey: QK.DATASET_FILES(datasetId) }),
  })
}

export function useDeleteDatasetFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ datasetId, fileId }) =>
      datasetsApi.deleteFile(datasetId, fileId),
    onSuccess: (_, { datasetId }) =>
      qc.invalidateQueries({ queryKey: QK.DATASET_FILES(datasetId) }),
  })
}

// Columns
export function useDatasetColumns(datasetId) {
  return useQuery({
    queryKey: QK.DATASET_COLS(datasetId),
    queryFn: () => datasetsApi.listColumns(datasetId),
    enabled: !!datasetId,
  })
}

export function useAddColumn() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ datasetId, data }) => datasetsApi.addColumn(datasetId, data),
    onSuccess: (_, { datasetId }) =>
      qc.invalidateQueries({ queryKey: QK.DATASET_COLS(datasetId) }),
  })
}

// Rows
export function useDatasetRows(datasetId, page = 1) {
  return useQuery({
    queryKey: QK.DATASET_ROWS(datasetId, page),
    queryFn: () => datasetsApi.listRows(datasetId, { page }),
    enabled: !!datasetId,
  })
}

export function useBulkIngestRows() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ datasetId, rows }) =>
      datasetsApi.bulkIngestRows(datasetId, rows),
    onSuccess: (_, { datasetId }) =>
      qc.invalidateQueries({ queryKey: ['datasets', 'rows', datasetId] }),
  })
}
