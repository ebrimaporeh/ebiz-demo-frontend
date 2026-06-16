import { useState } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { CheckCircle, XCircle, ArrowUp, ArrowDown, Globe } from 'lucide-react'
import { usePromotionRequest, useReviewPromotion } from '@/hooks/usePipeline'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Select, { SelectSearch } from '@/components/ui/Select'
import LayerBadge from '@/components/common/LayerBadge'
import { PageSpinner } from '@/components/ui/Spinner'
import { PERMS, ACCESS_TIERS } from '@/constants'
import { formatDateTime } from '@/utils/format'

export default function PromotionDetailPage() {
  const { id } = useParams({ strict: false })
  const { hasPermission } = useAuth()
  const { data: promo, isLoading } = usePromotionRequest(id)
  const review = useReviewPromotion()

  const [approveOpen,  setApproveOpen]  = useState(false)
  const [rejectOpen,   setRejectOpen]   = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [accessTier,   setAccessTier]   = useState(['public_free'])
  const [isPublished,  setIsPublished]  = useState(false)
  const [error, setError] = useState('')

  if (isLoading) return <PageSpinner />
  if (!promo) return null

  const isDemotion      = promo.kind === 'demotion'
  const isGoldPromotion = !isDemotion && promo.to_layer === 'gold'
  const canReview       = hasPermission(PERMS.PROMOTE_GOLD) && promo.status === 'pending'
  const statusVariants  = { pending: 'warning', approved: 'success', rejected: 'danger' }

  async function handleApprove() {
    setError('')
    try {
      const payload = { approve: true }
      if (isGoldPromotion) {
        payload.access_tier  = accessTier
        payload.is_published = isPublished
      }
      await review.mutateAsync({ id, data: payload })
      setApproveOpen(false)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to approve.')
    }
  }

  async function handleReject() {
    setError('')
    if (!rejectReason) { setError('Rejection reason is required.'); return }
    try {
      await review.mutateAsync({ id, data: { approve: false, rejection_reason: rejectReason } })
      setRejectOpen(false)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to reject.')
    }
  }

  return (
    <div className="p-8 max-w-screen-lg space-y-6">
      <Link to="/pipeline/promotions" className="text-xs text-muted hover:text-text mb-2 inline-block">← Pipeline Requests</Link>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {isDemotion ? (
              <Badge variant="danger" size="sm">
                <ArrowDown size={11} className="inline mr-1" />Demotion Request
              </Badge>
            ) : (
              <Badge variant="info" size="sm">
                <ArrowUp size={11} className="inline mr-1" />Promotion Request
              </Badge>
            )}
          </div>
          <h1 className="font-heading text-2xl text-text">{promo.dataset_name}</h1>
          <div className="flex items-center gap-2 mt-2">
            <LayerBadge layer={promo.from_layer} />
            <span className="text-muted">{isDemotion ? '↓' : '↑'}</span>
            <LayerBadge layer={promo.to_layer} />
            <Badge variant={statusVariants[promo.status] ?? 'default'} size="sm">
              {promo.status}
            </Badge>
          </div>
        </div>

        {canReview && (
          <div className="flex items-center gap-2">
            <Button
              variant="success"
              size="sm"
              leftIcon={<CheckCircle size={14} />}
              onClick={() => { setError(''); setApproveOpen(true) }}
            >
              Approve
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<XCircle size={14} />}
              onClick={() => { setError(''); setRejectOpen(true) }}
            >
              Reject
            </Button>
          </div>
        )}
      </div>

      {isDemotion && promo.status === 'pending' && (
        <div className="flex items-start gap-2 rounded-lg bg-danger/10 border border-danger/20 px-4 py-3 text-danger text-xs">
          <ArrowDown size={14} className="shrink-0 mt-0.5" />
          <span>
            Approving this request will move <strong>{promo.dataset_name}</strong> from{' '}
            <strong>{promo.from_layer}</strong> down to <strong>{promo.to_layer}</strong>.
            The dataset will lose its current quality tier and may need to be re-validated.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Request Details</CardTitle></CardHeader>
          <dl className="space-y-3 text-sm">
            {[
              ['Dataset',      promo.dataset_name],
              ['Kind',
                isDemotion
                  ? <Badge variant="danger" size="xs"><ArrowDown size={9} className="inline mr-0.5" />Demotion</Badge>
                  : <Badge variant="info" size="xs"><ArrowUp size={9} className="inline mr-0.5" />Promotion</Badge>
              ],
              ['From layer',   <LayerBadge layer={promo.from_layer} />],
              ['To layer',     <LayerBadge layer={promo.to_layer} />],
              ['Requested by', promo.requested_by_name],
              ['Requested at', formatDateTime(promo.requested_at)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-muted">{k}</dt>
                <dd className="text-text font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
          {promo.notes && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted mb-1">Notes</p>
              <p className="text-sm text-text">{promo.notes}</p>
            </div>
          )}
        </Card>

        {promo.reviewed_by_name && (
          <Card>
            <CardHeader><CardTitle>Review</CardTitle></CardHeader>
            <dl className="space-y-3 text-sm">
              {[
                ['Reviewed by', promo.reviewed_by_name],
                ['Reviewed at', formatDateTime(promo.reviewed_at)],
                ['Decision',    <Badge variant={statusVariants[promo.status]} size="sm">{promo.status}</Badge>],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-text font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {promo.rejection_reason && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs text-muted mb-1">Rejection reason</p>
                <p className="text-sm text-danger">{promo.rejection_reason}</p>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Approve Modal */}
      <Modal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        title={isDemotion ? 'Confirm Demotion' : isGoldPromotion ? 'Promote to Gold' : 'Confirm Promotion'}
      >
        <div className="space-y-4">
          <p className="text-sm text-text">
            {isDemotion ? 'Demote' : 'Promote'} <strong>{promo.dataset_name}</strong> from{' '}
            <strong>{promo.from_layer}</strong> {isDemotion ? 'down' : 'up'} to <strong>{promo.to_layer}</strong>?
          </p>

          {/* Gold-specific catalog settings */}
          {isGoldPromotion && (
            <div className="rounded-lg border border-border bg-surface2 p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Globe size={14} className="text-accent shrink-0" />
                <p className="text-xs font-medium text-text uppercase tracking-wide">Catalog Settings</p>
              </div>
              <SelectSearch
                label="Access tiers"
                isMulti
                options={ACCESS_TIERS}
                value={accessTier}
                onChange={(opts) => setAccessTier(opts ? opts.map((o) => o.value) : [])}
              />
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  role="checkbox"
                  aria-checked={isPublished}
                  onClick={() => setIsPublished((v) => !v)}
                  className={[
                    'w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0',
                    isPublished ? 'bg-accent' : 'bg-border2',
                  ].join(' ')}
                >
                  <div className={[
                    'w-4 h-4 rounded-full bg-white shadow-sm mt-0.5 transition-transform',
                    isPublished ? 'translate-x-4' : 'translate-x-0.5',
                  ].join(' ')} />
                </div>
                <div>
                  <p className="text-sm text-text font-medium">Publish to catalog</p>
                  <p className="text-xs text-muted">
                    {isPublished ? 'Dataset will appear in the public catalog immediately.' : 'Dataset will be Gold but hidden from the catalog.'}
                  </p>
                </div>
              </label>
            </div>
          )}

          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-3">
            <Button
              onClick={handleApprove}
              loading={review.isPending}
              variant={isDemotion ? 'danger' : 'primary'}
              leftIcon={<CheckCircle size={14} />}
            >
              Confirm {isDemotion ? 'Demotion' : 'Promotion'}
            </Button>
            <Button variant="ghost" onClick={() => setApproveOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject Request">
        <div className="space-y-4">
          <textarea
            className="w-full h-24 rounded-md border border-border bg-surface text-text text-sm px-3 py-2 placeholder:text-muted resize-none focus:outline-none focus:border-border2"
            placeholder="Reason for rejection (required)…"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-3">
            <Button variant="danger" onClick={handleReject} loading={review.isPending}>
              Reject
            </Button>
            <Button variant="ghost" onClick={() => setRejectOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
