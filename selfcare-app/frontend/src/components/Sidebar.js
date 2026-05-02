import { useApp } from '../context/AppContext';

const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);
const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const NAV = [
  { key: 'dashboard', icon: '🏠', label: 'Today' },
  { key: 'tasks', icon: '📋', label: 'All Tasks' },
  { key: 'progress', icon: '📊', label: 'Progress' },
];

export default function Sidebar({ page, setPage, mobileOpen, setMobileOpen }) {
  const { theme, toggleTheme, todayTasks, completions, allTasksByCategory } = useApp();

  const totalToday = todayTasks.daily.length + todayTasks.weekly.length + todayTasks.monthly.length;
  const doneToday = [...todayTasks.daily, ...todayTasks.weekly, ...todayTasks.monthly]
    .filter(t => completions[t.id]).length;

  const badgeMap = {
    dashboard: totalToday > doneToday ? `${totalToday - doneToday} left` : null,
    tasks: Object.values(allTasksByCategory).flat().length || null,
  };

  const handleNav = (key) => {
    setPage(key);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 99, backdropFilter: 'blur(2px)',
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="logo">
          <h1>Ritual</h1>
          <p>Self-Care Tracker</p>
        </div>

        {/* Nav */}
        {NAV.map(n => (
          <button
            key={n.key}
            className={`nav-item ${page === n.key ? 'active' : ''}`}
            onClick={() => handleNav(n.key)}
          >
            <span className="nav-icon">{n.icon}</span>
            {n.label}
            {badgeMap[n.key] && (
              <span className="nav-badge">{badgeMap[n.key]}</span>
            )}
          </button>
        ))}

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="nav-item" onClick={toggleTheme}>
            <span className="nav-icon">
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </span>
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>
    </>
  );
}
