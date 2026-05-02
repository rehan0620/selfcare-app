import { useApp } from '../context/AppContext';

const CheckIcon = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2,6 5,9 10,3" />
  </svg>
);

const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
  </svg>
);

export default function TaskItem({ task, onEdit }) {
  const { completions, toggle, deleteTask, streaks } = useApp();
  const isCompleted = !!completions[task.id];
  const streak = streaks[task.id];

  return (
    <div
      className={`task-item ${isCompleted ? 'completed' : ''}`}
      onClick={() => toggle(task.id)}
    >
      <div className="task-checkbox">
        {isCompleted && <CheckIcon />}
      </div>

      <span className="task-emoji">{task.emoji}</span>
      <span className="task-text">{task.title}</span>

      {task.category === 'daily' && streak && streak.current > 1 && (
        <div className="streak-badge">
          🔥 {streak.current}
        </div>
      )}

      <div className="task-actions" onClick={e => e.stopPropagation()}>
        <button
          className="btn-icon"
          onClick={() => onEdit(task)}
          title="Edit task"
        >
          <EditIcon />
        </button>
        <button
          className="btn-icon danger"
          onClick={() => window.confirm(`Delete "${task.title}"?`) && deleteTask(task.id)}
          title="Delete task"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}
