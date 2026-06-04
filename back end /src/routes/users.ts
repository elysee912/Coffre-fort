import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../utils/audit';

export const usersRouter = Router();
usersRouter.use(requireAuth, requireRole('admin'));

const createSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(8),
  role: z.enum(['admin', 'doctor', 'patient']).default('doctor'),
});

usersRouter.get('/', async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, username: true, email: true, name: true, role: true, active: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
});

usersRouter.get('/:id', async (req, res) => {
  const u = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!u) return res.status(404).json({ message: 'Introuvable' });
  res.json({ id: u.id, username: u.username, email: u.email, name: u.name, role: u.role, active: u.active });
});

usersRouter.post('/', async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const u = await prisma.user.create({
    data: { ...parsed.data, passwordHash, password: undefined as never },
  });
  await logAudit(req, { action: 'USER_CREATE', resource: u.username });
  res.status(201).json({ id: u.id, username: u.username, email: u.email, name: u.name, role: u.role, active: u.active });
});

usersRouter.put('/:id', async (req, res) => {
  const { password, ...rest } = req.body ?? {};
  const data: Record<string, unknown> = { ...rest };
  if (password) data.passwordHash = await bcrypt.hash(password, 10);
  const u = await prisma.user.update({ where: { id: req.params.id }, data });
  await logAudit(req, { action: 'USER_UPDATE', resource: u.username });
  res.json({ id: u.id, username: u.username, email: u.email, name: u.name, role: u.role, active: u.active });
});

usersRouter.delete('/:id', async (req, res) => {
  const u = await prisma.user.delete({ where: { id: req.params.id } });
  await logAudit(req, { action: 'USER_DELETE', resource: u.username });
  res.status(204).end();
});
