import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from 'cloudinary';
import prisma from '../prisma';
import { JWT_SECRET, authenticate, AuthRequest } from '../middleware/auth';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const router = Router();

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET);
  res.json({ token, user: { id: user.id, username: user.username, level: user.level, avatarUrl: user.avatarUrl } });
});

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const { username, password, avatarUrl } = req.body;
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        username,
        passwordHash,
        avatarUrl: avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCE0BiH9K3bYxGb0BnTNUpilTL7hyj9nigSTiAREB3qZYkN6bYRNeeu9OuWx4jzcl0hQoWFnBvGzCPhXp_OL9RyHAb3KchHDzJqUJC3NQHCjZCbD46xy4kV-POJCzHx6IUOLZvL1i7EQUs27RUKLLyVc8kv8ksJCEV1JZJHkUSaW1JIDfDWYF2239kvXD9VceJ4Shb_MurgNar0lGhB1ryEZUK7B-BToWnBsCug5t7ueMviBOi7qgHdn8bma-QzxRy1UiroqWpcPUxv'
      }
    });
    const token = jwt.sign({ id: user.id }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, level: user.level, avatarUrl: user.avatarUrl } });
  } catch (error) {
    res.status(400).json({ error: 'Username already exists' });
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    include: { tasks: true, rewards: true }
  });
  res.json(user);
});

router.get('/upload-signature', async (req: Request, res: Response): Promise<void> => {
  if (!process.env.CLOUDINARY_API_SECRET || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_CLOUD_NAME) {
    res.status(503).json({ error: 'Cloudinary is not configured on this server' });
    return;
  }

  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder: 'habit-quest-avatars' }, process.env.CLOUDINARY_API_SECRET);
  res.json({ timestamp, signature, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.CLOUDINARY_CLOUD_NAME });
});

router.put('/avatar', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { avatarUrl } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { avatarUrl }
  });
  res.json({ success: true, user: { id: user.id, username: user.username, level: user.level, avatarUrl: user.avatarUrl } });
});

export default router;
