import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import path from 'node:path';

test('public preview renders on desktop and mobile with inactive forms', async ({
  page,
}) => {
  const errors: string[] = [];
  const writes: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/') && request.method() !== 'GET')
      writes.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Clarity for',
  );
  await page.evaluate(() => document.fonts.ready);
  await expect(
    page.getByRole('button', { name: 'Send enquiry', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Subscribe to the briefing' }),
  ).toBeDisabled();
  await expect(
    page.getByText(
      'Design preview — this form does not send or save messages.',
    ),
  ).toBeVisible();
  await page
    .locator('.enquiry-form')
    .evaluate((form) =>
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
  await page
    .locator('.newsletter-form')
    .evaluate((form) =>
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
  expect(writes).toEqual([]);
  await page.screenshot({
    path: 'test-results/showcase-desktop.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'Expertise', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Open navigation' }),
  ).toHaveAttribute('aria-expanded', 'false');
  expect(errors).toEqual([]);
});
test('preview APIs reject all persistent operations and never create storage', async ({
  request,
}) => {
  const content = await request.get('/api/v1/content');
  expect(content.status()).toBe(200);
  expect((await content.json()).content.hero.title).toContain('Clarity for');
  const session = await request.get('/api/v1/auth/session');
  expect(await session.json()).toEqual({ admin: null, setupAvailable: false });
  for (const route of [
    'auth/login',
    'auth/setup',
    'enquiries',
    'subscriptions',
    'admin/content/publish',
    'admin/media',
  ]) {
    const response = await request.post(`/api/v1/${route}`, { data: {} });
    expect(response.status(), route).toBe(503);
    expect((await response.json()).error.code).toBe('SHOWCASE_MODE');
    expect(response.headers()['set-cookie']).toBeUndefined();
  }
  expect(
    (await request.put('/api/v1/admin/content', { data: {} })).status(),
  ).toBe(503);
  expect((await request.get('/api/v1/admin/enquiries')).status()).toBe(503);
  const file = process.env.HW_SHOWCASE_TEST_DATABASE!;
  expect(existsSync(path.dirname(file))).toBe(false);
});
test('admin and privacy pages clearly explain the preview without authentication', async ({
  page,
}) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'A look at',
  );
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  await page.goto('/preview');
  await expect(page).toHaveURL('http://127.0.0.1:3200/');
  await page.goto('/privacy');
  await expect(
    page.getByText(
      'No form entries are sent or stored by this application in preview mode.',
      { exact: false },
    ),
  ).toBeVisible();
});
