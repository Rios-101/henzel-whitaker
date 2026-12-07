import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { defaultContent } from './default-content';
import { contentSchema, type SiteContent } from './content-schema';
import { isShowcase } from './runtime';

const globalDb = globalThis as unknown as { hwDb?: DatabaseSync };
export function db() {
  if (isShowcase())
    throw new Error('Persistent storage is disabled in the design preview.');
  if (globalDb.hwDb) return globalDb.hwDb;
  const file =
    process.env.DATABASE_PATH ||
    path.join(process.cwd(), '.data', 'henzel-whitaker.db');
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });
  const database = new DatabaseSync(file);
  database.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS admins (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, admin_id TEXT NOT NULL REFERENCES admins(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY CHECK(id=1), draft TEXT NOT NULL, published TEXT NOT NULL, revision INTEGER NOT NULL, updated_at TEXT NOT NULL, published_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS revisions (id TEXT PRIMARY KEY, content TEXT NOT NULL, action TEXT NOT NULL, created_at TEXT NOT NULL, admin_email TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, area TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS subscribers (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, consent_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL);
  `);
  const now = new Date().toISOString();
  const seed = JSON.stringify(defaultContent);
  database
    .prepare('INSERT OR IGNORE INTO content VALUES (1, ?, ?, 1, ?, ?)')
    .run(seed, seed, now, now);
  globalDb.hwDb = database;
  return database;
}
export type ContentState = {
  content: SiteContent;
  revision: number;
  updatedAt: string;
  publishedAt: string;
};
export function getContent(draft = false): ContentState {
  if (isShowcase()) {
    return {
      content: structuredClone(defaultContent),
      revision: 1,
      updatedAt: '2026-12-05T00:00:00.000Z',
      publishedAt: '2026-12-05T00:00:00.000Z',
    };
  }
  const row = db().prepare('SELECT * FROM content WHERE id=1').get()!;
  return {
    content: contentSchema.parse(
      JSON.parse(String(draft ? row.draft : row.published)),
    ),
    revision: Number(row.revision),
    updatedAt: String(row.updated_at),
    publishedAt: String(row.published_at),
  };
}
export class ConflictError extends Error {}
export function writeContent(
  input: SiteContent | undefined,
  expectedRevision: number,
  action: 'save' | 'publish' | 'restore',
  email: string,
) {
  const database = db();
  database.exec('BEGIN IMMEDIATE');
  try {
    const current = getContent(true);
    if (current.revision !== expectedRevision)
      throw new ConflictError(
        'This draft changed in another session. Reload before editing.',
      );
    const content = contentSchema.parse(input || current.content);
    const serialized = JSON.stringify(content);
    const now = new Date().toISOString();
    database
      .prepare('INSERT INTO revisions VALUES (?, ?, ?, ?, ?)')
      .run(randomUUID(), JSON.stringify(current.content), action, now, email);
    if (action === 'publish') {
      database
        .prepare(
          'UPDATE content SET draft=?, published=?, revision=revision+1, updated_at=?, published_at=? WHERE id=1',
        )
        .run(serialized, serialized, now, now);
    } else
      database
        .prepare(
          'UPDATE content SET draft=?, revision=revision+1, updated_at=? WHERE id=1',
        )
        .run(serialized, now);
    // Keep the most recent 100 snapshots. Restoring always creates a new snapshot.
    database.exec(
      'DELETE FROM revisions WHERE id NOT IN (SELECT id FROM revisions ORDER BY created_at DESC, rowid DESC LIMIT 100)',
    );
    database.exec('COMMIT');
    return getContent(true);
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}
export function listRevisions() {
  return db()
    .prepare(
      'SELECT id, action, created_at AS createdAt, admin_email AS adminEmail FROM revisions ORDER BY created_at DESC, rowid DESC LIMIT 100',
    )
    .all();
}
export function restoreRevision(id: string, revision: number, email: string) {
  const snapshot = db()
    .prepare('SELECT content FROM revisions WHERE id=?')
    .get(id);
  if (!snapshot) return null;
  return writeContent(
    contentSchema.parse(JSON.parse(String(snapshot.content))),
    revision,
    'restore',
    email,
  );
}
export function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): boolean {
  const database = db();
  const now = Date.now();
  database.prepare('DELETE FROM rate_limits WHERE reset_at < ?').run(now);
  database
    .prepare(
      'INSERT INTO rate_limits VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count=count+1',
    )
    .run(key, now + windowSeconds * 1000);
  return (
    Number(
      database.prepare('SELECT count FROM rate_limits WHERE key=?').get(key)
        ?.count,
    ) <= limit
  );
}
