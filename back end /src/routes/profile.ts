import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { logAudit } from '../utils/audit';

export const profileRouter = Router();
profileRouter.use(requireAuth);

const profileSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
});

const passwordSchema = z.object({
  password: z.string().min(8),
});

// GET /api/profile — retourne le profil de l'utilisateur connecté
profileRouter.get('/', async (req, res) => {
  const u = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  if (!u) return res.status(404).json({ message: 'Introuvable' });
  res.json({ id: u.id, username: u.username, name: u.name, email: u.email, role: u.role, active: u.active });
});

// PUT /api/profile — met à jour le profil (name, email)
profileRouter.put('/', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const u = await prisma.user.update({
    where: { id: req.user!.sub },
    data: parsed.data,
  });
  await logAudit(req, { action: 'PROFILE_UPDATE', resource: u.username });
  res.json({ id: u.id, username: u.username, name: u.name, email: u.email, role: u.role, active: u.active });
});

// PUT /api/profile/password — change le mot de passe
profileRouter.put('/password', async (req, res) => {
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.update({ where: { id: req.user!.sub }, data: { passwordHash } });
  await logAudit(req, { action: 'PASSWORD_CHANGE' });
  res.json({ ok: true });
});
