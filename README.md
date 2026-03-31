# Mission Control Dashboard

Dashboard de monitoramento em tempo real para Cron Jobs e Gateway Health.

## 🚀 Tecnologias

- **React 18** com TypeScript
- **Vite** para build e dev server
- **Tailwind CSS** para estilização
- **React Query (TanStack Query)** para gerenciamento de estado do servidor
- **Socket.io-client** para atualizações em tempo real via WebSocket
- **Recharts** para visualização de dados e gráficos
- **date-fns** para manipulação de datas

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn

## 🛠️ Instalação

1. Clone o repositório e instale as dependências:

```bash
npm install
```

2. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env
```

3. Ajuste as variáveis de ambiente conforme necessário:

```env
VITE_API_BASE_URL=http://localhost:4000
VITE_WS_URL=http://localhost:4000
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:3000`

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes React
│   ├── MissionControlDashboard.tsx   # Componente principal
│   ├── CronStatusPanel.tsx           # Painel de status dos crons
│   ├── RealTimeLogs.tsx              # Logs em tempo real
│   ├── GatewayHealth.tsx             # Saúde do gateway
│   ├── TaskModal.tsx                 # Modal de detalhes da tarefa
│   ├── ActivityFeed.tsx              # Feed de atividades
│   └── Timeline.tsx                  # Componente de timeline
├── hooks/               # Hooks customizados
│   ├── useApi.ts        # Hooks do React Query para API
│   ├── useWebSocket.ts  # Hooks para WebSocket
│   └── useUtils.ts      # Hooks utilitários
├── services/            # Serviços de API e WebSocket
│   ├── api.ts           # Cliente de API REST
│   └── websocket.ts     # Serviço WebSocket
├── types/               # Tipos TypeScript
│   └── index.ts         # Definições de tipos
├── App.tsx              # Componente raiz
├── main.tsx             # Ponto de entrada
└── index.css            # Estilos globais
```

## 🎯 Funcionalidades

### Visão Geral (Overview)
- Dashboard com estatísticas em tempo real
- Gráfico de execuções por hora
- Cards com métricas principais
- Lista de tarefas recentes

### Cron Jobs
- Visualização de todos os cron jobs
- Status em tempo real (Ativo, Pausado, Erro, Desativado)
- Controles para pausar/ativar/desativar
- Métricas de execução (sucesso, falhas, duração)
- Próximas execuções agendadas

### Logs em Tempo Real
- Streaming de logs via WebSocket
- Filtros por nível (Debug, Info, Warn, Error)
- Busca em tempo real
- Exportação de logs
- Pausar/retomar streaming

### Saúde do Gateway
- Status geral do gateway
- Métricas de sistema (CPU, Memória)
- Status de serviços dependentes
- Tempo de resposta e uptime
- Taxa de erro e requisições por minuto

### Activity Feed
- Feed de eventos em tempo real
- Timeline de execuções
- Histórico de atividades

### Task Modal
- Detalhes completos da tarefa
- Timeline de execução
- Activity feed relacionado
- Ações: Retentar, Cancelar

## 🔧 Scripts

```bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview

# Linting
npm run lint

# Testes
npm run test
```

## 🔐 Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `VITE_API_BASE_URL` | URL base da API REST | `http://localhost:4000` |
| `VITE_WS_URL` | URL do servidor WebSocket | `http://localhost:4000` |

## 📦 Dependências Principais

- `@tanstack/react-query` - Gerenciamento de estado assíncrono
- `react` / `react-dom` - Framework UI
- `recharts` - Biblioteca de gráficos
- `socket.io-client` - Cliente WebSocket
- `tailwindcss` - Framework CSS
- `date-fns` - Manipulação de datas
- `lucide-react` - Ícones
- `zod` - Validação de schemas

## 🎨 Temas

O dashboard suporta temas claro e escuro automaticamente baseado nas preferências do sistema. As cores são configuradas via CSS custom properties no `index.css`.

## 📱 Responsividade

O dashboard é totalmente responsivo e funciona em:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 🔌 Integração com API

O dashboard espera uma API REST com os seguintes endpoints:

```
GET  /api/crons              - Listar cron jobs
GET  /api/crons/:id          - Detalhes de um cron job
PATCH /api/crons/:id/status  - Atualizar status
GET  /api/tasks              - Listar tarefas
GET  /api/tasks/:id          - Detalhes de uma tarefa
POST /api/tasks/:id/cancel   - Cancelar tarefa
POST /api/tasks/:id/retry    - Retentar tarefa
GET  /api/health             - Saúde do gateway
GET  /api/logs               - Listar logs
GET  /api/dashboard/stats    - Estatísticas do dashboard
GET  /api/activity           - Feed de atividades
```

Eventos WebSocket:
- `log` - Novo log entry
- `task_update` - Atualização de tarefa
- `cron_update` - Atualização de cron job
- `health_update` - Atualização de saúde
- `activity` - Novo evento de atividade

## 📄 Licença

MIT
