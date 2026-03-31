import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from '@tanstack/react-query';
import * as api from '../services/api';
import type { CronJob, Task, GatewayHealth, LogEntry, DashboardStats, ActivityEvent } from '../types/index';

// Cron Jobs
export function useCronJobs(options?: Partial<UseQueryOptions<CronJob[], Error>>) {
  return useQuery({
    queryKey: ['cron-jobs'],
    queryFn: api.fetchCronJobs,
    refetchInterval: 5000,
    ...options,
  });
}

export function useCronJob(id: string, options?: Partial<UseQueryOptions<CronJob, Error>>) {
  return useQuery({
    queryKey: ['cron-job', id],
    queryFn: () => api.fetchCronJobById(id),
    enabled: !!id,
    ...options,
  });
}

export function useUpdateCronStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'paused' | 'disabled' }) =>
      api.updateCronStatus(id, status),
    onSuccess: (data) => {
      queryClient.setQueryData(['cron-job', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['cron-jobs'] });
    },
  });
}

// Tasks
export function useTasks(cronId?: string, limit = 50, options?: Partial<UseQueryOptions<Task[], Error>>) {
  return useQuery({
    queryKey: ['tasks', cronId, limit],
    queryFn: () => api.fetchTasks(cronId, limit),
    refetchInterval: 3000,
    ...options,
  });
}

export function useTask(id: string, options?: Partial<UseQueryOptions<Task, Error>>) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => api.fetchTaskById(id),
    enabled: !!id,
    ...options,
  });
}

export function useCancelTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.cancelTask(id),
    onSuccess: (data) => {
      queryClient.setQueryData(['task', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useRetryTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.retryTask(id),
    onSuccess: (data) => {
      queryClient.setQueryData(['task', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// Gateway Health
export function useGatewayHealth(options?: Partial<UseQueryOptions<GatewayHealth, Error>>) {
  return useQuery({
    queryKey: ['gateway-health'],
    queryFn: api.fetchGatewayHealth,
    refetchInterval: 10000,
    ...options,
  });
}

// Logs
export function useLogs(
  options?: { level?: 'debug' | 'info' | 'warn' | 'error'; source?: string; limit?: number },
  queryOptions?: Partial<UseQueryOptions<LogEntry[], Error>>
) {
  return useQuery({
    queryKey: ['logs', options],
    queryFn: () => api.fetchLogs(options),
    refetchInterval: 2000,
    ...queryOptions,
  });
}

// Dashboard Stats
export function useDashboardStats(options?: Partial<UseQueryOptions<DashboardStats, Error>>) {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: api.fetchDashboardStats,
    refetchInterval: 5000,
    ...options,
  });
}

// Activity Events
export function useActivityEvents(limit = 100, options?: Partial<UseQueryOptions<ActivityEvent[], Error>>) {
  return useQuery({
    queryKey: ['activity-events', limit],
    queryFn: () => api.fetchActivityEvents(limit),
    refetchInterval: 3000,
    ...options,
  });
}
