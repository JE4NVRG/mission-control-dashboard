import { io, type Socket } from 'socket.io-client';
import type { WebSocketMessage, LogEntry, Task, CronJob, GatewayHealth, ActivityEvent } from '../types/index';

type WebSocketEventHandler<T> = (data: T) => void;

class WebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private eventHandlers: Map<string, Set<WebSocketEventHandler<unknown>>> = new Map();
  private isConnecting = false;
  private shouldReconnect = true;

  connect(url: string) {
    if (this.socket || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    const socketUrl = url || import.meta.env.VITE_WS_URL || 'http://localhost:4000';

    this.socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: false,
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('[WebSocket] Connected to server');
      this.reconnectAttempts = 0;
      this.isConnecting = false;
      this.emit('connect', { connected: true });
    });

    this.socket.on('disconnect', (reason) => {
      console.log(`[WebSocket] Disconnected: ${reason}`);
      this.isConnecting = false;
      this.emit('disconnect', { reason });

      if (this.shouldReconnect && reason !== 'io client disconnect') {
        this.handleReconnect(socketUrl);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
      this.isConnecting = false;
      this.emit('error', { error });
    });

    // Real-time events
    this.socket.on('log', (data: LogEntry) => {
      this.emit('log', data);
    });

    this.socket.on('task_update', (data: Task) => {
      this.emit('task_update', data);
    });

    this.socket.on('cron_update', (data: CronJob) => {
      this.emit('cron_update', data);
    });

    this.socket.on('health_update', (data: GatewayHealth) => {
      this.emit('health_update', data);
    });

    this.socket.on('activity', (data: ActivityEvent) => {
      this.emit('activity', data);
    });

    this.socket.on('message', (data: WebSocketMessage) => {
      this.emit('message', data);
    });
  }

  private handleReconnect(url: string) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached', { attempts: this.reconnectAttempts });
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`[WebSocket] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      if (!this.socket) {
        this.connect(url);
      }
    }, delay);
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.eventHandlers.clear();
  }

  on<T>(event: string, handler: WebSocketEventHandler<T>) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler as WebSocketEventHandler<unknown>);

    return () => this.off(event, handler);
  }

  off<T>(event: string, handler: WebSocketEventHandler<T>) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler as WebSocketEventHandler<unknown>);
    }
  }

  private emit(event: string, data: unknown) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  subscribeToLogs(handler: WebSocketEventHandler<LogEntry>) {
    return this.on('log', handler);
  }

  subscribeToTaskUpdates(handler: WebSocketEventHandler<Task>) {
    return this.on('task_update', handler);
  }

  subscribeToCronUpdates(handler: WebSocketEventHandler<CronJob>) {
    return this.on('cron_update', handler);
  }

  subscribeToHealthUpdates(handler: WebSocketEventHandler<GatewayHealth>) {
    return this.on('health_update', handler);
  }

  subscribeToActivity(handler: WebSocketEventHandler<ActivityEvent>) {
    return this.on('activity', handler);
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

export const webSocketService = new WebSocketService();
export { WebSocketService };
