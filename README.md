# 🧠 AI Habit Tracker

A full-stack, AI-powered habit tracking web app that helps users build better routines with smart insights, streak tracking, daily logging, and reminder support.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20App-f59e0b?style=for-the-badge&logo=vercel)](https://ai-habit-tracker-taupe.vercel.app/)
[![Backend](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render)](https://ai-habit-tracker-61cw.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Wajid--901-181717?style=for-the-badge&logo=github)](https://github.com/Wajid-901/AI-Habit-Tracker)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

---

## Overview

AI Habit Tracker is a production-deployed MERN application with AI assistance, designed for users who want a structured way to build habits and stay consistent. It combines authentication, habit management, progress analytics, and Groq-powered habit insights in one responsive PWA-style experience.

The frontend is deployed on Vercel and the backend is deployed on Render.

---

## Key Features

- **JWT Authentication** — signup, login, protected profile routes
- **Habit Management** — create, update, delete, and organize habits
- **Daily Logging** — mark habits complete and track daily progress
- **Streak Tracking** — monitor consistency over time
- **AI Insights** — Groq-powered analysis of habit patterns and suggestions
- **AI Chat** — in-app assistant for habit-related guidance
- **Charts and Analytics** — visual progress through charts and summary views
- **Responsive UI** — works across desktop and mobile screens
- **Dark Mode** — theme support for better usability
- **PWA Features** — installable experience with app-like behavior
- **Push Notifications** — in development, planned for reminder workflows

---

## Tech Stack

### Frontend
- React
- Vite
- React Router
- Axios
- Recharts
- Tailwind CSS

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Groq SDK
- node-cron
- web-push

---

## Live Links

- **Frontend:** https://ai-habit-tracker-taupe.vercel.app/
- **Backend:** https://ai-habit-tracker-61cw.onrender.com

---

## Project Structure

```bash
AI-Habit-Tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── cron/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── render.yaml
│   └── server.js
├── frontend/
│   └── ai-habit-tracker/
│       ├── public/
│       ├── src/
│       │   ├── api/
│       │   ├── components/
│       │   ├── context/
│       │   ├── hooks/
│       │   ├── pages/
│       │   └── utils/
│       ├── vercel.json
│       └── vite.config.js
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB connection string
- Groq API key

### Clone the repository
```bash
git clone https://github.com/Wajid-901/AI-Habit-Tracker.git
cd AI-Habit-Tracker
```

### Backend setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_EMAIL=mailto:you@example.com
CLIENT_URL=https://ai-habit-tracker-taupe.vercel.app
PORT=8000
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=https://ai-habit-tracker-61cw.onrender.com/api
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

---

## Deployment

### Frontend
- **Platform:** Vercel
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### Backend
- **Platform:** Render
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

---

## API Summary

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/profile`

### Habits
- `GET /api/habits`
- `POST /api/habits`
- `PATCH /api/habits/:id`
- `DELETE /api/habits/:id`

### Logs
- `POST /api/logs/:habitId`
- `GET /api/logs`
- `GET /api/logs/range`

### AI
- `POST /api/ai/chat`
- `GET /api/ai/insights`
- `GET /api/ai/weekly-report`

### Notifications
- `POST /api/notifications/subscribe`
- `POST /api/notifications/unsubscribe`

---

## Notes

- Push notifications are currently under development.
- The project uses Render for backend hosting and Vercel for frontend hosting.
- CORS is configured to allow the deployed frontend origin.

---

## Roadmap

- Finalize push notification workflow
- Improve AI-generated reminder messages
- Add export support for habit data
- Add more analytics views
- Expand PWA/offline behavior
- Add habit sharing and templates

---

## License

This project is licensed under the MIT License.

---

Built with the MERN stack, Groq AI, and a focus on practical habit building.
