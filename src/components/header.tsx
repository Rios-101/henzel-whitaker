'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Brand } from './brand';
import type { SiteContent } from '@/lib/content-schema';
export function Header({ site }: { site: SiteContent['site'] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand name={site.name} descriptor={site.descriptor} />
        <nav
          id="main-menu"
          className={open ? 'main-nav is-open' : 'main-nav'}
          aria-label="Main navigation"
        >
          {[
            ['The firm', '/#firm'],
            ['Expertise', '/#expertise'],
            ['Our people', '/#people'],
            ['Perspectives', '/#perspectives'],
          ].map(([label, href]) => (
            <Link href={href} key={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link
            href="/#contact"
            className="nav-contact"
            onClick={() => setOpen(false)}
          >
            Let’s talk <ArrowUpRight size={17} />
          </Link>
        </nav>
        <button
          className="mobile-menu"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
