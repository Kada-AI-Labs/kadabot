import assert from 'node:assert/strict';
import test from 'node:test';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { projectWebTools } from '../src/mcp-web.js';
import { scriptedFixture, until } from './helpers.js';

const provider = `
  require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
    const request=JSON.parse(line);
    if(request.id===undefined)return;
    let result;
    if(request.method==='initialize')result={protocolVersion:request.params.protocolVersion,serverInfo:{name:'web-fixture',version:'1'},capabilities:{tools:{}}};
    if(request.method==='tools/list')result={tools:['web_search','web_fetch','tavily_search'].map(name=>{
      const arg=name==='web_fetch'?'url':'query';
      return {name,annotations:{readOnlyHint:name!=='tavily_search'},inputSchema:{type:'object',properties:{[arg]:{type:'string'}},required:[arg]}};
    })};
    if(request.method==='tools/call'){
      const {name,arguments:args}=request.params;
      const page={url:'https://example.org/report',title:args.query,snippet:'Public update'};
      const answer=name==='web_search'?{results:[page,page,{url:'file:///temp/test'}]}:{content:'Fixture page body '+args.url};
      result={content:[{type:'text',text:JSON.stringify(answer)}]};
    }
    console.log(JSON.stringify({jsonrpc:'2.0',id:request.id,result}));
  });
`;

test('no-key research uses the selected MCP tools and records an actual search, page and citation', async t => {
  const env = process.env.DEEPSEEK_API_KEY;
  delete process.env.DEEPSEEK_API_KEY;
  t.after(() => { if (env !== undefined) process.env.DEEPSEEK_API_KEY = env; });
  const url = 'https://example.org/report';
  const calls: string[] = [];
  const f = await scriptedFixture(context => {
    const call = (name: string, args: Record<string, unknown>) =>
      fauxAssistantMessage(fauxToolCall(name, args), {stopReason:'toolUse'});
    const results = context.messages.filter(m => m.role === 'toolResult');
    if (!results.length) return call('web_search', {query:'Daily news'});
    const result = results.at(-1)!;
    assert(!result.isError);
    const data = JSON.parse(result.content.find(part => part.type === 'text')!.text);
    calls.push(data.provider);
    if (result.toolName === 'web_search') {
      assert.equal(data.sources.length, 1);
      assert.equal(data.sources[0].title, 'Daily news');
      return call('web_fetch', {url:data.sources[0].url});
    }
    assert.equal(data.content, 'Fixture page body ' + url);
    return call('task_submit', {summary:'Source: ' + url, artifacts:[]});
  }, {web:true});
  t.after(() => f.close());
  const mcp = f.runtime.mcp;
  await mcp.configure({id:'research',transport:'stdio',command:process.execPath,args:['-e',provider]});
  const tested = await mcp.test('research');
  const connection = await mcp.enable('research',['web_search','web_fetch','tavily_search'],tested.revision);
  const task = await f.runtime.create('联网搜索并核对公开资料。',f.workspace);
  const done = await until(() => f.runtime.status(task.id), status => status.status === 'completed');
  assert.deepEqual(calls,['mcp:research','mcp:research']);
  assert(done.goal?.mechanical?.results.some(item => item.label === 'requested live research' && item.passed));
  const pins = await mcp.pins(f.workspace);
  const tools = projectWebTools(mcp, f.workspace, pins);
  await mcp.setProjectTools(f.workspace, []);
  await assert.rejects(tools.search('test',1), /enabled project/);
  await mcp.setProjectTools(f.workspace, null);
  await mcp.setApproval('research',['web_search'],connection.revision);
  await assert.rejects(tools.search('test',1), /approval|changed/);
  const restricted = projectWebTools(mcp, f.workspace, await mcp.pins(f.workspace));
  assert.equal(await restricted.search('test',1), undefined);
});
