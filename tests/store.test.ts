import { test } from 'node:test';
import assert from 'node:assert/strict';
process.env.DATABASE_PATH = ':memory:';
const { defaultContent } = await import('../src/lib/default-content');
const { contentSchema } = await import('../src/lib/content-schema');
const {
  getContent,
  writeContent,
  listRevisions,
  restoreRevision,
  ConflictError,
} = await import('../src/lib/store');
const { hashPassword, checkPassword } = await import('../src/lib/auth');

test('draft isolation, optimistic concurrency, publish, and recoverable restore', () => {
  const initial = getContent();
  const edit = structuredClone(initial.content);
  edit.hero.title = 'A new perspective.';
  const saved = writeContent(
    edit,
    initial.revision,
    'save',
    'test@example.test',
  );
  assert.equal(getContent().content.hero.title, defaultContent.hero.title);
  assert.equal(getContent(true).content.hero.title, edit.hero.title);
  assert.throws(
    () => writeContent(edit, initial.revision, 'save', 'test@example.test'),
    ConflictError,
  );
  assert.equal(getContent(true).revision, saved.revision);
  const published = writeContent(
    undefined,
    saved.revision,
    'publish',
    'test@example.test',
  );
  assert.equal(getContent().content.hero.title, edit.hero.title);
  const snapshots = listRevisions();
  const original = snapshots.at(-1)!;
  const restored = restoreRevision(
    String(original.id),
    published.revision,
    'test@example.test',
  )!;
  assert.equal(restored.content.hero.title, defaultContent.hero.title);
  assert.equal(getContent().content.hero.title, edit.hero.title);
  assert.equal(listRevisions().length, 3);
});
test('content validation rejects duplicate slugs, unsafe images and incomplete articles', () => {
  const duplicate = structuredClone(defaultContent);
  duplicate.practices[1].id = duplicate.practices[0].id;
  assert.equal(contentSchema.safeParse(duplicate).success, false);
  const unsafe = structuredClone(defaultContent);
  unsafe.hero.image = 'javascript:alert(1)';
  assert.equal(contentSchema.safeParse(unsafe).success, false);
  const incomplete = structuredClone(defaultContent);
  incomplete.insights[0].published = true;
  assert.equal(contentSchema.safeParse(incomplete).success, false);
});
test('passwords are salted and wrong passwords are rejected', async () => {
  const password = 'a-long-unique-test-password';
  const one = await hashPassword(password),
    two = await hashPassword(password);
  assert.notEqual(one, two);
  assert.equal(await checkPassword(password, one), true);
  assert.equal(await checkPassword('incorrect-password', one), false);
});
