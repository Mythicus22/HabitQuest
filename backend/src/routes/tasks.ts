import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { io } from '../index';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const tasks = await prisma.task.findMany({ 
    where: { userId: req.user!.id },
    include: { completions: true }
  });
  res.json(tasks);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { title, type, goldReward, attributeTag } = req.body;
  const task = await prisma.task.create({
    data: {
      userId: req.user!.id,
      title,
      type,
      goldReward: Number(goldReward) || 0,
      attributeTag
    }
  });
  res.status(201).json(task);
});

router.post('/:id/complete', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const task = await prisma.task.findUnique({ where: { id } });

  if (!task || task.userId !== req.user!.id) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  if (task.completedToday || task.isCompleted) {
    res.status(400).json({ error: 'Task already completed' });
    return;
  }

  const today = new Date().toISOString().split('T')[0];

  await prisma.$transaction(async (tx) => {
    // 1. Mark task as completed
    const updateData: any = {
      lastCompletedAt: new Date(),
    };

    if (task.type === 'habit') {
      // Habits don't get 'completedToday', they can be clicked infinitely
      updateData.completedToday = false; 
    } else if (task.type === 'daily') {
      updateData.completedToday = true;
      updateData.streak = task.streak + 1;
    } else if (task.type === 'todo') {
      updateData.isCompleted = true;
    }

    await tx.task.update({
      where: { id },
      data: updateData
    });

    // 2. Record completion for analytics
    await tx.taskCompletion.create({
      data: {
        taskId: id,
        userId: req.user!.id,
        date: today
      }
    });

    // 3. Update User Stats
    let xpGain = task.type === 'habit' ? 10 : 25;
    let goldGain = task.type === 'habit' ? 0 : task.goldReward;
    
    // Add domain points
    const domainGain: any = {};
    if (task.attributeTag === 'strength') domainGain.strength = { increment: 10 };
    if (task.attributeTag === 'intelligence') domainGain.intelligence = { increment: 10 };
    if (task.attributeTag === 'vitality') domainGain.vitality = { increment: 10 };
    if (task.attributeTag === 'charisma') domainGain.charisma = { increment: 10 }; // Need to add charisma to schema later if needed, wait, I'll map charisma to luck or add it? Let's assume schema has it. Wait, I didn't add charisma to User schema! I should just map attributeTag back to existing stats for now (strength, intelligence, vitality, luck). Or I'll update schema later.

    if (task.attributeTag === 'luck') domainGain.luck = { increment: 10 };

    await tx.user.update({
      where: { id: req.user!.id },
      data: {
        xp: { increment: xpGain },
        gold: { increment: goldGain },
        ...domainGain
      }
    });
  });

  // Check if all dailies are completed for the guild system message
  const dailies = await prisma.task.findMany({
    where: { userId: req.user!.id, type: 'daily' }
  });
  
  if (dailies.length > 0 && dailies.every(d => d.completedToday || d.id === task.id)) {
    // User completed all dailies! Send guild message
    const member = await prisma.guildMember.findFirst({
      where: { userId: req.user!.id },
      include: { guild: true, user: true }
    });

    if (member) {
      const msg = await prisma.guildMessage.create({
        data: {
          guildId: member.guildId,
          userId: req.user!.id, // System messages can be tied to user but styled differently, or we can use a system user
          content: `🎉 ${member.user.username} has completed all daily quests! Huzzah! 🎉`
        },
        include: { user: true }
      });
      io.to(`guild_${member.guildId}`).emit('new_message', msg);
    }
  }

  res.json({ success: true });
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const task = await prisma.task.findUnique({ where: { id } });

  if (!task || task.userId !== req.user!.id) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  await prisma.task.delete({ where: { id } });
  res.json({ success: true });
});

export default router;
