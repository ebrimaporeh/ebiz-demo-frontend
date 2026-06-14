import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { pipelineApi } from '@/api/pipeline.api'
import { QK } from '@/constants'

export function useValidationRuns(filters = {}) {
  return useQuery({
    queryKey: QK.RUNS(filters),
    queryFn: () => pipelineApi.listRuns(filters),
  })
}

export function useValidationRun(id) {
  return useQuery({
    queryKey: QK.RUN(id),
    queryFn: () => pipelineApi.getRun(id),
    enabled: !!id,
  })
}

export function useCreateValidationRun() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: pipelineApi.createRun,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pipeline', 'runs'] }),
  })
}

export function useQualitySummary(datasetId) {
  return useQuery({
    queryKey: QK.QUALITY_SUMMARY(datasetId),
    queryFn: () => pipelineApi.qualitySummary(datasetId),
    enabled: !!datasetId,
  })
}

export function usePromotionRequests(filters = {}) {
  return useQuery({
    queryKey: QK.PROMOTIONS(filters),
    queryFn: () => pipelineApi.listPromotions(filters),
  })
}

export function usePromotionRequest(id) {
  return useQuery({
    queryKey: QK.PROMOTION(id),
    queryFn: () => pipelineApi.getPromotion(id),
    enabled: !!id,
  })
}

export function useCreatePromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: pipelineApi.createPromotion,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['pipeline', 'promotions'] }),
  })
}

export function useReviewPromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => pipelineApi.reviewPromotion(id, data),
    onSuccess: (data) => {
      qc.setQueryData(QK.PROMOTION(data.id), data)
      qc.invalidateQueries({ queryKey: ['pipeline', 'promotions'] })
      qc.invalidateQueries({ queryKey: ['datasets'] })
    },
  })
}
