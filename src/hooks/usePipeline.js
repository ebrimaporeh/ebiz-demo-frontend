import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { pipelineApi } from '@/api/pipeline.api'
import { QK } from '@/constants'

export function usePipelineQueue() {
  return useQuery({
    queryKey: QK.PIPELINE_QUEUE(),
    queryFn:  pipelineApi.getQueue,
  })
}

export function useBronzeQueue() {
  return useQuery({
    queryKey: QK.PIPELINE_BRONZE_QUEUE(),
    queryFn:  () => pipelineApi.getQueue('bronze'),
  })
}

export function useSilverQueue() {
  return useQuery({
    queryKey: QK.PIPELINE_SILVER_QUEUE(),
    queryFn:  () => pipelineApi.getQueue('silver'),
  })
}

export function useDatasetAnalysis(datasetId) {
  return useQuery({
    queryKey: QK.ANALYSIS(datasetId),
    queryFn:  () => pipelineApi.analyzeDataset(datasetId),
    enabled:  !!datasetId,
  })
}

export function useAutoValidate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ datasetId, data }) => pipelineApi.autoValidate(datasetId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.PIPELINE_BRONZE_QUEUE() })
      qc.invalidateQueries({ queryKey: QK.PIPELINE_QUEUE() })
    },
  })
}

export function useValidationRuns(filters = {}) {
  return useQuery({
    queryKey: QK.RUNS(filters),
    queryFn: () => pipelineApi.listRuns(filters),
  })
}

export function useRecentRuns(dateFrom, dateTo) {
  return useQuery({
    queryKey: QK.RUNS({ run_at_after: dateFrom, run_at_before: dateTo }),
    queryFn:  () => pipelineApi.listRuns({ run_at_after: dateFrom, run_at_before: dateTo, page_size: 20 }),
    enabled:  !!dateFrom && !!dateTo,
  })
}

export function useValidationRun(id) {
  return useQuery({
    queryKey: QK.RUN(id),
    queryFn: () => pipelineApi.getRun(id),
    enabled: !!id,
  })
}

export function useValidationJob(runId) {
  return useQuery({
    queryKey: QK.VALIDATION_JOB(runId),
    queryFn:  () => pipelineApi.getRun(runId),
    enabled:  !!runId,
    refetchInterval: (query) => {
      const s = query.state.data?.status
      return s === 'pending' || s === 'processing' ? 2000 : false
    },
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

export function useCreateDemotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: pipelineApi.createDemotion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pipeline', 'promotions'] })
      qc.invalidateQueries({ queryKey: ['pipeline', 'queue'] })
    },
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
