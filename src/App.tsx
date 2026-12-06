import React from 'react';
import { FanXIProvider, useFanXI } from './context/FanXIContext';
import { LiveCricketProvider } from './context/LiveCricketContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RoomPage } from './pages/RoomPage';
import { PredictionsPage } from './pages/PredictionsPage';
import { FanPulsePage } from './pages/FanPulsePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { LiveMatchesPage } from './pages/LiveMatchesPage';
import { LiveMatchDetailPage } from './pages/LiveMatchDetailPage';
import { LivePredictionsPage } from './pages/LivePredictionsPage';
import { LivePerformancePage } from './pages/LivePerformancePage';

function FanXIRouter() {
  const { activeRoute } = useFanXI();

  switch (activeRoute) {
    case 'home':
      return <HomePage />;
    case 'room':
      return <RoomPage />;
    case 'predictions':
      return <PredictionsPage />;
    case 'fanpulse':
      return <FanPulsePage />;
    case 'leaderboard':
      return <LeaderboardPage />;
    case 'profile':
      return <ProfilePage />;
    case 'notifications':
      return <NotificationsPage />;
    case 'settings':
      return <SettingsPage />;
    case 'help':
      return <HelpPage />;
    case 'live_matches':
      return <LiveMatchesPage />;
    case 'live_match_detail':
      return <LiveMatchDetailPage />;
    case 'live_predictions':
      return <LivePredictionsPage />;
    case 'live_performance':
      return <LivePerformancePage />;
  }
}

export default function App() {
  return (
    <FanXIProvider>
      <LiveCricketProvider>
        <Layout>
          <FanXIRouter />
        </Layout>
      </LiveCricketProvider>
    </FanXIProvider>
  );
}
