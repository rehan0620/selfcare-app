import { useState } from 'react';
import { useApp } from '../context/AppContext';
import TaskItem from './TaskItem';
import TaskModal from './TaskModal';

const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function ProgressRing({ pct, size = 72, color = 'var(--accent)' }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth={6} />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={6} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  );
}

export default function Dashboard() {
  const { todayTasks, completions, stats, getDailyProgress, addTask, updateTask } = useApp();
  const [modal, setModal] = useState(null); // null | 'add' | task object
  const [addCategory, setAddCategory] = useState('daily');

  const progress = getDailyProgress();
  const todayStr = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });

  const openAdd = (cat) => { setAddCategory(cat); setModal('add'); };
  const openEdit = (task) => setModal(task);
  const closeModal = () => setModal(null);

  const handleSave = async (form) => {
    if (modal === 'add') await addTask(form);
    else await updateTask(modal.id, form);
    closeModal();
  };

  const doneCount = (tasks) => tasks.filter(t => completions[t.id]).length;

  const sectionColors = {
    daily: 'var(--daily-color)',
    weekly: 'var(--weekly-color)',
    monthly: 'var(--monthly-color)',
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="header-row">
          <div>
            <h2>Today's Rituals</h2>
            <p className="text-muted">{todayStr}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ProgressRing pct={progress} />
              <div style={{
                position: 'absolute',
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontSize: '1rem',
                color: 'var(--text-primary)',
              }}>
                {progress}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Daily Progress</div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                {doneCount(todayTasks.daily)} / {todayTasks.daily.length} done
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="card-grid">
        <div className="stat-card">
          <div className="stat-label">Monthly Rate</div>
          <div className="stat-value text-accent">{stats?.monthlyRate ?? '—'}%</div>
          <div className="stat-sub">completion this month</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Today's Tasks</div>
          <div className="stat-value">
            {doneCount(todayTasks.daily) + doneCount(todayTasks.weekly) + doneCount(todayTasks.monthly)}
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
              /{todayTasks.daily.length + todayTasks.weekly.length + todayTasks.monthly.length}
            </span>
          </div>
          <div className="stat-sub">tasks completed</div>
        </div>
        <div className="stat-card" style={{ '--accent': 'var(--green)' }}>
          <div className="stat-label">Best Streak</div>
          <div className="stat-value text-green">
            {stats?.streaks
              ? Math.max(0, ...Object.values(stats.streaks).map(s => s.best))
              : '—'}
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}> 🔥</span>
          </div>
          <div className="stat-sub">days in a row</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Weekly Chart</div>
          {stats?.weeklyStats ? (
            <div className="week-chart">
              {stats.weeklyStats.slice(-7).map((day, i) => {
                const pct = day.total > 0 ? (day.done / day.total) * 100 : 0;
                const d = new Date(day.date);
                return (
                  <div key={i} className="week-bar-wrap">
                    <div className="week-bar-bg">
                      <div className="week-bar-fill" style={{ height: `${pct}%` }} />
                    </div>
                    <div className="week-bar-label">{DAYS_SHORT[d.getDay()][0]}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 8 }}>No data yet</div>
          )}
        </div>
      </div>

      {/* Task Sections */}
      {[
        { key: 'daily', label: 'Daily', icon: '☀️' },
        { key: 'weekly', label: 'Weekly', icon: '📅' },
        { key: 'monthly', label: 'Monthly', icon: '🗓️' },
      ].map(({ key, label, icon }) => {
        const tasks = todayTasks[key];
        return (
          <div key={key} className="task-section">
            <div className="section-header">
              <div className="section-title">
                <div className="section-dot" style={{ background: sectionColors[key] }} />
                <h3>{icon} {label}</h3>
                <span className="section-count">
                  {doneCount(tasks)}/{tasks.length}
                </span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openAdd(key)}>
                + Add
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🌱</div>
                <div>No {label.toLowerCase()} tasks scheduled today.</div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ margin: '10px auto', display: 'block' }}
                  onClick={() => openAdd(key)}
                >
                  + Add task
                </button>
              </div>
            ) : (
              <>
                <div className="progress-bar-wrap">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${tasks.length ? (doneCount(tasks) / tasks.length) * 100 : 0}%`,
                      background: sectionColors[key],
                    }}
                  />
                </div>
                <div className="task-list" style={{ marginTop: 10 }}>
                  {tasks.map(task => (
                    <TaskItem key={task.id} task={task} onEdit={openEdit} />
                  ))}
                </div>
              </>
            )}
          </div>
        );
      })}

      {modal && (
        <TaskModal
          task={modal !== 'add' ? modal : null}
          defaultCategory={modal === 'add' ? addCategory : undefined}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
