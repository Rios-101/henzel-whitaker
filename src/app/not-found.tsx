import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">Henzel & Whitaker / 404</span>
      <h1>
        A different
        <br />
        <em>way forward.</em>
      </h1>
      <p>We couldn’t find the page you were looking for.</p>
      <Link className="button button-dark" href="/">
        Return to the firm ↗
      </Link>
    </main>
  );
}
