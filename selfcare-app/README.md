# 🌿 Ritual — Self-Care Routine Tracker

A clean, minimal productivity app for building and maintaining consistent self-care habits.

## 📁 Project Structure

```
selfcare-app/
├── backend/               ← Node.js + Express API
│   ├── src/
│   │   └── server.js      ← Main API server
│   └── package.json
├── frontend/              ← React app
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js    ← Today's tasks view
│   │   │   ├── AllTasks.js     ← Manage all tasks
│   │   │   ├── Progress.js     ← Stats & streaks
│   │   │   ├── Sidebar.js      ← Navigation
│   │   │   ├── TaskItem.js     ← Individual task row
│   │   │   └── TaskModal.js    ← Add/Edit modal
│   │   ├── context/
│   │   │   └── AppContext.js   ← Global state
│   │   ├── api.js              ← API service layer
│   │   ├── App.js              ← Root component
│   │   ├── index.js
│   │   └── index.css           ← Full design system
│   └── package.json
└── package.json           ← Root scripts
```

## 🚀 Getting Started

### Prerequisites
- Node.js v16+ installed
- npm v8+

### Step 1 — Install dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2 — Start the backend

Open **Terminal 1**:

```bash
cd backend
npm run dev        # uses nodemon for auto-reload
# OR
npm start          # plain node
```

Backend runs on → **http://localhost:5000**

### Step 3 — Start the frontend

Open **Terminal 2**:

```bash
cd frontend
npm start
```

Frontend opens at → **http://localhost:3000**

---

## ✅ Features

| Feature | Status |
|---|---|
| Daily / Weekly / Monthly task categories | ✅ |
| Add, edit, delete tasks | ✅ |
| Day-of-week scheduling (weekly tasks) | ✅ |
| Day-of-month scheduling (monthly tasks) | ✅ |
| One-click task completion | ✅ |
| Habit streak tracking (🔥) | ✅ |
| Weekly progress bar chart | ✅ |
| Monthly completion rate | ✅ |
| Dark / Light mode toggle | ✅ |
| Mobile responsive | ✅ |
| Preloaded self-care tasks | ✅ |
| In-app toast notifications | ✅ |
| Smooth animations | ✅ |

## 🎨 Design

- **Display font:** DM Serif Display (elegant, editorial)
- **Body font:** DM Sans (clean, readable)
- **Dark mode:** Warm charcoal tones with gold accent
- **Light mode:** Warm cream tones with terracotta accent
- **Color system:** CSS variables for seamless theme switching

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks/:userId` | Get all tasks |
| POST | `/api/tasks/:userId` | Create task |
| PUT | `/api/tasks/:userId/:taskId` | Update task |
| DELETE | `/api/tasks/:userId/:taskId` | Delete task |
| GET | `/api/completions/:userId/:date` | Get completions for date |
| POST | `/api/completions/:userId` | Toggle completion |
| GET | `/api/stats/:userId` | Weekly/monthly stats |
| GET | `/api/streaks/:userId` | Habit streaks |

## 🔧 Customization

### Change API URL (for deployment)
In `frontend/.env`:
```
REACT_APP_API_URL=https://your-backend-url.com/api
```

### Upgrade to MongoDB
Replace the in-memory `store` object in `backend/src/server.js` with Mongoose models.

### Add authentication
1. Add `jsonwebtoken` and `bcryptjs` to backend
2. Create `/api/auth/signup` and `/api/auth/login` routes
3. Replace `'default'` userId in `frontend/src/api.js` with the JWT user ID

## 📱 Mobile Usage

The app is fully responsive. On mobile:
- Sidebar collapses with a hamburger menu
- All interactions are touch-friendly

---

Made with 💚 for consistent self-care
