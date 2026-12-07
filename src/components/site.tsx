import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Asterisk,
  Globe2,
  MoveUpRight,
} from 'lucide-react';
import type { SiteContent } from '@/lib/content-schema';
import { Header } from './header';
import { Footer } from './footer';
import { EnquiryForm, NewsletterForm } from './forms';
import { isShowcase } from '@/lib/runtime';

export function Site({
  content: c,
  preview = false,
}: {
  content: SiteContent;
  preview?: boolean;
}) {
  const people = c.people.filter((p) => p.published);
  const showcase = isShowcase();
  return (
    <div id="top">
      {preview && (
        <div className="preview-banner">
          Draft preview · These changes are not yet public.{' '}
          <Link href="/admin">Return to editor ↗</Link>
        </div>
      )}
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header site={c.site} />
      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="small-rule" />
              {c.hero.eyebrow}
            </div>
            <h1>
              {c.hero.title.split('\n').map((line, i) => (
                <span key={i}>{i === 1 ? <em>{line}</em> : line}</span>
              ))}
            </h1>
            <p>{c.hero.description}</p>
            <Link className="button button-dark" href="#expertise">
              Explore our expertise <ArrowUpRight size={18} />
            </Link>
            <div className="hero-foot">
              <span>{c.site.location}</span>
              <a href="#firm" aria-label="Discover the firm">
                <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <div className="hero-image">
            {c.hero.image && (
              <Image
                src={c.hero.image}
                alt={c.hero.imageAlt}
                fill
                priority
                sizes="(max-width: 760px) 100vw, 48vw"
                unoptimized={!c.hero.image.startsWith('/images/')}
              />
            )}
            <div className="hero-image-overlay" />
            <span className="image-coordinate">HW / A WIDER PERSPECTIVE</span>
            <div className="hero-image-note">
              <span className="small-rule" />
              {c.hero.note}
            </div>
            <span className="hero-image-index">01 — 04</span>
          </div>
        </section>
        <div className="perspective-strip">
          <div className="container">
            <span>{c.site.tagline}</span>
            <span className="strip-icon">
              <Asterisk size={21} />
            </span>
            <span>Grounded in Nigeria. Looking beyond.</span>
            <Globe2 size={19} />
          </div>
        </div>
        <section className="section firm-section" id="firm">
          <div className="container">
            <div className="firm-heading">
              <span className="eyebrow">01 / {c.about.eyebrow}</span>
              <h2>{c.about.title}</h2>
              <ArrowDownRight
                className="section-direction"
                strokeWidth={1}
                size={62}
              />
            </div>
            <div className="firm-grid">
              <div className="firm-image">
                {c.about.image && (
                  <Image
                    src={c.about.image}
                    alt={c.about.imageAlt}
                    fill
                    sizes="(max-width: 760px) 100vw, 45vw"
                    unoptimized={!c.about.image.startsWith('/images/')}
                  />
                )}
                <div className="image-caption">
                  {c.about.imageCaption}
                  <span>H&W</span>
                </div>
              </div>
              <div className="firm-copy">
                {c.about.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                <a className="text-link" href="#culture">
                  The principles behind our practice <ArrowUpRight size={18} />
                </a>
                <div className="principles">
                  {c.principles.map((p, i) => (
                    <div key={i}>
                      <span>0{i + 1}</span>
                      <h3>{p.title}</h3>
                      <p>{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="section expertise-section" id="expertise">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">02 / {c.practiceIntro.eyebrow}</span>
                <h2>{c.practiceIntro.title}</h2>
              </div>
              <p>{c.practiceIntro.description}</p>
            </div>
            <div className="practice-list">
              {c.practices.map((practice, i) => (
                <details
                  className="practice-item"
                  key={practice.id}
                  open={i === 0}
                >
                  <summary>
                    <span className="practice-number">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="practice-summary">
                      <span className="practice-category">
                        {practice.category}
                      </span>
                      <span className="practice-title">{practice.title}</span>
                    </span>
                    <span className="practice-toggle">
                      <ArrowUpRight size={24} strokeWidth={1.4} />
                    </span>
                  </summary>
                  <div className="practice-body">
                    <p>{practice.description}</p>
                    <div className="practice-services">
                      {practice.services.map((service) => (
                        <span key={service}>{service}</span>
                      ))}
                    </div>
                    <a href="#contact" className="text-link">
                      Discuss a matter <ArrowUpRight size={16} />
                    </a>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="section people-section" id="people">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">03 / {c.peopleIntro.eyebrow}</span>
                <h2>{c.peopleIntro.title}</h2>
              </div>
              <div>
                <p>{c.peopleIntro.description}</p>
                <a href="#contact" className="text-link">
                  Connect with our team <ArrowUpRight size={17} />
                </a>
              </div>
            </div>
            {people.length > 0 ? (
              <div className="people-grid">
                {people.map((p) => (
                  <article className="person-card" key={p.id}>
                    {p.photo ? (
                      <div className="person-photo">
                        <Image
                          src={p.photo}
                          alt={p.name}
                          fill
                          sizes="(max-width: 760px) 100vw, 33vw"
                          unoptimized
                        />
                      </div>
                    ) : (
                      <div className="person-initials" aria-hidden="true">
                        {p.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                    )}
                    <span className="eyebrow">{p.role}</span>
                    <h3>{p.name}</h3>
                    <p>{p.bio}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="people-statement">
                <span className="abstract-mark" aria-hidden="true">
                  H<span>&</span>W
                </span>
                <div>
                  <h3>
                    Thoughtful minds.
                    <br />
                    <em>A shared commitment.</em>
                  </h3>
                  <p>
                    Our people directory will introduce the lawyers and
                    specialists responsible for the work as appointments are
                    confirmed.
                  </p>
                  <span className="quiet-label">Team profiles forthcoming</span>
                </div>
                <MoveUpRight
                  className="people-arrow"
                  strokeWidth={0.7}
                  size={100}
                />
              </div>
            )}
          </div>
        </section>
        <section className="section culture-section" id="culture">
          <div className="container culture-grid">
            <div>
              <span className="eyebrow">{c.culture.eyebrow}</span>
              <h2>{c.culture.title}</h2>
              <p>{c.culture.description}</p>
              <a className="text-link" href="#contact">
                Build your career with us <ArrowUpRight size={17} />
              </a>
            </div>
            <div className="culture-values">
              {c.culture.values.map((value, i) => (
                <details key={i}>
                  <summary>
                    <span>0{i + 1}</span>
                    {value.title}
                    <span className="plus">+</span>
                  </summary>
                  <p>{value.description}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="quote-section">
          <div className="container">
            <Asterisk size={32} strokeWidth={1.3} />
            <blockquote>“{c.quote.text}”</blockquote>
            <span className="eyebrow">{c.quote.attribution}</span>
          </div>
        </section>
        <section className="section insights-section" id="perspectives">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">04 / {c.insightsIntro.eyebrow}</span>
                <h2>{c.insightsIntro.title}</h2>
              </div>
              <p>{c.insightsIntro.description}</p>
            </div>
            <div className="insights-grid">
              {c.insights.map((article, i) => (
                <article
                  className={`insight-card insight-${i % 3}`}
                  key={article.slug}
                >
                  <div className="insight-art" aria-hidden="true">
                    <span className="art-line" />
                    <span className="art-circle" />
                    <span className="art-square" />
                    <span className="art-index">H&W / 0{i + 1}</span>
                  </div>
                  <div className="insight-meta">
                    <span>{article.category}</span>
                    <span>
                      {article.published
                        ? new Date(
                            article.date + 'T12:00:00',
                          ).toLocaleDateString('en-GB', {
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'In focus'}
                    </span>
                  </div>
                  <h3>
                    <Link
                      href={
                        article.published
                          ? `/perspectives/${article.slug}`
                          : `/#contact`
                      }
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p>{article.excerpt}</p>
                  <Link
                    className="text-link"
                    href={
                      article.published
                        ? `/perspectives/${article.slug}`
                        : `/#contact`
                    }
                  >
                    {article.published
                      ? 'Read perspective'
                      : 'Discuss this topic'}{' '}
                    <ArrowUpRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="newsletter-section" id="briefing">
          <div className="container newsletter-grid">
            <div>
              <span className="eyebrow">{c.newsletter.eyebrow}</span>
              <h2>{c.newsletter.title}</h2>
              <p>{c.newsletter.description}</p>
            </div>
            <NewsletterForm showcase={showcase} />
          </div>
        </section>
        <section className="section contact-section" id="contact">
          <div className="container contact-grid">
            <div className="contact-copy">
              <span className="eyebrow">{c.contact.eyebrow}</span>
              <h2>{c.contact.title}</h2>
              <p>{c.contact.description}</p>
              <div className="contact-details">
                {c.site.email && (
                  <a href={`mailto:${c.site.email}`}>
                    {c.site.email}
                    <ArrowUpRight size={17} />
                  </a>
                )}
                {c.site.phone && (
                  <a href={`tel:${c.site.phone.replace(/[^+\d]/g, '')}`}>
                    {c.site.phone}
                  </a>
                )}
                {c.site.address && <p>{c.site.address}</p>}
                {!c.site.email && !c.site.phone && (
                  <p>
                    Direct contact details will be published
                    <br />
                    once the firm’s channels are confirmed.
                  </p>
                )}
                <span className="location-dot">{c.site.location}</span>
              </div>
            </div>
            <EnquiryForm notice={c.contact.formNotice} showcase={showcase} />
          </div>
        </section>
      </main>
      <Footer site={c.site} />
    </div>
  );
}
