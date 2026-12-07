import Link from 'next/link';
export function Brand({
  name = 'Henzel & Whitaker',
  descriptor = 'Attorneys & Legal Consultants',
  compact = false,
}: {
  name?: string;
  descriptor?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={`brand ${compact ? 'brand-compact' : ''}`}
      aria-label={`${name} home`}
    >
      <span className="brand-symbol" aria-hidden="true">
        <span>H</span>
        <i>/</i>
        <span>W</span>
      </span>
      <span className="brand-words">
        <strong>{name}</strong>
        <small>{descriptor}</small>
      </span>
    </Link>
  );
}
