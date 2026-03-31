import { useState, useMemo } from 'react';
import type { Task, TimelineItem, ActivityEvent } from '../types/index';
import {
  X,
  Clock,
  AlertCircle,
  CheckCircle,
  Play,
  RefreshCw,
  Square,
  Calendar,
  Cpu,
} from 'lucide-react';
import { cn } from '../hooks/useUtils';
import { format, formatDuration } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Timeline } from './Timeline';
import { ActivityFeed } from './ActivityFeed';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
}

const statusConfig = {
  pending: {
    label: 'Pendente',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    icon: Clock,
  },
  running: {
    label: 'Executando',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    icon: Play,
  },
  completed: {
    label: 'Concluído',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    icon: CheckCircle,
  },
  failed: {
    label: 'Falhou',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    icon: AlertCircle,
  },
  cancelled: {
    label: 'Cancelado',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    icon: Square,
  },
};

// Mock data para timeline e activity feed
function generateTimelineItems(task: Task): TimelineItem[] {
  const items: TimelineItem[] = [];
  
  if (task.startedAt) {
    items.push({
      id: 'start',
      timestamp: task.startedAt,
      type: 'start',
      title: 'Tarefa iniciada',
      description: 'Execução da tarefa começou',
    });
  }

  if (task.duration && task.startedAt) {
    const checkpointTime = new Date(task.startedAt.getTime() + task.duration / 2);
    items.push({
      id: 'checkpoint',
      timestamp: checkpointTime,
      type: 'checkpoint',
      title: 'Checkpoint',
      description: 'Processamento em andamento',
      duration: task.duration / 2,
    });
  }

  if (task.completedAt) {
    items.push({
      id: task.status === 'completed' ? 'complete' : 'error',
      timestamp: task.completedAt,
      type: task.status === 'completed' ? 'complete' : 'error',
      title: task.status === 'completed' ? 'Tarefa concluída' : 'Tarefa falhou',
      description: task.errorMessage || 'Execução finalizada',
      duration: task.duration,
    });
  }

  return items.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}

function generateActivityEvents(task: Task): ActivityEvent[] {
  const events: ActivityEvent[] = [];

  if (task.startedAt) {
    events.push({
      id: `${task.id}-started`,
      type: 'task_started',
      timestamp: task.startedAt,
      title: `Tarefa ${task.name} iniciada`,
      description: 'A execução da tarefa foi iniciada pelo scheduler',
      severity: 'low',
      relatedTaskId: task.id,
    });
  }

  if (task.completedAt) {
    events.push({
      id: `${task.id}-${task.status}`,
      type: task.status === 'completed' ? 'task_completed' : 'task_failed',
      timestamp: task.completedAt,
      title: `Tarefa ${task.status === 'completed' ? 'concluída' : 'falhou'}`,
      description: task.errorMessage || 'Execução finalizada com sucesso',
      severity: task.status === 'completed' ? 'low' : 'high',
      relatedTaskId: task.id,
    });
  }

  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function TaskModal({ task, isOpen, onClose, onRetry, onCancel }: TaskModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'activity'>('details');

  const timelineItems = useMemo(() => {
    if (!task) return [];
    return generateTimelineItems(task);
  }, [task]);

  const activityEvents = useMemo(() => {
    if (!task) return [];
    return generateActivityEvents(task);
  }, [task]);

  if (!isOpen || !task) return null;

  const StatusIcon = statusConfig[task.status].icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          'relative z-10 w-full max-w-4xl max-h-[90vh] overflow-hidden',
          'bg-background rounded-lg shadow-2xl'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                statusConfig[task.status].color
              )}
            >
              <StatusIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{task.name}</h2>
              <p className="text-sm text-muted-foreground">ID: {task.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('details')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'details'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Detalhes
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'timeline'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Timeline
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'activity'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Activity Feed
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted">
                <span className="text-sm font-medium">Status</span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium',
                    statusConfig[task.status].color
                  )}
                >
                  <StatusIcon className="h-4 w-4" />
                  {statusConfig[task.status].label}
                </span>
              </div>

              {/* Timing */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">Iniciado em</span>
                  </div>
                  <p className="text-sm font-medium">
                    {task.startedAt
                      ? format(task.startedAt, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })
                      : '-'}
                  </p>
                </div>
                <div className="p-4 rounded-lg border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">Concluído em</span>
                  </div>
                  <p className="text-sm font-medium">
                    {task.completedAt
                      ? format(task.completedAt, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })
                      : '-'}
                  </p>
                </div>
                <div className="p-4 rounded-lg border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Cpu className="h-4 w-4" />
                    <span className="text-sm">Duração</span>
                  </div>
                  <p className="text-sm font-medium">
                    {task.duration
                      ? formatDuration({ seconds: task.duration / 1000 }, { locale: ptBR })
                      : '-'}
                  </p>
                </div>
                <div className="p-4 rounded-lg border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <RefreshCw className="h-4 w-4" />
                    <span className="text-sm">Tentativas</span>
                  </div>
                  <p className="text-sm font-medium">
                    {task.retryCount} / {task.maxRetries}
                  </p>
                </div>
              </div>

              {/* Error Message */}
              {task.errorMessage && (
                <div className="p-4 rounded-lg border border-destructive/50 bg-destructive/10">
                  <div className="flex items-center gap-2 text-destructive mb-2">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Erro</span>
                  </div>
                  <p className="text-sm text-destructive/80">{task.errorMessage}</p>
                </div>
              )}

              {/* Metadata */}
              {task.metadata && Object.keys(task.metadata).length > 0 && (
                <div className="p-4 rounded-lg border">
                  <h3 className="text-sm font-medium mb-3">Metadados</h3>
                  <pre className="text-xs bg-muted p-3 rounded overflow-auto">
                    {JSON.stringify(task.metadata, null, 2)}
                  </pre>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                {task.status === 'running' && onCancel && (
                  <button
                    onClick={() => onCancel(task.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-destructive text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Square className="h-4 w-4" />
                    Cancelar
                  </button>
                )}
                {task.status === 'failed' && onRetry && (
                  <button
                    onClick={() => onRetry(task.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Retentar
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <Timeline items={timelineItems} />
          )}

          {activeTab === 'activity' && (
            <ActivityFeed events={activityEvents} />
          )}
        </div>
      </div>
    </div>
  );
}
