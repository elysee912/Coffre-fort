import { Router } from 'express';
import os from 'node:os';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';

export const systemRouter = Router();
systemRouter.use(requireAuth, requireRole('admin'));

systemRouter.get('/status', async (_req, res) => {
  const [patients, users, documents, last] = await Promise.all([
    prisma.patient.count(),
    prisma.user.count({ where: { active: true } }),
    prisma.document.count(),
    prisma.auditLog.findFirst({ orderBy: { date: 'desc' } }),
  ]);
  const mem = process.memoryUsage();
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    hostname: os.hostname(),
    memoryMb: { rss: +(mem.rss / 1e6).toFixed(1), heapUsed: +(mem.heapUsed / 1e6).toFixed(1) },
    loadAvg: os.loadavg(),
    counts: { patients, activeUsers: users, documents },
    lastActivity: last?.date ?? null,
  });
});

systemRouter.get('/alerts', async (_req, res) => {
  const alerts = await prisma.systemAlert.findMany({
    orderBy: { date: 'desc' }, take: 50,
  });
  res.json(alerts);
});
