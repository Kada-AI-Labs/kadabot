import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { importWorkbenchFile, workbenchFileMaxBytes } from '../src/workbench-files.js';

test('workbench imports the selected original bytes and replays only that file without overwriting later edits', async t => {
  const project = await mkdtemp(join(tmpdir(), 'kada-workbench-file-'));
  t.after(() => rm(project, { recursive: true, force: true }));
  const id = randomUUID(), bytes = Buffer.from('供应商,价格\n晨星,120\n');
  const saved = await importWorkbenchFile(project, id, '报价.csv', bytes);
  assert.equal(saved.name, '报价.csv'); assert.equal(saved.bytes, bytes.length);
  assert.deepEqual(await readFile(join(project, saved.reference)), bytes);
  assert.deepEqual(await importWorkbenchFile(project, id, '报价.csv', bytes), saved);
  await assert.rejects(importWorkbenchFile(project, id, '另一个文件.csv', bytes), { status: 409 });
  await assert.rejects(importWorkbenchFile(project, id, '报价.csv', Buffer.from('changed')), { status: 409 });
  await writeFile(join(project, saved.reference), 'owner edit');
  await assert.rejects(importWorkbenchFile(project, id, '报价.csv', bytes), { status: 409 });
  assert.equal(await readFile(join(project, saved.reference), 'utf8'), 'owner edit');
});

test('workbench refuses path-like names, Windows aliases and oversized bytes before publication', async t => {
  const project = await mkdtemp(join(tmpdir(), 'kada-workbench-refuse-'));
  t.after(() => rm(project, { recursive: true, force: true }));
  for (const name of ['', '../secret.txt', 'C:\\secret.txt', 'a/b.csv', 'a:b.txt', 'NUL.txt', 'COM1', 'name.', 'name ', 'line\nname']) {
    await assert.rejects(importWorkbenchFile(project, randomUUID(), name, Buffer.from('test')), { status: 400 });
  }
  await assert.rejects(importWorkbenchFile(project, '../invalid', 'quote.csv', Buffer.from('test')), { status: 400 });
  await assert.rejects(importWorkbenchFile(project, randomUUID(), 'large.csv', Buffer.alloc(workbenchFileMaxBytes + 1)), { status: 413 });
  const empty = await importWorkbenchFile(project, randomUUID(), 'empty.txt', Buffer.alloc(0));
  assert.equal(empty.bytes, 0);
});
