import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { ToastProvider } from './hooks/useToast.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ServerSelectPage from './pages/ServerSelectPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ToastContainer from './components/ui/ToastContainer.jsx';
import LoadingScreen from './components/ui/LoadingScreen.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';

const OverviewPage = lazy(() => import('./pages/OverviewPage.jsx'));
const GamingPage = lazy(() => import('./pages/GamingPage.jsx'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage.jsx'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage.jsx'));
const ArenaPage = lazy(() => import('./pages/ArenaPage.jsx'));
const AIPage = lazy(() => import('./pages/AIPage.jsx'));
const PricingPage = lazy(() => import('./pages/PricingPage.jsx'));
const UnauthorizedPage = lazy(() => import('./pages/UnauthorizedPage.jsx'));
const EconomyPage = lazy(() => import('./pages/EconomyPage.jsx'));
const ModerationPage = lazy(() => import('./pages/ModerationPage.jsx'));
const AutoModPage = lazy(() => import('./pages/AutoModPage.jsx'));
const TicketsPage = lazy(() => import('./pages/TicketsPage.jsx'));
const GiveawaysPage = lazy(() => import('./pages/GiveawaysPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));
const PlayerManagementPage = lazy(() => import('./pages/PlayerManagementPage.jsx'));
const ServerLogsPage = lazy(() => import('./pages/ServerLogsPage.jsx'));
const CommunityHubPage = lazy(() => import('./pages/CommunityHubPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function GuildRoute({ children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Suspense fallback={<LoadingScreen />}>{children}</Suspense>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/servers"
                element={
                  <ProtectedRoute>
                    <ServerSelectPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/dashboard/:guildId" element={<GuildRoute><OverviewPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/gaming" element={<GuildRoute><GamingPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/players" element={<GuildRoute><PlayerManagementPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/leaderboard" element={<GuildRoute><LeaderboardPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/achievements" element={<GuildRoute><AchievementsPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/arena" element={<GuildRoute><ArenaPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/ai" element={<GuildRoute><AIPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/pricing" element={<GuildRoute><PricingPage /></GuildRoute>} />
              <Route path="/pricing" element={<Suspense fallback={<LoadingScreen />}><PricingPage /></Suspense>} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="/dashboard/:guildId/economy" element={<GuildRoute><EconomyPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/moderation" element={<GuildRoute><ModerationPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/automod" element={<GuildRoute><AutoModPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/tickets" element={<GuildRoute><TicketsPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/giveaways" element={<GuildRoute><GiveawaysPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/community" element={<GuildRoute><CommunityHubPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/analytics" element={<GuildRoute><AnalyticsPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/logs" element={<GuildRoute><ServerLogsPage /></GuildRoute>} />
              <Route path="/dashboard/:guildId/settings" element={<GuildRoute><SettingsPage /></GuildRoute>} />
              <Route path="/dashboard" element={<Navigate to="/servers" replace />} />
              <Route path="/auth/*" element={<Navigate to="/login?error=api_not_configured" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ToastContainer />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
