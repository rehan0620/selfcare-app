import { useState } from 'react';
import { useApp } from '../context/AppContext';
import TaskItem from './TaskItem';
import TaskModal from './TaskModal';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function AllTasks() {
  const { allTasksByCategory, addTask, updateTask } = useApp();
  const [tab, setTab] = useState('daily');
  const [modal, setModal] = useState(null);

  const handleSave = async (form) => {
    if (modal === 'add') await addTask(form);
    else await updateTask(modal.id, form);
    setModal(null);
  };

  const tabs = [
    { key: 'daily', label: '☀️ Daily' },
    { key: 'weekly', label: '📅 Weekly' },
    { key: 'monthly', label: '🗓️ Monthly' },
  ];

  const tasks = allTasksByCategory[tab] || [];

  const getScheduleLabel = (task) => {
    if (task.category === 'weekly') {
      if (!task.daysOfWeek?.length) return 'Every day';
      return task.daysOfWeek.map(d => DAYS[d]).join(', ');
    }
    if (task.category === 'monthly') return `Day ${task.dayOfMonth || 1} of month`;
    return 'Every day';
  };

  return (
    <div>
      <div className="page-header">
        <div className="header-row">
          <div>
            <h2>All Tasks</h2>
            <p className="text-muted">Manage your complete routine library</p>
          </div>
          <button className="btn btn-primary" onClick={() => setModal('add')}>
            + New Task
          </button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span style={{
              marginLeft: 6,
              background: 'var(--bg-elevated)',
              borderRadius: 10,
              padding: '1px 6px',
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
            }}>
              {allTasksByCategory[t.key]?.length || 0}
            </span>
          </button>
        ))}
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🌱</div>
            <div>No {tab} tasks yet.</div>
            <button
              className="btn btn-ghost btn-sm"
              style={{ margin: '12px auto', display: 'block' }}
              onClick={() => setModal('add')}
            >
              + Add your first task
            </button>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map(task => (
              <div key={task.id}>
                <TaskItem task={task} onEdit={t => setModal(t)} />
                <div style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  padding: '0 14px 6px 46px',
                }}>
                  📆 {getScheduleLabel(task)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <TaskModal
          task={modal !== 'add' ? modal : null}
          defaultCategory={tab}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
