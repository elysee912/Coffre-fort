import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { authRouter } from './routes/auth';
import { usersRouter } from './routes/users';
import { patientsRouter } from './routes/patients';
import { documentsRouter } from './routes/documents';
import { auditRouter } from './routes/audit';
import { systemRouter } from './routes/system';
import { medicalRouter } from './routes/medical';
import { profileRouter } from './routes/profile';
import { notificationsRouter } from './routes/notifications';

const app = express();
const PORT = Number(process.env.PORT || 8080);
const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',').map((s) => s.trim()).filter(Boolean);

app.use(helmet());
app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/profile', profileRouter);
app.use('/api/patients', patientsRouter);
app.use('/api/documents', documentsRouter);
app.use('/api/audit', auditRouter);
app.use('/api/system', systemRouter);
app.use('/api/medical', medicalRouter);
app.use('/api/notifications', notificationsRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  if (err?.name === 'ZodError') return res.status(400).json({ errors: err.flatten() });
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Fichier trop volumineux' });
  res.status(500).json({ message: err.message || 'Erreur serveur' });
});

app.listen(PORT, () => console.log(`✓ API en écoute sur http://localhost:${PORT}`));
