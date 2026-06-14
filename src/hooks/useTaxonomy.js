import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { taxonomyApi } from '@/api/taxonomy.api'
import { QK } from '@/constants'

export function useSectorTree() {
  return useQuery({
    queryKey: QK.SECTOR_TREE(),
    queryFn: taxonomyApi.sectorTree,
    staleTime: 10 * 60_000,
  })
}

export function useSectors(filters = {}) {
  return useQuery({
    queryKey: QK.SECTORS(filters),
    queryFn: () => taxonomyApi.listSectors(filters),
  })
}

export function useCreateSector() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: taxonomyApi.createSector,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.SECTOR_TREE() })
      qc.invalidateQueries({ queryKey: ['taxonomy', 'sectors', 'list'] })
    },
  })
}

export function useUpdateSector() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => taxonomyApi.updateSector(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.SECTOR_TREE() })
      qc.invalidateQueries({ queryKey: ['taxonomy', 'sectors', 'list'] })
    },
  })
}

export function useDeactivateSector() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: taxonomyApi.deactivateSector,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.SECTOR_TREE() })
      qc.invalidateQueries({ queryKey: ['taxonomy', 'sectors', 'list'] })
    },
  })
}

export function useGeoTree() {
  return useQuery({
    queryKey: QK.GEO_TREE(),
    queryFn: taxonomyApi.geoTree,
    staleTime: 10 * 60_000,
  })
}

export function useGeographies(filters = {}) {
  return useQuery({
    queryKey: QK.GEOS(filters),
    queryFn: () => taxonomyApi.listGeographies(filters),
  })
}

export function useCreateGeo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: taxonomyApi.createGeo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.GEO_TREE() })
      qc.invalidateQueries({ queryKey: ['taxonomy', 'geographies', 'list'] })
    },
  })
}

export function useUpdateGeo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => taxonomyApi.updateGeo(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.GEO_TREE() })
      qc.invalidateQueries({ queryKey: ['taxonomy', 'geographies', 'list'] })
    },
  })
}

export function useDeactivateGeo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: taxonomyApi.deactivateGeo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.GEO_TREE() })
      qc.invalidateQueries({ queryKey: ['taxonomy', 'geographies', 'list'] })
    },
  })
}
