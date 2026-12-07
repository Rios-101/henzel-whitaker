import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './showcase.css';

const serif = localFont({
  src: [
    {
      path: '../../public/fonts/cormorant.ttf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../public/fonts/cormorant-italic.ttf',
      weight: '500',
      style: 'italic',
    },
  ],
  variable: '--font-serif',
  display: 'swap',
});
const sans = localFont({
  src: [
    { path: '../../public/fonts/manrope.ttf', weight: '400', style: 'normal' },
    {
      path: '../../public/fonts/manrope-semibold.ttf',
      weight: '600',
      style: 'normal',
    },
  ],
  variable: '--font-sans',
  display: 'swap',
});
export const metadata: Metadata = {
  title: 'Henzel & Whitaker',
  description: 'Clarity for complex decisions.',
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${serif.variable} ${sans.variable}`}>{children}</body>
    </html>
  );
}
