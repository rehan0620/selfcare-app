const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const USER_ID = 'default'; // Replace with auth userId when login added

export const api = {
  // Tasks
  getTasks: () => fetch(`${BASE}/tasks/${USER_ID}`).then(r => r.json()),
  createTask: (data) =>
    fetch(`${BASE}/tasks/${USER_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json()),
  updateTask: (taskId, data) =>
    fetch(`${BASE}/tasks/${USER_ID}/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json()),
  deleteTask: (taskId) =>
    fetch(`${BASE}/tasks/${USER_ID}/${taskId}`, { method: 'DELETE' }).then(r => r.json()),

  // Completions
  getCompletions: (date) =>
    fetch(`${BASE}/completions/${USER_ID}/${date}`).then(r => r.json()),
  toggleCompletion: (taskId, date, completed) =>
    fetch(`${BASE}/completions/${USER_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, date, completed }),
    }).then(r => r.json()),

  // Stats & streaks
  getStats: () => fetch(`${BASE}/stats/${USER_ID}`).then(r => r.json()),
  getStreaks: () => fetch(`${BASE}/streaks/${USER_ID}`).then(r => r.json()),
};

export const getTodayKey = () => new Date().toISOString().split('T')[0];
export const getWeekday = () => new Date().getDay(); // 0=Sun
export const getDayOfMonth = () => new Date().getDate();
