import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import type { CorsOptions } from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth';
import taskRoutes from './routes/tasks';
import rewardRoutes from './routes/rewards';
import guildRoutes from './routes/guilds';
import userRoutes from './routes/users';

import prisma from './prisma';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

export const io = new Server(httpServer, {
  cors: corsOptions,
});

app.use(cors(corsOptions));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'habit-quest-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/guilds', guildRoutes);
app.use('/api/users', userRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err.message.startsWith('CORS blocked origin')) {
    res.status(403).json({ error: err.message });
    return;
  }

  next(err);
});

io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.id);
  
  socket.on('joinGuild', (guildId) => {
    socket.join(`guild_${guildId}`);
    console.log(`Socket ${socket.id} joined guild_${guildId}`);
  });

  socket.on('sendMessage', async (data) => {
    const { guildId, content } = data;
    if (!content?.trim() || !guildId) return;
    try {
      const authHeader = socket.handshake.auth?.token;
      if (!authHeader) return;
      
      const decoded = jwt.verify(authHeader, JWT_SECRET) as { id: string };
      
      const msg = await prisma.guildMessage.create({
        data: { guildId, userId: decoded.id, content },
        include: { user: true }
      });
      
      io.to(`guild_${guildId}`).emit('receiveMessage', msg);
      io.to(`guild_${guildId}`).emit('new_message', msg);
    } catch (e) {
      console.error('sendMessage error:', e);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

httpServer.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Set PORT to a free port or stop the other server.`);
    process.exit(1);
  }

  console.error('HTTP server error:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`CORS origins: ${allowedOrigins.join(', ')}`);
});
