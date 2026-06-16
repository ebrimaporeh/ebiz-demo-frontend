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
export function useDatasetRows(datasetId, page = 1, pageSize) {
  return useQuery({
    queryKey: QK.DATASET_ROWS(datasetId, page, pageSize),
    queryFn: () => datasetsApi.listRows(datasetId, { page, ...(pageSize && { page_size: pageSize }) }),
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

// Ingestion jobs
export function useSubmitIngestion() {
  return useMutation({
    mutationFn: ({ datasetId, formData }) => datasetsApi.submitIngestion(datasetId, formData),
  })
}

export function useIngestionJob(datasetId, jobId) {
  return useQuery({
    queryKey: ['ingestionJob', jobId],
    queryFn: () => datasetsApi.getIngestionJob(datasetId, jobId),
    enabled: !!jobId,
    // TanStack Query v5: refetchInterval receives the Query object, not the data.
    refetchInterval: (query) => {
      const s = query.state.data?.status
      return s === 'pending' || s === 'processing' ? 3000 : false
    },
  })
}
