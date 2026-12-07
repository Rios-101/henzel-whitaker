import { test } from 'node:test';
import assert from 'node:assert/strict';
import SwaggerParser from '@apidevtools/swagger-parser';
import { readFile } from 'node:fs/promises';
test('OpenAPI contract validates and has unique operation identifiers', async () => {
  await SwaggerParser.validate('docs/openapi.json');
  const document = JSON.parse(await readFile('docs/openapi.json', 'utf8')) as {
    openapi: string;
    paths: Record<string, Record<string, { operationId: string }>>;
  };
  assert.equal(document.openapi, '3.1.0');
  const ids = Object.values(document.paths).flatMap((item) =>
    Object.values(item).map((value) => value.operationId),
  );
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(Object.keys(document.paths || {}).length, 17);
});
