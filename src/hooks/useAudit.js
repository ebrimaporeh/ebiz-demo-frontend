import { useQuery } from '@tanstack/react-query'
import { auditApi } from '@/api/audit.api'
import { QK } from '@/constants'

export function useAuditList(filters = {}) {
  return useQuery({
    queryKey: QK.AUDIT(filters),
    queryFn: () => auditApi.list(filters),
  })
}

export function useAuditStats() {
  return useQuery({
    queryKey: QK.AUDIT_STATS(),
    queryFn: auditApi.stats,
    staleTime: 60_000,
  })
}

export function useAuditEntry(id) {
  return useQuery({
    queryKey: QK.AUDIT_ENTRY(id),
    queryFn: () => auditApi.detail(id),
    enabled: !!id,
  })
}

export function useEntityHistory(entityType, entityId, params = {}) {
  return useQuery({
    queryKey: QK.ENTITY_HISTORY(entityType, entityId),
    queryFn: () => auditApi.entityHistory(entityType, entityId, params),
    enabled: !!entityType && !!entityId,
  })
}
