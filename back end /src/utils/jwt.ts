import jwt from 'jsonwebtoken';
import type { UserRole } from '@prisma/client';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const EXPIRES = (process.env.JWT_EXPIRES_IN || '12h') as jwt.SignOptions['expiresIn'];

export interface JwtPayload {
  sub: string;
  username: string;
  role: UserRole;
}

export const signJwt = (p: JwtPayload) => jwt.sign(p, SECRET, { expiresIn: EXPIRES });
export const verifyJwt = (t: string) => jwt.verify(t, SECRET) as JwtPayload;
