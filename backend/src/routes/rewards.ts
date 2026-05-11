import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const getParam = (value: string | string[]) => Array.isArray(value) ? value[0] : value;

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const rewards = await prisma.reward.findMany({ where: { userId: req.user!.id } });
  res.json(rewards);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { title, cost, icon, description } = req.body;
  const reward = await prisma.reward.create({
    data: {
      userId: req.user!.id,
      title,
      cost,
      icon: icon || 'star',
      description
    }
  });
  res.json(reward);
});

router.get('/inventory', authenticate, async (req: AuthRequest, res: Response) => {
  const items = await prisma.inventoryItem.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

router.post('/:id/purchase', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const rewardId = getParam(req.params.id);
  const reward = await prisma.reward.findUnique({ where: { id: rewardId } });

  if (!reward || reward.userId !== req.user!.id) {
    res.status(404).json({ error: 'Reward not found' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (user!.gold < reward.cost) {
    res.status(400).json({ error: 'Not enough gold' });
    return;
  }

  // Deduct gold and add to inventory
  const [updatedUser, inventoryItem] = await prisma.$transaction([
    prisma.user.update({
      where: { id: req.user!.id },
      data: { gold: { decrement: reward.cost } }
    }),
    prisma.inventoryItem.create({
      data: {
        userId: req.user!.id,
        title: reward.title,
        icon: reward.icon,
        description: reward.description
      }
    })
  ]);

  res.json({ success: true, user: updatedUser, inventoryItem });
});

router.delete('/inventory/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.inventoryItem.delete({ where: { id: getParam(req.params.id) } });
  res.json({ success: true });
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.reward.delete({ where: { id: getParam(req.params.id) } });
  res.json({ success: true });
});

export default router;
