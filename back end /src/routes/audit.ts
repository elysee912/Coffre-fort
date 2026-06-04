import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';

export const auditRouter = Router();
auditRouter.use(requireAuth, requireRole('admin'));

auditRouter.get('/', async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const size = Math.min(100, Math.max(1, Number(req.query.size || 20)));
  const where: any = {};
  // MySQL: 'contains' is case-insensitive by default on most collations
  if (req.query.user) where.userLabel = { contains: String(req.query.user) };
  if (req.query.action) where.action = String(req.query.action);
  if (req.query.from || req.query.to) {
    where.date = {};
    if (req.query.from) where.date.gte = new Date(String(req.query.from));
    if (req.query.to) where.date.lte = new Date(String(req.query.to));
  }
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where, orderBy: { date: 'desc' },
      skip: (page - 1) * size, take: size,
    }),
    prisma.auditLog.count({ where }),
  ]);
  res.json({ items, total, page, size });
});
