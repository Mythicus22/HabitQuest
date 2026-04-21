import express from 'express';
import cors from 'cors';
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

export const io = new Server(httpServer, {
  cors: {
    origin: '*',
  }
});

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/guilds', guildRoutes);
app.use('/api/users', userRoutes);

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
    } catch (e) {
      console.error('sendMessage error:', e);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
