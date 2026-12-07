'use client';
import { useState } from 'react';
import { ArrowUpRight, Check, Loader2 } from 'lucide-react';
import { enquiryAreas } from '@/lib/content-schema';
import Link from 'next/link';

async function submit(endpoint: string, body: unknown) {
  const response = await fetch(`/api/v1/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.error?.message || 'Please try again.');
  return result;
}
export function EnquiryForm({
  notice,
  showcase = false,
}: {
  notice: string;
  showcase?: boolean;
}) {
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [error, setError] = useState('');
  return (
    <form
      className={`enquiry-form${showcase ? ' showcase-form' : ''}`}
      onSubmit={async (event) => {
        event.preventDefault();
        if (showcase) return;
        setError('');
        setState('loading');
        const form = event.currentTarget;
        const fields = new FormData(form);
        try {
          await submit('enquiries', {
            name: fields.get('name'),
            email: fields.get('email'),
            phone: fields.get('phone'),
            area: fields.get('area'),
            message: fields.get('message'),
            consent: fields.get('consent') === 'on',
            website: fields.get('website'),
          });
          setState('success');
          form.reset();
        } catch (error) {
          setError(
            error instanceof Error ? error.message : 'Please try again.',
          );
          setState('idle');
        }
      }}
    >
      {state === 'success' ? (
        <div className="form-success" role="status">
          <span className="success-icon">
            <Check />
          </span>
          <h3>A conversation starts here.</h3>
          <p>Your enquiry has been received. Our team will review it.</p>
          <button
            type="button"
            className="text-link"
            onClick={() => setState('idle')}
          >
            Send another enquiry <ArrowUpRight size={17} />
          </button>
        </div>
      ) : (
        <>
          {showcase && (
            <p className="showcase-note">
              Design preview — this form does not send or save messages.
            </p>
          )}
          <div className="form-row">
            <label>
              Full name
              <input
                name="name"
                placeholder="Your name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Telephone <span>(optional)</span>
              <input
                name="phone"
                type="tel"
                placeholder="+234"
                autoComplete="tel"
                maxLength={40}
              />
            </label>
            <label>
              Area of enquiry
              <select name="area" defaultValue="Other">
                {enquiryAreas.map((area) => (
                  <option key={area}>{area}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            How can we assist?
            <textarea
              name="message"
              placeholder="A brief overview of your enquiry…"
              rows={3}
              required
              minLength={10}
              maxLength={5000}
            />
          </label>
          <div className="honeypot" aria-hidden="true">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <label className="consent">
            <input name="consent" type="checkbox" required />
            <span>
              I agree to the use of my details to respond to this enquiry, as
              described in the <Link href="/privacy">privacy notice</Link>.
            </span>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="form-submit">
            <button
              className="button button-dark"
              disabled={showcase || state === 'loading'}
            >
              {state === 'loading' ? (
                <>
                  Sending <Loader2 className="spin" size={17} />
                </>
              ) : (
                <>
                  Send enquiry <ArrowUpRight size={18} />
                </>
              )}
            </button>
            <p>{notice}</p>
          </div>
        </>
      )}
    </form>
  );
}
export function NewsletterForm({ showcase = false }: { showcase?: boolean }) {
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  return (
    <form
      className={`newsletter-form${showcase ? ' showcase-form' : ''}`}
      onSubmit={async (event) => {
        event.preventDefault();
        if (showcase) return;
        setLoading(true);
        setStatus('');
        setError(false);
        const form = event.currentTarget;
        const fields = new FormData(form);
        try {
          const result = await submit('subscriptions', {
            email: fields.get('email'),
            consent: fields.get('consent') === 'on',
            website: fields.get('website'),
          });
          setStatus(result.message);
          form.reset();
        } catch (err) {
          setError(true);
          setStatus(err instanceof Error ? err.message : 'Please try again.');
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="newsletter-input">
        <label className="sr-only" htmlFor="briefing-email">
          Email address
        </label>
        <input
          id="briefing-email"
          name="email"
          type="email"
          placeholder="Your email address"
          autoComplete="email"
          required
        />
        <button
          aria-label="Subscribe to the briefing"
          disabled={showcase || loading}
        >
          {loading ? <Loader2 className="spin" /> : <ArrowUpRight />}
        </button>
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          I’d like to receive the H&W briefing. See our{' '}
          <Link href="/privacy">privacy notice</Link>.
        </span>
      </label>
      <div className="honeypot" aria-hidden="true">
        <input
          name="website"
          aria-label="Website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {showcase && (
        <p className="showcase-note">
          Design preview — newsletter registration is not active.
        </p>
      )}
      {status && (
        <p
          role={error ? 'alert' : 'status'}
          className={error ? 'form-error' : 'subscribe-success'}
        >
          {status}
        </p>
      )}
    </form>
  );
}
