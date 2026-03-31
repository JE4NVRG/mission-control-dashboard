import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MissionControlDashboard } from '@components/MissionControlDashboard';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MissionControlDashboard />
    </QueryClientProvider>
  );
}

export default App;
