import { format, formatDuration } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { TimelineItem } from '../types/index';
import { cn } from '../hooks/useUtils';
import { CheckCircle, Clock, AlertCircle, Play, Flag } from 'lucide-react';

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const typeConfig = {
  start: {
    icon: Play,
    color: 'bg-blue-500',
    lineColor: 'bg-blue-200 dark:bg-blue-800',
  },
  progress: {
    icon: Clock,
    color: 'bg-gray-400',
    lineColor: 'bg-gray-200 dark:bg-gray-700',
  },
  checkpoint: {
    icon: Flag,
    color: 'bg-purple-500',
    lineColor: 'bg-purple-200 dark:bg-purple-800',
  },
  complete: {
    icon: CheckCircle,
    color: 'bg-green-500',
    lineColor: 'bg-green-200 dark:bg-green-800',
  },
  error: {
    icon: AlertCircle,
    color: 'bg-red-500',
    lineColor: 'bg-red-200 dark:bg-red-800',
  },
};

export function Timeline({ items, className }: TimelineProps) {
  if (items.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12 text-muted-foreground', className)}>
        <Clock className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-sm">Nenhum item na timeline</p>
      </div>
    );
  }

  return (
    <div className={cn('relative space-y-0', className)}>
      {items.map((item, index) => {
        const config = typeConfig[item.type];
        const Icon = config.icon;
        const isLast = index === items.length - 1;

        return (
          <div key={item.id} className="relative flex gap-4">
            {/* Line */}
            {!isLast && (
              <div
                className={cn(
                  'absolute left-4 top-8 w-0.5 -ml-px',
                  config.lineColor,
                  'h-full min-h-[60px]'
                )}
              />
            )}

            {/* Icon */}
            <div
              className={cn(
                'relative z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                config.color,
                'text-white'
              )}
            >
              <Icon className="h-4 w-4" />
            </div>

            {/* Content */}
            <div className="flex-1 pb-8">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-medium">{item.title}</h4>
                <span className="text-xs text-muted-foreground">
                  {format(item.timestamp, 'HH:mm:ss', { locale: ptBR })}
                </span>
              </div>
              {item.description && (
                <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
              )}
              {item.duration && (
                <div className="mt-2">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-muted text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    Duração: {formatDuration({ seconds: item.duration / 1000 }, { locale: ptBR })}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
