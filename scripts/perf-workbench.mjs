// Run with node --import tsx scripts/perf-workbench.mjs [reference source directory].
// Use a local scripted Pi session. All timings exclude synthetic data setup and assertions.
import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { stringify } from 'yaml';
import { pathToFileURL } from 'node:url';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { scriptedFixture, until } from '../test/helpers.ts';
import { createClient } from '../src/client.ts';
import { serve } from '../src/server.ts';
import { WorkbenchFeedStore } from '../src/workbench-feed-store.ts';
import { build } from 'esbuild';

const hash = value => createHash('sha256').update(value).digest('hex');
const source = 'src/workbench-feed-store.ts';
const rounds = Number(process.env.KADA_PERF_ROUNDS || 7);
const cases = [];
const reference = process.argv[2] && resolve(process.argv[2]);
const builds = [];
if (reference) {
  const input = await readFile(join(reference,source),'utf8');
  const result = await build({stdin:{contents:input,loader:'ts',resolveDir:resolve('src')},bundle:true,format:'esm',target:'node24',platform:'node',packages:'external',write:false});
  const file = join(reference, 'feed-reference.mjs');
  await writeFile(file, result.outputFiles[0].text);
  builds.push({version:hash(input),Store:(await import(pathToFileURL(file).href)).WorkbenchFeedStore});
}
builds.push({version:hash(await readFile(source)),Store:WorkbenchFeedStore});
function summary(times){
  const sorted = [...times].sort((a,b)=>a-b);
  return {median: sorted[Math.floor(times.length/2)],min:sorted[0],max:sorted.at(-1),ms:times};
}
async function sample(label,count,sides,check){
  const times=sides.map(()=>[]);
  let expected;
  for(let i=-1;i<rounds;i++) {
    for(const index of i%2===0 ? sides.keys() : [...sides.keys()].reverse()){
      const work = sides[index]();
      const t=performance.now();
      const response = await work();
      const duration=performance.now()-t;
      check(response);
      const digest=hash(JSON.stringify(response));
      expected ??= digest;
      assert.equal(digest,expected,label);
      if (i>=0) times[index].push(duration);
    }
  }
  const stats=times.map(summary);
  cases.push({label,count,errors:0,output:expected,stats,ratio:stats.length===2?stats[0].median/stats[1].median:undefined});
  console.error(label,count,stats.map(s=>s.median.toFixed(2)).join(' vs '));
}
const fixture=await scriptedFixture(()=>fauxAssistantMessage('本地测试记录。'));
await fixture.runtime.close();
const socket=createServer();
await new Promise(ok=>socket.listen(0,'127.0.0.1',ok));
const port=socket.address().port;
await new Promise(ok=>socket.close(ok));
const config={...fixture.settings,port};
const server=await serve(config,{models:fixture.models});
const origin='http://127.0.0.1:'+port;
const project=fixture.workspace;
const runtime=server.runtime;
const directoryView=runtime.workbenchDirectory.bind(runtime);
// Reproduce the pre-change directory reads through their unchanged public APIs.
async function originalView(workspace) {
  return { rows:await runtime.list('all',workspace), inbox:await runtime.notifications(workspace) };
}
const views=reference?[originalView,directoryView]:[directoryView];
const trace=[];
try {
  const grant=await createClient(config).request('/v1/workbench/link','POST',{workspace:project});
  const session=await fetch(origin+'/workbench/session',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({ticket:new URL(grant.url).hash.slice(1)})});
  assert.equal(session.status,200);
  const headers={Authorization:'Bearer '+(await session.json()).token,Origin:origin};
  async function get(path) {
    const r=await fetch(origin+'/workbench/'+path,{headers});
    assert.equal(r.status,200);
    return r.json();
  }
  const ids=[];
  for(let n=0;n<3;n++){
    const task=await runtime.create('第 '+n+' 项测试',project,[],{chat:true});
    await until(()=>runtime.status(task.id),s=>s.status==='answered');
    ids.push(task.id);
  }
  const directory=join(config.dataDir,'workbench-feed',hash(project).slice(0,24));
  await mkdir(directory,{recursive:true});
  const from=Date.UTC(2026,0,1);
  await writeFile(join(directory,'settings.json'),JSON.stringify({workspace:project,enabled:false,timeZone:'UTC',instructions:'',scheduleTime:'08:00',lastSeenAt:from+9*60000}));
  const posts=[];
  for(const count of [24,600]){
    for(let i=posts.length;i<count;i++){
      const createdAt=from+Math.floor(i/10)*86400000+(i%10)*60000;
      const day=new Date(createdAt).toISOString().slice(0,10);
      const index=i%10+1;
      if(index===1) await mkdir(join(directory,day),{recursive:true});
      const post={id:randomUUID(),day,index,kind:'delivery',title:'交付报告 '+i,createdAt,liked:false,dedupeKey:'d'+i,dismissed:i%13===0};
      const text='---\n'+stringify(post)+'---\n\n'+('今天完成了第 '+i+' 项任务的核对。').repeat(8)+'\n';
      await writeFile(join(directory,day,String(index).padStart(2,'0')+'.md'),text);
      posts.push(post);
    }
    const unread=posts.filter(p=>!p.dismissed && p.createdAt>from+9*60000).length;
    const latest=posts.filter(p=>!p.dismissed).reverse().slice(0,60).map(p=>p.id);
    const stores=builds.map(({Store})=>new Store(config.dataDir));
    for(const [i,store] of stores.entries()){
      runtime.feed=store;
      runtime.workbenchDirectory=views[i];
      const saved=store.readPost, status=runtime.status, taskState=runtime.taskState;
      let reads=0, statuses=0, snapshots=0;
      store.readPost=function(...args){reads++;return saved.apply(this,args)};
      runtime.status=function(...args){statuses++;return status.apply(this,args)};
      runtime.taskState=function(...args){snapshots++;return taskState.apply(this,args)};
      for(const state of ['first','repeat']){
        const t=performance.now();
        const threads=await get('threads');
        assert.equal(threads.feedUnread,unread);
        trace.push({count,state,side:i,reads,statuses,snapshots,ms:performance.now()-t});
        reads=statuses=snapshots=0;
      }
      store.readPost=saved;
      runtime.status=status;
      runtime.taskState=taskState;
    }
    await sample('cold store unread',count,builds.map(({Store})=>()=>{const store=new Store(config.dataDir);return ()=>store.unreadCount(project)}),v=>assert.equal(v,unread));
    await sample('warm unread',count,stores.map(store=>()=>()=>store.unreadCount(project)),v=>assert.equal(v,unread));
    await sample('GET /workbench/feed',count,stores.map(store=>()=>{runtime.feed=store;return ()=>get('feed')}),v=>{
      assert.equal(v.unreadCount,unread);assert.deepEqual(v.posts.map(p=>p.id),latest);
    });
    await sample('GET /workbench/threads',count,stores.map((store,i)=>()=>{runtime.feed=store;runtime.workbenchDirectory=views[i];return ()=>get('threads')}),v=>{
      assert.equal(v.feedUnread,unread);assert.deepEqual(v.threads.map(t=>t.id).sort(),[...ids].sort());
    });
  }
  runtime.feed=new WorkbenchFeedStore(config.dataDir);
  await runtime.feed.unreadCount(project);
  await sample('directory + inbox',ids.length,views.map(view=>()=>async()=>{
    const {rows,inbox}=await view(project);
    return {rows:rows.map(({id,status,objective,group,createdAt,workItem,thread})=>({
      id,status,objective,group,createdAt,workItem,title:thread?.title
    })),inbox};
  }),v=>assert.deepEqual(v.rows.map(t=>t.id).sort(),[...ids].sort()));
  console.log(JSON.stringify({node:process.version,rounds,versions:builds.map(s=>s.version),trace,cases},null,2));
}finally{
  await server.close();
  await fixture.close();
}
