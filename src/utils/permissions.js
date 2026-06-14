import { PERMS, ROLES } from '@/constants'

export function hasPermission(user, perm) {
  return user?.platform_permissions?.includes(perm) ?? false
}

export function hasRole(user, role) {
  return user?.role === role
}

export function isAdmin(user) {
  return user?.role === ROLES.ADMIN
}

export function canIngestBronze(user) {
  return hasPermission(user, PERMS.INGEST_BRONZE)
}

export function canValidateSilver(user) {
  return hasPermission(user, PERMS.VALIDATE_SILVER)
}

export function canPromoteGold(user) {
  return hasPermission(user, PERMS.PROMOTE_GOLD)
}

export function canPublishDataset(user) {
  return hasPermission(user, PERMS.PUBLISH_DATASET)
}

export function canManageTaxonomy(user) {
  return hasPermission(user, PERMS.MANAGE_TAXONOMY)
}

export function canViewAuditLog(user) {
  return hasPermission(user, PERMS.VIEW_AUDIT_LOG)
}
