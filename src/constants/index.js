// ── Routes ─────────────────────────────────────────────────────────────────────

export const ROUTES = {
  HOME:               '/',
  LOGIN:              '/login',
  REGISTER:           '/register',
  UNAUTHORIZED:       '/unauthorized',
  DASHBOARD:          '/dashboard',
  PROFILE:            '/profile',
  CHANGE_PASSWORD:    '/profile/password',

  DATASETS:           '/datasets',
  DATASET_NEW:        '/datasets/new',
  INGEST:             '/ingest',
  DATASET_DETAIL:     (id) => `/datasets/${id}`,
  DATASET_ROWS:       (id) => `/datasets/${id}/rows`,
  DATASET_FILES:      (id) => `/datasets/${id}/files`,

  PIPELINE:           '/pipeline',
  PIPELINE_RUNS:      '/pipeline/runs',
  PIPELINE_RUN:       (id) => `/pipeline/runs/${id}`,
  PIPELINE_VALIDATE:  (id) => `/pipeline/validate/${id}`,
  PIPELINE_PROMOS:    '/pipeline/promotions',
  PIPELINE_PROMO:     (id) => `/pipeline/promotions/${id}`,

  CATALOG:            '/catalog',
  CATALOG_DETAIL:     (id) => `/catalog/${id}`,

  AUDIT:              '/audit',

  TAXONOMY:           '/taxonomy',

  ADMIN_USERS:        '/admin/users',
  ADMIN_USER:         (id) => `/admin/users/${id}`,
}

// ── Roles ──────────────────────────────────────────────────────────────────────

export const ROLES = {
  ADMIN:      'admin',
  ANALYST:    'analyst',
  REVIEWER:   'reviewer',
  PUBLISHER:  'publisher',
  RESEARCHER: 'researcher',
  VIEWER:     'viewer',
}

export const ROLE_LABELS = {
  admin:      'Admin',
  analyst:    'Analyst',
  reviewer:   'Reviewer',
  publisher:  'Publisher',
  researcher: 'Researcher',
  viewer:     'Viewer',
}

export const ALL_ROLES = Object.values(ROLES)

// ── Permissions ────────────────────────────────────────────────────────────────

export const PERMS = {
  INGEST_BRONZE:   'ingest_bronze',
  VALIDATE_SILVER: 'validate_silver',
  PROMOTE_GOLD:    'promote_gold',
  PUBLISH_DATASET: 'publish_dataset',
  MANAGE_TAXONOMY: 'manage_taxonomy',
  MANAGE_ACCESS:   'manage_access',
  VIEW_AUDIT_LOG:  'view_audit_log',
  VIEW_GOLD:       'view_gold',
  VIEW_SILVER:     'view_silver',
  VIEW_BRONZE:     'view_bronze',
}

// ── Layers ─────────────────────────────────────────────────────────────────────

export const LAYERS = {
  BRONZE: 'bronze',
  SILVER: 'silver',
  GOLD:   'gold',
}

export const LAYER_LABELS = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold:   'Gold',
}

// ── Dataset types ──────────────────────────────────────────────────────────────

export const DATA_TYPES = [
  { value: 'time_series',     label: 'Time Series' },
  { value: 'cross_sectional', label: 'Cross-Sectional' },
  { value: 'panel',           label: 'Panel / Longitudinal' },
  { value: 'administrative',  label: 'Administrative' },
  { value: 'survey',          label: 'Survey' },
  { value: 'geospatial',      label: 'Geospatial' },
]

export const FREQUENCIES = [
  { value: 'daily',     label: 'Daily' },
  { value: 'weekly',    label: 'Weekly' },
  { value: 'monthly',   label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'annual',    label: 'Annual' },
]

export const COLUMN_TYPES = [
  { value: 'text',       label: 'Text' },
  { value: 'number',     label: 'Number' },
  { value: 'percentage', label: 'Percentage' },
  { value: 'currency',   label: 'Currency' },
  { value: 'date',       label: 'Date' },
  { value: 'boolean',    label: 'Boolean' },
]

export const FILE_KINDS = [
  { value: 'raw',        label: 'Raw Upload (CSV / Excel)' },
  { value: 'attachment', label: 'Attachment (PDF, doc, etc.)' },
  { value: 'export',     label: 'Exported Report' },
]

// ── Pipeline ───────────────────────────────────────────────────────────────────

export const VALIDATION_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'passed',  label: 'Passed' },
  { value: 'failed',  label: 'Failed' },
]

export const PROMOTION_STATUSES = [
  { value: 'pending',  label: 'Pending Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
]

export const FINDING_SEVERITIES = [
  { value: 'info',     label: 'Info' },
  { value: 'warning',  label: 'Warning' },
  { value: 'error',    label: 'Error' },
  { value: 'critical', label: 'Critical' },
]

// ── Catalog ────────────────────────────────────────────────────────────────────

export const CATALOG_STATUSES = [
  { value: 'draft',     label: 'Draft' },
  { value: 'in_review', label: 'In Review' },
  { value: 'published', label: 'Published' },
  { value: 'archived',  label: 'Archived' },
]

export const ACCESS_TIERS = [
  { value: 'public_free', label: 'Public Free' },
  { value: 'researcher',  label: 'Researcher' },
  { value: 'api',         label: 'API' },
  { value: 'enterprise',  label: 'Enterprise' },
]

export const ACCESS_PLAN_KINDS = [
  { value: 'free',         label: 'Free Download',      color: 'success' },
  { value: 'one_time',     label: 'One-time Purchase',  color: 'info' },
  { value: 'subscription', label: 'Subscription',       color: 'accent' },
  { value: 'api',          label: 'API Access',         color: 'warning' },
]

export const GRANT_STATUSES = [
  { value: 'pending',   label: 'Pending' },
  { value: 'active',    label: 'Active' },
  { value: 'expired',   label: 'Expired' },
  { value: 'cancelled', label: 'Cancelled' },
]

// ── Audit actions ──────────────────────────────────────────────────────────────

export const AUDIT_ACTIONS = [
  { value: 'record_ingested',    label: 'Record Ingested' },
  { value: 'batch_ingested',     label: 'Batch Ingested' },
  { value: 'validation_run',     label: 'Validation Run' },
  { value: 'record_promoted',    label: 'Record Promoted' },
  { value: 'dataset_created',    label: 'Dataset Created' },
  { value: 'dataset_published',  label: 'Dataset Published' },
  { value: 'dataset_archived',   label: 'Dataset Archived' },
  { value: 'version_created',    label: 'Version Created' },
  { value: 'record_corrected',   label: 'Record Corrected' },
  { value: 'taxonomy_updated',   label: 'Taxonomy Updated' },
  { value: 'access_granted',     label: 'Access Granted' },
  { value: 'access_revoked',     label: 'Access Revoked' },
  { value: 'user_login',         label: 'User Login' },
  { value: 'user_logout',        label: 'User Logout' },
  { value: 'permission_changed', label: 'Permission Changed' },
]

// ── Query keys ─────────────────────────────────────────────────────────────────

export const QK = {
  ME:               () => ['auth', 'me'],
  USERS:            (f) => ['users', 'list', f],
  USER:             (id) => ['users', 'detail', id],
  DATASETS:         (f) => ['datasets', 'list', f],
  DATASET:          (id) => ['datasets', 'detail', id],
  DATASET_FILES:    (id) => ['datasets', 'files', id],
  DATASET_ROWS:     (id, p, ps) => ['datasets', 'rows', id, p, ps],
  DATASET_COLS:     (id) => ['datasets', 'columns', id],
  PIPELINE_QUEUE:         ()   => ['pipeline', 'queue'],
  PIPELINE_BRONZE_QUEUE:  ()   => ['pipeline', 'queue', 'bronze'],
  PIPELINE_SILVER_QUEUE:  ()   => ['pipeline', 'queue', 'silver'],
  ANALYSIS:               (id) => ['pipeline', 'analysis', id],
  RUNS:                   (f)  => ['pipeline', 'runs', f],
  RUN:                    (id) => ['pipeline', 'run', id],
  VALIDATION_JOB:         (id) => ['pipeline', 'validation-job', id],
  PROMOTIONS:       (f)  => ['pipeline', 'promotions', f],
  PROMOTION:        (id) => ['pipeline', 'promotion', id],
  QUALITY_SUMMARY:  (id) => ['pipeline', 'quality-summary', id],
  AUDIT:            (f) => ['audit', 'list', f],
  AUDIT_STATS:      () => ['audit', 'stats'],
  AUDIT_ENTRY:      (id) => ['audit', 'detail', id],
  ENTITY_HISTORY:   (t, id) => ['audit', 'entity', t, id],
  SECTOR_TREE:      () => ['taxonomy', 'sectors', 'tree'],
  SECTORS:          (f) => ['taxonomy', 'sectors', 'list', f],
  SECTOR:           (id) => ['taxonomy', 'sectors', 'detail', id],
  GEO_TREE:         () => ['taxonomy', 'geographies', 'tree'],
  GEOS:             (f) => ['taxonomy', 'geographies', 'list', f],
  GEO:              (id) => ['taxonomy', 'geographies', 'detail', id],
  CATALOG:          (f) => ['catalog', 'list', f],
  CATALOG_ENTRY:    (id) => ['catalog', 'detail', id],
  CATALOG_VERSIONS: (id) => ['catalog', 'versions', id],
  CATALOG_PREVIEW:  (id) => ['catalog', 'preview', id],
  CATALOG_PLANS:    (id) => ['catalog', 'plans', id],
  MY_GRANTS:        () => ['catalog', 'my-grants'],
}

// ── Storage keys ───────────────────────────────────────────────────────────────

export const STORAGE = {
  ACCESS_TOKEN:  'gambih_access',
  REFRESH_TOKEN: 'gambih_refresh',
}

// ── Pagination ─────────────────────────────────────────────────────────────────

export const PAGE_SIZE = 20
