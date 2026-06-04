import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../utils/audit';

export const patientsRouter = Router();

const patientSchema = z.object({
  nom: z.string().min(1),
  prenom: z.string().min(1),
  date_naissance: z.string().datetime().optional().nullable(),
  email: z.string().email().optional().nullable(),
  adresse: z.string().optional().nullable(),
  numero_telephone: z.string().optional().nullable(),
  // Optionnel: mot de passe pour créer un compte utilisateur
  password: z.string().min(8).optional().nullable(),
});

// Accès patient par code (public)
patientsRouter.post('/access', async (req, res) => {
  const code = String(req.body?.code || '').trim();
  if (!code) return res.status(400).json({ message: 'Code requis' });
  const patient = await prisma.patient.findUnique({
    where: { code_acces: code },
    include: { dossier_medical: true, documents: true },
  });
  if (!patient) {
    await logAudit(req, { action: 'PATIENT_ACCESS_FAILED', resource: code, status: 'failure' });
    return res.status(404).json({ message: 'Code invalide' });
  }
  await logAudit(req, { action: 'PATIENT_ACCESS', resource: `${patient.prenom} ${patient.nom}` });
  res.json(patient);
});

patientsRouter.use(requireAuth);

patientsRouter.get('/', async (_req, res) => {
  const patients = await prisma.patient.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { documents: true } }, user: { select: { username: true, email: true } } },
  });
  res.json(patients);
});

patientsRouter.get('/:id', async (req, res) => {
  const p = await prisma.patient.findUnique({
    where: { id_patient: Number(req.params.id) },
    include: {
      dossier_medical: {
        include: { consultations: { include: { medecin: true, ordonnances: true, examens: true } }, hospitalisations: true, versions: true },
      },
      documents: true,
      medecins: true,
      user: { select: { id: true, username: true, email: true, active: true } },
    },
  });
  if (!p) return res.status(404).json({ message: 'Introuvable' });
  res.json(p);
});

patientsRouter.post('/', requireRole('admin', 'doctor'), async (req, res) => {
  const parsed = patientSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const { password, ...patientData } = parsed.data;

  // Créer le patient avec son dossier médical
  const p = await prisma.patient.create({
    data: {
      ...patientData,
      date_naissance: patientData.date_naissance ? new Date(patientData.date_naissance) : null,
      dossier_medical: { create: {} },
    },
  });

  let userAccount = null;

  // Si un mot de passe est fourni ET un email, créer automatiquement un compte utilisateur
  if (password && patientData.email) {
    const username = `${patientData.prenom.toLowerCase().replace(/\s+/g, '')}.${patientData.nom.toLowerCase().replace(/\s+/g, '')}`;
    const passwordHash = await bcrypt.hash(password, 10);
    try {
      userAccount = await prisma.user.create({
        data: {
          username,
          email: patientData.email,
          name: `${patientData.prenom} ${patientData.nom}`,
          role: 'patient',
          passwordHash,
          patientId: p.id_patient,
        },
      });
    } catch {
      // Si username déjà pris, ajouter un suffixe
      const usernameFallback = `${username}_${p.id_patient}`;
      userAccount = await prisma.user.create({
        data: {
          username: usernameFallback,
          email: patientData.email,
          name: `${patientData.prenom} ${patientData.nom}`,
          role: 'patient',
          passwordHash,
          patientId: p.id_patient,
        },
      });
    }
  }

  await logAudit(req, { action: 'PATIENT_CREATE', resource: `${p.prenom} ${p.nom}` });
  res.status(201).json({ ...p, userAccount: userAccount ? { username: userAccount.username } : null });
});

patientsRouter.put('/:id', requireRole('admin', 'doctor'), async (req, res) => {
  const { password, ...rest } = req.body ?? {};
  const parsed = patientSchema.partial().safeParse(rest);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const d = parsed.data;
  const p = await prisma.patient.update({
    where: { id_patient: Number(req.params.id) },
    data: { ...d, date_naissance: d.date_naissance ? new Date(d.date_naissance) : undefined },
  });

  // Si un nouveau mot de passe est fourni, mettre à jour le compte utilisateur lié
  if (password) {
    const existingUser = await prisma.user.findFirst({ where: { patientId: p.id_patient } });
    if (existingUser) {
      const passwordHash = await bcrypt.hash(password, 10);
      await prisma.user.update({ where: { id: existingUser.id }, data: { passwordHash } });
    }
  }

  await logAudit(req, { action: 'PATIENT_UPDATE', resource: `${p.prenom} ${p.nom}` });
  res.json(p);
});

patientsRouter.delete('/:id', requireRole('admin'), async (req, res) => {
  const p = await prisma.patient.delete({ where: { id_patient: Number(req.params.id) } });
  await logAudit(req, { action: 'PATIENT_DELETE', resource: `${p.prenom} ${p.nom}` });
  res.status(204).end();
});
