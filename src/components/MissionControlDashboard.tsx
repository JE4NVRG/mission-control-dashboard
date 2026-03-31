import { useState } from 'react';
import type { Task } from '../types/index';
import { useDashboardStats, useTasks, useCancelTask, useRetryTask } from '../hooks/useApi';
import { useWebSocket } from '../hooks/useWebSocket';
import { cn } from '../hooks/useUtils';
import {
  LayoutDashboard,
  Calendar,
  Terminal,
  Activity,
  BarChart3,
  RefreshCw,
  CheckCircle,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { CronStatusPanel } from './CronStatusPanel';
import { RealTimeLogs } from './RealTimeLogs';
import { GatewayHealth } from './GatewayHealth';
import { ActivityFeed } from './ActivityFeed';
import { TaskModal } from './TaskModal';
import { MissionControlTab } from './MissionControlTab';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface MissionControlDashboardProps {
  className?: string;
}

type Tab = 'overview' | 'mission-control' | 'crons' | 'logs' | 'health' | 'activity';

// Mock data para demonstração do gráfico
const generateMockChartData = () => {
  const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
  return hours.map((hour) => ({
    hour,
    executions: Math.floor(Math.random() * 100) + 50,
    failures: Math.floor(Math.random() * 10),
  }));
};

export function MissionControlDashboard({ className }: MissionControlDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: recentTasks } = useTasks(undefined, 10);
  const cancelTask = useCancelTask();
  const retryTask = useRetryTask();
  
  // WebSocket connection
  const { isConnected } = useWebSocket({ autoConnect: true });

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleRetryTask = (taskId: string) => {
    retryTask.mutate(taskId);
    setIsModalOpen(false);
  };

  const handleCancelTask = (taskId: string) => {
    cancelTask.mutate(taskId);
    setIsModalOpen(false);
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'mission-control', label: 'Mission Control', icon: Activity },
    { id: 'crons', label: 'Cron Jobs', icon: Calendar },
    { id: 'logs', label: 'Logs', icon: Terminal },
    { id: 'health', label: 'Saúde', icon: Activity },
    { id: 'activity', label: 'Atividade', icon: BarChart3 },
  ];

  const StatCard = ({
    title,
    value,
    icon: Icon,
    trend,
    color,
  }: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    trend?: string;
    color: string;
  }) => (
    <div className="p-6 rounded-lg border bg-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {trend && (
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              {trend}
            </p>
          )}
        </div>
        <div className={cn('w-12 h-12 rounded-full flex items-center justify-center', color)}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );

  return (
    <div className={cn('min-h-screen bg-background', className)}>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <LayoutDashboard className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">Mission Control</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <div
                className={cn(
                  'w-2 h-2 rounded-full',
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                )}
              />
              <span className="text-muted-foreground">
                {isConnected ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="border-b bg-muted/30">
        <div className="container flex gap-1 px-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2',
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="container p-4">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            {statsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Cron Jobs"
                  value={stats?.totalCrons ?? 0}
                  icon={Calendar}
                  color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                />
                <StatCard
                  title="Crons Ativos"
                  value={stats?.activeCrons ?? 0}
                  icon={CheckCircle}
                  color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                />
                <StatCard
                  title="Tarefas Hoje"
                  value={stats?.totalTasksToday ?? 0}
                  icon={Clock}
                  trend="+12% vs ontem"
                  color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                />
                <StatCard
                  title="Taxa de Sucesso"
                  value={`${stats?.successRate ?? 0}%`}
                  icon={TrendingUp}
                  color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                />
              </div>
            )}

            {/* Chart */}
            <div className="p-6 rounded-lg border bg-card">
              <h3 className="text-lg font-semibold mb-4">Execuções por Hora</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={generateMockChartData()}>
                    <defs>
                      <linearGradient id="colorExecutions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="executions"
                      stroke="hsl(var(--primary))"
                      fillOpacity={1}
                      fill="url(#colorExecutions)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Tasks */}
            <div className="p-6 rounded-lg border bg-card">
              <h3 className="text-lg font-semibold mb-4">Tarefas Recentes</h3>
              <div className="space-y-2">
                {recentTasks && recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-muted cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-2 h-2 rounded-full',
                            task.status === 'completed' && 'bg-green-500',
                            task.status === 'running' && 'bg-blue-500',
                            task.status === 'failed' && 'bg-red-500',
                            task.status === 'pending' && 'bg-gray-500',
                            task.status === 'cancelled' && 'bg-orange-500'
                          )}
                        />
                        <div>
                          <p className="text-sm font-medium">{task.name}</p>
                          <p className="text-xs text-muted-foreground">ID: {task.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-muted-foreground">
                          {task.duration ? `${(task.duration / 1000).toFixed(2)}s` : '-'}
                        </span>
                        <span
                          className={cn(
                            'px-2 py-1 rounded-full text-xs font-medium capitalize',
                            task.status === 'completed' && 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                            task.status === 'running' && 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
                            task.status === 'failed' && 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
                            task.status === 'pending' && 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
                            task.status === 'cancelled' && 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                          )}
                        >
                          {task.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma tarefa recente</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mission-control' && (
          <MissionControlTab onTaskClick={handleTaskClick} />
        )}

        {activeTab === 'crons' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Cron Jobs</h2>
            <CronStatusPanel onCronClick={(cron) => console.log('Cron clicked:', cron)} />
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="h-[calc(100vh-250px)]">
            <RealTimeLogs />
          </div>
        )}

        {activeTab === 'health' && (
          <div className="max-w-4xl">
            <h2 className="text-2xl font-bold mb-4">Saúde do Gateway</h2>
            <GatewayHealth />
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="max-w-4xl">
            <h2 className="text-2xl font-bold mb-4">Feed de Atividade</h2>
            <ActivityFeed events={[]} />
          </div>
        )}
      </main>

      {/* Task Modal */}
      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        onRetry={handleRetryTask}
        onCancel={handleCancelTask}
      />
    </div>
  );
}
