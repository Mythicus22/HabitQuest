import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { io } from '../index';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const guilds = await prisma.guild.findMany({
    include: { members: true, requests: true }
  });
  res.json(guilds);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { name, description, isPrivate, maxMembers, imageUrl } = req.body;
  const guild = await prisma.guild.create({
    data: { 
      name, 
      description,
      isPrivate: isPrivate || false,
      maxMembers: maxMembers ? parseInt(maxMembers, 10) : 50,
      imageUrl
    }
  });
  await prisma.guildMember.create({
    data: { guildId: guild.id, userId: req.user!.id, role: 'leader' }
  });
  res.json(guild);
});

router.post('/:id/join', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const existing = await prisma.guildRequest.findUnique({
    where: { guildId_userId: { guildId: id, userId: req.user!.id } }
  });
  if (existing) {
    res.status(400).json({ error: 'Request already sent' });
    return;
  }
  const request = await prisma.guildRequest.create({
    data: { guildId: id, userId: req.user!.id }
  });
  res.json(request);
});

router.get('/:id/requests', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const requests = await prisma.guildRequest.findMany({
    where: { guildId: id, status: 'PENDING' },
    include: { user: true }
  });
  res.json(requests);
});

router.post('/:id/requests/:reqId/accept', authenticate, async (req: AuthRequest, res: Response) => {
  const { id, reqId } = req.params;
  
  await prisma.$transaction([
    prisma.guildRequest.update({
      where: { id: reqId },
      data: { status: 'ACCEPTED' }
    }),
    // The user who made the request is added to the guild
    prisma.guildMember.create({
      data: {
        guildId: id,
        userId: (await prisma.guildRequest.findUnique({where: {id: reqId}}))!.userId,
        role: 'member'
      }
    })
  ]);
  
  res.json({ success: true });
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const guild = await prisma.guild.findUnique({
    where: { id },
    include: {
      members: {
        include: { user: true }
      },
      requests: {
        include: { user: true }
      },
      messages: {
        include: { user: true },
        orderBy: { createdAt: 'asc' }
      }
    }
  });
  res.json(guild);
});

router.get('/:id/messages', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const messages = await prisma.guildMessage.findMany({
    where: { guildId: id },
    include: { user: true },
    orderBy: { createdAt: 'asc' }
  });
  res.json(messages);
});

router.post('/:id/messages', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;
  const msg = await prisma.guildMessage.create({
    data: {
      guildId: id,
      userId: req.user!.id,
      content
    },
    include: { user: true }
  });
  
  io.to(`guild_${id}`).emit('new_message', msg);
  
  res.json(msg);
});

export default router;
