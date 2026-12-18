import assert from 'node:assert/strict';
import { mkdir, mkdtemp, open, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { atomicJson } from '../src/util.js';

async function fixture(t: TestContext) {
  const dir = await mkdtemp(join(tmpdir(), 'kada-atomic-json-'));
  t.after(() => rm(dir, { recursive: true, force: true, maxRetries: 3 }));
  return { dir, path: join(dir, 'receipt.json') };
}

test('a reader holding the old receipt briefly does not lose the next receipt', async t => {
  const { dir, path } = await fixture(t);
  await atomicJson(path, { id: 'first' });
  const reader = await open(path, 'r');
  const release = delay(40).then(() => reader.close());
  try {
    await atomicJson(path, { id: 'second' });
  } finally {
    await release;
  }
  assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), { id: 'second' });
  assert.deepEqual(await readdir(dir), ['receipt.json']);
});

test('failed atomic replacement leaves the existing destination alone and removes its own temp file', async t => {
  const { dir, path } = await fixture(t);
  await mkdir(path);
  await assert.rejects(atomicJson(path, { id: 'second' }), (error: NodeJS.ErrnoException) =>
    error.syscall === 'rename' && ['EPERM', 'EISDIR', 'EACCES', 'ENOTDIR', 'EEXIST'].includes(error.code ?? ''));
  assert.deepEqual(await readdir(path), []);
  assert.deepEqual(await readdir(dir), ['receipt.json']);
});
