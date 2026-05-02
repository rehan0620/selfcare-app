import { useState, useEffect } from 'react';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const EMOJIS = ['💧','💆','🏃','🧼','🌙','📓','🪴','✨','✂️','🧹','🥗','💇','🎯','👗','🩺','🛁','🧘','☀️','🍎','🧴','💊','📚','🎨','🌿'];

export default function TaskModal({ task, defaultCategory, onSave, onClose }) {
  const [form, setForm] = useState({
    title: '',
    emoji: '✅',
    category: defaultCategory || 'daily',
    daysOfWeek: [],
    dayOfMonth: 1,
  });

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        emoji: task.emoji || '✅',
        category: task.category || 'daily',
        daysOfWeek: task.daysOfWeek || [],
        dayOfMonth: task.dayOfMonth || 1,
      });
    }
  }, [task]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const toggleDay = (d) => {
    setForm(f => ({
      ...f,
      daysOfWeek: f.daysOfWeek.includes(d)
        ? f.daysOfWeek.filter(x => x !== d)
        : [...f.daysOfWeek, d],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>{task ? 'Edit Task' : 'Add New Task'}</h3>
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label className="form-label">Task Name</label>
            <input
              className="form-input"
              placeholder="e.g. Drink 8 glasses of water"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Emoji</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {EMOJIS.map(em => (
                <button
                  key={em} type="button"
                  onClick={() => set('emoji', em)}
                  style={{
                    width: 36, height: 36, borderRadius: 8, border: 'none',
                    background: form.emoji === em ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                    fontSize: '1.1rem', cursor: 'pointer',
                    outline: form.emoji === em ? '2px solid var(--accent)' : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {form.category === 'weekly' && (
            <div className="form-group">
              <label className="form-label">Days of Week</label>
              <div className="days-picker">
                {DAYS.map((d, i) => (
                  <button
                    key={d} type="button"
                    className={`day-btn ${form.daysOfWeek.includes(i) ? 'selected' : ''}`}
                    onClick={() => toggleDay(i)}
                  >
                    {d[0]}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: 6 }}>
                Leave empty to show every day of the week.
              </p>
            </div>
          )}

          {form.category === 'monthly' && (
            <div className="form-group">
              <label className="form-label">Day of Month</label>
              <input
                type="number" min={1} max={28}
                className="form-input"
                value={form.dayOfMonth}
                onChange={e => set('dayOfMonth', parseInt(e.target.value, 10))}
              />
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {task ? '✓ Save Changes' : '+ Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
