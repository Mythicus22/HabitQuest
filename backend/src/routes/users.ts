import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/leaderboard', async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      level: true,
      xp: true,
      gold: true,
      avatarUrl: true,
      guildMembers: {
        include: { guild: true }
      }
    },
    orderBy: {
      level: 'desc'
    },
    take: 100
  });

  res.json(users);
});

export default router;
