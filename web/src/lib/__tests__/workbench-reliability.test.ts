import { expect, it, vi } from 'vitest';
import { latestRead, mergeHistory, newPromptDraft, deliverOnce } from '../workbench-state';

function deferred<T>() {
  let resolve!: (value: T) => void, reject!: (error: Error) => void;
  const promise = new Promise<T>((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

it('does not overwrite a newer page with a late response', async () => {
  const reader = latestRead<number>();
  const updates: number[] = [];
  const first = deferred<number>();
  const p = reader.run(() => first.promise, value => updates.push(value));
  await reader.run(async () => 20, value => updates.push(value));
  first.resolve(0);
  await p;
  expect(updates).toEqual([20]);
});
it('ignores errors from a previous conversation even after switching back to it', async () => {
  const reader = latestRead<string>();
  const first = deferred<string>();
  const p = reader.run(() => first.promise, () => { throw Error('stale'); });
  reader.cancel();
  first.reject(new Error('old'));
  await expect(p).resolves.toBeUndefined();
});
it('keeps the accepted write separate from a failed reload, even on concurrent calls', async () => {
  const send = deliverOnce<string>();
  const write = vi.fn(async () => 'record');
  const read = vi.fn(async () => { throw new Error('offline'); });
  const failure = vi.fn();
  await Promise.all([send('A', write, read, failure), send('A', write, read, failure)]);
  expect(write).toHaveBeenCalledTimes(1);
  expect(failure).toHaveBeenCalledTimes(1);
  expect(read).toHaveBeenCalledWith('record');
});
it('reuses the same request id when the acknowledgement is lost', async () => {
  const send = deliverOnce<string>();
  const ids: string[] = [];
  const write = async (id: string) => { ids.push(id); if (ids.length === 1) throw Error('lost'); return 'ok'; };
  await expect(send('A', write, vi.fn(), vi.fn())).rejects.toThrow('lost');
  await send('A', write, vi.fn(), vi.fn());
  expect(ids).toHaveLength(2);
  expect(ids[1]).toBe(ids[0]);
});
it('creates a clean prompt without a previous attachment or quote', () => {
  expect(newPromptDraft('idea')).toEqual({ text:'idea', reference:'', attachmentName:'', quote:'' });
});
it('merges overlapping pages without duplicating tool steps and retains the older cursor', () => {
  const msg=(sequence:number)=>({role:'assistant' as const, text:'reply', sequence, timestamp:sequence});
  const step=(id:string,text:string)=>({id, text, kind:'thinking' as const});
  const a={messages:[msg(2),msg(5)], activity:[step('1:1','old'), step('4:1','a')],before:2};
  const b={messages:[msg(5),msg(7)], activity:[step('4:1','new'),step('6:1','last')],before:5};
  const result=mergeHistory(a,b);
  expect(result.before).toBe(2);
  expect(result.messages.map(x=>x.sequence)).toEqual([2,5,7]);
  expect(result.activity.map(x=>x.text)).toEqual(['old','new','last']);
});
