// Deferred source-only tests. Do not run until the user explicitly authorizes testing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { E2BProvider,E2BError,e2bProviderSchema } from '../src/ports/e2b-provider.js';
import { readE2BConnect,E2BConnectError } from '../src/ports/e2b-connect.js';

const id='original-e2b-sandbox-id',tokenEnv='KADA_E2B_DEFERRED_SOURCE_TEST_TOKEN';
const info={sandboxID:id,templateID:'desktop',envdVersion:'0.6.4',envdAccessToken:'sandbox-scoped-test-token',domain:'e2b.dev',state:'running',metadata:{kada_name:'original-kada-name'}};
const config=()=>e2bProviderSchema.parse({id:'e2b-test',name:'E2B source-only test',provider:'e2b',tokenEnv});
const json=(value:unknown,init?:ResponseInit)=>new Response(JSON.stringify(value),{...init,headers:{'Content-Type':'application/json',...init?.headers}});
function wire(value:unknown,flags=0){const body=Buffer.from(JSON.stringify(value));return Buffer.concat([Buffer.from([flags,body.length>>>24,body.length>>>16&255,body.length>>>8&255,body.length&255]),body]);}
function stream(frames:Uint8Array[]){return new ReadableStream<Uint8Array>({start(controller){for(const frame of frames)controller.enqueue(frame);controller.close();}});}

test('native create preserves E2B identity and sends the original name in creation metadata',async context=>{
  const previous=process.env[tokenEnv];process.env[tokenEnv]='source-test-account-token';context.after(()=>{if(previous===undefined)delete process.env[tokenEnv];else process.env[tokenEnv]=previous;});
  const calls:{url:string;init:RequestInit}[]=[],send:typeof fetch=async(url,init)=>{calls.push({url:String(url),init:init??{}});return json(info);};
  const client=new E2BProvider(config(),send),created=await client.create(300,'88c70aa3-ff28-4d83-bd77-d0666b5bc9c4',undefined,'original-kada-name');
  assert.equal(created.id,id);assert.equal(created.name,'original-kada-name');assert.equal(calls.length,1);assert.equal(calls[0]!.url,'https://api.e2b.dev/v2/sandboxes');
  const body=JSON.parse(String(calls[0]!.init.body));assert.deepEqual(body.metadata,{kada_name:'original-kada-name'});assert.deepEqual(body.envVars,{DISPLAY:':0'});assert.equal(body.autoResume.enabled,false);
  assert.equal(new Headers(calls[0]!.init.headers).get('x-api-key'),'source-test-account-token');assert.equal(await client.account(),null);assert.equal(calls.length,1);
});

test('native envd command uses scoped authentication and reads a split Connect result',async context=>{
  const previous=process.env[tokenEnv];process.env[tokenEnv]='source-test-account-token';context.after(()=>{if(previous===undefined)delete process.env[tokenEnv];else process.env[tokenEnv]=previous;});
  const wireResult=Buffer.concat([wire({event:{start:{pid:321}}}),wire({event:{data:{stdout:Buffer.from('observed result').toString('base64')}}}),wire({event:{end:{exited:true}}}),wire({},2)]);
  let starts=0;const send:typeof fetch=async(url,init)=>{
    if(String(url)==='https://api.e2b.dev/sandboxes/'+id)return json(info);
    starts++;assert.equal(String(url),'https://49983-'+id+'.e2b.dev/process.Process/Start');const headers=new Headers(init?.headers);
    assert.equal(headers.get('x-api-key'),null);assert.equal(headers.get('x-access-token'),'sandbox-scoped-test-token');assert.equal(headers.get('authorization'),'Basic dXNlcjo=');
    const frame=Buffer.from(init?.body as Uint8Array),request=JSON.parse(frame.subarray(5).toString('utf8'));assert.deepEqual(request.process.args,['-c','printf observed']);assert.equal(request.stdin,false);
    return new Response(stream([wireResult.subarray(0,2),wireResult.subarray(2,9),wireResult.subarray(9)]),{headers:{'Content-Type':'application/connect+json'}});
  };
  const result=await new E2BProvider(config(),send).runCommand(id,'printf observed');assert.equal(starts,1);assert.equal(result.processId,321);assert.equal(result.stdout,'observed result');assert.equal(result.exitCode,0);assert.equal(result.running,false);
});

test('an interrupted native process start stays uncertain and is sent once',async context=>{
  const previous=process.env[tokenEnv];process.env[tokenEnv]='source-test-account-token';context.after(()=>{if(previous===undefined)delete process.env[tokenEnv];else process.env[tokenEnv]=previous;});
  let starts=0;const send:typeof fetch=async url=>{if(String(url)==='https://api.e2b.dev/sandboxes/'+id)return json(info);starts++;throw new TypeError('source-only simulated disconnect');};
  await assert.rejects(new E2BProvider(config(),send).runCommand(id,'original effect'),error=>error instanceof E2BError&&error.uncertain);assert.equal(starts,1);
});

test('a command result without the protocol end-stream remains incomplete',async()=>{
  const truncated=stream([wire({event:{end:{exited:true}}})]);await assert.rejects(async()=>{for await(const _frame of readE2BConnect(truncated)){/* consume original result */}},error=>error instanceof E2BConnectError&&error.code==='incomplete_stream');
});
