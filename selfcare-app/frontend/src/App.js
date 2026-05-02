import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AllTasks from './components/AllTasks';
import Progress from './components/Progress';
import './index.css';

function AppContent() {
  const [page, setPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { loading, notification } = useApp();

  const pages = {
    dashboard: <Dashboard />,
    tasks: <AllTasks />,
    progress: <Progress />,
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16, background: 'var(--bg)',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)', fontStyle: 'italic',
          fontSize: '2.5rem', color: 'var(--accent)',
        }}>
          Ritual
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Loading your routines…
        </div>
        <div style={{
          width: 200, height: 3, background: 'var(--bg-elevated)',
          borderRadius: 10, overflow: 'hidden', marginTop: 4,
        }}>
          <div style={{
            height: '100%', width: '60%',
            background: 'var(--accent)',
            borderRadius: 10,
            animation: 'loadbar 1.2s ease-in-out infinite',
          }} />
        </div>
        <style>{`
          @keyframes loadbar {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(350%); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button className="hamburger" onClick={() => setMobileOpen(o => !o)}>
          {mobileOpen ? '✕' : '☰'}
        </button>
        <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--accent)', fontSize: '1.2rem' }}>
          Ritual
        </span>
        <div style={{ width: 32 }} /> {/* spacer */}
      </div>

      <Sidebar
        page={page}
        setPage={setPage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="main-content">
        {pages[page]}
      </main>

      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
