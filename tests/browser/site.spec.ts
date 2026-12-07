import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
test.describe.configure({ mode: 'serial' });
const origin = 'http://127.0.0.1:3100';
const credentials = {
  email: 'administrator@example.test',
  password: 'Strong-test-only-password-2026',
};

test('responsive website, navigation, protected draft and API origin checks', async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Clarity for',
  );
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page
      .locator('body')
      .evaluate((el) => getComputedStyle(el).fontFamily),
  ).toContain('sans');
  const accessibility = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  expect(
    accessibility.violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
  await page.screenshot({
    path: 'test-results/home-desktop.png',
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: 'test-results/home-mobile.png',
    fullPage: true,
  });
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
  await page.locator('.practice-item').nth(1).locator('summary').click();
  await expect(page.locator('.practice-item').nth(1)).toHaveAttribute(
    'open',
    '',
  );
  expect((await request.get('/api/v1/admin/content')).status()).toBe(401);
  expect(
    (
      await request.put('/api/v1/admin/content', {
        headers: { Origin: 'https://untrusted.example' },
        data: {},
      })
    ).status(),
  ).toBe(403);
  await page.goto('/preview');
  await expect(page).toHaveURL(/\/admin$/);
  expect(errors).toEqual([]);
});
test('create administrator, edit privately, publish, restore and upload', async ({
  page,
}) => {
  await page.goto('/admin');
  await page
    .getByLabel('Email address', { exact: true })
    .fill(credentials.email);
  await page.getByLabel('Password', { exact: true }).fill(credentials.password);
  await page.getByRole('button', { name: 'Create administrator' }).click();
  await expect(
    page.getByRole('heading', { name: 'A clear view of your firm.' }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: 'test-results/admin-desktop.png',
    fullPage: true,
  });
  // The oversized background wordmark is a decorative, aria-hidden watermark.
  const accessibility = await new AxeBuilder({ page })
    .exclude('.welcome-monogram')
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  expect(
    accessibility.violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
  expect(
    (
      await page.request.post('/api/v1/auth/setup', {
        headers: { Origin: origin },
        data: credentials,
      })
    ).status(),
  ).toBe(403);
  await page
    .getByRole('button', { name: 'Website content', exact: true })
    .click();
  await page
    .getByLabel('Heading', { exact: true })
    .fill('Clarity for\nyour next chapter.');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Draft saved');
  const publicState = await (await page.request.get('/api/v1/content')).json();
  expect(publicState.content.hero.title).toContain('complex decisions');
  let draft = await (await page.request.get('/api/v1/admin/content')).json();
  expect(
    (
      await page.request.put('/api/v1/admin/content', {
        headers: { Origin: origin },
        data: { content: draft.content, revision: draft.revision - 1 },
      })
    ).status(),
  ).toBe(409);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('published');
  expect(
    (await (await page.request.get('/api/v1/content')).json()).content.hero
      .title,
  ).toContain('your next chapter');
  const bytes = await readFile('public/images/office.jpg');
  const uploaded = await page.request.post('/api/v1/admin/media', {
    headers: { Origin: origin, 'Content-Type': 'image/jpeg' },
    data: bytes,
  });
  expect(uploaded.status()).toBe(201);
  const media = await uploaded.json();
  expect((await page.request.get(media.url)).headers()['content-type']).toBe(
    'image/webp',
  );
  expect(
    (
      await page.request.post('/api/v1/admin/media', {
        headers: { Origin: origin, 'Content-Type': 'image/jpeg' },
        data: Buffer.from('not an image'),
      })
    ).status(),
  ).toBe(422);
  await page
    .getByRole('button', { name: 'Version history', exact: true })
    .click();
  await expect(page.getByRole('button', { name: 'Restore draft' })).toHaveCount(
    2,
  );
  await page.getByRole('button', { name: 'Restore draft' }).last().click();
  await expect(page.getByRole('status')).toContainText(
    'restored to your draft',
  );
  draft = await (await page.request.get('/api/v1/admin/content')).json();
  expect(draft.content.hero.title).toContain('complex decisions');
  expect(
    (await (await page.request.get('/api/v1/content')).json()).content.hero
      .title,
  ).toContain('your next chapter');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.admin-sidebar')).not.toBeInViewport();
  await page
    .getByRole('button', { name: 'Toggle workspace navigation' })
    .click();
  await page
    .getByRole('button', { name: 'Website content', exact: true })
    .click();
  await expect(page.locator('.admin-sidebar')).not.toBeInViewport();
  await page.screenshot({
    path: 'test-results/admin-mobile.png',
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.request.post('/api/v1/auth/logout', {
    headers: { Origin: origin },
  });
  expect((await page.request.get('/api/v1/admin/content')).status()).toBe(401);
});
test('contact form and newsletter persist without exposing personal information', async ({
  page,
}) => {
  await page.goto('/#contact');
  await page.getByLabel('Full name', { exact: true }).fill('Test Visitor');
  await page
    .locator('.enquiry-form')
    .getByLabel('Email address', { exact: true })
    .fill('visitor@example.test');
  await page
    .getByLabel('How can we assist?', { exact: true })
    .fill('Please contact me about a proposed business transaction.');
  await page.locator('.enquiry-form input[name=consent]').check();
  await page.getByRole('button', { name: 'Send enquiry', exact: true }).click();
  await expect(page.getByRole('status')).toContainText(
    'Your enquiry has been received',
  );
  await page.locator('#briefing-email').fill('subscriber@example.test');
  await page.locator('.newsletter-form input[name=consent]').check();
  await page.getByRole('button', { name: 'Subscribe to the briefing' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Your interest' }),
  ).toBeVisible();
  await page.request.post('/api/v1/auth/login', {
    headers: { Origin: origin },
    data: credentials,
  });
  const inbox = await (
    await page.request.get('/api/v1/admin/enquiries')
  ).json();
  expect(inbox.items[0].email).toBe('visitor@example.test');
  expect(
    (
      await page.request.patch(`/api/v1/admin/enquiries/${inbox.items[0].id}`, {
        headers: { Origin: origin },
        data: { status: 'read' },
      })
    ).status(),
  ).toBe(200);
  const subscribers = await (
    await page.request.get('/api/v1/admin/subscribers')
  ).json();
  expect(subscribers.items[0].email).toBe('subscriber@example.test');
});

test('private profiles, article publication and password rotation', async ({
  page,
  playwright,
}) => {
  await page.request.post('/api/v1/auth/login', {
    headers: { Origin: origin },
    data: credentials,
  });
  let state = await (await page.request.get('/api/v1/admin/content')).json();
  state.content.people.push({
    id: 'private-person',
    name: 'Private profile',
    role: 'Partner',
    bio: 'This profile is not ready to publish.',
    photo: '',
    published: false,
  });
  state.content.insights[0].body = 'Private article draft text.';
  state = await (
    await page.request.put('/api/v1/admin/content', {
      headers: { Origin: origin },
      data: { content: state.content, revision: state.revision },
    })
  ).json();
  state = await (
    await page.request.post('/api/v1/admin/content/publish', {
      headers: { Origin: origin },
      data: { revision: state.revision },
    })
  ).json();
  const publicState = await (await page.request.get('/api/v1/content')).json();
  expect(publicState.content.people).toEqual([]);
  expect(publicState.content.insights[0].body).toBe('');
  const article = state.content.insights[0];
  article.body =
    'An approved perspective.\n\n<script>globalThis.injected=true</script>';
  article.date = '2026-12-05';
  article.published = true;
  state = await (
    await page.request.put('/api/v1/admin/content', {
      headers: { Origin: origin },
      data: { content: state.content, revision: state.revision },
    })
  ).json();
  await page.request.post('/api/v1/admin/content/publish', {
    headers: { Origin: origin },
    data: { revision: state.revision },
  });
  await page.goto(`/perspectives/${article.slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    article.title,
  );
  await expect(page.locator('.article-body')).toContainText(
    '<script>globalThis.injected=true</script>',
  );
  expect(await page.evaluate(() => 'injected' in globalThis)).toBe(false);
  const anotherSession = await playwright.request.newContext({
    baseURL: origin,
  });
  await anotherSession.post('/api/v1/auth/login', {
    headers: { Origin: origin },
    data: credentials,
  });
  const password = 'A-different-strong-test-password-2026';
  expect(
    (
      await page.request.post('/api/v1/auth/password', {
        headers: { Origin: origin },
        data: { currentPassword: credentials.password, password },
      })
    ).status(),
  ).toBe(200);
  expect((await anotherSession.get('/api/v1/admin/content')).status()).toBe(
    401,
  );
  expect(
    (
      await anotherSession.post('/api/v1/auth/login', {
        headers: { Origin: origin },
        data: credentials,
      })
    ).status(),
  ).toBe(401);
  expect(
    (
      await anotherSession.post('/api/v1/auth/login', {
        headers: { Origin: origin },
        data: { email: credentials.email, password },
      })
    ).status(),
  ).toBe(200);
  await anotherSession.dispose();
});
