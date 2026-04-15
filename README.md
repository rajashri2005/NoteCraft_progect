# NoteCraft ✦ v2.0

> Dark glassmorphism · 3D tilt cards · Animated particle background · Full MERN stack

## 📁 Structure

```
notecraft_redesign/
├── backend/
│   ├── server.js        ← Express + MongoDB API
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js           ← Main React app
    │   ├── App.css          ← Full 3D dark aesthetic styles
    │   ├── index.js
    │   ├── index.css
    │   └── services/api.js  ← API calls
    └── package.json
```

## 🚀 Setup

### 1. Backend
```bash
cd backend
npm install
npm run dev       # starts on http://localhost:5001
```

Make sure MongoDB is running locally on port 27017.

### 2. Frontend
```bash
cd frontend
npm install
npm start         # starts on http://localhost:3000
```

## ✨ Features

- **3D Tilt Cards** — note cards tilt in 3D on hover using mouse tracking
- **Particle Canvas** — animated connected particle network in background
- **Glassmorphism UI** — dark glass panels with blur and transparency
- **Category System** — 8 categories with color coding (Personal, Work, Study, Ideas, Shopping, Health, Travel, Important)
- **Pin Notes** — pin important notes to always show first
- **Search** — live search across title + content with keyword highlight
- **Sort** — newest, oldest, alphabetical, or pinned-first
- **Grid / List view** — toggle between card grid and compact list
- **Export** — download notes as JSON, TXT, or CSV
- **Toast notifications** — animated slide-in notifications
- **Stats bar** — live note count, pinned count, category count in navbar
- **Smooth animations** — card entrance, form transitions, hover states
- **Responsive** — works on mobile, tablet, and desktop

## 🎨 Design

- **Background**: Deep `#08080f` with radial indigo/violet gradients
- **Font**: Sora (display) + Inter (body) via Google Fonts
- **Glass panels**: `rgba(255,255,255,0.04)` with `backdrop-filter: blur`
- **Accent**: Indigo `#6366f1` → Violet `#7c3aed`
- **Cards**: CSS 3D `perspective` + `rotateX/Y` on mouse movement

## 🔌 API Endpoints

| Method | Route             | Description        |
|--------|-------------------|--------------------|
| GET    | /api/notes        | Get all notes      |
| GET    | /api/notes/:id    | Get single note    |
| POST   | /api/notes        | Create note        |
| PUT    | /api/notes/:id    | Update note        |
| PATCH  | /api/notes/:id    | Toggle pin         |
| DELETE | /api/notes/:id    | Delete note        |
| GET    | /api/stats        | Get note stats     |
