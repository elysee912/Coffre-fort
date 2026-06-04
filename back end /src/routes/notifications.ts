import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

// GET /api/notifications — liste les alertes système (admin only for full list)
notificationsRouter.get('/', async (req, res) => {
  const alerts = await prisma.systemAlert.findMany({
    orderBy: { date: 'desc' },
    take: 50,
  });
  res.json(alerts);
});

// POST /api/notifications — crée une alerte (admin)
notificationsRouter.post('/', requireRole('admin'), async (req, res) => {
  const schema = z.object({
    level: z.string(),
    title: z.string().min(1),
    message: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const alert = await prisma.systemAlert.create({ data: parsed.data });
  res.status(201).json(alert);
});

// PUT /api/notifications/:id/resolve — marque comme résolue (admin)
notificationsRouter.put('/:id/resolve', requireRole('admin'), async (req, res) => {
  const alert = await prisma.systemAlert.update({
    where: { id: req.params.id },
    data: { resolved: true },
  });
  res.json(alert);
});

// DELETE /api/notifications/:id (admin)
notificationsRouter.delete('/:id', requireRole('admin'), async (req, res) => {
  await prisma.systemAlert.delete({ where: { id: req.params.id } });
  res.status(204).end();
});
