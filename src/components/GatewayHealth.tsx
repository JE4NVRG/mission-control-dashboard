import { useGatewayHealth } from '../hooks/useApi';
import { cn } from '../hooks/useUtils';
import {
  Activity,
  Server,
  Cpu,
  MemoryStick,
  Wifi,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Clock,
  Zap,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface GatewayHealthProps {
  className?: string;
}

const statusConfig = {
  healthy: {
    label: 'Saudável',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-200 dark:border-green-800',
    icon: CheckCircle,
  },
  degraded: {
    label: 'Degradado',
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    icon: AlertTriangle,
  },
  unhealthy: {
    label: 'Inoperante',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    borderColor: 'border-red-200 dark:border-red-800',
    icon: AlertCircle,
  },
  unknown: {
    label: 'Desconhecido',
    color: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-100 dark:bg-gray-800/30',
    borderColor: 'border-gray-200 dark:border-gray-700',
    icon: HelpCircle,
  },
};

function formatDuration(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);

  return parts.join(' ') || '< 1m';
}

function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
  status = 'normal',
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit?: string;
  status?: 'normal' | 'warning' | 'critical';
}) {
  const statusColors = {
    normal: '',
    warning: 'text-yellow-600 dark:text-yellow-400',
    critical: 'text-red-600 dark:text-red-400',
  };

  return (
    <div className="p-4 rounded-lg bg-muted/50">
      <div className="flex items-center gap-2 text-muted-foreground mb-2">
        <Icon className="h-4 w-4" />
        <span className="text-xs">{label}</span>
      </div>
      <p className={cn('text-xl font-bold', statusColors[status])}>
        {value}
        {unit && <span className="text-sm font-normal ml-1">{unit}</span>}
      </p>
    </div>
  );
}

function ServiceStatus({
  name,
  status,
  responseTime,
  message,
}: {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
  responseTime: number;
  message?: string;
}) {
  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border">
      <div className="flex items-center gap-3">
        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', config.bgColor, config.color)}>
          <StatusIcon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-medium">{name}</p>
          {message && <p className="text-xs text-muted-foreground">{message}</p>}
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs text-muted-foreground">Tempo de resposta</p>
        <p className="text-sm font-medium">{responseTime}ms</p>
      </div>
    </div>
  );
}

export function GatewayHealth({ className }: GatewayHealthProps) {
  const { data: health, isLoading, error } = useGatewayHealth();

  if (isLoading) {
    return (
      <div className={cn('flex items-center justify-center py-12', className)}>
        <Activity className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !health) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12 text-muted-foreground', className)}>
        <AlertCircle className="h-12 w-12 mb-4" />
        <p>Erro ao carregar saúde do gateway</p>
      </div>
    );
  }

  const config = statusConfig[health.status];
  const StatusIcon = config.icon;

  const cpuStatus = health.metrics.cpuUsage > 90 ? 'critical' : health.metrics.cpuUsage > 70 ? 'warning' : 'normal';
  const memoryStatus = health.metrics.memoryUsage > 90 ? 'critical' : health.metrics.memoryUsage > 70 ? 'warning' : 'normal';
  const errorRateStatus = health.metrics.errorRate > 5 ? 'critical' : health.metrics.errorRate > 1 ? 'warning' : 'normal';

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Status */}
      <div
        className={cn(
          'p-6 rounded-lg border-2',
          config.borderColor,
          config.bgColor
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={cn('w-12 h-12 rounded-full flex items-center justify-center', config.bgColor, config.color)}>
              <StatusIcon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Gateway {config.label}</h3>
              <p className="text-sm text-muted-foreground">
                Versão {health.version} • Uptime: {formatDuration(health.uptime)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Última verificação</p>
            <p className="text-sm font-medium">
              {formatDistanceToNow(health.lastCheck, { locale: ptBR, addSuffix: true })}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={Wifi}
          label="Conexões Ativas"
          value={health.metrics.activeConnections}
        />
        <MetricCard
          icon={Zap}
          label="Requisições/min"
          value={health.metrics.requestsPerMinute}
        />
        <MetricCard
          icon={Cpu}
          label="CPU"
          value={health.metrics.cpuUsage.toFixed(1)}
          unit="%"
          status={cpuStatus as 'normal' | 'warning' | 'critical'}
        />
        <MetricCard
          icon={MemoryStick}
          label="Memória"
          value={health.metrics.memoryUsage.toFixed(1)}
          unit="%"
          status={memoryStatus as 'normal' | 'warning' | 'critical'}
        />
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          icon={AlertCircle}
          label="Taxa de Erro"
          value={health.metrics.errorRate.toFixed(2)}
          unit="%"
          status={errorRateStatus as 'normal' | 'warning' | 'critical'}
        />
        <MetricCard
          icon={Clock}
          label="Tempo Médio de Resposta"
          value={health.metrics.avgResponseTime.toFixed(0)}
          unit="ms"
        />
      </div>

      {/* Services Status */}
      {health.services.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <Server className="h-4 w-4" />
            Serviços
          </h4>
          <div className="space-y-2">
            {health.services.map((service) => (
              <ServiceStatus key={service.name} {...service} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
