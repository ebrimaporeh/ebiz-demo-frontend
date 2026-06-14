import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '@/api/users.api'
import { QK } from '@/constants'

export function useMe() {
  return useQuery({
    queryKey: QK.ME(),
    queryFn: usersApi.me,
  })
}

export function useUpdateMe() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.updateMe,
    onSuccess: (data) => {
      qc.setQueryData(QK.ME(), data)
    },
  })
}

export function useChangePassword() {
  return useMutation({ mutationFn: usersApi.changePassword })
}

export function useUploadAvatar() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.uploadAvatar,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.ME() }),
  })
}

export function useDeleteAvatar() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.deleteAvatar,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.ME() }),
  })
}

export function useUserList(filters = {}) {
  return useQuery({
    queryKey: QK.USERS(filters),
    queryFn: () => usersApi.list(filters),
  })
}

export function useUserDetail(id) {
  return useQuery({
    queryKey: QK.USER(id),
    queryFn: () => usersApi.detail(id),
    enabled: !!id,
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => usersApi.update(id, data),
    onSuccess: (data) => {
      qc.setQueryData(QK.USER(data.id), data)
      qc.invalidateQueries({ queryKey: ['users', 'list'] })
    },
  })
}

export function useDeactivateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.deactivate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useReactivateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.reactivate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })
}
