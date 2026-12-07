import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { isShowcase } from '@/lib/runtime';
export const dynamic = 'force-dynamic';
export default async function Information({
  params,
}: {
  params: Promise<{ information: string }>;
}) {
  const { information } = await params;
  if (!['privacy', 'legal'].includes(information)) notFound();
  const c = getContent().content;
  return (
    <div id="top">
      <Header site={c.site} />
      <main className="article-page container">
        <div className="eyebrow">{c.site.name}</div>
        <h1>{information === 'privacy' ? 'Privacy notice' : 'Legal notice'}</h1>
        <div className="article-body">
          {information === 'legal' ? (
            <p>{c.site.legalNotice}</p>
          ) : isShowcase() ? (
            <>
              <h2>A preview of the website</h2>
              <p>
                This link is provided to review the website design. Enquiry
                submissions, newsletter registration and administrator access
                are disabled. No form entries are sent or stored by this
                application in preview mode.
              </p>
              <p>
                The final website’s privacy notice and contact details will be
                confirmed before its live services are enabled. This preview
                does not use analytics trackers or administrator session
                cookies. The hosting platform may process technical request
                information to serve the website.
              </p>
            </>
          ) : (
            <>
              <p>
                This draft notice describes how this website currently handles
                information. The firm must confirm its contact details,
                retention policy and final privacy wording before launch.
              </p>
              <h2>Information you choose to share</h2>
              <p>
                The enquiry form stores your name, email, optional telephone
                number, enquiry area and message so the firm can review and
                respond. Newsletter registration stores your email and the time
                of your consent.
              </p>
              <h2>Where information goes</h2>
              <p>
                Submissions are stored in the website database and can be viewed
                by its authorised administrator. This version does not send data
                to an email marketing provider or use analytics trackers.
                Administrator sessions use an essential, HttpOnly cookie that
                expires after eight hours.
              </p>
              <h2>Your choices</h2>
              <p>
                Please avoid sending confidential or time-sensitive information.
                You can ask the firm to correct or remove your details or
                withdraw your newsletter consent using its verified contact
                channels
                {c.site.email ? (
                  <>
                    {' '}
                    at <a href={`mailto:${c.site.email}`}>{c.site.email}</a>
                  </>
                ) : (
                  ', which will be published here once confirmed'
                )}
                . Newsletter delivery is not active in this version.
              </p>
            </>
          )}
        </div>
      </main>
      <Footer site={c.site} />
    </div>
  );
}
