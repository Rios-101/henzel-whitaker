/** Vercel currently hosts a read-only design showcase, without persistent data. */
export function isShowcase() {
  return process.env.SITE_MODE === 'showcase' || process.env.VERCEL === '1';
}
