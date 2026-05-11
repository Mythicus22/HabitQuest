# Pixel Quest

Pixel Quest turns habits, dailies, rewards, stats, and guild chat into a small RPG for real-life progress.

## Features

- Forge habits, dailies, and one-time quests.
- First login of each day opens a daily quest planning prompt.
- Dailies reset automatically when a new UTC day begins.
- Earn XP, gold, attributes, rewards, and inventory items.
- Join guilds and chat through Socket.IO.
- Professional footer with Discord, Instagram, and scroll-style Terms & Conditions.

## Local Setup

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma db push
npm run dev
```

The API runs on `http://localhost:3000` by default.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app runs on `http://localhost:5173` by default.

## Deployment

Backend:

```bash
cd backend
npm install
npm run build
npm start
```

Frontend:

```bash
cd frontend
npm install
npm run build
```

Set these production environment variables:

- Backend: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `ALLOWED_ORIGINS`, Cloudinary keys if avatar uploads are enabled.
- Frontend: `VITE_API_URL`, `VITE_SOCKET_URL`.

For production, `ALLOWED_ORIGINS` should contain the deployed frontend URL, for example `https://your-app.com`. `VITE_API_URL` and `VITE_SOCKET_URL` should point to the deployed backend origin.
