# Henzel & Whitaker API handover

Version 1.1.0 · 7 December 2026

The executable contract is [openapi.json](openapi.json), OpenAPI 3.1. It describes the routes implemented in this project, rather than hypothetical endpoints. Import it into Postman, Swagger Editor or your preferred API client. Runtime validation and shared TypeScript types are in `src/lib/content-schema.ts`. Regenerate the contract with `npm run api:generate` after schema changes.

## Is a separate backend required?

The application already includes a Next.js backend and a working SQLite database. A separate backend service is optional. A purely static export would remove the current admin, forms, sessions and live publishing functionality.

On Vercel, the app now runs as a database-free design showcase automatically. `SITE_MODE=showcase` enables the same behaviour locally. In this mode, `GET /content` returns the bundled seed content and `GET /auth/session` returns `{ "admin": null, "setupAvailable": false }`. All other implemented API operations return HTTP 503 with error code `SHOWCASE_MODE` before authentication, request-body parsing, database access or file operations. The public form buttons are disabled and the admin page is informational. This mode is for presenting the design, not for collecting enquiries or testing account access.

The current deployment target is one Node.js server with persistent disk storage. For serverless hosting or multiple application instances, replace SQLite with a shared database such as Postgres and move uploads to durable object storage. Preserve this API contract so the editor can continue to work.

## API conventions

- Base URL: `/api/v1`, same origin as the website.
- All mutation requests require an `Origin` header matching `SITE_URL`, including scripts and API clients. Local development accepts localhost or 127.0.0.1 on the current port.
- JSON request bodies require `Content-Type: application/json`. Image uploads accept raw JPEG, PNG or WebP bytes, not multipart form data.
- Protected routes use the `hw_session` HttpOnly cookie. Session duration is eight hours, SameSite Strict, Secure in production. No credentials appear in response bodies or source files.
- There is one administrator account and no user registration in production. Create or recover the account through the server operator CLI. Local first-account setup closes after an account exists.
- Responses and private data use `Cache-Control: no-store`. Uploaded image responses are publicly cached for one year.
- Dates in the API use ISO 8601 UTC. The browser formats dates for the viewer.
- Lists currently return the newest 500 items without pagination. History returns the latest 100 snapshots.

## Implemented endpoints

| Method | Path                            | Authentication         | Behaviour                                                    |
| ------ | ------------------------------- | ---------------------- | ------------------------------------------------------------ |
| GET    | `/content`                      | Public                 | Published content; private people and article bodies removed |
| GET    | `/auth/session`                 | Public                 | Current account or null; local setup availability            |
| POST   | `/auth/setup`                   | Local development      | Create the first administrator and sign in                   |
| POST   | `/auth/login`                   | Public                 | Establish a cookie session                                   |
| POST   | `/auth/logout`                  | Current cookie, if any | Revoke the current session                                   |
| POST   | `/auth/password`                | Admin                  | Change password; revoke old sessions                         |
| GET    | `/admin/content`                | Admin                  | Current draft and revision                                   |
| PUT    | `/admin/content`                | Admin                  | Save entire draft with expected revision                     |
| POST   | `/admin/content/publish`        | Admin                  | Publish saved draft                                          |
| GET    | `/admin/revisions`              | Admin                  | List previous draft snapshots                                |
| POST   | `/admin/revisions/{id}/restore` | Admin                  | Restore snapshot to draft, without publishing                |
| POST   | `/enquiries`                    | Public                 | Save a contact enquiry                                       |
| GET    | `/admin/enquiries`              | Admin                  | Read the latest enquiries                                    |
| PATCH  | `/admin/enquiries/{id}`         | Admin                  | Update new/read/archived status                              |
| POST   | `/subscriptions`                | Public                 | Record newsletter interest and consent                       |
| GET    | `/admin/subscribers`            | Admin                  | Read newsletter registrations                                |
| POST   | `/admin/media`                  | Admin                  | Validate and optimise a public image                         |
| GET    | `/media/{filename}`             | Public                 | Read a public uploaded image                                 |

## Content editing, publication and undo

The website has two content snapshots: `draft` and `published`. The editor changes draft content only. Public pages read the published snapshot. `/preview` reads the draft after checking the administrator session.

Saving requires the entire `SiteContent` document and the current integer revision:

```json
{ "content": { "...": "the full SiteContent document" }, "revision": 3 }
```

The shape above is explanatory. Obtain the complete valid document from `GET /admin/content`; all fields and bounds are defined in OpenAPI. A successful save returns:

```json
{
  "content": { "...": "the saved SiteContent document" },
  "revision": 4,
  "updatedAt": "2026-12-05T12:00:00.000Z",
  "publishedAt": "2026-12-05T11:00:00.000Z"
}
```

To publish, send `POST /admin/content/publish` with `{ "revision": 4 }`. The editor first saves any unsaved changes and then publishes the resulting revision. Every save, publish or restore increments the revision. A stale revision returns HTTP 409 and performs no write. Reload the current draft and deliberately reapply changes; do not blindly retry a stale document.

Every successful content action snapshots the previous draft in the same database transaction. A history record named `save` therefore means “the draft before that save.” Restore also snapshots the draft it replaces, making restoration recoverable. Restoring does not alter the public site until a subsequent publish.

Insight entries with `published: false` are public topic teasers, linking to the contact section. Their article bodies and dates are private. To create a full article, add text and a date, enable the entry, then save and publish the website draft. Disabled people are omitted from the public site and content API.

## Example enquiry

```http
POST /api/v1/enquiries
Origin: http://127.0.0.1:3000
Content-Type: application/json
```

```json
{
  "name": "Example Visitor",
  "email": "visitor@example.com",
  "phone": "",
  "area": "Corporate & Commercial",
  "message": "Please contact me about a proposed business transaction.",
  "consent": true,
  "website": ""
}
```

HTTP 201 means the enquiry was stored in the admin inbox. It does not mean an email was sent. Messages are plain text, escaped by React on display. `website` is an anti-spam honeypot. When nonempty, the server gives the ordinary success response but discards the submission.

## Error format

```json
{
  "error": {
    "code": "CONFLICT",
    "message": "This draft changed in another session. Reload before editing."
  }
}
```

Validation responses use HTTP 422 and may include `error.fields` with flattened form and field errors. Expected statuses are 400 malformed JSON, 401 authentication, 403 origin/setup restriction, 404 absent resource, 409 stale revision, 413 request size, 415 content type, 422 validation, 429 rate limit and 500 unexpected error. Successful logout returns HTTP 204 without a body.

Limits: login 10/15 minutes; local setup 5/15 minutes; enquiries 8/hour; subscriptions 10/hour; media 30/hour. Limits are persisted in SQLite. By default all clients share a conservative bucket because a raw client IP is not available through the portable Request interface. Only set `TRUST_PROXY=1` when a trusted reverse proxy overwrites `X-Forwarded-For`; otherwise that header can be spoofed.

## Backend integration notes

1. Replace `src/lib/store.ts` with a repository backed by the selected database. The public Server Components currently read this repository directly; changing browser fetch calls alone is insufficient. Session/auth persistence also uses the repository database and must migrate with it.
2. Preserve atomic optimistic concurrency and snapshot creation. Revisions are integers independent of history UUIDs.
3. Preserve the same-origin API boundary, or add a deliberate proxy/CORS/session strategy. Do not enable wildcard credentialed CORS.
4. Replace local image storage with object storage if deploying without persistent disk. Return durable public URLs, preserve size/decoder checks, and never store confidential uploads here.
5. For notification email, add a mail provider and reliable delivery/retry handling after the enquiry is stored. Never change success copy to promise delivery without confirming it.
6. Newsletter registrations currently record interest only. Integrate a mailing provider, confirmation/unsubscribe handling and delivery only when the firm selects that workflow. These future endpoints are intentionally absent from the implemented contract.
7. Retention/deletion workflows, additional staff accounts, roles, MFA, pagination and audit export are extensions for the backend team if required. They are not represented as completed features. The operator must currently fulfil data correction/deletion requests directly in the database.

The application has no separate billing, client portal, case management, payments or document intake API.
