import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import { getContent } from '@/lib/store';
import { Site } from '@/components/site';
export const dynamic = 'force-dynamic';
export default async function Preview() {
  if (!(await getAdmin())) redirect('/admin');
  return <Site content={getContent(true).content} preview />;
}
