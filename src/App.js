// App.js
import React, { useState } from 'react';
import { TrafficProvider } from './context/TrafficContext';
import Header from './components/Header';
import Notifications from './components/Notifications';
import Dashboard from './pages/Dashboard';
import LiveMap from './pages/LiveMap';
import Incidents from './pages/Incidents';
import Analytics from './pages/Analytics';
import AIChat from './pages/AIChat';

function AppContent() {
  const [activePage, setActivePage] = useState('dashboard');

  const pages = {
    dashboard: <Dashboard />,
    map: <LiveMap />,
    incidents: <Incidents />,
    analytics: <Analytics />,
    'ai-chat': <AIChat />,
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Header activePage={activePage} setActivePage={setActivePage} />
      <Notifications />
      <main style={{ paddingTop: 64 }}>
        {pages[activePage]}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <TrafficProvider>
      <AppContent />
    </TrafficProvider>
  );
}
