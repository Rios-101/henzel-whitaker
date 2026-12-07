import type { Metadata } from 'next';
import { getAdmin, hasAdmin } from '@/lib/auth';
import { getContent } from '@/lib/store';
import { AdminLogin, AdminWorkspace } from '@/components/admin';
import { isShowcase } from '@/lib/runtime';
import { ShowcaseAdmin } from '@/components/showcase-admin';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Firm workspace | Henzel & Whitaker',
  robots: { index: false, follow: false },
};
export default async function AdminPage() {
  if (isShowcase()) return <ShowcaseAdmin />;
  const admin = await getAdmin();
  if (!admin)
    return (
      <AdminLogin
        setup={process.env.NODE_ENV === 'development' && !hasAdmin()}
      />
    );
  return <AdminWorkspace initial={getContent(true)} email={admin.email} />;
}
