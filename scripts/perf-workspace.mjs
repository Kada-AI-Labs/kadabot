// node --import tsx scripts/perf-workspace.mjs [directory with pre-change sources]
// Synthetic local data only. No external providers. Comparison loads the same dependencies.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] && resolve(process.argv[2]);
const rounds = Number(process.env.KADA_PERF_ROUNDS || '7');
const rows = [];
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const now = Date.UTC(2026, 0, 10);
const sourceHashes = {};
async function load(path, before) {
  const src = readFileSync(resolve(before ? base : root, path), 'utf8');
  sourceHashes[(before ? 'before/' : 'current/') + path] = digest(src);
  const output = await build({
    stdin: {contents: src, loader:'ts', resolveDir:dirname(resolve(root,path)),sourcefile:path},
    bundle:true,platform:'node',format:'cjs',packages:'external',target:'node24',write:false,
  });
  const mod = { exports:{} };
  const {createRequire} = await import('node:module');
  Function('module','exports','require',output.outputFiles[0].text)(mod,mod.exports,createRequire(resolve(root,path)));
  return mod.exports;
}
function stats(arr) {
  const values = [...arr].sort((a,b)=>a-b);
  return {median:values[Math.floor(values.length / 2)],min:values[0],max:values.at(-1),ms:arr};
}
function compare(label, count, functions, check, batch = 1) {
  const samples = functions.map(()=>[]);
  let expected;
  for(let i=-2;i<rounds;i++){
    for(const j of i%2===0 ? functions.keys() : [...functions.keys()].reverse()){
      const fn=functions[j];
      let value;
      const start=performance.now();
      for(let k=0;k<batch;k++) value=fn();
      const elapsed=(performance.now()-start)/batch;
      const hash=digest(check(value) ?? value);
      expected??=hash;
      assert.equal(hash,expected,label);
      if(i>=0) samples[j].push(elapsed);
    }
  }
  const [first,last]=samples.map(stats);
  rows.push({label,count,batch,errors:0,output:expected,...(last?{before:first,after:last,speedup:first.median/last.median}:{current:first})});
  console.error(label,count,first.median.toFixed(3),last?.median.toFixed(3),last && (first.median/last.median).toFixed(1));
}
const sides=base?[true,false]:[false];
const timelines=await Promise.all(sides.map(x=>load('web/src/lib/chat-transcript.ts',x)));
const streams=await Promise.all(sides.map(x=>load('web/src/lib/chat-stream-view.ts',x)));
for(const n of [15,150,1000]){
  const messages=[],activity=[],entries=[];
  for(let i=0;i<n;i++){
    const id=5*i+1, timestamp=now+i*120000;
    const user={role:'user',sequence:id,text:'整理资料 '+i,timestamp};
    const answer={role:'assistant',sequence:id+4,text:'进度摘要 '+i,timestamp:timestamp+7000};
    messages.push(user,answer);
    entries.push({id,kind:'pi.user',model:[{role:'user',timestamp,content:user.text}]});
    for(let j=1;j<=3;j++){
      const callId='read-'+i+'-'+j;
      activity.push({id:(id+j)+':0:0',kind:'tool',text:'{}',callId,name:'read'});
      entries.push({id:id+j,kind:'pi.assistant',model:[{role:'assistant',timestamp:timestamp+j,stopReason:'toolUse',content:[{type:'toolCall',name:'read',arguments:{},id:callId}]}]});
    }
    entries.push({id:id+4,kind:'pi.assistant',model:[{role:'assistant',timestamp:answer.timestamp,stopReason:'stop',content:[{type:'text',text:answer.text}]}]});
  }
  const check=rows=>{
    const replies=rows.filter(r=>r.kind==='assistant');
    assert.equal(replies.length,n);
    assert.equal(rows.filter(r=>r.kind==='user').length,n);
    assert.ok(replies.every((r,i)=>r.activities.length===3 && r.activities[0].id===(i*5+2)+':0:0'));
  };
  const batch=n===15?40:1;
  compare('timeline',n,timelines.map(t=>()=>t.buildChatTimeline(messages,activity)),check,batch);
  const state={entries,tools:[],nestedTools:[]};
  const detail={messages:messages.slice(-30),activity:activity.slice(-45)};
  compare('streamedThread + timeline',n,timelines.map((t,i)=>()=>{
    const view=streams[i].streamedThread(detail,state);
    return t.buildChatTimeline(view.messages,view.activity);
  }),check,batch);
  const callId = 'read-' + (n - 1) + '-2';
  const updates = streams.map(stream => {
    const project = stream.createThreadProjector();
    project(detail, state);
    let frame = 0;
    return () => project(detail, { ...state, tools: [
      { callId, name: 'read', status: 'running', output: 'section ' + (++frame % 16) },
    ] });
  });
  compare('tool output delta',n,updates,view=>{
    assert.equal(view.streamRunning,true);
    assert.equal(view.activity.length,3*n);
    assert.equal(view.activity.find(item=>item.callId===callId)?.output,'section 0');
    assert.equal(view.activity.filter(a=>a.running).length,1);
    // Compare the entire public view. Only the new in-memory row index differs.
    const { streamTools: _index, ...visible } = view;
    return visible;
  },n===15?320:64);
  compare('tool output delta + timeline',n,timelines.map((t,i)=>{
    let previous, project;
    return ()=>{
      const view=updates[i]();
      if(!view.streamTools || !t.prepareChatRows) return t.buildChatTimeline(view.messages,view.activity);
      if(previous !== view.streamTools.base) {
        previous=view.streamTools.base;
        project=t.prepareChatRows(t.buildChatTimeline(view.messages,previous),row=>row);
      }
      return project(view.streamTools.updates);
    };
  }),rows=>{
    check(rows);
    assert.equal(rows.at(-1).activities[1].output,'section 0');
  },16);
}
console.log(JSON.stringify({node:process.version,rounds,sourceHashes,rows},null,2));
