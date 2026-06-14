import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/api/catalog.api'
import { QK } from '@/constants'

export function useCatalog(filters = {}) {
  return useQuery({
    queryKey: QK.CATALOG(filters),
    queryFn: () => catalogApi.list(filters),
  })
}

export function useCatalogEntry(id) {
  return useQuery({
    queryKey: QK.CATALOG_ENTRY(id),
    queryFn: () => catalogApi.detail(id),
    enabled: !!id,
  })
}

export function useCatalogVersions(id) {
  return useQuery({
    queryKey: QK.CATALOG_VERSIONS(id),
    queryFn: () => catalogApi.versions(id),
    enabled: !!id,
  })
}

export function useCreateCatalog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: catalogApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['catalog', 'list'] }),
  })
}

export function useUpdateCatalog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => catalogApi.update(id, data),
    onSuccess: (data) => {
      qc.setQueryData(QK.CATALOG_ENTRY(data.id), data)
      qc.invalidateQueries({ queryKey: ['catalog', 'list'] })
    },
  })
}

export function useSubmitCatalogForReview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: catalogApi.submitForReview,
    onSuccess: (data) => {
      qc.setQueryData(QK.CATALOG_ENTRY(data.id), data)
      qc.invalidateQueries({ queryKey: ['catalog', 'list'] })
    },
  })
}

export function usePublishCatalog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => catalogApi.publish(id, data),
    onSuccess: (data) => {
      qc.setQueryData(QK.CATALOG_ENTRY(data.id), data)
      qc.invalidateQueries({ queryKey: ['catalog', 'list'] })
    },
  })
}

export function useArchiveCatalog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: catalogApi.archive,
    onSuccess: (data) => {
      qc.setQueryData(QK.CATALOG_ENTRY(data.id), data)
      qc.invalidateQueries({ queryKey: ['catalog', 'list'] })
    },
  })
}

export function useDownloadCatalog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: catalogApi.download,
    onSuccess: (data) => {
      qc.setQueryData(QK.CATALOG_ENTRY(data.id), data)
    },
  })
}
