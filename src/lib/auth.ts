import {
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  createHash,
} from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { db } from './store';
import { isShowcase } from './runtime';

const derive = promisify(scrypt);
export const sessionCookie = 'hw_session';
export const sessionLifetime = 60 * 60 * 8;
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString('hex')}`;
}
export async function checkPassword(password: string, encoded: string) {
  const [salt, digest] = encoded.split(':');
  const derived = (await derive(password, salt, 64)) as Buffer;
  const expected = Buffer.from(digest, 'hex');
  return (
    expected.length === derived.length && timingSafeEqual(expected, derived)
  );
}
export function hasAdmin() {
  return (
    Number(db().prepare('SELECT count(*) AS total FROM admins').get()?.total) >
    0
  );
}
export async function createAdmin(email: string, password: string) {
  const hash = await hashPassword(password);
  // The conditional insert also closes simultaneous first-account setup races.
  const id = randomUUID();
  const result = db()
    .prepare(
      'INSERT INTO admins (id, email, password_hash) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM admins)',
    )
    .run(id, email.toLowerCase(), hash);
  if (!result.changes) throw new Error('An administrator already exists.');
  return { id, email: email.toLowerCase() };
}
export const tokenHash = (token: string) =>
  createHash('sha256').update(token).digest('hex');
export async function newSession(adminId: string) {
  const token = randomBytes(32).toString('hex');
  const expires = Date.now() + sessionLifetime * 1000;
  db().prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
  db()
    .prepare('INSERT INTO sessions VALUES (?, ?, ?)')
    .run(tokenHash(token), adminId, expires);
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: sessionLifetime,
  });
}
export async function getAdmin() {
  if (isShowcase()) return null;
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  const row = db()
    .prepare(
      'SELECT admins.id, admins.email FROM sessions JOIN admins ON admins.id=sessions.admin_id WHERE token_hash=? AND expires>?',
    )
    .get(tokenHash(token), Date.now());
  return row ? { id: String(row.id), email: String(row.email) } : null;
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token)
    db()
      .prepare('DELETE FROM sessions WHERE token_hash=?')
      .run(tokenHash(token));
  jar.delete(sessionCookie);
}
