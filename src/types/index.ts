export type CronStatus = 'active' | 'paused' | 'error' | 'disabled';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type GatewayStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

export interface CronJob {
  id: string;
  name: string;
  schedule: string;
  status: CronStatus;
  lastRun?: Date;
  nextRun?: Date;
  lastDuration?: number;
  successRate: number;
  totalRuns: number;
  failedRuns: number;
}

export interface Task {
  id: string;
  cronId: string;
  name: string;
  status: TaskStatus;
  startedAt?: Date;
  completedAt?: Date;
  duration?: number;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
  metadata?: Record<string, unknown>;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  message: string;
  source: string;
  taskId?: string;
  cronId?: string;
  metadata?: Record<string, unknown>;
}

export interface GatewayHealth {
  status: GatewayStatus;
  uptime: number;
  version: string;
  lastCheck: Date;
  services: ServiceHealth[];
  metrics: GatewayMetrics;
}

export interface ServiceHealth {
  name: string;
  status: GatewayStatus;
  responseTime: number;
  lastCheck: Date;
  message?: string;
}

export interface GatewayMetrics {
  activeConnections: number;
  requestsPerMinute: number;
  errorRate: number;
  avgResponseTime: number;
  cpuUsage: number;
  memoryUsage: number;
}

export interface ActivityEvent {
  id: string;
  type: 'task_started' | 'task_completed' | 'task_failed' | 'cron_triggered' | 'cron_status_changed' | 'gateway_alert';
  timestamp: Date;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  relatedTaskId?: string;
  relatedCronId?: string;
}

export interface TimelineItem {
  id: string;
  timestamp: Date;
  type: 'start' | 'progress' | 'checkpoint' | 'complete' | 'error';
  title: string;
  description?: string;
  duration?: number;
}

export interface DashboardStats {
  totalCrons: number;
  activeCrons: number;
  totalTasksToday: number;
  successRate: number;
  avgExecutionTime: number;
  failedTasksToday: number;
  gatewayStatus: GatewayStatus;
}

export interface WebSocketMessage {
  type: 'log' | 'task_update' | 'cron_update' | 'health_update' | 'activity';
  payload: unknown;
  timestamp: Date;
}
