# Pixel Quest (HabitQuest Evolution)

Welcome to Pixel Quest! Turn your daily rituals into epic encounters. Every task you perform—from drinking water to finishing a project—is a Quest waiting to be forged. Level up your real-life stats, earn loot, and chat with your Guild in real-time!

## Features

- **The Forge**: Create Habits (stat builders), Dailies (streak multipliers), and To-Dos (gold rewarding one-offs).
- **The Bazaar**: Spend your hard-earned GP on real-life rewards you define.
- **Hero Stats**: Track your Physical (Strength), Mental (Intelligence), Social (Charisma), and Professional (Discipline) attributes. View your 30-day consistency calendar!
- **The Guild Hall**: Join a guild and chat with other heroes via real-time WebSockets. The system will announce when you finish your dailies!
- **Cloud Avatars**: Upload a custom hero avatar directly to Cloudinary.

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS v4, Socket.IO Client.
- **Backend**: Node.js, Express, Socket.IO, Prisma ORM.
- **Database**: PostgreSQL (Neon, Supabase, or ElephantSQL).

---

## 🚀 Setup & Installation

### 1. Database Setup (PostgreSQL)

Since we are using PostgreSQL in the cloud, you need to set up a free database. We recommend **Supabase** or **Neon**.

1. Go to [Neon.tech](https://neon.tech/) or [Supabase](https://supabase.com/).
2. Create a new free project and database.
3. Copy your Connection String (it looks like `postgresql://user:password@host/db`).
4. In the `backend/` folder, create a `.env` file and add it:
   ```env
   DATABASE_URL="postgresql://your_db_connection_string"
   PORT=3000
   ```

### 2. Cloudinary Setup (For Avatar Uploads)

To allow users to upload images when signing up, we use Cloudinary.

1. Create a free account at [Cloudinary](https://cloudinary.com/).
2. Go to your Dashboard and copy your **Cloud Name**.
3. Go to Settings > Upload > Add an **Upload Preset**. Set the Signing Mode to **Unsigned**.
4. In the `frontend/` folder, create a `.env` file and add:
   ```env
   VITE_CLOUDINARY_CLOUD_NAME="your_cloud_name"
   VITE_CLOUDINARY_UPLOAD_PRESET="your_unsigned_preset"
   ```

### 3. Initialize the Realm

Once your `.env` files are ready, run the following commands to install dependencies, sync your database schema, and seed the demo data.

**In the `backend/` directory:**
```bash
npm install
npx prisma db push --accept-data-loss
npx tsx prisma/seed.ts
npm run dev
```

**In the `frontend/` directory:**
```bash
npm install
npm run dev
```

Your app will be running at `http://localhost:5173`. Happy Questing!
