import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { encryptBuffer, decryptBuffer } from '../utils/crypto';
import { logAudit } from '../utils/audit';

export const documentsRouter = Router();
documentsRouter.use(requireAuth);

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_MB = Number(process.env.MAX_FILE_SIZE_MB || 25);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_MB * 1024 * 1024 } });

async function ensureUploadDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true }).catch(() => {});
}

function guessType(mime: string, name: string) {
  const n = name.toLowerCase();
  if (n.includes('ordonnance')) return 'ORDONNANCE' as const;
  if (n.includes('certificat')) return 'CERTIFICAT' as const;
  if (n.includes('analyse') || n.includes('pcr')) return 'ANALYSE' as const;
  if (mime.startsWith('image/') || n.includes('irm') || n.includes('radio')) return 'RADIOLOGIE' as const;
  if (n.includes('compte-rendu') || n.includes('compte_rendu')) return 'COMPTE_RENDU' as const;
  return 'AUTRE' as const;
}

documentsRouter.get('/', async (req, res) => {
  const patientId = req.query.patientId ? Number(req.query.patientId) : undefined;
  const docs = await prisma.document.findMany({
    where: patientId ? { patientId } : {},
    orderBy: { createdAt: 'desc' },
    include: { patient: { select: { nom: true, prenom: true } } },
  });
  res.json(docs);
});

// Upload accessible à admin ET doctor
documentsRouter.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Fichier requis (champ "file")' });
  const role = req.user!.role;
  if (role !== 'admin' && role !== 'doctor') {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  await ensureUploadDir();
  const patientId = req.body.patientId ? Number(req.body.patientId) : null;
  const name = String(req.body.name || req.file.originalname);

  const { data, iv, authTag } = encryptBuffer(req.file.buffer);
  const id = crypto.randomUUID();
  const storagePath = path.join(UPLOAD_DIR, `${id}.enc`);
  await fs.writeFile(storagePath, data);

  const doc = await prisma.document.create({
    data: {
      id, name, mimeType: req.file.mimetype, sizeBytes: req.file.size,
      storagePath, iv, authTag,
      type: guessType(req.file.mimetype, name),
      patientId, uploadedById: req.user!.sub,
    },
  });
  await logAudit(req, { action: 'DOCUMENT_UPLOAD', resource: name });
  res.status(201).json(doc);
});

async function sendDoc(req: any, res: any, inline: boolean) {
  const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
  if (!doc) return res.status(404).json({ message: 'Introuvable' });
  const enc = await fs.readFile(doc.storagePath);
  const buf = decryptBuffer(enc, doc.iv, doc.authTag);
  await logAudit(req, { action: inline ? 'DOCUMENT_VIEW' : 'DOCUMENT_DOWNLOAD', resource: doc.name });
  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename="${encodeURIComponent(doc.name)}"`);
  res.send(buf);
}

documentsRouter.get('/:id/download', (req, res) => sendDoc(req, res, false));
documentsRouter.get('/:id/preview', (req, res) => sendDoc(req, res, true));

documentsRouter.delete('/:id', async (req, res) => {
  const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
  if (!doc) return res.status(404).json({ message: 'Introuvable' });
  await fs.unlink(doc.storagePath).catch(() => {});
  await prisma.document.delete({ where: { id: doc.id } });
  await logAudit(req, { action: 'DOCUMENT_DELETE', resource: doc.name });
  res.status(204).end();
});
