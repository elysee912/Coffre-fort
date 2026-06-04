import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../utils/audit';

export const medicalRouter = Router();
medicalRouter.use(requireAuth);

// ── Médecins
medicalRouter.get('/medecins', async (_req, res) => {
  res.json(await prisma.medecin.findMany({ orderBy: { nom: 'asc' } }));
});
medicalRouter.post('/medecins', requireRole('admin'), async (req, res) => {
  const m = await prisma.medecin.create({ data: req.body });
  await logAudit(req, { action: 'MEDECIN_CREATE', resource: `${m.prenom} ${m.nom}` });
  res.status(201).json(m);
});
medicalRouter.put('/medecins/:id', requireRole('admin'), async (req, res) => {
  const m = await prisma.medecin.update({ where: { id_medecin: Number(req.params.id) }, data: req.body });
  res.json(m);
});
medicalRouter.delete('/medecins/:id', requireRole('admin'), async (req, res) => {
  await prisma.medecin.delete({ where: { id_medecin: Number(req.params.id) } });
  res.status(204).end();
});

// ── Dossier médical
medicalRouter.get('/dossiers/:patientId', async (req, res) => {
  const d = await prisma.dossierMedical.findUnique({
    where: { id_patient: Number(req.params.patientId) },
    include: {
      patient: true,
      consultations: { include: { medecin: true, ordonnances: true, examens: true } },
      hospitalisations: true,
      versions: { orderBy: { date: 'desc' } },
      historiques: { orderBy: { date: 'desc' }, take: 50 },
    },
  });
  if (!d) return res.status(404).json({ message: 'Dossier introuvable' });
  res.json(d);
});

medicalRouter.put('/dossiers/:patientId', requireRole('admin', 'doctor'), async (req, res) => {
  const patientId = Number(req.params.patientId);
  const existing = await prisma.dossierMedical.findUnique({ where: { id_patient: patientId } });
  const data = z.object({ antecedent: z.string().optional(), allergies: z.string().optional(), observation: z.string().optional() }).parse(req.body);

  const dossier = await prisma.dossierMedical.upsert({
    where: { id_patient: patientId },
    update: data,
    create: { id_patient: patientId, ...data },
  });

  // versioning + historique
  await prisma.versionDossier.create({
    data: { id_dossier: dossier.id_dossier, id_patient: patientId, contenu: JSON.stringify(data) },
  });
  if (existing) {
    await prisma.historiqueDossier.create({
      data: {
        id_dossier: dossier.id_dossier,
        type: 'UPDATE',
        ancienne_valeur: JSON.stringify({ antecedent: existing.antecedent, allergies: existing.allergies, observation: existing.observation }),
        nouvelle_valeur: JSON.stringify(data),
      },
    });
  }
  await logAudit(req, { action: 'DOSSIER_UPDATE', resource: `patient #${patientId}` });
  res.json(dossier);
});

// ── Consultations
const consultationSchema = z.object({
  id_dossier: z.number().int(),
  id_medecin: z.number().int(),
  date_consultation: z.string().datetime().optional(),
  diagnostic: z.string().optional(),
  remarques: z.string().optional(),
});

medicalRouter.get('/consultations', async (req, res) => {
  const where = req.query.dossierId ? { id_dossier: Number(req.query.dossierId) } : {};
  res.json(await prisma.consultation.findMany({
    where, orderBy: { date_consultation: 'desc' },
    include: { medecin: true, ordonnances: true, examens: true },
  }));
});

medicalRouter.post('/consultations', requireRole('admin', 'doctor'), async (req, res) => {
  const d = consultationSchema.parse(req.body);
  const c = await prisma.consultation.create({
    data: { ...d, date_consultation: d.date_consultation ? new Date(d.date_consultation) : undefined },
  });
  await logAudit(req, { action: 'CONSULTATION_CREATE', resource: `#${c.id_consultation}` });
  res.status(201).json(c);
});

medicalRouter.put('/consultations/:id', requireRole('admin', 'doctor'), async (req, res) => {
  const c = await prisma.consultation.update({ where: { id_consultation: Number(req.params.id) }, data: req.body });
  res.json(c);
});

medicalRouter.delete('/consultations/:id', requireRole('admin', 'doctor'), async (req, res) => {
  await prisma.consultation.delete({ where: { id_consultation: Number(req.params.id) } });
  res.status(204).end();
});

// ── Ordonnances
medicalRouter.post('/ordonnances', requireRole('admin', 'doctor'), async (req, res) => {
  const o = await prisma.ordonnance.create({ data: req.body });
  await logAudit(req, { action: 'ORDONNANCE_CREATE', resource: `#${o.id_ordonnance}` });
  res.status(201).json(o);
});
medicalRouter.delete('/ordonnances/:id', requireRole('admin', 'doctor'), async (req, res) => {
  await prisma.ordonnance.delete({ where: { id_ordonnance: Number(req.params.id) } });
  res.status(204).end();
});

// ── Examens
medicalRouter.post('/examens', requireRole('admin', 'doctor'), async (req, res) => {
  const e = await prisma.examen.create({ data: req.body });
  await logAudit(req, { action: 'EXAMEN_CREATE', resource: e.type_examen || `#${e.id_examen}` });
  res.status(201).json(e);
});
medicalRouter.delete('/examens/:id', requireRole('admin', 'doctor'), async (req, res) => {
  await prisma.examen.delete({ where: { id_examen: Number(req.params.id) } });
  res.status(204).end();
});

// ── Hospitalisations
medicalRouter.post('/hospitalisations', requireRole('admin', 'doctor'), async (req, res) => {
  const h = await prisma.hospitalisation.create({
    data: { ...req.body, date_entree: new Date(req.body.date_entree), date_sortie: req.body.date_sortie ? new Date(req.body.date_sortie) : null },
  });
  await logAudit(req, { action: 'HOSPITALISATION_CREATE', resource: `#${h.id_hospitalisation}` });
  res.status(201).json(h);
});
medicalRouter.put('/hospitalisations/:id', requireRole('admin', 'doctor'), async (req, res) => {
  const h = await prisma.hospitalisation.update({
    where: { id_hospitalisation: Number(req.params.id) },
    data: { ...req.body, date_entree: req.body.date_entree ? new Date(req.body.date_entree) : undefined, date_sortie: req.body.date_sortie ? new Date(req.body.date_sortie) : undefined },
  });
  res.json(h);
});
