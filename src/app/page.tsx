import { Site } from '@/components/site';
import { getContent } from '@/lib/store';
export const dynamic = 'force-dynamic';
export function generateMetadata() {
  const { site } = getContent().content;
  return { title: site.seoTitle, description: site.seoDescription };
}
export default function Home() {
  return <Site content={getContent().content} />;
}
