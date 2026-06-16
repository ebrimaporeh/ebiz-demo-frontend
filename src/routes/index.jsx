import {
  createRouter,
  createRoute,
  createRootRouteWithContext,
  Outlet,
  redirect,
} from '@tanstack/react-router'
import { PERMS, ROLES } from '@/constants'

import AppLayout from '@/layouts/AppLayout'
import PublicLayout from '@/layouts/PublicLayout'
import CatalogLayout from '@/layouts/CatalogLayout'

import LoginPage from '@/pages/Login'
import RegisterPage from '@/pages/Register'
import UnauthorizedPage from '@/pages/Unauthorized'
import VisionPage from '@/pages/Vision'
import NotFoundPage from '@/pages/NotFound'

import DashboardPage from '@/pages/Dashboard'
import ProfilePage from '@/pages/Profile'
import ChangePasswordPage from '@/pages/ChangePassword'

import DatasetListPage from '@/pages/datasets/DatasetList'
import DatasetDetailPage from '@/pages/datasets/DatasetDetail'
import DatasetRowsPage from '@/pages/datasets/DatasetRows'

import PipelinePage from '@/pages/pipeline/PipelineOverview'
import ValidationRunsPage from '@/pages/pipeline/ValidationRuns'
import ValidationDetailPage from '@/pages/pipeline/ValidationDetail'
import ValidateDatasetPage from '@/pages/pipeline/ValidateDatasetPage'
import PromotionsPage from '@/pages/pipeline/Promotions'
import PromotionDetailPage from '@/pages/pipeline/PromotionDetail'

import CatalogBrowsePage from '@/pages/catalog/CatalogBrowse'
import CatalogDetailPage from '@/pages/catalog/CatalogDetail'

import AuditLogPage from '@/pages/audit/AuditLog'

import TaxonomyPage from '@/pages/taxonomy/TaxonomyManager'

import UserListPage from '@/pages/admin/UserList'
import UserDetailPage from '@/pages/admin/UserDetail'
import IngestPage from '@/pages/ingest/IngestPage'

// ── Root ───────────────────────────────────────────────────────────────────────

const rootRoute = createRootRouteWithContext()({
  component: () => <Outlet />,
  notFoundComponent: NotFoundPage,
})

// ── Public shell ───────────────────────────────────────────────────────────────

const publicRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public',
  component: PublicLayout,
})

const loginRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/login',
  component: LoginPage,
})

const registerRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/register',
  component: RegisterPage,
})

const visionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/vision',
  component: VisionPage,
})

// ── Standalone pages ───────────────────────────────────────────────────────────

const unauthorizedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/unauthorized',
  component: UnauthorizedPage,
})

// ── Catalog shell (no auth required — public-facing) ──────────────────────────

const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'browse',
  component: CatalogLayout,
})

// ── App shell (requires auth) ──────────────────────────────────────────────────

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  component: AppLayout,
  beforeLoad: ({ context }) => {
    if (!context.auth.user && !context.auth.isLoading) {
      throw redirect({ to: '/login' })
    }
  },
})

// Index redirect
const indexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/',
  beforeLoad: () => { throw redirect({ to: '/dashboard' }) },
})

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/dashboard',
  component: DashboardPage,
})

const profileRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/profile',
  component: ProfilePage,
})

const changePasswordRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/profile/password',
  component: ChangePasswordPage,
})

// ── Datasets ───────────────────────────────────────────────────────────────────

const ingestRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/ingest',
  component: IngestPage,
  beforeLoad: ({ context }) => {
    if (!context.auth.hasPermission(PERMS.INGEST_BRONZE))
      throw redirect({ to: '/unauthorized' })
  },
})

const datasetsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/datasets',
  component: DatasetListPage,
})

const datasetDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/datasets/$id',
  component: DatasetDetailPage,
})

const datasetRowsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/datasets/$id/rows',
  component: DatasetRowsPage,
})

// ── Pipeline ───────────────────────────────────────────────────────────────────

const pipelineRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/pipeline',
  component: PipelinePage,
  beforeLoad: ({ context }) => {
    const { hasPermission } = context.auth
    const allowed =
      hasPermission(PERMS.VALIDATE_SILVER) ||
      hasPermission(PERMS.PROMOTE_GOLD) ||
      hasPermission(PERMS.INGEST_BRONZE)
    if (!allowed) throw redirect({ to: '/unauthorized' })
  },
})

const runsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/pipeline/runs',
  component: ValidationRunsPage,
  beforeLoad: ({ context }) => {
    if (!context.auth.hasPermission(PERMS.VALIDATE_SILVER))
      throw redirect({ to: '/unauthorized' })
  },
})

const runDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/pipeline/runs/$id',
  component: ValidationDetailPage,
  beforeLoad: ({ context }) => {
    if (!context.auth.hasPermission(PERMS.VALIDATE_SILVER))
      throw redirect({ to: '/unauthorized' })
  },
})

const validateDatasetRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/pipeline/validate/$id',
  component: ValidateDatasetPage,
  beforeLoad: ({ context }) => {
    if (!context.auth.hasPermission(PERMS.VALIDATE_SILVER))
      throw redirect({ to: '/unauthorized' })
  },
})

const promotionsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/pipeline/promotions',
  component: PromotionsPage,
  beforeLoad: ({ context }) => {
    const { hasPermission } = context.auth
    if (!hasPermission(PERMS.VALIDATE_SILVER) && !hasPermission(PERMS.PROMOTE_GOLD))
      throw redirect({ to: '/unauthorized' })
  },
})

const promotionDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/pipeline/promotions/$id',
  component: PromotionDetailPage,
  beforeLoad: ({ context }) => {
    const { hasPermission } = context.auth
    if (!hasPermission(PERMS.VALIDATE_SILVER) && !hasPermission(PERMS.PROMOTE_GOLD))
      throw redirect({ to: '/unauthorized' })
  },
})

// ── Catalog (public — no auth required) ───────────────────────────────────────

const catalogRoute = createRoute({
  getParentRoute: () => browseRoute,
  path: '/catalog',
  component: CatalogBrowsePage,
})

const catalogDetailRoute = createRoute({
  getParentRoute: () => browseRoute,
  path: '/catalog/$id',
  component: CatalogDetailPage,
})

// ── Audit ──────────────────────────────────────────────────────────────────────

const auditRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/audit',
  component: AuditLogPage,
  beforeLoad: ({ context }) => {
    if (!context.auth.hasPermission(PERMS.VIEW_AUDIT_LOG))
      throw redirect({ to: '/unauthorized' })
  },
})

// ── Taxonomy ───────────────────────────────────────────────────────────────────

const taxonomyRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/taxonomy',
  component: TaxonomyPage,
  beforeLoad: ({ context }) => {
    if (!context.auth.hasPermission(PERMS.MANAGE_TAXONOMY))
      throw redirect({ to: '/unauthorized' })
  },
})

// ── Admin ──────────────────────────────────────────────────────────────────────

const adminUsersRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/admin/users',
  component: UserListPage,
  beforeLoad: ({ context }) => {
    if (context.auth.user?.role !== ROLES.ADMIN)
      throw redirect({ to: '/unauthorized' })
  },
})

const adminUserDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/admin/users/$id',
  component: UserDetailPage,
  beforeLoad: ({ context }) => {
    if (context.auth.user?.role !== ROLES.ADMIN)
      throw redirect({ to: '/unauthorized' })
  },
})

// ── Router ─────────────────────────────────────────────────────────────────────

const routeTree = rootRoute.addChildren([
  visionRoute,
  publicRoute.addChildren([loginRoute, registerRoute]),
  unauthorizedRoute,
  browseRoute.addChildren([catalogRoute, catalogDetailRoute]),
  appRoute.addChildren([
    indexRoute,
    dashboardRoute,
    profileRoute,
    changePasswordRoute,
    ingestRoute,
    datasetsRoute,
    datasetDetailRoute,
    datasetRowsRoute,
    pipelineRoute,
    runsRoute,
    runDetailRoute,
    validateDatasetRoute,
    promotionsRoute,
    promotionDetailRoute,
    auditRoute,
    taxonomyRoute,
    adminUsersRoute,
    adminUserDetailRoute,
  ]),
])

export const router = createRouter({
  routeTree,
  context: { auth: undefined },
})
