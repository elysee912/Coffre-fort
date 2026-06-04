import crypto from 'crypto';

// Clé dérivée du JWT_SECRET pour le chiffrement des documents au repos.
// En production, utiliser une KMS dédiée.
const KEY = crypto
  .createHash('sha256')
  .update(process.env.JWT_SECRET || 'dev-secret-change-me')
  .digest();

export function encryptBuffer(buf: Buffer) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const enc = Buffer.concat([cipher.update(buf), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return { data: enc, iv: iv.toString('base64'), authTag: authTag.toString('base64') };
}

export function decryptBuffer(buf: Buffer, ivB64: string, tagB64: string) {
  const iv = Buffer.from(ivB64, 'base64');
  const tag = Buffer.from(tagB64, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(buf), decipher.final()]);
}
