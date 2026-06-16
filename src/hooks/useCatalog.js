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

export function useCatalogPreview(id) {
  return useQuery({
    queryKey: QK.CATALOG_PREVIEW(id),
    queryFn: () => catalogApi.preview(id),
    enabled: !!id,
    staleTime: 5 * 60_000,
  })
}

export function useCatalogPlans(id) {
  return useQuery({
    queryKey: QK.CATALOG_PLANS(id),
    queryFn: () => catalogApi.listPlans(id),
    enabled: !!id,
  })
}

export function useMyGrants({ enabled = true, params = {} } = {}) {
  return useQuery({
    queryKey: QK.MY_GRANTS(),
    queryFn: () => catalogApi.myGrants(params),
    enabled,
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

export function useCreateAccessPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ catalogId, data }) => catalogApi.createPlan(catalogId, data),
    onSuccess: (_, { catalogId }) => {
      qc.invalidateQueries({ queryKey: QK.CATALOG_PLANS(catalogId) })
      qc.invalidateQueries({ queryKey: QK.CATALOG_ENTRY(catalogId) })
    },
  })
}

export function useUpdateAccessPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ catalogId, planId, data }) => catalogApi.updatePlan(catalogId, planId, data),
    onSuccess: (_, { catalogId }) => {
      qc.invalidateQueries({ queryKey: QK.CATALOG_PLANS(catalogId) })
      qc.invalidateQueries({ queryKey: QK.CATALOG_ENTRY(catalogId) })
    },
  })
}

export function useDeleteAccessPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ catalogId, planId }) => catalogApi.deletePlan(catalogId, planId),
    onSuccess: (_, { catalogId }) => {
      qc.invalidateQueries({ queryKey: QK.CATALOG_PLANS(catalogId) })
      qc.invalidateQueries({ queryKey: QK.CATALOG_ENTRY(catalogId) })
    },
  })
}

export function useRequestAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: catalogApi.requestAccess,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.MY_GRANTS() }),
  })
}
