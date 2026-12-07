# Henzel & Whitaker

A Next.js website and content workspace, based on the firm's supplied HTML. Includes a responsive public site, protected administrator login, editable content, image uploads, private drafts, preview, publication, recoverable versions, an enquiry inbox and newsletter registrations.

## Vercel deployment status

This project is ready to deploy to Vercel as a **front-end design preview**. On Vercel it automatically serves the bundled reference content without opening SQLite or writing to disk. The website's navigation, images and expandable practice/culture sections work normally. Enquiry and newsletter buttons are visibly disabled, `/admin` explains that this is a preview, and all persistence APIs return HTTP 503 `SHOWCASE_MODE`.

To deploy: import `Rios-101/henzel-whitaker` in Vercel, keep the Next.js framework preset and the default `npm ci` / `npm run build` settings, select Node.js 24.x, and deploy. No database, administrator credentials or environment variables are needed for this preview. Vercel supplies `VERCEL=1`, which enables showcase mode. You can reproduce the same mode locally with `SITE_MODE=showcase`.

Before enabling the full app on Vercel later, connect a shared SQL database and durable image storage, migrate `src/lib/store.ts`, authentication and media persistence, set up the production administrator, and update `src/lib/runtime.ts` to enable the connected backend. The API handover describes these integration points. The full SQLite-backed editor continues to work locally when showcase mode is not enabled.

The public repository excludes local administrator accounts, messages, subscribers, uploaded media, environment secrets and database files. Local edits saved in the database are not included in the source seed automatically.

## Run locally

Requires Node.js 24 or newer (the database uses `node:sqlite`) and npm.

```powershell
npm.cmd install
npm.cmd run dev
```

Open <http://127.0.0.1:3000> for the website and <http://127.0.0.1:3000/admin> for the workspace. On first local access, create your own administrator account. Passwords must contain at least 12 characters. No default username or password is included. Local first-account setup is disabled in production.

SQLite creates `.data/henzel-whitaker.db` on first use. Uploaded images go in `.data/media`. Both directories are ignored by Git. Content survives browser refreshes and server restarts. Tests use isolated temporary databases and never create an account in your working database.

## Content workflow

1. Sign in at `/admin`.
2. Edit homepage sections, practice areas, team profiles, perspective articles or firm settings.
3. Save draft. This does not affect the public site.
4. Preview the saved draft at `/preview`.
5. Publish when ready.

Version history retains the 100 most recent previous draft snapshots. Restore a snapshot to the draft, review it and publish. Uploaded images are public immediately, even before the draft is published. Upload public website assets only.

People profiles are hidden until enabled. Draft insight entries appear as topic teasers linking to enquiries; enabling an article requires body text and a date and creates `/perspectives/[slug]` after publishing. Empty contact/social fields are hidden. The supplied HTML did not include approved attorney names, photographs or verified contact channels, so none have been fabricated.

The admin edits structured content rather than arbitrary HTML or page layout. Design changes remain code changes. Article bodies are plain text, with blank lines separating paragraphs.

## Backend handover

Read [docs/API-CONTRACT.md](docs/API-CONTRACT.md). The machine-readable OpenAPI 3.1 contract is [docs/openapi.json](docs/openapi.json), generated from the same validation schemas used by the running API.

There is already a working backend inside Next.js. A separate service is optional. Email notification and newsletter delivery are not connected; form submissions are stored in the admin. No external account or paid service is needed to run locally.

## Verification

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run test:e2e
npm.cmd run test:showcase
npm.cmd run build
```

Unit tests cover private drafts, publication, stale-write protection, recoverable restoration, unsafe content validation and password hashing. Browser tests cover desktop/mobile layouts, navigation, authentication, origin checks, editing, publication, history, image uploads, enquiries and subscriptions. The browser configuration uses the installed Windows Chrome executable; change `launchOptions.executablePath` in `playwright.config.ts` for another environment. Browser tests use port 3100 and a separate `.next-e2e` output folder.

## Production deployment

For the full database-backed app, use a Node.js host with a persistent volume and a single application instance for this SQLite version. A static export does not support the editor or form API. The Vercel design preview described above does not need a database. Enabling persistence on serverless platforms later requires a shared database and durable object storage; do not deploy the local SQLite database on ephemeral filesystem storage.

Set `DATABASE_PATH` to an absolute database file on that volume and `SITE_URL` to the canonical HTTPS origin. For example:

```text
DATABASE_PATH=/var/lib/henzel-whitaker/site.db
SITE_URL=https://your-verified-domain.example
```

Environment variables must be set in the process/host environment when running the operator scripts. Next.js loads `.env.local` automatically, while `tsx` scripts do not; use host environment variables or `node --env-file=.env.local --import tsx scripts/create-admin.ts` if needed.

```powershell
npm.cmd run admin:create
npm.cmd run build
npm.cmd run start
```

The start script binds to 127.0.0.1 for a reverse proxy. Add `-- --hostname 0.0.0.0` only if the chosen container/host requires it. Use HTTPS, because production session cookies are Secure. Account recovery is an operator command: `npm.cmd run admin:create -- --reset`. Normal password changes are available in Firm & settings.

Back up the database and uploaded media together. For a live SQLite backup use its backup API or the SQLite CLI `.backup` command; copying only the main database while WAL writes are active is unsafe. Stop the app before a simple file copy, or use a consistent database backup. Do not commit database files or credentials.

The site deliberately ships with `noindex` while the firm's identity, biographies, contact details and legal text await approval. Once the firm approves the content, remove the global `noindex` setting in `src/app/layout.tsx` and configure canonical/social metadata for the chosen domain. `/admin` and `/preview` should always remain excluded from indexing.

## Structure

- `src/app`: public pages, admin entry, private preview and API routes.
- `src/components`: website sections, forms and administrator workspace.
- `src/lib/content-schema.ts`: validation and shared content types.
- `src/lib/default-content.ts`: initial content adapted from the reference.
- `src/lib/store.ts`: SQLite persistence and atomic content versioning.
- `src/lib/auth.ts`: salted password hashes and hashed opaque sessions.
- `docs`: API contract and design/content provenance.

## Design and asset sources

The design uses architectural photography, Cormorant Garamond headings and Manrope interface text, with ivory and deep green. Fonts are served locally and make no visitor requests to Google. Sources and licensing references are recorded in [docs/SOURCES.md](docs/SOURCES.md).
