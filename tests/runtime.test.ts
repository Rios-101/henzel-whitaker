import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isShowcase } from '../src/lib/runtime';
import { db, getContent, writeContent } from '../src/lib/store';
import { defaultContent } from '../src/lib/default-content';

test('Vercel automatically serves isolated seed content without database access', () => {
  const original = {
    VERCEL: process.env.VERCEL,
    SITE_MODE: process.env.SITE_MODE,
  };
  try {
    delete process.env.SITE_MODE;
    process.env.VERCEL = '1';
    assert.equal(isShowcase(), true);
    const first = getContent();
    assert.deepEqual(first.content, defaultContent);
    first.content.hero.title = 'An isolated change';
    assert.equal(getContent().content.hero.title, defaultContent.hero.title);
    assert.throws(() => db(), /disabled in the design preview/);
    assert.throws(
      () => writeContent(defaultContent, 1, 'publish', 'test@example.test'),
      /disabled in the design preview/,
    );
    delete process.env.VERCEL;
    process.env.SITE_MODE = 'showcase';
    assert.equal(isShowcase(), true);
    delete process.env.SITE_MODE;
    assert.equal(isShowcase(), false);
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
