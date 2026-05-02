import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getTodayKey, getWeekday, getDayOfMonth } from '../api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [completions, setCompletions] = useState({});
  const [stats, setStats] = useState(null);
  const [streaks, setStreaks] = useState({});
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [notification, setNotification] = useState(null);

  const today = getTodayKey();
  const weekday = getWeekday();
  const dayOfMonth = getDayOfMonth();

  const refresh = useCallback(async () => {
    try {
      const [t, c, s, str] = await Promise.all([
        api.getTasks(),
        api.getCompletions(today),
        api.getStats(),
        api.getStreaks(),
      ]);
      setTasks(t);
      setCompletions(c);
      setStats(s);
      setStreaks(str);
    } catch (e) {
      console.error('API error:', e);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Filter tasks relevant to today
  const todayTasks = {
    daily: tasks.filter(t => t.category === 'daily' && t.active),
    weekly: tasks.filter(t =>
      t.category === 'weekly' && t.active &&
      (t.daysOfWeek?.length === 0 || t.daysOfWeek?.includes(weekday))
    ),
    monthly: tasks.filter(t =>
      t.category === 'monthly' && t.active &&
      (!t.dayOfMonth || t.dayOfMonth === dayOfMonth)
    ),
  };

  const allTasksByCategory = {
    daily: tasks.filter(t => t.category === 'daily'),
    weekly: tasks.filter(t => t.category === 'weekly'),
    monthly: tasks.filter(t => t.category === 'monthly'),
  };

  const toggle = async (taskId) => {
    const newVal = !completions[taskId];
    setCompletions(prev => ({ ...prev, [taskId]: newVal }));
    await api.toggleCompletion(taskId, today, newVal);
    await refresh();
  };

  const addTask = async (data) => {
    await api.createTask(data);
    await refresh();
    showNotif('✅ Task added!', 'success');
  };

  const updateTask = async (taskId, data) => {
    await api.updateTask(taskId, data);
    await refresh();
    showNotif('✏️ Task updated!', 'success');
  };

  const deleteTask = async (taskId) => {
    await api.deleteTask(taskId);
    await refresh();
    showNotif('🗑️ Task removed', 'info');
  };

  const showNotif = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const getDailyProgress = () => {
    const d = todayTasks.daily;
    if (!d.length) return 0;
    const done = d.filter(t => completions[t.id]).length;
    return Math.round((done / d.length) * 100);
  };

  return (
    <AppContext.Provider value={{
      tasks, todayTasks, allTasksByCategory,
      completions, stats, streaks,
      loading, theme, notification,
      toggle, addTask, updateTask, deleteTask,
      toggleTheme, getDailyProgress, refresh,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
