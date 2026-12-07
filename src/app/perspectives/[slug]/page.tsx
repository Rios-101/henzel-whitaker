import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getContent } from '@/lib/store';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
export const dynamic = 'force-dynamic';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = getContent().content;
  const article = c.insights.find((a) => a.slug === slug && a.published);
  return {
    title: article
      ? `${article.title} | ${c.site.name}`
      : 'Perspective not found',
    description: article?.excerpt,
  };
}
export default async function Perspective({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = getContent().content;
  const article = c.insights.find((a) => a.slug === slug && a.published);
  if (!article) notFound();
  return (
    <div id="top">
      <Header site={c.site} />
      <main className="article-page container">
        <Link className="text-link" href="/#perspectives">
          <ArrowLeft size={16} /> All perspectives
        </Link>
        <div className="eyebrow">
          {article.category} ·{' '}
          {new Date(article.date + 'T12:00:00').toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
        <h1>{article.title}</h1>
        <p className="article-excerpt">{article.excerpt}</p>
        <div className="article-body">
          {article.body.split(/\n\s*\n/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="article-end">
          <p>
            This publication is general information. Contact the firm for advice
            on your particular circumstances.
          </p>
          <Link className="text-link" href="/#contact">
            Discuss this perspective <ArrowUpRight size={17} />
          </Link>
        </div>
      </main>
      <Footer site={c.site} />
    </div>
  );
}
