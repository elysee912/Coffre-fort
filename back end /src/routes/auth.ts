import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma';
import { signJwt } from '../utils/jwt';
import { requireAuth } from '../middleware/auth';
import { logAudit } from '../utils/audit';

export const authRouter = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Identifiants invalides', error: 'Identifiants incorrects' });
  }
  
  const { username, password } = parsed.data;

  // Recherche de l'utilisateur par username ou email
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: username },
        { email: username }
      ]
    },
  });

  // Si l'utilisateur n'existe pas
  if (!user) {
    await logAudit(req, { action: 'LOGIN_FAILED', resource: username, status: 'failure', userLabel: 'Inconnu' });
    return res.status(401).json({ message: 'Identifiants incorrects', error: 'Identifiants incorrects' });
  }

  // Vérification du mot de passe haché
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    await logAudit(req, { action: 'LOGIN_FAILED', resource: username, status: 'failure', userLabel: user.name || 'Inconnu' });
    return res.status(401).json({ message: 'Identifiants incorrects', error: 'Identifiants incorrects' });
  }

  // Génération du token JWT
  const token = signJwt({ sub: user.id, username: user.username, role: user.role });
  
  await logAudit(req, { action: 'LOGIN_SUCCESS', userId: user.id, userLabel: user.name });
  
  return res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name, email: user.email, role: user.role },
  });
});

authRouter.post('/logout', requireAuth, async (req, res) => {
  await logAudit(req, { action: 'LOGOUT' });
  return res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const u = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  if (!u) return res.status(404).json({ message: 'Utilisateur introuvable' });
  return res.json({ id: u.id, username: u.username, name: u.name, email: u.email, role: u.role });
});