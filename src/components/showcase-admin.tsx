import Link from 'next/link';
import { ArrowUpRight, Eye } from 'lucide-react';
import { Brand } from './brand';

export function ShowcaseAdmin() {
  return (
    <main className="showcase-admin">
      <Brand />
      <div className="showcase-admin-card">
        <Eye size={30} strokeWidth={1} />
        <span className="eyebrow">Henzel & Whitaker / Design preview</span>
        <h1>
          A look at
          <br />
          <em>what’s ahead.</em>
        </h1>
        <p>
          This link showcases the firm’s website design. Administrator access,
          content editing and form submissions will be connected when the live
          website is ready.
        </p>
        <Link className="button button-dark" href="/">
          Explore the website <ArrowUpRight size={17} />
        </Link>
      </div>
    </main>
  );
}
