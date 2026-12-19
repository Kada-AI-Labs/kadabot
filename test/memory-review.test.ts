import assert from 'node:assert/strict';
import { mkdtemp, realpath, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { LocalDiscovery } from '../src/discovery.js';

test('reviewed memory stays out of recall until accepted and decisions survive reopening', async t => {
  const directory = await realpath(await mkdtemp(join(tmpdir(), 'kada-memory-review-')));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const home = join(directory, 'home'), project = join(directory, 'project'), other = join(directory, 'other');
  await Promise.all([mkdir(home), mkdir(project), mkdir(other)]);
  const data = join(directory, 'data');
  let discovery = new LocalDiscovery(data, { home });
  const quote = 'Use a short review summary.';
  await discovery.memoryView(project);
  await discovery.memory.setReview(project, true);
  const writer = () => discovery.memory.extension('review-task', home, () => discovery.load(), async () => [quote], project)
    .tools!.find(tool => tool.name === 'user_remember')!;
  const args = { facts: [{ text: quote, category: 'preferences', scope: 'project', certainty: 'stated',
    evidence: [{ sourceId: 'user', quote }] }] };
  await writer().execute(args, { taskId: 7 }, {});
  assert.equal((await discovery.memoryView(project)).facts.some(fact => fact.text === quote), false);
  const [candidate] = await discovery.memory.listCandidates(home, project);
  assert.equal(candidate.text, quote);
  assert.equal(candidate.status, 'pending');
  await writer().execute(args, { taskId: 7 }, {});
  assert.equal((await discovery.memory.listCandidates(home, project)).length, 1);
  await assert.rejects(discovery.memory.decideCandidate(home, other, candidate.id, 'accept'), { status: 404 });
  await discovery.memory.setCapture(project, false);
  await assert.rejects(discovery.memory.decideCandidate(home, project, candidate.id, 'accept'), { status: 409 });
  await discovery.memory.setCapture(project, true);
  const accepted = await discovery.memory.decideCandidate(home, project, candidate.id, 'accept');
  assert.equal(accepted.status, 'accepted');
  assert.equal((await discovery.memoryView(project)).facts.filter(fact => fact.text === quote).length, 1);
  discovery = new LocalDiscovery(data, { home });
  assert.deepEqual(await discovery.memory.decideCandidate(home, project, candidate.id, 'accept'), accepted);
  await assert.rejects(discovery.memory.decideCandidate(home, project, candidate.id, 'reject'), { status: 409 });
  assert.equal((await discovery.memory.reviewSettings(project)).enabled, true);

  const rejectedArgs = { facts: [{ ...args.facts[0], text: 'A different derived preference', certainty: 'inferred' }] };
  await writer().execute(rejectedArgs, { taskId: 8 }, {});
  const rejected = (await discovery.memory.listCandidates(home, project)).find(item => item.status === 'pending')!;
  await discovery.memory.decideCandidate(home, project, rejected.id, 'reject');
  const snapshots = await readdir(join(discovery.directory, 'memory-snapshots'), { recursive: true });
  await discovery.memory.setReview(project, false);
  await writer().execute(rejectedArgs, { taskId: 8 }, {});
  assert.equal((await discovery.memory.listCandidates(home, project)).find(item => item.id === rejected.id)?.status, 'rejected');
  assert.equal((await discovery.memoryView(project)).facts.some(fact => fact.text === 'A different derived preference'), false);
  assert.deepEqual(await readdir(join(discovery.directory, 'memory-snapshots'), { recursive: true }), snapshots);
  await discovery.memory.setReview(project, true);
  const otherWriter = discovery.memory.extension('another-review-task', home, () => discovery.load(), async () => [quote], project).tools![0]!;
  await otherWriter.execute(rejectedArgs, { taskId: 8 }, {});
  assert.equal((await discovery.memory.listCandidates(home, project)).filter(item => item.text === 'A different derived preference').length, 2);
});

test('a changed source cannot approve an earlier memory candidate', async t => {
  const directory = await realpath(await mkdtemp(join(tmpdir(), 'kada-memory-review-')));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const home = join(directory, 'home'), project = join(directory, 'project');
  await Promise.all([mkdir(home), mkdir(project)]);
  const path = join(project, 'AGENTS.md');
  await writeFile(path, 'Write the project report in Chinese.');
  const discovery = new LocalDiscovery(join(directory, 'data'), { home });
  const original = (await discovery.memoryView(project)).facts.find(fact => fact.scope === 'project')!;
  await discovery.memory.setReview(project, true);
  const tool = discovery.memory.extension('review-task', home, () => discovery.load(), async () => [], project).tools![0]!;
  await tool.execute({ facts: [{ text: 'Chinese project reports', category: 'preferences', scope: 'project', certainty: 'stated',
    evidence: [{ sourceId: original.evidence[0].sourceId, quote: 'Write the project report in Chinese.' }] }] }, { taskId: 9 }, {});
  const [candidate] = await discovery.memory.listCandidates(home, project);
  await writeFile(path, 'Write the project report in English.');
  await discovery.memoryView(project);
  await assert.rejects(discovery.memory.decideCandidate(home, project, candidate.id, 'accept'), { status: 409 });
  assert.equal((await discovery.memoryView(project)).facts.some(fact => fact.text === candidate.text), false);
});

test('forgetting a passage retires its saved excerpt and blocks a pending candidate from the same source', async t => {
  const root = await mkdtemp(join(tmpdir(), 'kada-memory-review-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const home = join(root, 'home'), project = join(root, 'project'), data = join(root, 'data');
  await Promise.all([mkdir(home), mkdir(project)]);
  const passage = 'Write the project report in Chinese.', unrelated = 'The sample task is called Write the project report in Chinese.';
  await writeFile(join(project, 'USER.md'), passage + '\n\n' + unrelated);
  const discovery = new LocalDiscovery(data, { home }), other = new LocalDiscovery(data, { home });
  const original = (await discovery.memoryView(project)).facts.find(fact => fact.text === passage)!;
  const tool = discovery.memory.extension('review-task', home, () => discovery.load(), async () => [], project).tools![0]!;
  const excerpt = { text: 'Use Chinese for project reports.', category: 'preferences', scope: 'project', certainty: 'stated',
    evidence: [{ sourceId: original.evidence[0]!.sourceId, quote: 'project report in Chinese' }] };
  await tool.execute({ facts: [excerpt] }, { taskId: 1 }, {});
  const example = { ...excerpt, text: 'The sample task name is fixed.',
    evidence: [{ sourceId: original.evidence[0]!.sourceId, quote: unrelated }] };
  await tool.execute({ facts: [example] }, { taskId: 3 }, {});
  await discovery.memory.setReview(project, true);
  await tool.execute({ facts: [{ ...excerpt, text: 'Chinese project reports' }] }, { taskId: 2 }, {});
  const [candidate] = await discovery.memory.listCandidates(home, project);
  await other.memory.change(home, original.id, { action: 'forget', requestId: 'forget', expectedRevision: original.revision }, project, true);
  await discovery.memoryView(project);
  await assert.rejects(discovery.memory.decideCandidate(home, project, candidate!.id, 'accept'), { status: 409 });
  const remaining = (await new LocalDiscovery(data, { home }).memoryView(project)).facts.map(fact => fact.text);
  assert.deepEqual(remaining.sort(), [unrelated, example.text].sort());
});

test('forgetting a project interpretation of shared guidance leaves other projects free to use it', async t => {
  const root = await mkdtemp(join(tmpdir(), 'kada-memory-review-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const home = join(root, 'home'), alpha = join(root, 'alpha'), beta = join(root, 'beta');
  await Promise.all([mkdir(home), mkdir(alpha), mkdir(beta)]);
  const quote = 'Write the project report in Chinese.';
  await writeFile(join(home, 'USER.md'), quote);
  const discovery = new LocalDiscovery(join(root, 'data'), { home });
  const [source] = (await discovery.memoryView(alpha)).facts;
  const save = (project: string, taskId: number) => discovery.memory.extension('task', home, () => discovery.load(), async () => [], project)
    .tools![0]!.execute({ facts: [{ text: 'Chinese project reports', category: 'preferences', scope: 'project', certainty: 'stated',
      evidence: [{ sourceId: source!.evidence[0]!.sourceId, quote }] }] }, { taskId }, {});
  await save(alpha, 1);
  const fact = (await discovery.memoryView(alpha)).facts.find(item => item.scope === 'project')!;
  await discovery.memory.change(home, fact.id, { action: 'forget', requestId: 'forget', expectedRevision: fact.revision }, alpha);
  await assert.rejects(save(alpha, 2), /corrected or forgotten/);
  await save(beta, 3);
  assert((await discovery.memoryView(beta)).facts.some(item => item.text === fact.text));
});

test('replaying a forgotten direct write after review is enabled does not create a new candidate', async t => {
  const root = await mkdtemp(join(tmpdir(), 'kada-memory-review-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const home = join(root, 'home'), project = join(root, 'project');
  await Promise.all([mkdir(home), mkdir(project)]);
  const discovery = new LocalDiscovery(join(root, 'data'), { home }), quote = 'Use short reports.';
  const tool = discovery.memory.extension('task', home, () => discovery.load(), async () => [quote], project).tools![0]!;
  const write = () => tool.execute({ facts: [{ text: quote, category: 'preferences', scope: 'project', certainty: 'stated',
    evidence: [{ sourceId: 'user', quote }] }] }, { taskId: 1 }, {});
  await write();
  const [fact] = (await discovery.memoryView(project)).facts;
  assert(fact);
  await discovery.memory.change(home, fact.id, { action: 'forget', requestId: 'forget', expectedRevision: fact.revision }, project);
  await discovery.memory.setReview(project, true);
  const replay = await write();
  assert.deepEqual(JSON.parse(replay.output[0].text).retained, [fact.id]);
  assert.deepEqual(await discovery.memory.listCandidates(home, project), []);
  assert.deepEqual((await discovery.memoryView(project)).facts, []);

  // Pi numbers tool invocations independently in each conversation.
  const other = discovery.memory.extension('another-task', home, () => discovery.load(), async () => [quote], project).tools![0]!;
  const repeat = () => other.execute({ facts: [{ text: quote, category: 'preferences', scope: 'project', certainty: 'stated',
    evidence: [{ sourceId: 'user', quote }] }] }, { taskId: 1 }, {});
  await repeat();
  await repeat();
  const pending = await discovery.memory.listCandidates(home, project);
  assert.deepEqual(pending.map(item => item.taskId), ['another-task']);
  assert.deepEqual((await discovery.memoryView(project)).facts, []);
  await discovery.memory.decideCandidate(home, project, pending[0]!.id, 'accept');
  assert.deepEqual((await discovery.memoryView(project)).facts.map(fact => fact.text), [quote]);
});
