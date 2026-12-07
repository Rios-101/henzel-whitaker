import { writeFileSync, mkdirSync } from 'node:fs';
import { z } from 'zod';
import {
  contentSchema,
  credentialsSchema,
  enquirySchema,
  subscriptionSchema,
} from '../src/lib/content-schema';
import { defaultContent } from '../src/lib/default-content';

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: unknown) => ({ 'application/json': { schema } });
const response = (description: string, schema?: unknown) => ({
  description,
  ...(schema ? { content: json(schema) } : {}),
});
const errorResponses = Object.fromEntries(
  [400, 401, 403, 404, 409, 413, 415, 422, 429, 500, 503].map((status) => [
    String(status),
    { $ref: `#/components/responses/Error${status}` },
  ]),
);
const body = (schema: unknown) => ({ required: true, content: json(schema) });
const revisionBody = body(ref('RevisionInput'));
const operation = (
  id: string,
  summary: string,
  authenticated: boolean,
  successStatus: string,
  schema: unknown,
  extra: Record<string, unknown> = {},
) => ({
  operationId: id,
  summary,
  tags: [authenticated ? 'Administration' : 'Public'],
  security: authenticated ? [{ adminSession: [] }] : [],
  responses: {
    [successStatus]: response('Success', schema),
    ...errorResponses,
  },
  ...extra,
});
const schema = (value: z.ZodType) => {
  const generated = z.toJSONSchema(value, { io: 'input' });
  delete generated.$schema;
  return generated;
};
const stateSchema = {
  type: 'object',
  required: ['content', 'revision', 'updatedAt', 'publishedAt'],
  properties: {
    content: ref('SiteContent'),
    revision: { type: 'integer', minimum: 1 },
    updatedAt: { type: 'string', format: 'date-time' },
    publishedAt: { type: 'string', format: 'date-time' },
  },
};
const admin = {
  type: 'object',
  required: ['id', 'email'],
  properties: {
    id: { type: 'string', format: 'uuid' },
    email: { type: 'string', format: 'email' },
  },
};
const message = {
  type: 'object',
  required: ['message'],
  properties: { message: { type: 'string' } },
};
const itemList = (items: unknown) => ({
  type: 'object',
  required: ['items'],
  properties: { items: { type: 'array', maxItems: 500, items } },
});
const uuidParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string', format: 'uuid' },
};
const document = {
  openapi: '3.1.0',
  info: {
    title: 'Henzel & Whitaker Website API',
    version: '1.1.0',
    description:
      'Implemented Next.js API. On Vercel or with SITE_MODE=showcase, only GET /content and GET /auth/session are enabled; all other operations return 503 SHOWCASE_MODE without accessing persistence. In full mode, same-origin cookie authentication applies. All POST, PUT and PATCH requests must include an Origin matching SITE_URL (even server-to-server clients). Send JSON unless uploading raw image bytes. The website uses the local content repository on the server; a replacement backend must also replace that repository adapter. See docs/API-CONTRACT.md for behaviour and integration notes.',
  },
  servers: [{ url: '/api/v1', description: 'Same-origin website API' }],
  tags: [{ name: 'Public' }, { name: 'Administration' }],
  paths: {
    '/content': {
      get: operation(
        'getPublishedContent',
        'Published website content',
        false,
        '200',
        ref('ContentState'),
        {
          description:
            'Returns published content only. Unpublished people are omitted. Insight topics remain visible as teasers, but unpublished bodies and dates are blanked. revision and updatedAt describe the latest draft metadata; consumers must not infer draft text from these values.',
        },
      ),
    },
    '/auth/session': {
      get: operation(
        'getSession',
        'Current session and local setup availability',
        false,
        '200',
        {
          type: 'object',
          required: ['admin', 'setupAvailable'],
          properties: {
            admin: { anyOf: [admin, { type: 'null' }] },
            setupAvailable: { type: 'boolean' },
          },
        },
      ),
    },
    '/auth/setup': {
      post: operation(
        'setupLocalAdministrator',
        'Create first administrator (local development only)',
        false,
        '201',
        { type: 'object', required: ['admin'], properties: { admin } },
        {
          description:
            'Only in development, on localhost/127.0.0.1, and when no administrator exists. Production setup uses the operator CLI. Sets the session cookie. Maximum 5 attempts per 15 minutes.',
          requestBody: body(ref('Credentials')),
        },
      ),
    },
    '/auth/login': {
      post: operation(
        'login',
        'Administrator sign-in',
        false,
        '200',
        { type: 'object', required: ['admin'], properties: { admin } },
        {
          description:
            'Sets hw_session cookie. Maximum 10 attempts per 15 minutes. No bearer tokens. Passwords are never returned.',
          requestBody: body(ref('Credentials')),
        },
      ),
    },
    '/auth/logout': {
      post: operation('logout', 'Revoke current session', false, '204', null),
    },
    '/auth/password': {
      post: operation(
        'changePassword',
        'Change password and revoke all existing sessions',
        true,
        '200',
        message,
        {
          description:
            'Requires current password. Establishes a new session after revoking all existing sessions.',
          requestBody: body({
            type: 'object',
            required: ['currentPassword', 'password'],
            properties: {
              currentPassword: { type: 'string', minLength: 1, maxLength: 128 },
              password: { type: 'string', minLength: 12, maxLength: 128 },
            },
          }),
        },
      ),
    },
    '/admin/content': {
      get: operation(
        'getDraftContent',
        'Read current website draft',
        true,
        '200',
        ref('ContentState'),
      ),
      put: operation(
        'saveDraftContent',
        'Replace website draft',
        true,
        '200',
        ref('ContentState'),
        {
          description:
            'Atomically checks the expected revision, snapshots the previous draft, updates the draft, and increments revision. Live content does not change. Returns 409 if revision is stale. Maximum body: 250000 bytes. Unknown schema keys are stripped.',
          requestBody: body({
            type: 'object',
            required: ['content', 'revision'],
            properties: {
              content: ref('SiteContent'),
              revision: { type: 'integer', minimum: 1 },
            },
          }),
        },
      ),
    },
    '/admin/content/publish': {
      post: operation(
        'publishContent',
        'Publish saved draft',
        true,
        '200',
        ref('ContentState'),
        {
          description:
            'Copies the saved draft to the published snapshot atomically, increments revision and publishedAt. The editor saves unsaved edits first using PUT /admin/content. A concurrent write returns 409.',
          requestBody: revisionBody,
        },
      ),
    },
    '/admin/revisions': {
      get: operation(
        'listRevisions',
        'List previous draft snapshots, newest first',
        true,
        '200',
        {
          type: 'object',
          required: ['items'],
          properties: {
            items: {
              type: 'array',
              maxItems: 100,
              items: {
                type: 'object',
                required: ['id', 'action', 'createdAt', 'adminEmail'],
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  action: {
                    type: 'string',
                    enum: ['save', 'publish', 'restore'],
                  },
                  createdAt: { type: 'string', format: 'date-time' },
                  adminEmail: { type: 'string', format: 'email' },
                },
              },
            },
          },
        },
        {
          description:
            'Each entry captures the draft BEFORE the named action. The latest 100 snapshots are retained. No article text or confidential message contents are included in this listing.',
        },
      ),
    },
    '/admin/revisions/{id}/restore': {
      post: operation(
        'restoreRevision',
        'Restore a snapshot to draft',
        true,
        '200',
        ref('ContentState'),
        {
          parameters: [uuidParam],
          description:
            'Does not publish. Preserves the draft being replaced as another snapshot. Returns 404 for a missing snapshot and 409 for stale expected revision.',
          requestBody: revisionBody,
        },
      ),
    },
    '/enquiries': {
      post: operation(
        'createEnquiry',
        'Store an enquiry in the firm inbox',
        false,
        '201',
        {
          type: 'object',
          required: ['id', 'message'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            message: { type: 'string' },
          },
        },
        {
          description:
            'Stores the message without sending email. Explicit consent required. website is an anti-spam honeypot: a nonempty value produces the same response but no storage. Maximum 8 requests/hour; maximum JSON body 12000 bytes.',
          requestBody: body(ref('EnquiryInput')),
        },
      ),
    },
    '/subscriptions': {
      post: operation(
        'registerSubscriber',
        'Register interest in the newsletter',
        false,
        '202',
        message,
        {
          description:
            'Stores a lowercased email and consent timestamp. Duplicate addresses receive the same response. Does not send mail or perform double opt-in. Honeypot website values are ignored without storage. Maximum 10 requests/hour; body <=2000 bytes.',
          requestBody: body(ref('SubscriptionInput')),
        },
      ),
    },
    '/admin/enquiries': {
      get: operation(
        'listEnquiries',
        'Latest 500 enquiries, newest first',
        true,
        '200',
        itemList(ref('Enquiry')),
      ),
    },
    '/admin/enquiries/{id}': {
      patch: operation(
        'updateEnquiryStatus',
        'Mark an enquiry new, read or archived',
        true,
        '200',
        {
          type: 'object',
          required: ['id', 'status'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            status: { type: 'string', enum: ['new', 'read', 'archived'] },
          },
        },
        {
          parameters: [uuidParam],
          requestBody: body({
            type: 'object',
            required: ['status'],
            properties: {
              status: { type: 'string', enum: ['new', 'read', 'archived'] },
            },
          }),
        },
      ),
    },
    '/admin/subscribers': {
      get: operation(
        'listSubscribers',
        'Latest 500 registrations, newest first',
        true,
        '200',
        itemList({
          type: 'object',
          required: ['id', 'email', 'consentAt'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            consentAt: { type: 'string', format: 'date-time' },
          },
        }),
      ),
    },
    '/admin/media': {
      post: operation(
        'uploadImage',
        'Upload and optimise a website image',
        true,
        '201',
        {
          type: 'object',
          required: ['id', 'url'],
          properties: {
            id: { type: 'string', pattern: '^[a-f0-9-]{36}\\.webp$' },
            url: {
              type: 'string',
              examples: [
                '/api/v1/media/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.webp',
              ],
            },
          },
        },
        {
          description:
            'Send the file as raw request bytes (not multipart). Maximum 5 MiB input and 40 megapixels. Sharp validates, rotates, resizes within 2000x2000, strips metadata and converts to WebP. Maximum 30 uploads/hour. Uploads are publicly readable immediately: do not upload confidential material.',
          requestBody: {
            required: true,
            content: Object.fromEntries(
              ['image/jpeg', 'image/png', 'image/webp'].map((type) => [
                type,
                { schema: { type: 'string', format: 'binary' } },
              ]),
            ),
          },
        },
      ),
    },
    '/media/{filename}': {
      get: {
        operationId: 'getImage',
        summary: 'Read a public uploaded image',
        tags: ['Public'],
        security: [],
        parameters: [
          {
            name: 'filename',
            in: 'path',
            required: true,
            schema: { type: 'string', pattern: '^[a-f0-9-]{36}\\.webp$' },
          },
        ],
        responses: {
          '200': {
            description: 'WebP image. Immutable cache for one year.',
            content: {
              'image/webp': { schema: { type: 'string', format: 'binary' } },
            },
          },
          '404': errorResponses['404'],
        },
      },
    },
  },
  components: {
    securitySchemes: {
      adminSession: {
        type: 'apiKey',
        in: 'cookie',
        name: 'hw_session',
        description:
          'Opaque random session token, stored hashed on the server. HttpOnly, SameSite=Strict, Path=/, 8 hour expiry; Secure in production.',
      },
    },
    schemas: {
      SiteContent: {
        ...schema(contentSchema),
        description:
          'Full editable content document. Practice/person ids and insight slugs must be unique within each collection. Published articles require both body and date. Paragraphs and article bodies are plain text, never executed HTML. Image paths must be same-origin absolute paths or HTTPS URLs.',
      },
      ContentState: stateSchema,
      Credentials: schema(credentialsSchema),
      RevisionInput: {
        type: 'object',
        required: ['revision'],
        properties: { revision: { type: 'integer', minimum: 1 } },
      },
      EnquiryInput: schema(enquirySchema),
      SubscriptionInput: schema(subscriptionSchema),
      Enquiry: {
        type: 'object',
        required: [
          'id',
          'name',
          'email',
          'phone',
          'area',
          'message',
          'status',
          'createdAt',
        ],
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          area: { type: 'string' },
          message: { type: 'string' },
          status: { type: 'string', enum: ['new', 'read', 'archived'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Error: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                examples: [
                  'VALIDATION_ERROR',
                  'UNAUTHENTICATED',
                  'INVALID_ORIGIN',
                  'CONFLICT',
                  'RATE_LIMITED',
                ],
              },
              message: { type: 'string' },
              fields: {
                type: 'object',
                description: 'Optional flattened Zod validation details.',
                properties: {
                  formErrors: { type: 'array', items: { type: 'string' } },
                  fieldErrors: {
                    type: 'object',
                    additionalProperties: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    responses: Object.fromEntries(
      Object.keys(errorResponses).map((code) => [
        `Error${code}`,
        response(
          (
            {
              400: 'Malformed JSON',
              401: 'Authentication required or invalid credentials',
              403: 'Origin rejected or setup disabled',
              404: 'Resource not found',
              409: 'Stale content revision',
              413: 'Request exceeds byte limit',
              415: 'Unsupported Content-Type',
              422: 'Invalid fields or image',
              429: 'Rate limit exceeded',
              500: 'Unexpected server error',
              503: 'Design preview: persistence and administrator operations disabled',
            } as Record<string, string>
          )[code],
          ref('Error'),
        ),
      ]),
    ),
    examples: { InitialContent: { value: defaultContent } },
  },
};
// 204 responses cannot have a body.
document.paths['/auth/logout'].post.responses['204'] = response(
  'Session revoked; no response body',
);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/openapi.json', JSON.stringify(document, null, 2) + '\n');
console.log('Generated docs/openapi.json from the live validation schemas.');
