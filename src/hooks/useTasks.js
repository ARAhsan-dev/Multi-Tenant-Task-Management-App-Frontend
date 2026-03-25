import { useQuery, useMutation, useInfiniteQuery,
         useQueryClient } from '@tanstack/react-query'
import { tasksAPI } from '@/api'
import { QUERY_KEYS, DEFAULT_PAGE_LIMIT } from '@/constants'
import { useToast } from '@/hooks/useToast'

// ─── Fetch paginated tasks ────────────────────────────
export function useTasks(params = {}) {
  return useQuery({
    queryKey:  [QUERY_KEYS.tasks, params],
    queryFn:   () => tasksAPI.getAll({ limit: DEFAULT_PAGE_LIMIT, offset: 0, ...params })
                             .then((r) => r.data),
    keepPreviousData: true,
    staleTime: 30 * 1000, // 30 seconds
  })
}

// ─── Infinite scroll tasks ────────────────────────────
export function useInfiniteTasks(params = {}) {
  return useInfiniteQuery({
    queryKey:  [QUERY_KEYS.tasks, 'infinite', params],
    queryFn:   ({ pageParam = 0 }) =>
      tasksAPI.getAll({ ...params, limit: DEFAULT_PAGE_LIMIT, offset: pageParam })
              .then((r) => r.data),
    getNextPageParam: (lastPage) => {
      const nextOffset = lastPage.offset + lastPage.limit
      return nextOffset < lastPage.total ? nextOffset : undefined
    },
    staleTime: 30 * 1000,
  })
}

// ─── Single task ──────────────────────────────────────
export function useTask(taskId) {
  return useQuery({
    queryKey: [QUERY_KEYS.task, taskId],
    queryFn:  () => tasksAPI.get(taskId).then((r) => r.data),
    enabled:  !!taskId,
  })
}

// ─── Create task ──────────────────────────────────────
export function useCreateTask() {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: (payload) => tasksAPI.create(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] })
      toast.success('Task created successfully!')
    },
    onError: (err) => {
      toast.error(err.cleanMessage || 'Failed to create task')  
    },
  })
}

// ─── Update task with optimistic update ───────────────
export function useUpdateTask() {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: ({ taskId, payload }) =>
      tasksAPI.update(taskId, payload).then((r) => r.data),

    // Optimistic update — update cache immediately before API responds
    onMutate: async ({ taskId, payload }) => {
      await qc.cancelQueries({ queryKey: [QUERY_KEYS.tasks] })
      const previousData = qc.getQueriesData({ queryKey: [QUERY_KEYS.tasks] })

      qc.setQueriesData({ queryKey: [QUERY_KEYS.tasks] }, (old) => {
        if (!old?.data) return old
        return {
          ...old,
          data: old.data.map((t) =>
            t.id === taskId ? { ...t, ...payload } : t
          ),
        }
      })

      return { previousData }
    },

    // Rollback on error
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          qc.setQueryData(queryKey, data)
        })
      }
      toast.error('Failed to update task')
    },
    onSuccess: () => {
      toast.success('Task updated!') 
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] })
    },
  })
}

// ─── Delete task ──────────────────────────────────────
export function useDeleteTask() {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: (taskId) => tasksAPI.delete(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] })
      toast.success('Task moved to trash')
    },
    onError: () => {
      toast.error('Failed to delete task') 
    },
  })
}

// ─── Restore task ─────────────────────────────────────
export function useRestoreTask() {
  const qc = useQueryClient()
   const toast = useToast()
  return useMutation({
    mutationFn: (taskId) => tasksAPI.restore(taskId).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] })
      toast.success('Task restored successfully!')
    },
    onError: () => {
      toast.error('Failed to restore task') 
    },
  })
}

// ─── Deleted tasks ────────────────────────────────────
export function useDeletedTasks() {
  return useQuery({
    queryKey:  [QUERY_KEYS.tasks, 'deleted'],
    queryFn:   () => tasksAPI.getDeleted({ limit: 100 }).then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

// ─── Bulk create ──────────────────────────────────────
export function useBulkCreateTasks() {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: (tasks) => tasksAPI.createBulk(tasks).then((r) => r.data),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] })
      toast.success(`${data.length} tasks created!`)
    },
    onError: (err) => {
      toast.error(err.cleanMessage || 'Bulk create failed')
    },
  })
}

// ─── Bulk update ──────────────────────────────────────
export function useBulkUpdateTasks() {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: (updates) => tasksAPI.updateBulk(updates).then((r) => r.data),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] })
      toast.success(`${data.length} tasks updated!`)
    },
    onError: (err) => {
      toast.error(err.cleanMessage || 'Bulk update failed')
    },
  })
}