import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from './brand';
import type { SiteContent } from '@/lib/content-schema';
export function Footer({ site }: { site: SiteContent['site'] }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand name={site.name} descriptor={site.descriptor} />
            <p>{site.footerText}</p>
            <span className="location-dot">{site.location}</span>
          </div>
          <div>
            <span className="footer-label">Explore</span>
            <Link href="/#firm">The firm</Link>
            <Link href="/#expertise">Our expertise</Link>
            <Link href="/#people">Our people</Link>
            <Link href="/#culture">People & culture</Link>
          </div>
          <div>
            <span className="footer-label">Stay connected</span>
            <Link href="/#perspectives">Perspectives</Link>
            <Link href="/#briefing">The H&W briefing</Link>
            <Link href="/#contact">
              Contact us <ArrowUpRight size={13} />
            </Link>
            {site.linkedIn && (
              <a href={site.linkedIn} target="_blank" rel="noreferrer">
                LinkedIn <ArrowUpRight size={13} />
              </a>
            )}
            {site.instagram && (
              <a href={site.instagram} target="_blank" rel="noreferrer">
                Instagram <ArrowUpRight size={13} />
              </a>
            )}
            {site.x && (
              <a href={site.x} target="_blank" rel="noreferrer">
                X <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </span>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/legal">Legal notice</Link>
          </div>
          <Link className="back-top" href="#top">
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}
