import { useState, useEffect, useRef } from 'react';
import type { Task, LogEntry } from '../types/index';
import { useCronJobs, useTasks, useGatewayHealth, useActivityEvents } from '../hooks/useApi';
import { webSocketService } from '../services/websocket';
import { cn } from '../hooks/useUtils';
import {
  Clock, Play, Pause, PowerOff, AlertCircle, CheckCircle, TrendingUp,
  Terminal, Activity, Server, Cpu, MemoryStick, Wifi, Zap,
  Calendar, RefreshCw, Trash2, ChevronRight, ChevronDown,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MissionControlTabProps {
  onTaskClick?: (task: Task) => void;
  className?: string;
}

const cronStatusConfig = {
  active: { label: 'Ativo', color: 'text-green-600', bgColor: 'bg-green-100', icon: Play },
  paused: { label: 'Pausado', color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: Pause },
  error: { label: 'Erro', color: 'text-red-600', bgColor: 'bg-red-100', icon: AlertCircle },
  disabled: { label: 'Desativado', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: PowerOff },
};

const gatewayStatusConfig = {
  healthy: { label: 'Saudável', color: 'text-green-600', bgColor: 'bg-green-100', icon: CheckCircle },
  degraded: { label: 'Degradado', color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: AlertCircle },
  unhealthy: { label: 'Inoperante', color: 'text-red-600', bgColor: 'bg-red-100', icon: AlertCircle },
  unknown: { label: 'Desconhecido', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: Activity },
};

const logLevelColors = {
  debug: 'text-gray-500', info: 'text-blue-600', warn: 'text-yellow-600', error: 'text-red-600',
};

const logLevelBgColors = {
  debug: 'bg-gray-50', info: 'bg-blue-50', warn: 'bg-yellow-50', error: 'bg-red-50',
};

function useRealTimeLogs(onLog: (log: LogEntry) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    return webSocketService.subscribeToLogs(onLog);
  }, [onLog, enabled]);
}

export function MissionControlTab({ className }: MissionControlTabProps) {
  const [selectedCron, setSelectedCron] = useState<string | null>(null);
  const [isLogsPaused, setIsLogsPaused] = useState(false);
  const [logFilter, setLogFilter] = useState<string>('all');
  const [localLogs, setLocalLogs] = useState<LogEntry[]>([]);
  const [expandedSections, setExpandedSections] = useState({ crons: true, logs: true, health: true });
  const logsContainerRef = useRef<HTMLDivElement>(null);

  const { data: crons, isLoading: cronsLoading } = useCronJobs();
  useTasks(selectedCron || undefined, 10);
  const { data: health, isLoading: healthLoading } = useGatewayHealth();
  const { data: activityEvents } = useActivityEvents(20);

  useEffect(() => {
    if (activityEvents && localLogs.length === 0) {
      const initialLogs: LogEntry[] = activityEvents.map((event) => ({
        id: event.id,
        timestamp: event.timestamp,
        level: event.severity === 'critical' || event.severity === 'high' ? 'error' : event.severity === 'medium' ? 'warn' : 'info',
        message: event.description,
        source: event.type,
      }));
      setLocalLogs(initialLogs.slice(-50));
    }
  }, [activityEvents, localLogs.length]);

  useRealTimeLogs((newLog: LogEntry) => {
    if (!isLogsPaused) setLocalLogs((prev) => [...prev, newLog].slice(-100));
  }, !isLogsPaused);

  useEffect(() => {
    if (logsContainerRef.current && !isLogsPaused) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [localLogs, isLogsPaused]);

  const filteredLogs = localLogs.filter((log) => logFilter === 'all' || log.level === logFilter);
  const toggleSection = (section: keyof typeof expandedSections) => setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  const handleClearLogs = () => setLocalLogs([]);

  const activeCrons = crons?.filter(c => c.status === 'active').length || 0;
  const totalRuns = crons?.reduce((acc, c) => acc + c.totalRuns, 0) || 0;
  const failedRuns = crons?.reduce((acc, c) => acc + c.failedRuns, 0) || 0;
  const successRate = totalRuns > 0 ? ((totalRuns - failedRuns) / totalRuns * 100).toFixed(1) : '0';

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 text-muted-foreground mb-1"><Clock className="h-4 w-4" /><span className="text-xs">Total Crons</span></div>
          <p className="text-2xl font-bold">{crons?.length || 0}</p>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 text-muted-foreground mb-1"><Play className="h-4 w-4" /><span className="text-xs">Ativos</span></div>
          <p className="text-2xl font-bold text-green-600">{activeCrons}</p>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 text-muted-foreground mb-1"><TrendingUp className="h-4 w-4" /><span className="text-xs">Taxa Sucesso</span></div>
          <p className="text-2xl font-bold">{successRate}%</p>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 text-muted-foreground mb-1"><Activity className="h-4 w-4" /><span className="text-xs">Gateway</span></div>
          <p className="text-2xl font-bold">{health ? <span className={gatewayStatusConfig[health.status].color}>{gatewayStatusConfig[health.status].label}</span> : '-'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Cron Jobs Section */}
        <div className="rounded-lg border bg-card overflow-hidden">
          <button onClick={() => toggleSection('crons')} className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Status dos Cron Jobs</h2>
            </div>
            {expandedSections.crons ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>

          {expandedSections.crons && (
            <div className="p-4 max-h-96 overflow-y-auto">
              {cronsLoading ? (
                <div className="flex items-center justify-center py-8"><RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : !crons || crons.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground"><Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" /><p>Nenhum cron job encontrado</p></div>
              ) : (
                <div className="space-y-3">
                  {crons.map((cron) => {
                    const config = cronStatusConfig[cron.status];
                    const StatusIcon = config.icon;
                    const isSelected = selectedCron === cron.id;
                    return (
                      <div key={cron.id} onClick={() => setSelectedCron(isSelected ? null : cron.id)} className={cn('p-3 rounded-lg border cursor-pointer transition-all', isSelected ? 'border-primary bg-primary/5' : 'hover:bg-accent/50')}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', config.bgColor, config.color)}><StatusIcon className="h-4 w-4" /></div>
                            <div>
                              <h3 className="font-medium text-sm">{cron.name}</h3>
                              <p className="text-xs text-muted-foreground">{cron.schedule}</p>
                            </div>
                          </div>
                          <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', config.bgColor, config.color)}>{config.label}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{cron.successRate.toFixed(0)}% sucesso</span>
                          <span>{cron.totalRuns} execs</span>
                          {cron.nextRun && <span>Prox: {formatDistanceToNow(cron.nextRun, { locale: ptBR, addSuffix: true })}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Real-time Logs Section */}
        <div className="rounded-lg border bg-card overflow-hidden flex flex-col">
          <button onClick={() => toggleSection('logs')} className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Logs em Tempo Real</h2>
              <span className="text-sm text-muted-foreground">({filteredLogs.length})</span>
            </div>
            <div className="flex items-center gap-2">
              {isLogsPaused && <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-full">Pausado</span>}
              {expandedSections.logs ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </div>
          </button>

          {expandedSections.logs && (
            <>
              <div className="flex items-center gap-2 p-2 border-b bg-muted/20">
                <select value={logFilter} onChange={(e) => setLogFilter(e.target.value)} className="text-xs border rounded px-2 py-1 bg-background">
                  <option value="all">Todos</option>
                  <option value="debug">Debug</option>
                  <option value="info">Info</option>
                  <option value="warn">Warn</option>
                  <option value="error">Error</option>
                </select>
                <button onClick={() => setIsLogsPaused(!isLogsPaused)} className="p-1.5 rounded hover:bg-muted" title={isLogsPaused ? 'Retomar' : 'Pausar'}>
                  {isLogsPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button onClick={handleClearLogs} className="p-1.5 rounded hover:bg-muted" title="Limpar"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
              <div ref={logsContainerRef} className="flex-1 max-h-80 overflow-y-auto font-mono text-xs p-2 space-y-1">
                {filteredLogs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground"><Terminal className="h-8 w-8 mx-auto mb-2 opacity-50" /><p>Nenhum log</p></div>
                ) : (
                  filteredLogs.map((log) => (
                    <div key={log.id} className={cn('flex items-start gap-2 p-1.5 rounded', logLevelBgColors[log.level])}>
                      <span className="text-muted-foreground whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString('pt-BR')}</span>
                      <span className={cn('font-bold uppercase w-10 text-center', logLevelColors[log.level])}>{log.level}</span>
                      <span className="text-muted-foreground w-20 truncate">{log.source}</span>
                      <span className="flex-1 break-all">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Gateway Health Section */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <button onClick={() => toggleSection('health')} className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-colors">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Saude do Gateway</h2>
          </div>
          {expandedSections.health ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>

        {expandedSections.health && (
          <div className="p-4">
            {healthLoading || !health ? (
              <div className="flex items-center justify-center py-8"><RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : (
              <div className="space-y-4">
                <div className={cn('p-4 rounded-lg border-2 flex items-center justify-between', gatewayStatusConfig[health.status].bgColor, gatewayStatusConfig[health.status].color.replace('text-', 'border-'))}>
                  <div className="flex items-center gap-3">
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center bg-white/50')}>
                      {(() => { const Icon = gatewayStatusConfig[health.status].icon; return <Icon className="h-5 w-5" />; })()}
                    </div>
                    <div>
                      <h3 className="font-semibold">Gateway {gatewayStatusConfig[health.status].label}</h3>
                      <p className="text-sm opacity-80">Versao {health.version} • Uptime: {Math.floor(health.uptime / 3600)}h</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-1 text-muted-foreground mb-1"><Wifi className="h-3.5 w-3.5" /><span className="text-xs">Conexoes</span></div>
                    <p className="text-lg font-bold">{health.metrics.activeConnections}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-1 text-muted-foreground mb-1"><Zap className="h-3.5 w-3.5" /><span className="text-xs">Req/min</span></div>
                    <p className="text-lg font-bold">{health.metrics.requestsPerMinute}</p>
                  </div>
                  <div className={cn('p-3 rounded-lg', health.metrics.cpuUsage > 70 ? 'bg-red-50' : 'bg-muted/50')}>
                    <div className="flex items-center gap-1 text-muted-foreground mb-1"><Cpu className="h-3.5 w-3.5" /><span className="text-xs">CPU</span></div>
                    <p className={cn('text-lg font-bold', health.metrics.cpuUsage > 70 ? 'text-red-600' : '')}>{health.metrics.cpuUsage.toFixed(1)}%</p>
                  </div>
                  <div className={cn('p-3 rounded-lg', health.metrics.memoryUsage > 70 ? 'bg-red-50' : 'bg-muted/50')}>
                    <div className="flex items-center gap-1 text-muted-foreground mb-1"><MemoryStick className="h-3.5 w-3.5" /><span className="text-xs">Memoria</span></div>
                    <p className={cn('text-lg font-bold', health.metrics.memoryUsage > 70 ? 'text-red-600' : '')}>{health.metrics.memoryUsage.toFixed(1)}%</p>
                  </div>
                </div>

                {health.services.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-2"><Server className="h-4 w-4" />Servicos</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {health.services.map((service) => (
                        <div key={service.name} className="flex items-center justify-between p-2 rounded-lg border">
                          <div className="flex items-center gap-2">
                            <div className={cn('w-2 h-2 rounded-full', service.status === 'healthy' ? 'bg-green-500' : service.status === 'degraded' ? 'bg-yellow-500' : 'bg-red-500')} />
                            <span className="text-sm">{service.name}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{service.responseTime}ms</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
