import { useApp } from '../context/AppContext';

const DAYS_FULL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function StatRow({ label, value, color }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 0', borderBottom: '1px solid var(--border)',
    }}>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{label}</span>
      <span style={{ color: color || 'var(--text-primary)', fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function StreakCard({ taskTitle, streak }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      padding: '14px 16px',
    }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
        {taskTitle}
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Current</div>
          <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.5rem', color: 'var(--green)' }}>
            {streak.current} 🔥
          </div>
        </div>
        <div style={{ width: 1, height: 32, background: 'var(--border)' }} />
        <div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Best</div>
          <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.5rem', color: 'var(--accent)' }}>
            {streak.best} ⭐
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Progress() {
  const { stats, tasks, streaks } = useApp();

  const dailyTasks = tasks.filter(t => t.category === 'daily');
  const streakEntries = Object.entries(streaks || {})
    .map(([id, s]) => {
      const task = tasks.find(t => t.id === id);
      return task ? { task, streak: s } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.streak.current - a.streak.current);

  const bestStreak = streakEntries.length > 0
    ? Math.max(...streakEntries.map(e => e.streak.best))
    : 0;

  const activeStreaks = streakEntries.filter(e => e.streak.current > 0);

  return (
    <div>
      <div className="page-header">
        <h2>Progress</h2>
        <p className="text-muted">Your habit-building journey at a glance</p>
      </div>

      {/* Overview */}
      <div className="card-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Monthly Completion</div>
          <div className="stat-value text-accent">{stats?.monthlyRate ?? 0}%</div>
          <div className="stat-sub">of daily tasks this month</div>
          <div className="progress-bar-wrap" style={{ marginTop: 10 }}>
            <div className="progress-bar-fill" style={{ width: `${stats?.monthlyRate || 0}%` }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Streaks</div>
          <div className="stat-value">{activeStreaks.length}</div>
          <div className="stat-sub">habits on a streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best Ever Streak</div>
          <div className="stat-value text-accent">{bestStreak} 🔥</div>
          <div className="stat-sub">days in a row</div>
        </div>
      </div>

      {/* Weekly breakdown chart */}
      {stats?.weeklyStats && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.15rem', marginBottom: 16 }}>
            Last 7 Days
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...stats.weeklyStats].reverse().map((day, i) => {
              const d = new Date(day.date);
              const pct = day.total > 0 ? Math.round((day.done / day.total) * 100) : 0;
              const isToday = day.date === new Date().toISOString().split('T')[0];
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 70, fontSize: '0.78rem',
                    color: isToday ? 'var(--accent)' : 'var(--text-muted)',
                    fontWeight: isToday ? 600 : 400,
                    flexShrink: 0,
                  }}>
                    {isToday ? 'Today' : DAYS_FULL[d.getDay()].slice(0,3)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="progress-bar-wrap" style={{ margin: 0 }}>
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${pct}%`, background: isToday ? 'var(--accent)' : 'var(--daily-color)' }}
                      />
                    </div>
                  </div>
                  <div style={{ width: 42, textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                    {day.done}/{day.total}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Streaks */}
      {streakEntries.length > 0 && (
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.15rem', marginBottom: 16 }}>
            Habit Streaks
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {streakEntries.map(({ task, streak }) => (
              <StreakCard key={task.id} taskTitle={task.title} streak={streak} />
            ))}
          </div>
        </div>
      )}

      {streakEntries.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🌱</div>
            <div>Complete daily tasks to start building streaks!</div>
          </div>
        </div>
      )}
    </div>
  );
}
