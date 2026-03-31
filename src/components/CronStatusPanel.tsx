import type { CronJob } from '../types/index';
import { useCronJobs, useUpdateCronStatus } from '../hooks/useApi';
import { cn } from '../hooks/useUtils';
import {
  Clock,
  Play,
  Pause,
  PowerOff,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface CronStatusPanelProps {
  onCronClick?: (cron: CronJob) => void;
  className?: string;
}

const statusConfig = {
  active: {
    label: 'Ativo',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-200 dark:border-green-800',
    icon: Play,
  },
  paused: {
    label: 'Pausado',
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    icon: Pause,
  },
  error: {
    label: 'Erro',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    borderColor: 'border-red-200 dark:border-red-800',
    icon: AlertCircle,
  },
  disabled: {
    label: 'Desativado',
    color: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-100 dark:bg-gray-800/30',
    borderColor: 'border-gray-200 dark:border-gray-700',
    icon: PowerOff,
  },
};

export function CronStatusPanel({ onCronClick, className }: CronStatusPanelProps) {
  const { data: crons, isLoading, error } = useCronJobs();
  const updateStatus = useUpdateCronStatus();

  const handleStatusChange = (e: React.MouseEvent, cronId: string, newStatus: 'active' | 'paused' | 'disabled') => {
    e.stopPropagation();
    updateStatus.mutate({ id: cronId, status: newStatus });
  };

  if (isLoading) {
    return (
      <div className={cn('flex items-center justify-center py-12', className)}>
        <Clock className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12 text-muted-foreground', className)}>
        <AlertCircle className="h-12 w-12 mb-4" />
        <p>Erro ao carregar cron jobs</p>
      </div>
    );
  }

  if (!crons || crons.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12 text-muted-foreground', className)}>
        <Calendar className="h-12 w-12 mb-4 opacity-50" />
        <p>Nenhum cron job encontrado</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {crons.map((cron) => {
        const config = statusConfig[cron.status];
        const StatusIcon = config.icon;

        return (
          <div
            key={cron.id}
            onClick={() => onCronClick?.(cron)}
            className={cn(
              'p-4 rounded-lg border bg-card hover:bg-accent/50 transition-all cursor-pointer',
              'hover:shadow-md'
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center',
                      config.bgColor,
                      config.color
                    )}
                  >
                    <StatusIcon className="h-4 w-4" />
                  </div>
                  <h3 className="font-semibold truncate">{cron.name}</h3>
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-medium',
                      config.bgColor,
                      config.color
                    )}
                  >
                    {config.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="truncate">{cron.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4" />
                    <span>{cron.successRate.toFixed(1)}% sucesso</span>
                  </div>
                  {cron.nextRun && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Próxima: {formatDistanceToNow(cron.nextRun, { locale: ptBR, addSuffix: true })}</span>
                    </div>
                  )}
                  {cron.lastRun && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4" />
                      <span>Última: {format(cron.lastRun, 'dd/MM HH:mm', { locale: ptBR })}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {cron.status === 'active' && (
                  <button
                    onClick={(e) => handleStatusChange(e, cron.id, 'paused')}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                    title="Pausar"
                  >
                    <Pause className="h-4 w-4" />
                  </button>
                )}
                {cron.status === 'paused' && (
                  <button
                    onClick={(e) => handleStatusChange(e, cron.id, 'active')}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                    title="Ativar"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                )}
                {cron.status !== 'disabled' && (
                  <button
                    onClick={(e) => handleStatusChange(e, cron.id, 'disabled')}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                    title="Desativar"
                  >
                    <PowerOff className="h-4 w-4" />
                  </button>
                )}
                {cron.status === 'disabled' && (
                  <button
                    onClick={(e) => handleStatusChange(e, cron.id, 'active')}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                    title="Reativar"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 mt-4 pt-4 border-t">
              <div>
                <p className="text-xs text-muted-foreground">Total execuções</p>
                <p className="text-lg font-semibold">{cron.totalRuns}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Falhas</p>
                <p className="text-lg font-semibold text-red-600 dark:text-red-400">{cron.failedRuns}</p>
              </div>
              {cron.lastDuration && (
                <div>
                  <p className="text-xs text-muted-foreground">Última duração</p>
                  <p className="text-lg font-semibold">{(cron.lastDuration / 1000).toFixed(2)}s</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
