import type { CronJob, Task, GatewayHealth, LogEntry, DashboardStats, ActivityEvent } from '../types/index';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unexpected error' }));
    throw new ApiError(response.status, error.message || 'Request failed');
  }
  return response.json();
}

export async function fetchCronJobs(): Promise<CronJob[]> {
  const response = await fetch(`${API_BASE_URL}/api/crons`);
  return handleResponse<CronJob[]>(response);
}

export async function fetchCronJobById(id: string): Promise<CronJob> {
  const response = await fetch(`${API_BASE_URL}/api/crons/${id}`);
  return handleResponse<CronJob>(response);
}

export async function updateCronStatus(id: string, status: 'active' | 'paused' | 'disabled'): Promise<CronJob> {
  const response = await fetch(`${API_BASE_URL}/api/crons/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse<CronJob>(response);
}

export async function fetchTasks(cronId?: string, limit = 50): Promise<Task[]> {
  const url = new URL(`${API_BASE_URL}/api/tasks`);
  if (cronId) url.searchParams.set('cronId', cronId);
  url.searchParams.set('limit', limit.toString());
  
  const response = await fetch(url.toString());
  return handleResponse<Task[]>(response);
}

export async function fetchTaskById(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`);
  return handleResponse<Task>(response);
}

export async function cancelTask(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}/cancel`, {
    method: 'POST',
  });
  return handleResponse<Task>(response);
}

export async function retryTask(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}/retry`, {
    method: 'POST',
  });
  return handleResponse<Task>(response);
}

export async function fetchGatewayHealth(): Promise<GatewayHealth> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  return handleResponse<GatewayHealth>(response);
}

export async function fetchLogs(options?: {
  level?: 'debug' | 'info' | 'warn' | 'error';
  source?: string;
  limit?: number;
}): Promise<LogEntry[]> {
  const url = new URL(`${API_BASE_URL}/api/logs`);
  if (options?.level) url.searchParams.set('level', options.level);
  if (options?.source) url.searchParams.set('source', options.source);
  if (options?.limit) url.searchParams.set('limit', options.limit.toString());
  
  const response = await fetch(url.toString());
  return handleResponse<LogEntry[]>(response);
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/stats`);
  return handleResponse<DashboardStats>(response);
}

export async function fetchActivityEvents(limit = 100): Promise<ActivityEvent[]> {
  const url = new URL(`${API_BASE_URL}/api/activity`);
  url.searchParams.set('limit', limit.toString());
  
  const response = await fetch(url.toString());
  return handleResponse<ActivityEvent[]>(response);
}

export { ApiError };
