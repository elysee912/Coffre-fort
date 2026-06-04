import type { Request } from 'express';
import { prisma } from '../prisma';

export async function logAudit(req: Request, opts: {
  action: string;
  resource?: string;
  status?: 'success' | 'failure';
  details?: string;
  userId?: string | null;
  userLabel?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        action: opts.action,
        resource: opts.resource ?? null,
        status: opts.status ?? 'success',
        details: opts.details ?? null,
        ip: (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || null,
        userId: opts.userId ?? req.user?.sub ?? null,
        userLabel: opts.userLabel ?? req.user?.username ?? null,
      },
    });
  } catch (e) {
    console.error('[audit] failed:', e);
  }
}
