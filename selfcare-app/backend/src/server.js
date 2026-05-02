const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ── In-memory data store (acts like a lightweight DB) ──────────────────────
const store = {
  tasks: {},
  completions: {},    // { userId: { taskId: { date: bool } } }
  streaks: {},        // { userId: { taskId: { current, best, lastDate } } }
};

// ── Seed default tasks ─────────────────────────────────────────────────────
const defaultTasks = [
  // Daily
  { id: uuidv4(), category: 'daily', title: 'Drink enough water (8 glasses)', emoji: '💧', active: true },
  { id: uuidv4(), category: 'daily', title: 'Follow hair care routine', emoji: '💆', active: true },
  { id: uuidv4(), category: 'daily', title: 'Workout or stay active (30 min)', emoji: '🏃', active: true },
  { id: uuidv4(), category: 'daily', title: 'Maintain hygiene routine', emoji: '🧼', active: true },
  { id: uuidv4(), category: 'daily', title: 'Get 7–8 hours of sleep', emoji: '🌙', active: true },
  { id: uuidv4(), category: 'daily', title: 'Journal or reflect for 5 minutes', emoji: '📓', active: true },

  // Weekly
  { id: uuidv4(), category: 'weekly', title: 'Apply hair oil', emoji: '🪴', daysOfWeek: [1, 3, 5], active: true },
  { id: uuidv4(), category: 'weekly', title: 'Use hair mask', emoji: '✨', daysOfWeek: [2, 6], active: true },
  { id: uuidv4(), category: 'weekly', title: 'Trim nails / grooming', emoji: '✂️', daysOfWeek: [0], active: true },
  { id: uuidv4(), category: 'weekly', title: 'Clean room / organize space', emoji: '🧹', daysOfWeek: [6], active: true },
  { id: uuidv4(), category: 'weekly', title: 'Meal prep or healthy cooking', emoji: '🥗', daysOfWeek: [0, 3], active: true },

  // Monthly
  { id: uuidv4(), category: 'monthly', title: 'Hair trim', emoji: '💇', dayOfMonth: 1, active: true },
  { id: uuidv4(), category: 'monthly', title: 'Review personal goals', emoji: '🎯', dayOfMonth: 1, active: true },
  { id: uuidv4(), category: 'monthly', title: 'Clean and organize wardrobe', emoji: '👗', dayOfMonth: 15, active: true },
  { id: uuidv4(), category: 'monthly', title: 'Health check / self-evaluation', emoji: '🩺', dayOfMonth: 1, active: true },
  { id: uuidv4(), category: 'monthly', title: 'Deep clean bathroom & skincare shelf', emoji: '🛁', dayOfMonth: 10, active: true },
];

// Seed for default user
store.tasks['default'] = defaultTasks;

// ── Helpers ────────────────────────────────────────────────────────────────
const getTodayKey = () => new Date().toISOString().split('T')[0];

function getCompletions(userId) {
  if (!store.completions[userId]) store.completions[userId] = {};
  return store.completions[userId];
}

function getStreaks(userId) {
  if (!store.streaks[userId]) store.streaks[userId] = {};
  return store.streaks[userId];
}

function updateStreak(userId, taskId, completed) {
  const streaks = getStreaks(userId);
  const today = getTodayKey();

  if (!streaks[taskId]) {
    streaks[taskId] = { current: 0, best: 0, lastDate: null };
  }

  const s = streaks[taskId];

  if (completed) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.toISOString().split('T')[0];

    if (s.lastDate === today) {
      // Already counted today
    } else if (s.lastDate === yKey) {
      s.current += 1;
    } else {
      s.current = 1;
    }
    s.lastDate = today;
    s.best = Math.max(s.best, s.current);
  } else {
    // Un-checking — don't break streak, just remove today
    if (s.lastDate === today) {
      s.current = Math.max(0, s.current - 1);
      s.lastDate = s.current > 0
        ? new Date(Date.now() - 86400000).toISOString().split('T')[0]
        : null;
    }
  }
}

// ── Routes ─────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// GET all tasks for a user
app.get('/api/tasks/:userId', (req, res) => {
  const { userId } = req.params;
  if (!store.tasks[userId]) {
    // Clone default tasks for new user
    store.tasks[userId] = JSON.parse(JSON.stringify(store.tasks['default'])).map(t => ({
      ...t,
      id: uuidv4(),
    }));
  }
  res.json(store.tasks[userId]);
});

// POST create task
app.post('/api/tasks/:userId', (req, res) => {
  const { userId } = req.params;
  const { category, title, emoji, daysOfWeek, dayOfMonth } = req.body;

  if (!category || !title) return res.status(400).json({ error: 'category and title required' });

  if (!store.tasks[userId]) store.tasks[userId] = [];

  const task = {
    id: uuidv4(),
    category,
    title,
    emoji: emoji || '✅',
    daysOfWeek: daysOfWeek || [],
    dayOfMonth: dayOfMonth || null,
    active: true,
    createdAt: new Date().toISOString(),
  };

  store.tasks[userId].push(task);
  res.status(201).json(task);
});

// PUT update task
app.put('/api/tasks/:userId/:taskId', (req, res) => {
  const { userId, taskId } = req.params;
  const tasks = store.tasks[userId] || [];
  const idx = tasks.findIndex(t => t.id === taskId);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });

  tasks[idx] = { ...tasks[idx], ...req.body, id: taskId };
  res.json(tasks[idx]);
});

// DELETE task
app.delete('/api/tasks/:userId/:taskId', (req, res) => {
  const { userId, taskId } = req.params;
  if (!store.tasks[userId]) return res.status(404).json({ error: 'User not found' });
  store.tasks[userId] = store.tasks[userId].filter(t => t.id !== taskId);
  res.json({ success: true });
});

// GET completions for a date
app.get('/api/completions/:userId/:date', (req, res) => {
  const { userId, date } = req.params;
  const completions = getCompletions(userId);
  res.json(completions[date] || {});
});

// POST toggle completion
app.post('/api/completions/:userId', (req, res) => {
  const { userId } = req.params;
  const { taskId, date, completed } = req.body;

  const completions = getCompletions(userId);
  if (!completions[date]) completions[date] = {};
  completions[date][taskId] = completed;

  // Update streak for daily tasks
  const tasks = store.tasks[userId] || [];
  const task = tasks.find(t => t.id === taskId);
  if (task && task.category === 'daily') {
    updateStreak(userId, taskId, completed);
  }

  res.json({ success: true, completions: completions[date] });
});

// GET streaks
app.get('/api/streaks/:userId', (req, res) => {
  const { userId } = req.params;
  res.json(getStreaks(userId));
});

// GET stats (weekly/monthly summary)
app.get('/api/stats/:userId', (req, res) => {
  const { userId } = req.params;
  const completions = getCompletions(userId);
  const tasks = store.tasks[userId] || [];

  const today = new Date();
  
  // Last 7 days
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  });

  const dailyTasks = tasks.filter(t => t.category === 'daily');
  const weeklyStats = weekDays.map(date => {
    const done = dailyTasks.filter(t => completions[date]?.[t.id]).length;
    return { date, done, total: dailyTasks.length };
  }).reverse();

  // Current month completions
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString().split('T')[0];
  
  const monthDays = Object.keys(completions).filter(d => d >= monthStart);
  const monthlyDone = monthDays.reduce((acc, date) => {
    return acc + dailyTasks.filter(t => completions[date]?.[t.id]).length;
  }, 0);
  const monthlyPossible = dailyTasks.length * today.getDate();

  res.json({
    weeklyStats,
    monthlyRate: monthlyPossible > 0
      ? Math.round((monthlyDone / monthlyPossible) * 100)
      : 0,
    streaks: getStreaks(userId),
  });
});

// ── Start ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Self-Care API running → http://localhost:${PORT}`);
});
