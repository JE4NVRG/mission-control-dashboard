import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { ActivityEvent } from '../types/index';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Play,
  Pause,
  RefreshCw,
} from 'lucide-react';
import { cn } from '../hooks/useUtils';

interface ActivityFeedProps {
  events: ActivityEvent[];
  className?: string;
  onEventClick?: (event: ActivityEvent) => void;
}

const severityColors = {
  low: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

const eventIcons = {
  task_started: Play,
  task_completed: CheckCircle,
  task_failed: XCircle,
  cron_triggered: RefreshCw,
  cron_status_changed: Pause,
  gateway_alert: AlertTriangle,
};

export function ActivityFeed({ events, className, onEventClick }: ActivityFeedProps) {
  if (events.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12 text-muted-foreground', className)}>
        <ActivityCircle className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-sm">Nenhuma atividade recente</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {events.map((event) => {
        const Icon = eventIcons[event.type];
        return (
          <div
            key={event.id}
            onClick={() => onEventClick?.(event)}
            className={cn(
              'flex gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer',
              event.severity === 'critical' && 'border-destructive/50'
            )}
          >
            <div
              className={cn(
                'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                severityColors[event.severity]
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-medium truncate">{event.title}</h4>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  {formatDistanceToNow(event.timestamp, { locale: ptBR, addSuffix: true })}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
              <div className="flex items-center gap-2 mt-2">
                <span
                  className={cn(
                    'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                    severityColors[event.severity]
                  )}
                >
                  {event.severity}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(event.timestamp, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActivityCircle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20V10" />
      <path d="M18 20V4" />
      <path d="M6 20v-4" />
    </svg>
  );
}
