import { useState } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { CheckCircle, XCircle } from 'lucide-react'
import { usePromotionRequest, useReviewPromotion } from '@/hooks/usePipeline'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import LayerBadge from '@/components/common/LayerBadge'
import { PageSpinner } from '@/components/ui/Spinner'
import { PERMS } from '@/constants'
import { formatDateTime } from '@/utils/format'

export default function PromotionDetailPage() {
  const { id } = useParams({ strict: false })
  const { hasPermission } = useAuth()
  const { data: promo, isLoading } = usePromotionRequest(id)
  const review = useReviewPromotion()

  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [error, setError] = useState('')

  if (isLoading) return <PageSpinner />
  if (!promo) return null

  const canReview = hasPermission(PERMS.PROMOTE_GOLD) && promo.status === 'pending'
  const statusVariants = { pending: 'warning', approved: 'success', rejected: 'danger' }

  async function handleApprove() {
    try {
      await review.mutateAsync({ id, data: { approve: true } })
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
      <Link to="/pipeline/promotions" className="text-xs text-muted hover:text-text mb-2 inline-block">← Promotion Requests</Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl text-text">{promo.dataset_name}</h1>
          <div className="flex items-center gap-2 mt-2">
            <LayerBadge layer={promo.from_layer} />
            <span className="text-muted">→</span>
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
              onClick={() => setApproveOpen(true)}
            >
              Approve
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<XCircle size={14} />}
              onClick={() => setRejectOpen(true)}
            >
              Reject
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Request Details</CardTitle></CardHeader>
          <dl className="space-y-3 text-sm">
            {[
              ['Dataset', promo.dataset_name],
              ['From layer', <LayerBadge layer={promo.from_layer} />],
              ['To layer', <LayerBadge layer={promo.to_layer} />],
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
                ['Decision', <Badge variant={statusVariants[promo.status]} size="sm">{promo.status}</Badge>],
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
      <Modal open={approveOpen} onClose={() => setApproveOpen(false)} title="Approve Promotion">
        <div className="space-y-4">
          <p className="text-sm text-text">
            Promote <strong>{promo.dataset_name}</strong> from{' '}
            <strong>{promo.from_layer}</strong> to <strong>{promo.to_layer}</strong>?
          </p>
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-3">
            <Button onClick={handleApprove} loading={review.isPending} leftIcon={<CheckCircle size={14} />}>
              Confirm Approval
            </Button>
            <Button variant="ghost" onClick={() => setApproveOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject Promotion">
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
