'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Eye,
  FileText,
  History,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Plus,
  RotateCcw,
  Save,
  Send,
  Settings2,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Brand } from './brand';
import { contentSchema, type SiteContent } from '@/lib/content-schema';
import type { ContentState } from '@/lib/store';

async function request(route: string, method = 'GET', body?: unknown) {
  const response = await fetch(`/api/v1/${route}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return null;
  const result = await response.json();
  if (!response.ok)
    throw new Error(
      result.error?.message || 'This action could not be completed.',
    );
  return result;
}
export function AdminLogin({ setup }: { setup: boolean }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="admin-login">
      <aside>
        <Brand />
        <div>
          <span className="eyebrow">The firm workspace</span>
          <h1>
            A considered
            <br />
            approach.
            <br />
            <em>Inside and out.</em>
          </h1>
          <p>
            Your words, your people, your perspective.
            <br />
            Keep the firm’s website in good company.
          </p>
        </div>
        <span className="login-foot">
          HENZEL & WHITAKER / PRIVATE WORKSPACE
        </span>
      </aside>
      <main>
        <Link href="/" className="text-link">
          <ArrowLeft size={15} /> Return to website
        </Link>
        <div className="login-form-wrap">
          <span className="login-shield">
            <ShieldCheck size={25} strokeWidth={1.3} />
          </span>
          <span className="eyebrow">
            {setup ? 'First-time setup' : 'Welcome back'}
          </span>
          <h2>{setup ? 'Make it yours.' : 'Sign in to the firm.'}</h2>
          <p>
            {setup
              ? 'Create the administrator account for this local project. Choose a password with at least 12 characters.'
              : 'Use your administrator account to manage website content and enquiries.'}
          </p>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              setBusy(true);
              setError('');
              const values = new FormData(event.currentTarget);
              try {
                await request(`auth/${setup ? 'setup' : 'login'}`, 'POST', {
                  email: values.get('email'),
                  password: values.get('password'),
                });
                router.refresh();
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : 'Please try again.',
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="username"
                placeholder="Your work email"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                autoComplete={setup ? 'new-password' : 'current-password'}
                minLength={12}
                maxLength={128}
                required
                placeholder={setup ? 'At least 12 characters' : 'Your password'}
              />
            </label>
            {error && (
              <p role="alert" className="admin-error">
                {error}
              </p>
            )}
            <button className="button button-dark" disabled={busy}>
              {busy ? (
                <Loader2 className="spin" size={17} />
              ) : setup ? (
                'Create administrator'
              ) : (
                'Sign in'
              )}
              <ArrowUpRight size={18} />
            </button>
          </form>
          <div className="login-note">
            <ShieldCheck size={15} />
            <span>
              {setup
                ? 'Local setup closes automatically after the first account is created.'
                : 'Access is limited to authorised firm administrators. For password recovery, contact the website operator.'}
            </span>
          </div>
        </div>
        <span className="login-copyright">
          © {new Date().getFullYear()} Henzel & Whitaker
        </span>
      </main>
    </div>
  );
}

const sections = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pages', label: 'Website content', icon: FileText },
  { id: 'practices', label: 'Practice areas', icon: Settings2 },
  { id: 'people', label: 'People', icon: Users },
  { id: 'insights', label: 'Perspectives', icon: FileText },
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
  { id: 'subscribers', label: 'Briefing subscribers', icon: Send },
  { id: 'history', label: 'Version history', icon: History },
  { id: 'site', label: 'Firm & settings', icon: Settings2 },
];
const pageSections: {
  key: keyof SiteContent;
  label: string;
  description: string;
}[] = [
  {
    key: 'hero',
    label: 'Welcome & hero',
    description:
      'The first impression. Keep the headline concise and the message clear.',
  },
  {
    key: 'about',
    label: 'About the firm',
    description: 'Tell the firm’s story and explain its approach.',
  },
  {
    key: 'principles',
    label: 'Our principles',
    description: 'The values behind the work.',
  },
  {
    key: 'practiceIntro',
    label: 'Expertise introduction',
    description: 'Introduce the firm’s practice groups.',
  },
  {
    key: 'peopleIntro',
    label: 'People introduction',
    description: 'Introduce the team.',
  },
  {
    key: 'culture',
    label: 'People & culture',
    description: 'The environment and standards you are building.',
  },
  {
    key: 'quote',
    label: 'Client service statement',
    description:
      'A statement about the firm’s approach, rather than a client testimonial.',
  },
  {
    key: 'insightsIntro',
    label: 'Perspectives introduction',
    description: 'Introduce your thinking and publications.',
  },
  {
    key: 'newsletter',
    label: 'The H&W briefing',
    description: 'Invite visitors to register their interest.',
  },
  {
    key: 'contact',
    label: 'Contact section',
    description: 'Enquiry wording and the note beside the form.',
  },
];
const labels: Record<string, string> = {
  name: 'Firm name',
  descriptor: 'Firm descriptor',
  tagline: 'Positioning line',
  location: 'Location / outlook',
  seoTitle: 'Search engine title',
  seoDescription: 'Search engine description',
  footerText: 'Footer introduction',
  legalNotice: 'Legal notice',
  email: 'Official email',
  phone: 'Telephone',
  address: 'Office address',
  linkedIn: 'LinkedIn URL',
  instagram: 'Instagram URL',
  x: 'X URL',
  eyebrow: 'Section label',
  title: 'Heading',
  description: 'Introduction',
  image: 'Image',
  imageAlt: 'Image description (accessibility)',
  note: 'Image statement',
  paragraphs: 'Paragraphs',
  imageCaption: 'Image caption',
  services: 'Services',
  category: 'Practice / category',
  id: 'Identifier',
  slug: 'Page address (slug)',
  role: 'Position / role',
  bio: 'Biography',
  photo: 'Portrait',
  published: 'Publish this entry',
  excerpt: 'Short introduction',
  body: 'Article text (separate paragraphs with a blank line)',
  date: 'Publication date',
  text: 'Statement',
  attribution: 'Attribution',
  values: 'Values',
  formNotice: 'Enquiry notice',
};
const templates: Record<string, unknown> = {
  practices: {
    id: 'new-practice',
    category: 'New practice',
    title: 'Practice heading',
    description: 'Describe this practice area.',
    services: ['Service'],
  },
  people: {
    id: 'new-person',
    name: 'New team member',
    role: 'Role',
    bio: 'Add an approved biography.',
    photo: '',
    published: false,
  },
  insights: {
    slug: 'new-perspective',
    category: 'Firm insight',
    title: 'New perspective',
    excerpt: 'Add a short introduction.',
    body: '',
    date: '',
    published: false,
  },
  principles: {
    title: 'New principle',
    description: 'Describe this principle.',
  },
  values: { title: 'New value', description: 'Describe this value.' },
};
const longFields = new Set([
  'description',
  'bio',
  'excerpt',
  'body',
  'legalNotice',
  'footerText',
  'formNotice',
  'text',
  'paragraphs',
  'address',
  'seoDescription',
]);

function Fields({
  value,
  onChange,
  fieldKey = '',
  path = '',
}: {
  value: unknown;
  onChange: (value: unknown) => void;
  fieldKey?: string;
  path?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  if (typeof value === 'boolean')
    return (
      <label className="admin-switch">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>{labels[fieldKey] || fieldKey}</span>
        <small>
          {fieldKey === 'published'
            ? 'Visible after the website draft is published.'
            : ''}
        </small>
      </label>
    );
  if (typeof value === 'string') {
    const image = fieldKey === 'image' || fieldKey === 'photo';
    return (
      <div
        className={`admin-field ${longFields.has(fieldKey) || image ? 'field-wide' : ''}`}
      >
        <label htmlFor={path}>
          {fieldKey === 'name' && path.startsWith('people')
            ? 'Full name'
            : labels[fieldKey] || fieldKey}
        </label>
        {longFields.has(fieldKey) || fieldKey === 'title' ? (
          <textarea
            id={path}
            rows={fieldKey === 'body' ? 12 : fieldKey === 'title' ? 2 : 3}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <input
            id={path}
            value={value}
            type={
              fieldKey === 'date'
                ? 'date'
                : fieldKey === 'email'
                  ? 'email'
                  : 'text'
            }
            onChange={(e) => onChange(e.target.value)}
          />
        )}{' '}
        {image && (
          <div className="admin-image-field">
            {value && <img src={value} alt="Selected image preview" />}
            <label className="upload-button">
              <ImagePlus size={16} />
              {uploading ? 'Uploading…' : 'Upload image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setUploadError('Choose an image smaller than 5 MB.');
                    return;
                  }
                  setUploading(true);
                  setUploadError('');
                  try {
                    const response = await fetch('/api/v1/admin/media', {
                      method: 'POST',
                      headers: { 'Content-Type': file.type },
                      body: file,
                    });
                    const result = await response.json();
                    if (!response.ok) throw new Error(result.error.message);
                    onChange(result.url);
                  } catch (err) {
                    setUploadError(
                      err instanceof Error ? err.message : 'Upload failed.',
                    );
                  } finally {
                    setUploading(false);
                    e.target.value = '';
                  }
                }}
              />
            </label>
            <small>
              JPG, PNG or WebP · Up to 5 MB
              <br />
              You can also paste an HTTPS image URL above.
            </small>
          </div>
        )}
        {uploadError && (
          <p role="alert" className="admin-error">
            {uploadError}
          </p>
        )}
        {fieldKey === 'title' && (
          <small>Use a new line to control headline line breaks.</small>
        )}
        {fieldKey === 'date' && (
          <small>Required before an article can be published.</small>
        )}
        {(fieldKey === 'slug' || fieldKey === 'id') && (
          <small>Unique lowercase words separated by hyphens.</small>
        )}
      </div>
    );
  }
  if (Array.isArray(value))
    return (
      <div className="admin-array field-wide">
        {value.map((entry, i) => (
          <div className="array-entry" key={i}>
            <div className="array-entry-head">
              <span>
                {typeof entry === 'object'
                  ? entry.name ||
                    entry.title ||
                    entry.category ||
                    `Entry ${i + 1}`
                  : `${labels[fieldKey] || 'Entry'} ${i + 1}`}
              </span>
              <button
                title="Remove entry"
                type="button"
                className="icon-button"
                onClick={() =>
                  onChange(value.filter((_, index) => i !== index))
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
            <Fields
              value={entry}
              fieldKey={typeof entry === 'string' ? fieldKey : ''}
              path={`${path}-${i}`}
              onChange={(updated) =>
                onChange(
                  value.map((current, index) =>
                    index === i ? updated : current,
                  ),
                )
              }
            />
          </div>
        ))}
        <button
          className="admin-add"
          type="button"
          onClick={() => {
            const template = templates[fieldKey];
            onChange([
              ...value,
              typeof value[0] === 'string'
                ? 'New text'
                : template
                  ? structuredClone(template)
                  : 'New paragraph',
            ]);
          }}
        >
          <Plus size={15} /> Add{' '}
          {fieldKey === 'people'
            ? 'team member'
            : fieldKey === 'insights'
              ? 'perspective'
              : fieldKey === 'practices'
                ? 'practice area'
                : 'entry'}
        </button>
      </div>
    );
  if (value && typeof value === 'object')
    return (
      <div className="admin-fields">
        {Object.entries(value).map(([key, entry]) => (
          <Fields
            key={key}
            fieldKey={key}
            path={`${path}-${key}`}
            value={entry}
            onChange={(updated) => onChange({ ...value, [key]: updated })}
          />
        ))}
      </div>
    );
  return null;
}

type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  area: string;
  message: string;
  status: string;
  createdAt: string;
};
type Subscriber = { id: string; email: string; consentAt: string };
type Revision = {
  id: string;
  action: string;
  createdAt: string;
  adminEmail: string;
};
const dateFormat = (value: string) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export function AdminWorkspace({
  initial,
  email,
}: {
  initial: ContentState;
  email: string;
}) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [content, setContent] = useState(initial.content);
  const [active, setActive] = useState('overview');
  const [page, setPage] = useState<keyof SiteContent>('hero');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [mobile, setMobile] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [history, setHistory] = useState<Revision[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const dirty = JSON.stringify(content) !== JSON.stringify(state.content);
  const [passwordStatus, setPasswordStatus] = useState('');
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  useEffect(() => {
    let cancelled = false;
    if (['enquiries', 'subscribers', 'history'].includes(active)) {
      request(`admin/${active === 'history' ? 'revisions' : active}`)
        .then((result) => {
          if (cancelled) return;
          if (active === 'enquiries') setEnquiries(result.items);
          if (active === 'subscribers') setSubscribers(result.items);
          if (active === 'history') setHistory(result.items);
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        })
        .finally(() => {
          if (!cancelled) setLoadingList(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [active]);
  async function save(publish = false) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const validated = contentSchema.safeParse(content);
      if (!validated.success) {
        const issue = validated.error.issues[0];
        throw new Error(`${issue.path.join(' → ')}: ${issue.message}`);
      }
      let next = state;
      if (dirty) {
        next = await request('admin/content', 'PUT', {
          content: validated.data,
          revision: state.revision,
        });
        setState(next);
        setContent(next.content);
      }
      if (publish)
        next = await request('admin/content/publish', 'POST', {
          revision: next.revision,
        });
      setState(next);
      setContent(next.content);
      setNotice(
        publish
          ? 'Your website is published.'
          : 'Draft saved. Your live website has not changed.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  async function restore(id: string) {
    if (dirty) {
      setError('Save your current draft before restoring a previous version.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const next = await request(`admin/revisions/${id}/restore`, 'POST', {
        revision: state.revision,
      });
      setState(next);
      setContent(next.content);
      setNotice(
        'Version restored to your draft. Preview and publish when ready.',
      );
      const list = await request('admin/revisions');
      setHistory(list.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setBusy(false);
    }
  }
  const editSection = (key: keyof SiteContent) => (
    <Fields
      key={key}
      value={content[key]}
      fieldKey={key}
      path={key}
      onChange={(value) => {
        setContent({ ...content, [key]: value });
        setNotice('');
      }}
    />
  );
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${mobile ? 'sidebar-open' : ''}`}>
        <Brand compact />
        <div className="workspace-label">
          FIRM WORKSPACE <span>01</span>
        </div>
        <nav aria-label="Workspace navigation">
          {sections.map((item) => (
            <button
              key={item.id}
              className={active === item.id ? 'active' : ''}
              onClick={() => {
                setActive(item.id);
                setLoadingList(
                  ['enquiries', 'subscribers', 'history'].includes(item.id),
                );
                setMobile(false);
                setError('');
                setNotice('');
              }}
            >
              <item.icon size={16} strokeWidth={1.5} />
              {item.label}
              {active === item.id && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div>
            <ShieldCheck size={15} />
            <span>
              Administrator<small>{email}</small>
            </span>
          </div>
          <button
            onClick={async () => {
              await request('auth/logout', 'POST');
              router.refresh();
            }}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-toggle icon-button"
            aria-label="Toggle workspace navigation"
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div>
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong>{sections.find((s) => s.id === active)?.label}</strong>
          </div>
          <Link href="/" target="_blank">
            View website <ArrowUpRight size={14} />
          </Link>
        </header>
        <div className="admin-content">
          <div className="admin-page-head">
            <div>
              <span className="eyebrow">
                Henzel & Whitaker / Content studio
              </span>
              <h1>
                {active === 'overview'
                  ? 'A clear view of your firm.'
                  : sections.find((s) => s.id === active)?.label}
              </h1>
              <p>
                {active === 'overview'
                  ? 'Everything you need to keep your website thoughtful, current and yours.'
                  : active === 'history'
                    ? 'Every save preserves the previous draft. Restore a version, then review before publishing.'
                    : active === 'enquiries'
                      ? 'Enquiries submitted through your website. These are stored here; email notifications are not connected.'
                      : active === 'subscribers'
                        ? 'People who registered interest in the H&W briefing. Newsletter delivery is not connected.'
                        : 'Edit your draft. Preview your changes. Publish when you’re ready.'}
              </p>
            </div>
            {!['enquiries', 'subscribers', 'history'].includes(active) && (
              <div className="admin-actions">
                <Link
                  href="/preview"
                  target="_blank"
                  className="admin-action"
                  onClick={(event) => {
                    if (dirty) {
                      event.preventDefault();
                      setNotice(
                        'Save your draft first to preview the latest changes.',
                      );
                    }
                  }}
                >
                  <Eye size={15} /> Preview
                </Link>
                <button
                  className="admin-action"
                  disabled={busy || !dirty}
                  onClick={() => save()}
                >
                  <Save size={15} /> Save draft
                </button>
                <button
                  className="admin-action primary"
                  disabled={busy}
                  onClick={() => save(true)}
                >
                  {busy ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <ArrowUpRight size={15} />
                  )}{' '}
                  Publish
                </button>
              </div>
            )}
          </div>
          <div className="draft-status">
            <span className={dirty ? 'status-dot amber' : 'status-dot'} />
            {dirty
              ? 'You have unsaved changes'
              : `Draft saved · Version ${state.revision}`}
            <span className="draft-last">
              Last published {dateFormat(state.publishedAt)}
            </span>
          </div>
          {notice && (
            <div className="admin-notice" role="status">
              <Check size={16} />
              {notice}
              <button
                aria-label="Dismiss notification"
                onClick={() => setNotice('')}
              >
                <X size={14} />
              </button>
            </div>
          )}
          {error && (
            <div className="admin-error-box" role="alert">
              {error}
              <button
                onClick={async () => {
                  const fresh = await request('admin/content');
                  setState(fresh);
                  setContent(fresh.content);
                  setError('');
                }}
              >
                Reload saved draft
              </button>
            </div>
          )}
          {active === 'overview' && (
            <>
              <div className="overview-grid">
                <button
                  className="overview-card"
                  onClick={() => setActive('practices')}
                >
                  <span>Areas of expertise</span>
                  <strong>
                    {content.practices.length.toString().padStart(2, '0')}
                  </strong>
                  <small>
                    Connected thinking, focused practice{' '}
                    <ArrowUpRight size={16} />
                  </small>
                </button>
                <button
                  className="overview-card"
                  onClick={() => setActive('people')}
                >
                  <span>People profiles</span>
                  <strong>
                    {content.people.length.toString().padStart(2, '0')}
                  </strong>
                  <small>
                    {content.people.filter((p) => p.published).length} ready to
                    publish <ArrowUpRight size={16} />
                  </small>
                </button>
                <button
                  className="overview-card"
                  onClick={() => setActive('insights')}
                >
                  <span>Perspectives</span>
                  <strong>
                    {content.insights.length.toString().padStart(2, '0')}
                  </strong>
                  <small>
                    {content.insights.filter((p) => p.published).length}{' '}
                    articles ready to publish <ArrowUpRight size={16} />
                  </small>
                </button>
              </div>
              <div className="overview-lower">
                <div className="admin-panel welcome-panel">
                  <div>
                    <span className="eyebrow">Your next chapter</span>
                    <h2>
                      Make the right
                      <br />
                      <em>first impression.</em>
                    </h2>
                    <p>
                      Update the welcome message, refresh a practice area or
                      share a new perspective. Small changes keep your website
                      alive.
                    </p>
                    <button
                      className="admin-action primary"
                      onClick={() => setActive('pages')}
                    >
                      Edit website content <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <span className="welcome-monogram" aria-hidden="true">
                    H<span>&</span>W
                  </span>
                </div>
                <div className="admin-panel workflow-panel">
                  <span className="eyebrow">A simple workflow</span>
                  {[
                    [
                      '01',
                      'Edit your draft',
                      'Changes stay private while you work.',
                    ],
                    [
                      '02',
                      'Preview the website',
                      'Save first, then open the draft preview.',
                    ],
                    [
                      '03',
                      'Publish with confidence',
                      'Publish makes the saved draft visible.',
                    ],
                  ].map(([n, title, text]) => (
                    <div key={n}>
                      <span>{n}</span>
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-tip">
                <CircleHelp size={18} />
                <p>
                  Ready for handover? Add the firm’s verified contact details,
                  approved biographies and final legal wording under{' '}
                  <button onClick={() => setActive('site')}>
                    Firm & settings
                  </button>
                  . Each saved draft can be recovered from version history.
                </p>
              </div>
            </>
          )}
          {active === 'pages' && (
            <div className="page-editor">
              <nav aria-label="Page sections">
                {pageSections.map((section) => (
                  <button
                    key={section.key}
                    className={page === section.key ? 'selected' : ''}
                    onClick={() => setPage(section.key)}
                  >
                    {section.label}
                    <ChevronRight size={13} />
                  </button>
                ))}
              </nav>
              <div className="admin-panel editor-panel">
                <div className="editor-heading">
                  <span className="eyebrow">Homepage section</span>
                  <h2>{pageSections.find((s) => s.key === page)?.label}</h2>
                  <p>{pageSections.find((s) => s.key === page)?.description}</p>
                </div>
                {editSection(page)}
              </div>
            </div>
          )}
          {['practices', 'people', 'insights', 'site'].includes(active) && (
            <div className="admin-panel editor-panel">
              <div className="editor-heading">
                <span className="eyebrow">
                  {active === 'site'
                    ? 'Firm details & search'
                    : 'Website collection'}
                </span>
                <h2>{sections.find((s) => s.id === active)?.label}</h2>
                <p>
                  {active === 'insights'
                    ? 'Topics without a published article link to the enquiry form. Add article text and a date, then enable publishing to create a full perspective page.'
                    : active === 'people'
                      ? 'Add approved names, roles, biographies and portraits. Enable publishing for profiles that are ready.'
                      : active === 'site'
                        ? 'Add verified contact channels and search metadata. Empty contact or social fields are hidden on the website.'
                        : 'Add and edit your practice groups. Their order here is the order on your website.'}
                </p>
              </div>
              {editSection(active as keyof SiteContent)}
              {active === 'site' && (
                <div className="account-settings">
                  <h3>Change your password</h3>
                  <p>
                    At least 12 characters. Changing your password signs out all
                    other sessions.
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setPasswordStatus('');
                      const form = e.currentTarget;
                      const fields = new FormData(form);
                      try {
                        await request('auth/password', 'POST', {
                          currentPassword: fields.get('currentPassword'),
                          password: fields.get('password'),
                        });
                        setPasswordStatus(
                          'Password updated. Other sessions have been signed out.',
                        );
                        form.reset();
                      } catch (err) {
                        setPasswordStatus(
                          err instanceof Error
                            ? err.message
                            : 'Please try again.',
                        );
                      }
                    }}
                  >
                    <label>
                      Current password
                      <input
                        type="password"
                        name="currentPassword"
                        autoComplete="current-password"
                        required
                      />
                    </label>
                    <label>
                      New password
                      <input
                        type="password"
                        name="password"
                        minLength={12}
                        maxLength={128}
                        autoComplete="new-password"
                        required
                      />
                    </label>
                    <button className="admin-action" type="submit">
                      Update password
                    </button>
                    {passwordStatus && <p role="status">{passwordStatus}</p>}
                  </form>
                </div>
              )}
            </div>
          )}
          {loadingList && (
            <div className="admin-loading">
              <Loader2 className="spin" size={20} /> Loading…
            </div>
          )}
          {active === 'enquiries' && !loadingList && (
            <div className="admin-panel inbox-panel">
              {enquiries.length === 0 ? (
                <Empty
                  icon="mail"
                  title="Room for a conversation."
                  text="When visitors submit the enquiry form, their messages will appear here."
                />
              ) : (
                enquiries.map((item) => (
                  <details className="enquiry-item" key={item.id}>
                    <summary>
                      <span className="enquiry-avatar">{item.name[0]}</span>
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          {item.area} · {item.email}
                        </span>
                      </div>
                      <span className={`enquiry-status ${item.status}`}>
                        {item.status}
                      </span>
                      <time>{dateFormat(item.createdAt)}</time>
                    </summary>
                    <div className="enquiry-message">
                      <p>{item.message}</p>
                      <div>
                        <a
                          href={`mailto:${item.email}`}
                          className="admin-action"
                        >
                          Reply by email <ArrowUpRight size={14} />
                        </a>
                        {item.phone && <span>{item.phone}</span>}
                        <select
                          aria-label={`Status for ${item.name}`}
                          value={item.status}
                          onChange={async (e) => {
                            const status = e.target.value;
                            try {
                              await request(
                                `admin/enquiries/${item.id}`,
                                'PATCH',
                                { status },
                              );
                              setEnquiries((items) =>
                                items.map((entry) =>
                                  entry.id === item.id
                                    ? { ...entry, status }
                                    : entry,
                                ),
                              );
                            } catch (err) {
                              setError(
                                err instanceof Error
                                  ? err.message
                                  : 'Update failed.',
                              );
                            }
                          }}
                        >
                          <option value="new">New</option>
                          <option value="read">Read</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                    </div>
                  </details>
                ))
              )}
            </div>
          )}
          {active === 'subscribers' && !loadingList && (
            <div className="admin-panel list-panel">
              {subscribers.length === 0 ? (
                <Empty
                  icon="mail"
                  title="A thoughtful audience starts here."
                  text="Newsletter registrations will appear here with the time consent was recorded."
                />
              ) : (
                <>
                  <div className="table-heading">
                    <strong>Email address</strong>
                    <span>Consent recorded</span>
                  </div>
                  {subscribers.map((item) => (
                    <div className="table-row" key={item.id}>
                      <span>{item.email}</span>
                      <time>{dateFormat(item.consentAt)}</time>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
          {active === 'history' && !loadingList && (
            <div className="admin-panel list-panel">
              {history.length === 0 ? (
                <Empty
                  icon="history"
                  title="A fresh page."
                  text="Save your first change to begin a recoverable history of your content."
                />
              ) : (
                history.map((item) => (
                  <div className="history-row" key={item.id}>
                    <span className="history-icon">
                      <Clock3 size={18} />
                    </span>
                    <div>
                      <strong>
                        {item.action === 'publish'
                          ? 'Before publishing'
                          : item.action === 'restore'
                            ? 'Before restoring a version'
                            : 'Before saving a draft'}
                      </strong>
                      <small>
                        {dateFormat(item.createdAt)} · {item.adminEmail}
                      </small>
                    </div>
                    <button
                      className="admin-action"
                      disabled={busy}
                      onClick={() => restore(item.id)}
                    >
                      <RotateCcw size={14} /> Restore draft
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
          <footer className="admin-footer">
            <span>H&W / Firm workspace</span>
            <span>Drafts are private. Publishing makes changes public.</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
function Empty({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="admin-empty">
      {icon === 'mail' ? (
        <Mail size={30} strokeWidth={1} />
      ) : (
        <History size={30} strokeWidth={1} />
      )}
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
