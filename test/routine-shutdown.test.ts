import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { LocalRuntime } from '../src/runtime.js';
import { scriptedFixture, until } from './helpers.js';

test('shutdown preserves a claimed event while its task admission waits in the host queue',{timeout:20000},async t=>{
  const fixture=await scriptedFixture(()=>fauxAssistantMessage(fauxToolCall('task_submit',{summary:'Recovered original event.',artifacts:[]}),{stopReason:'toolUse'}));
  let runtime=fixture.runtime;
  const admitted=Promise.withResolvers<void>(),dispatch=Promise.withResolvers<void>(),closing=Promise.withResolvers<void>(),release=Promise.withResolvers<void>();
  t.after(async()=>{dispatch.resolve();release.resolve();await runtime.close();await fixture.close();});
  const create=runtime.create.bind(runtime),closeTeaching=runtime.teaching.close.bind(runtime.teaching);
  t.mock.method(runtime,'create',async(...args:Parameters<typeof create>)=>{
    if(args[3]?.routineOccurrenceId){admitted.resolve();await dispatch.promise;}
    return create(...args);
  });
  t.mock.method(runtime.teaching,'close',async()=>{closing.resolve();await release.promise;await closeTeaching();});
  await runtime.routines.create({id:'original-event',action:'task',workspace:fixture.workspace,objective:'Recover the original event.',
    schedule:{kind:'event'},event:{source:'synthetic',type:'changed',equals:{ready:true}},budget:{maxEstimatedCostUsd:1,maxDurationMs:30000,maxTotalTokens:100000}});
  await runtime.routines.receiveEvent('original-event',{source:'synthetic',type:'changed',eventId:'same-event',data:{ready:true}});
  await admitted.promise;
  const stopped=runtime.close();await closing.promise;dispatch.resolve();
  await setImmediate();release.resolve();await stopped;
  runtime=new LocalRuntime(fixture.settings,{models:fixture.models});await runtime.recover();
  const tasks=await until(()=>runtime.list(),rows=>rows.length===1&&rows[0]?.status==='completed');
  assert.equal(tasks[0]!.routineOccurrenceId?.split('/')[0],'original-event');
  assert.equal((await runtime.routines.history('original-event')).filter(row=>row.status==='failed').length,0);
});
