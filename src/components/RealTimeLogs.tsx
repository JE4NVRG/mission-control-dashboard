import { useState, useRef, useEffect } from 'react';
import type { LogEntry } from '../types/index';
import { useLogs } from '../hooks/useApi';
import { webSocketService } from '../services/websocket';
import { cn } from '../hooks/useUtils';
import { Terminal, Filter, Download, Trash2, Pause, Play } from 'lucide-react';

interface RealTimeLogsProps {
  className?: string;
  maxLines?: number;
}

// Hook local para logs em tempo real
function useRealTimeLogs(onLog: (log: LogEntry) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = webSocketService.subscribeToLogs(onLog);
    return unsubscribe;
  }, [onLog, enabled]);
}

const levelColors = {
  debug: 'text-gray-500 dark:text-gray-400',
  info: 'text-blue-600 dark:text-blue-400',
  warn: 'text-yellow-600 dark:text-yellow-400',
  error: 'text-red-600 dark:text-red-400',
};

const levelBgColors = {
  debug: 'bg-gray-100 dark:bg-gray-800',
  info: 'bg-blue-100 dark:bg-blue-900/30',
  warn: 'bg-yellow-100 dark:bg-yellow-900/30',
  error: 'bg-red-100 dark:bg-red-900/30',
};

export function RealTimeLogs({ className, maxLines = 500 }: RealTimeLogsProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const [localLogs, setLocalLogs] = useState<LogEntry[]>([]);

  const { data: initialLogs } = useLogs({ limit: 100 });

  // Initialize with fetched logs
  useEffect(() => {
    if (initialLogs && localLogs.length === 0) {
      setLocalLogs(initialLogs);
    }
  }, [initialLogs, localLogs.length]);

  // Handle real-time log updates
  useRealTimeLogs(
    (newLog: LogEntry) => {
      if (!isPaused) {
        setLocalLogs((prev) => {
          const updated = [...prev, newLog].slice(-maxLines);
          return updated;
        });
      }
    },
    !isPaused
  );

  // Auto-scroll to bottom
  useEffect(() => {
    if (logsContainerRef.current && !isPaused) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [localLogs, isPaused]);

  const filteredLogs = localLogs.filter((log) => {
    const matchesLevel = filterLevel === 'all' || log.level === filterLevel;
    const matchesSearch =
      searchTerm === '' ||
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.source.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const handleClear = () => {
    setLocalLogs([]);
  };

  const handleExport = () => {
    const content = filteredLogs
      .map((log) => `[${log.timestamp.toISOString()}] [${log.level.toUpperCase()}] ${log.source}: ${log.message}`)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${new Date().toISOString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn('flex flex-col h-full bg-muted/30 rounded-lg border', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b bg-card">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-muted-foreground" />
          <span className="font-medium">Logs em Tempo Real</span>
          <span className="text-xs text-muted-foreground">({filteredLogs.length} linhas)</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title={isPaused ? 'Retomar' : 'Pausar'}
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            onClick={handleExport}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title="Exportar"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            onClick={handleClear}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title="Limpar"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 p-3 border-b bg-card">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="text-sm border rounded-md px-2 py-1 bg-background"
          >
            <option value="all">Todos os níveis</option>
            <option value="debug">Debug</option>
            <option value="info">Info</option>
            <option value="warn">Warn</option>
            <option value="error">Error</option>
          </select>
        </div>
        <input
          type="text"
          placeholder="Buscar logs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 text-sm border rounded-md px-3 py-1 bg-background"
        />
      </div>

      {/* Logs */}
      <div
        ref={logsContainerRef}
        className="flex-1 overflow-y-auto font-mono text-sm p-3 space-y-1"
      >
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Terminal className="h-12 w-12 mb-4 opacity-50" />
            <p>Nenhum log encontrado</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className={cn(
                'flex items-start gap-2 p-2 rounded hover:bg-muted/50 transition-colors',
                levelBgColors[log.level]
              )}
            >
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {log.timestamp.toLocaleTimeString('pt-BR')}
              </span>
              <span
                className={cn('text-xs font-bold uppercase w-12 text-center', levelColors[log.level])}
              >
                {log.level}
              </span>
              <span className="text-xs font-medium text-muted-foreground w-24 truncate">
                {log.source}
              </span>
              <span className="flex-1 break-all">{log.message}</span>
            </div>
          ))
        )}
      </div>

      {/* Paused indicator */}
      {isPaused && (
        <div className="absolute bottom-4 right-4 px-4 py-2 bg-destructive text-destructive-foreground rounded-full text-sm font-medium shadow-lg">
          Logs pausados
        </div>
      )}
    </div>
  );
}
