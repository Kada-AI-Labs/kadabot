import assert from 'node:assert/strict';
import test from 'node:test';
import { parseWorkbenchReport } from '../src/workbench-report.js';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { createServer } from 'node:net';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { hasTool, scriptedFixture, until } from './helpers.js';

test('structured report validates bounded text, aligned rows, safe section IDs and original artifact source numbers', () => {
  const report = { title: '供应商报告', subtitle: '设计样例', summary: 'B报价最低', sections: [{ id: 'compare', title: '供应商对比',
    chart: { unit: '¥', max: 1400, items: [{ label: 'A', value: 1250 }, { label: 'B', value: 1180, highlight: true }] },
    table: { columns: ['供应商', '报价'], rows: [['A', '1250']] }, sources: [{ name: '报价A.txt', artifact: 1, note: '样例数据' }],
  }] };
  assert.deepEqual(parseWorkbenchReport(JSON.stringify(report)), report);
  for (const change of [
    { ...report, sections: [{ ...report.sections[0], sources: [{ name: 'outside', path: '../private' }] }] },
    { ...report, sections: [{ ...report.sections[0], chart: { unit: '¥', max: 100, items: [{ label: 'A', value: 1250 }] } }] },
    { ...report, sections: [{ ...report.sections[0], table: { columns: ['A'], rows: [['1', '2']] } }] },
    { ...report, sections: [{ ...report.sections[0], id: '<script>' }] },
  ]) assert.throws(() => parseWorkbenchReport(JSON.stringify(change)));
});

test('report preview and sources stay within the same verified delivery and scoped project', async t => {
  const report = {title:'原报告',summary:'原数据',sections:[{id:'first',title:'对比',sources:[{name:'原资料',artifact:1},{name:'未交付文件',artifact:99}]}]};
  const f=await scriptedFixture(context=>{
    const call=(name:string,args:Record<string,unknown>)=>fauxAssistantMessage(fauxToolCall(name,args),{stopReason:'toolUse'});
    if(!hasTool(context,'task_submit'))return call('task_prepare',{outcome:'交付原报告',deliverables:['result.report.json'],inputs:[],scope:['本地合成'],assumptions:[],questions:[],criteria:[{text:'文件存在',method:'inspect'}],checks:[{type:'file_exists',path:'result.report.json'}],budget:{maxEstimatedCostUsd:1,maxDurationMs:30000}});
    if(!context.messages.some(message=>message.role==='toolResult'&&message.toolName==='write'))return call('write',{path:'result.report.json',content:JSON.stringify(report)});
    return call('task_submit',{summary:'原报告完成',artifacts:['result.report.json','source.txt'],criteria:[{id:1,status:'passed',evidence:'原文件存在并读取核对'}]});
  });await f.runtime.close();await writeFile(join(f.workspace,'source.txt'),'ORIGINAL_SOURCE');
  const socket=createServer();await new Promise<void>(resolve=>socket.listen(0,'127.0.0.1',resolve));const port=(socket.address() as {port:number}).port;await new Promise<void>(resolve=>socket.close(()=>resolve()));
  const settings={...f.settings,port},host=await serve(settings,{models:f.models});t.after(async()=>{await host.close();await f.close();});
  const task=await host.runtime.create('请交付报告',f.workspace,[],{prepare:true,chat:true});const pending=await until(()=>host.runtime.status(task.id),row=>row.status==='awaiting_confirmation');await host.runtime.confirm(task.id,pending.goal!.brief!.revision,pending.briefDigest!);await until(()=>host.runtime.status(task.id),row=>row.status==='completed');
  const base='http://127.0.0.1:'+port,link=await createClient(settings).request<{url:string}>('/v1/workbench/link','POST',{workspace:f.workspace});
  let token='';const post=(path:string,body:unknown)=>fetch(base+path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
  token=(await(await post('/workbench/session',{ticket:new URL(link.url).hash.slice(1)})).json()).token;
  const get=(path:string)=>fetch(base+path,{headers:{Authorization:'Bearer '+token}}),route='/workbench/threads/'+task.id;
  const snapshot=await(await get(route)).json(),identity={sha256:snapshot.files[0].sha256};
  const response=await post(route+'/files/0/preview',identity);assert.equal(response.status,200);const data=await response.json();assert.equal(data.kind,'report');assert.equal(data.report.title,'原报告');assert.equal(data.sources[0].state,'verified');assert.equal(data.sources[1].state,'unavailable');assert(!JSON.stringify(data).includes(f.workspace));
  const source=await post(route+'/files/1/preview',{sha256:data.sources[0].sha256});assert.equal((await source.json()).text,'ORIGINAL_SOURCE');
  const download=await fetch(data.downloadUrl,{headers:{'sec-fetch-site':'same-origin'}});assert.equal(download.status,200);assert.equal(await download.text(),JSON.stringify(report));
  assert.equal((await fetch(data.downloadUrl)).status,404);assert.equal((await fetch(data.downloadUrl.replace('/download','/document'),{headers:{'sec-fetch-site':'same-origin','sec-fetch-dest':'iframe'}})).status,404);
  const outside=join(f.directory,'other');await mkdir(outside);const other=await host.runtime.create('另一项目',outside,[],{chat:true});assert.equal((await post('/workbench/threads/'+other.id+'/files/0/preview',identity)).status,404);
  await writeFile(join(f.workspace,'source.txt'),'CHANGED');const changed=await(await post(route+'/files/0/preview',identity)).json();assert.equal(changed.sources[0].state,'unavailable');assert.equal((await post(route+'/files/1/preview',{sha256:data.sources[0].sha256})).status,409);
  await writeFile(join(f.workspace,'result.report.json'),JSON.stringify({...report,title:'changed'}));assert.equal((await post(route+'/files/0/preview',identity)).status,409);
});
