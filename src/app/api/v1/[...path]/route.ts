import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { isShowcase } from '@/lib/runtime';
import { z } from 'zod';
import {
  api,
  checkOrigin,
  data,
  HttpError,
  jsonBody,
  requireAdmin,
  throttle,
} from '@/lib/http';
import {
  contentSchema,
  credentialsSchema,
  enquirySchema,
  subscriptionSchema,
} from '@/lib/content-schema';
import {
  db,
  getContent,
  listRevisions,
  restoreRevision,
  writeContent,
} from '@/lib/store';
import {
  checkPassword,
  createAdmin,
  endSession,
  getAdmin,
  hasAdmin,
  hashPassword,
  newSession,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const revisionSchema = z.object({ revision: z.number().int().positive() });
const parts = (req: Request) =>
  new URL(req.url).pathname.replace(/^\/api\/v1\//, '');
const mediaDirectory = () =>
  path.join(
    path.dirname(
      process.env.DATABASE_PATH ||
        path.join(process.cwd(), '.data', 'henzel-whitaker.db'),
    ),
    'media',
  );
const notFound = () => {
  throw new HttpError(
    404,
    'NOT_FOUND',
    'The requested resource was not found.',
  );
};

export const GET = api(async (req) => {
  const route = parts(req);
  if (route === 'content') {
    const state = getContent();
    // Unpublished people never leave the public API. Insight topics are public teasers;
    // their unpublished article bodies stay private.
    state.content.people = state.content.people.filter(
      (person) => person.published,
    );
    state.content.insights = state.content.insights.map((article) =>
      article.published ? article : { ...article, body: '', date: '' },
    );
    return data(state);
  }
  if (/^media\/[a-f0-9-]{36}\.webp$/.test(route)) {
    try {
      const bytes = await readFile(
        path.join(mediaDirectory(), route.split('/')[1]),
      );
      return new Response(bytes, {
        headers: {
          'Content-Type': 'image/webp',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    } catch {
      return notFound();
    }
  }
  if (route === 'auth/session')
    return data({
      admin: await getAdmin(),
      setupAvailable:
        !isShowcase() && process.env.NODE_ENV === 'development' && !hasAdmin(),
    });
  await requireAdmin();
  if (route === 'admin/content') return data(getContent(true));
  if (route === 'admin/revisions') return data({ items: listRevisions() });
  if (route === 'admin/enquiries')
    return data({
      items: db()
        .prepare(
          'SELECT id,name,email,phone,area,message,status,created_at AS createdAt FROM enquiries ORDER BY created_at DESC LIMIT 500',
        )
        .all(),
    });
  if (route === 'admin/subscribers')
    return data({
      items: db()
        .prepare(
          'SELECT id,email,consent_at AS consentAt FROM subscribers ORDER BY consent_at DESC LIMIT 500',
        )
        .all(),
    });
  return notFound();
});

export const POST = api(async (req) => {
  checkOrigin(req);
  const route = parts(req);
  if (route === 'auth/setup') {
    const url = new URL(req.url);
    if (
      process.env.NODE_ENV !== 'development' ||
      !['localhost', '127.0.0.1'].includes(url.hostname) ||
      hasAdmin()
    )
      throw new HttpError(
        403,
        'SETUP_DISABLED',
        'Setup is unavailable. Use the administrator command on the server.',
      );
    throttle(req, 'setup', 5, 900);
    const input = await jsonBody(req, credentialsSchema, 2000);
    const admin = await createAdmin(input.email, input.password);
    await newSession(admin.id);
    return data({ admin }, 201);
  }
  if (route === 'auth/login') {
    throttle(req, 'login', 10, 900);
    const input = await jsonBody(req, credentialsSchema, 2000);
    const admin = db()
      .prepare('SELECT * FROM admins WHERE email=?')
      .get(input.email.toLowerCase());
    // Run scrypt for unknown users too, avoiding an easy account enumeration timing signal.
    const hash = admin
      ? String(admin.password_hash)
      : `${'0'.repeat(32)}:${'0'.repeat(128)}`;
    const valid = await checkPassword(input.password, hash);
    if (!admin || !valid)
      throw new HttpError(
        401,
        'INVALID_CREDENTIALS',
        'The email or password is incorrect.',
      );
    await newSession(String(admin.id));
    return data({ admin: { id: admin.id, email: admin.email } });
  }
  if (route === 'auth/logout') {
    await endSession();
    return new Response(null, { status: 204 });
  }
  if (route === 'enquiries') {
    throttle(req, 'enquiry', 8, 3600);
    const input = await jsonBody(req, enquirySchema, 12000);
    const id = randomUUID();
    if (!input.website)
      db()
        .prepare(
          'INSERT INTO enquiries (id,name,email,phone,area,message,created_at) VALUES (?,?,?,?,?,?,?)',
        )
        .run(
          id,
          input.name,
          input.email.toLowerCase(),
          input.phone,
          input.area,
          input.message,
          new Date().toISOString(),
        );
    return data(
      {
        id,
        message: 'Your enquiry has been received. Our team will review it.',
      },
      201,
    );
  }
  if (route === 'subscriptions') {
    throttle(req, 'subscribe', 10, 3600);
    const input = await jsonBody(req, subscriptionSchema, 2000);
    if (!input.website)
      db()
        .prepare('INSERT OR IGNORE INTO subscribers VALUES (?,?,?)')
        .run(randomUUID(), input.email.toLowerCase(), new Date().toISOString());
    return data(
      {
        message:
          'Thank you. Your interest in the H&W briefing has been registered.',
      },
      202,
    );
  }
  const admin = await requireAdmin();
  if (route === 'auth/password') {
    throttle(req, 'password', 10, 900);
    const input = await jsonBody(
      req,
      z.object({
        currentPassword: z.string().min(1).max(128),
        password: z.string().min(12).max(128),
      }),
      2000,
    );
    const row = db()
      .prepare('SELECT password_hash FROM admins WHERE id=?')
      .get(admin.id)!;
    if (
      !(await checkPassword(input.currentPassword, String(row.password_hash)))
    )
      throw new HttpError(
        401,
        'INVALID_CREDENTIALS',
        'The current password is incorrect.',
      );
    const hash = await hashPassword(input.password);
    db()
      .prepare('UPDATE admins SET password_hash=? WHERE id=?')
      .run(hash, admin.id);
    db().prepare('DELETE FROM sessions WHERE admin_id=?').run(admin.id);
    await newSession(admin.id);
    return data({ message: 'Password updated.' });
  }
  if (route === 'admin/content/publish') {
    const input = await jsonBody(req, revisionSchema, 2000);
    return data(
      writeContent(undefined, input.revision, 'publish', admin.email),
    );
  }
  const restore = route.match(/^admin\/revisions\/([a-f0-9-]{36})\/restore$/);
  if (restore) {
    const input = await jsonBody(req, revisionSchema, 2000);
    const state = restoreRevision(restore[1], input.revision, admin.email);
    if (!state) return notFound();
    return data(state);
  }
  if (route === 'admin/media') {
    throttle(req, 'upload', 30, 3600);
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        req.headers.get('content-type') || '',
      )
    )
      throw new HttpError(
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'Upload a JPG, PNG or WebP image.',
      );
    const reader = req.body?.getReader();
    if (!reader)
      throw new HttpError(422, 'VALIDATION_ERROR', 'Choose an image.');
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 5 * 1024 * 1024) {
        await reader.cancel();
        throw new HttpError(
          413,
          'BODY_TOO_LARGE',
          'Images must be smaller than 5 MB.',
        );
      }
      chunks.push(value);
    }
    let output: Buffer;
    try {
      output = await sharp(Buffer.concat(chunks), {
        limitInputPixels: 40_000_000,
      })
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      throw new HttpError(
        422,
        'INVALID_IMAGE',
        'This image could not be read. Choose a valid JPG, PNG or WebP.',
      );
    }
    const id = `${randomUUID()}.webp`;
    await mkdir(mediaDirectory(), { recursive: true });
    await writeFile(path.join(mediaDirectory(), id), output);
    return data({ id, url: `/api/v1/media/${id}` }, 201);
  }
  return notFound();
});

export const PUT = api(async (req) => {
  checkOrigin(req);
  const admin = await requireAdmin();
  if (parts(req) !== 'admin/content') return notFound();
  const input = await jsonBody(
    req,
    z.object({ content: contentSchema, revision: z.number().int().positive() }),
  );
  return data(writeContent(input.content, input.revision, 'save', admin.email));
});

export const PATCH = api(async (req) => {
  checkOrigin(req);
  await requireAdmin();
  const match = parts(req).match(/^admin\/enquiries\/([a-f0-9-]{36})$/);
  if (!match) return notFound();
  const input = await jsonBody(
    req,
    z.object({ status: z.enum(['new', 'read', 'archived']) }),
    2000,
  );
  const result = db()
    .prepare('UPDATE enquiries SET status=? WHERE id=?')
    .run(input.status, match[1]);
  if (!result.changes) return notFound();
  return data({ id: match[1], status: input.status });
});
