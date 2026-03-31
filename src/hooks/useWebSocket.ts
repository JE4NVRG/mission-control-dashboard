import { useEffect, useState, useCallback } from 'react';
import { webSocketService } from '../services/websocket';
import type { LogEntry, Task, CronJob, GatewayHealth, ActivityEvent } from '../types/index';

interface UseWebSocketOptions {
  autoConnect?: boolean;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { autoConnect = true } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (autoConnect) {
      const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:4000';
      webSocketService.connect(wsUrl);
    }

    return () => {
      if (!autoConnect) {
        webSocketService.disconnect();
      }
    };
  }, [autoConnect]);

  useEffect(() => {
    const handleConnect = () => {
      setIsConnected(true);
      setError(null);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleError = ({ error }: { error: Error }) => {
      setError(error);
    };

    webSocketService.on('connect', handleConnect);
    webSocketService.on('disconnect', handleDisconnect);
    webSocketService.on('error', handleError);

    return () => {
      webSocketService.off('connect', handleConnect);
      webSocketService.off('disconnect', handleDisconnect);
      webSocketService.off('error', handleError);
    };
  }, []);

  const disconnect = useCallback(() => {
    webSocketService.disconnect();
    setIsConnected(false);
  }, []);

  const connect = useCallback(() => {
    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:4000';
    webSocketService.connect(wsUrl);
    setIsConnected(true);
  }, []);

  return { isConnected, error, connect, disconnect };
}

export function useRealTimeLogs(onLog: (log: LogEntry) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = webSocketService.subscribeToLogs(onLog);
    return unsubscribe;
  }, [onLog, enabled]);
}

export function useRealTimeTaskUpdates(onUpdate: (task: Task) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = webSocketService.subscribeToTaskUpdates(onUpdate);
    return unsubscribe;
  }, [onUpdate, enabled]);
}

export function useRealTimeCronUpdates(onUpdate: (cron: CronJob) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = webSocketService.subscribeToCronUpdates(onUpdate);
    return unsubscribe;
  }, [onUpdate, enabled]);
}

export function useRealTimeHealthUpdates(onUpdate: (health: GatewayHealth) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = webSocketService.subscribeToHealthUpdates(onUpdate);
    return unsubscribe;
  }, [onUpdate, enabled]);
}

export function useRealTimeActivity(onActivity: (event: ActivityEvent) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = webSocketService.subscribeToActivity(onActivity);
    return unsubscribe;
  }, [onActivity, enabled]);
}
