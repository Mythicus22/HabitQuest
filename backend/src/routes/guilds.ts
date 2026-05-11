import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { io } from '../index';

const router = Router();
const getParam = (value: string | string[]) => Array.isArray(value) ? value[0] : value;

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
  const id = getParam(req.params.id);
  const guild = await prisma.guild.findUnique({
    where: { id },
    include: { members: true },
  });

  if (!guild) {
    res.status(404).json({ error: 'Guild not found' });
    return;
  }

  if (guild.isPrivate) {
    res.status(400).json({ error: 'Private guilds require a join request' });
    return;
  }

  if (guild.members.some((member) => member.userId === req.user!.id)) {
    res.status(400).json({ error: 'Already a member' });
    return;
  }

  if (guild.members.length >= guild.maxMembers) {
    res.status(400).json({ error: 'Guild is full' });
    return;
  }

  const member = await prisma.guildMember.create({
    data: { guildId: id, userId: req.user!.id, role: 'member' },
  });

  res.json(member);
});

router.post('/:id/request', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const id = getParam(req.params.id);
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
  const id = getParam(req.params.id);
  const requests = await prisma.guildRequest.findMany({
    where: { guildId: id, status: 'PENDING' },
    include: { user: true }
  });
  res.json(requests);
});

router.post('/requests/:reqId/:action', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const reqId = getParam(req.params.reqId);
  const action = getParam(req.params.action);
  const request = await prisma.guildRequest.findUnique({ where: { id: reqId } });

  if (!request || request.status !== 'PENDING') {
    res.status(404).json({ error: 'Pending request not found' });
    return;
  }

  if (action === 'reject') {
    await prisma.guildRequest.update({
      where: { id: reqId },
      data: { status: 'REJECTED' },
    });
    res.json({ success: true });
    return;
  }

  if (action !== 'accept') {
    res.status(400).json({ error: 'Invalid request action' });
    return;
  }

  await prisma.$transaction([
    prisma.guildRequest.update({
      where: { id: reqId },
      data: { status: 'ACCEPTED' }
    }),
    prisma.guildMember.upsert({
      where: { guildId_userId: { guildId: request.guildId, userId: request.userId } },
      update: {},
      create: { guildId: request.guildId, userId: request.userId, role: 'member' },
    })
  ]);
  
  res.json({ success: true });
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const id = getParam(req.params.id);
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
  const id = getParam(req.params.id);
  const messages = await prisma.guildMessage.findMany({
    where: { guildId: id },
    include: { user: true },
    orderBy: { createdAt: 'asc' }
  });
  res.json(messages);
});

router.post('/:id/messages', authenticate, async (req: AuthRequest, res: Response) => {
  const id = getParam(req.params.id);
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

router.post('/:id/leave', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const id = getParam(req.params.id);
  const membership = await prisma.guildMember.findUnique({
    where: { guildId_userId: { guildId: id, userId: req.user!.id } },
  });

  if (!membership) {
    res.status(404).json({ error: 'Membership not found' });
    return;
  }

  await prisma.guildMember.delete({
    where: { guildId_userId: { guildId: id, userId: req.user!.id } },
  });
  res.json({ success: true });
});

export default router;
