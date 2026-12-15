// node --import tsx scripts/perf-history.mjs [directory containing src/history.ts from the baseline]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { UserEntry, AssistantEntry } from '@earendil-works/pi-durable';
import { BACKGROUND_CONTEXT } from '@earendil-works/chord/context';
import { scriptedFixture, until } from '../test/helpers.ts';
import { historyMatch, historyQuery } from '../src/history.ts';

const rounds = 7;
const samples = [];
const terms = historyQuery('预算 NOTES', 8);
const original = process.argv[2] && await import(pathToFileURL(resolve(process.argv[2], 'src/history.ts')).href);
const matches = original ? [original.historyMatch, historyMatch] : [historyMatch];
const fixture = await scriptedFixture(() => fauxAssistantMessage('已记录。'));
const { runtime, workspace } = fixture;
const hash = result => createHash('sha256').update(JSON.stringify(result)).digest('hex');
async function measure(label, count, actions, check) {
  let expected;
  const times = actions.map(() => []);
  for (let n = -2; n < rounds; n++) {
    for (const i of n % 2 ? [...actions.keys()].reverse() : actions.keys()) {
      const start = performance.now();
      const result = await actions[i]();
      const elapsed = performance.now() - start;
      check(result);
      expected ??= hash(result);
      assert.equal(hash(result), expected);
      if (n >= 0) times[i].push(elapsed);
    }
  }
  const stats = times.map(ms => {
    const sorted = ms.toSorted((a,b) => a-b);
    return { median: sorted[3], min: sorted[0], max: sorted.at(-1), ms };
  });
  samples.push({label, count, stats, errors:0, hash:expected});
  console.error(label, count, stats.map(x => x.median.toFixed(3)));
}
try {
  const caller = await runtime.create('查找之前的项目记录', workspace, [], {chat:true});
  await until(() => runtime.status(caller.id), s => s.status === 'answered');
  const messages = [];
  for (let n = 0; n < 8; n++) {
    const source = await runtime.create('测试记录 '+n, workspace, [], {chat:true});
    await until(() => runtime.status(source.id), s => s.status === 'answered');
    const active = runtime.active.get(source.id);
    await active.harness.commit(async tx => {
      for (let i=0; i<40; i++) {
        const timestamp = Date.UTC(2026,0,n+1,0,i);
        const text = '本地资料，供项目讨论和对照使用。'.repeat(180) + '预算 NOTES '+n+'-'+i;
        const entry = await tx.appendEntry(active.root.id, {kind: UserEntry.kind, model:[{role:'user', content:text, timestamp}]});
        const answer = await tx.appendEntry(active.root.id, {kind: AssistantEntry.kind, model:[fauxAssistantMessage('记录完成。')]});
        await tx.createSubmission({ type:'input',conversationId:active.root.id,requestId:'user:case-'+i,status:'done',entry:entry.id,answer:answer.id });
        messages.push({taskId:source.id, entryId:entry.id,role:'user',timestamp,text});
      }
    },BACKGROUND_CONTEXT);
    if(n!==0 && n!==7) continue;
    await measure('match and excerpt',messages.length,matches.map(fn=>()=>messages.map(m=>fn(m,terms))),hits=>{
      assert.equal(hits.length,messages.length);
      assert.ok(hits.every(hit=>hit.score===2 && hit.snippet.includes('预算 NOTES')));
    });
    const search=()=>runtime.searchHistory(caller.id,'预算 NOTES',8);
    const reference=()=>runtime.changes.run(()=>runtime.matchedHistory(caller.id,8,m=>original.historyMatch(m,terms)));
    await measure('Pi project history',messages.length,original?[reference,search]:[search],hits=>{
      assert.deepEqual(hits.map(h=>h.entryId),messages.slice(-8).reverse().map(m=>m.entryId));
      assert.ok(hits.every(h=>h.taskId===source.id && h.snippet.includes('预算 NOTES')));
    });
  }
  console.log(JSON.stringify({rounds,node:process.version,samples},null,2));
} finally {
  await fixture.close();
}
