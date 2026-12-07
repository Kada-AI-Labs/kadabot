// Deferred source only; do not execute until the user requests validation.
import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp,readFile,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Extension,ToolExecutionApi } from '@earendil-works/pi-durable';
import { BACKGROUND_CONTEXT as context } from '@earendil-works/chord/context';
import { computerConfig } from '../src/config.js';
import { ComputerBridge } from '../src/computer.js';
import { windowsDesktopArguments,windowsDesktopIdentity,windowsDesktopObservation,windowsDesktopControl,windowsDesktopTool } from '../src/ports/windows-desktop.js';
import { attachWindowsDesktopHold } from '../src/windows-desktop-hold.js';

const descriptor={driver:'windows-mcp' as const,deviceId:'original-host',sessionId:'original-interactive-session'};
test('Windows UI scope forbids hidden file/launch/policy fields and requires actual capture/control evidence',()=>{
  const config=computerConfig({command:process.execPath,desktop:descriptor,tools:['Screenshot','Snapshot','Click'],observationTools:['Screenshot','Snapshot']},'synthetic-desktop');
  assert.throws(()=>computerConfig({...config,tools:['Screenshot','PowerShell']},'synthetic-desktop'));
  assert.throws(()=>windowsDesktopArguments('Screenshot',{save_path:'outside-project.png'}));
  assert.throws(()=>windowsDesktopArguments('App',{mode:'launch_executable',executable:'outside-scope.exe'}));
  assert.throws(()=>windowsDesktopArguments('Click',{label:1}));
  assert.equal(windowsDesktopArguments('Click',{label:1},true).label,1);
  assert(!windowsDesktopObservation('Screenshot',{content:[{type:'text',text:'Error capturing screenshot.'}]},{}).fresh);
  assert.throws(()=>windowsDesktopControl({content:[],structuredContent:{state:'ready',enabled:false,policy:'balanced',ui_busy:false}}));
  const snapshot=windowsDesktopTool({name:'Screenshot',inputSchema:{type:'object',properties:{save_path:{type:'string'}}}});assert.equal(snapshot.inputSchema.properties?.save_path,undefined);
  const first=windowsDesktopIdentity(config,{name:'windows-mcp',version:'one'},[snapshot]);assert.equal(first.key.length,64);
  assert.notEqual(first.key,windowsDesktopIdentity({...config,desktop:{...descriptor,deviceId:'another'}},{name:'windows-mcp',version:'one'},[snapshot]).key);
});

test('original manual Windows hold restores user mode and refuses changed driver return',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'kada-windows-hold-'));t.after(()=>rm(directory,{recursive:true,force:true}));
  const config={command:process.execPath,desktop:descriptor,tools:['Screenshot']};
  let hooks:Parameters<ComputerBridge['persistControl']>[0]|undefined,restored:string|undefined;
  const fake=(driver:string)=>({browserKey:()=>driver,browserSession:()=> 'same-original-physical-session',persistControl:(value:Parameters<ComputerBridge['persistControl']>[0])=>{hooks=value;},restoreUserControl:(owner?:string)=>{restored=owner;}}) as unknown as ComputerBridge;
  await attachWindowsDesktopHold(directory,config,fake('a'.repeat(64)));await hooks!.take('original-user-holder');
  await attachWindowsDesktopHold(directory,config,fake('a'.repeat(64)));assert.equal(restored,'original-user-holder');
  await assert.rejects(hooks!.returned('another-user-holder'));await hooks!.returned('original-user-holder');
  await hooks!.take('original-user-holder');await attachWindowsDesktopHold(directory,config,fake('b'.repeat(64)));await assert.rejects(hooks!.returned('original-user-holder'));
});

test('original scoped Windows task observes after input, releases real driver control and preserves human takeover',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'kada-windows-contract-'));
  const effects=join(directory,'effects.jsonl'),bridge=new ComputerBridge(true,join(directory,'synthetic-ownership'));t.after(async()=>{await bridge.close();await rm(directory,{recursive:true,force:true});});
  await bridge.connect({command:process.execPath,args:['--import','tsx',fileURLToPath(new URL('./fixtures/windows-desktop-server.ts',import.meta.url))],env:{WINDOWS_EFFECT_FILE:effects},desktop:descriptor,tools:['Screenshot','Snapshot','Click','Type','App','WaitFor'],observationTools:['Screenshot','Snapshot']});
  const key=bridge.browserKey()!,extension=bridge.forTask('original-task',true,key);
  const invoke=(name:string,input={})=>extension.tools!.find(tool=>tool.name===name)!.execute(input,{taskId:1,conversationId:1} as ToolExecutionApi,context);
  assert.equal(bridge.status().kind,'windows-desktop');assert(bridge.browserSession());
  const old=bridge.forTask('old-unbound-task',true);await assert.rejects(old.tools!.find(tool=>tool.name==='computer_begin')!.execute({},{taskId:1} as ToolExecutionApi,context),/old unbound|new authorized/);
  await invoke('computer_begin');await assert.rejects(invoke('computer_2_Click',{loc:[1,1]}),/fresh observation/);
  await invoke('computer_0_Screenshot');await assert.rejects(invoke('computer_2_Click',{label:1}),/UI tree/);
  await invoke('computer_1_Snapshot');await invoke('computer_2_Click',{label:1});await assert.rejects(invoke('computer_2_Click',{loc:[1,1]}),/fresh observation/);
  await invoke('computer_1_Snapshot');await assert.rejects(invoke('computer_3_Type',{label:1,text:'synthetic ambiguous input'}));assert.equal(bridge.status().uncertain,true);
  await invoke('computer_0_Screenshot');assert.equal(bridge.status().uncertain,false);
  const failed=await invoke('computer_0_Screenshot',{use_annotation:true});assert.equal(failed.isError,true);assert.equal(bridge.status().observed,false);
  await invoke('computer_end');assert.equal(bridge.status().owner,null);
  await invoke('computer_begin');await invoke('computer_0_Screenshot');await bridge.takeover();assert.equal(bridge.status().mode,'user');await assert.rejects(invoke('computer_2_Click',{loc:[1,1]}),/user.*control/i);
  await bridge.returnControl();await invoke('computer_begin');assert.equal(bridge.status().observed,false);await invoke('computer_end');
  const records=(await readFile(effects,'utf8')).trim().split('\n').map(line=>JSON.parse(line) as {kind:string});assert.equal(records.filter(row=>row.kind==='Click').length,1);assert(records.filter(row=>row.kind==='release').length>=3);
});

test('Windows desktop main and child constructors declare matching integrated titlebar controls',async()=>{
  const source=await readFile(new URL('../desktop/windows/main.cjs',import.meta.url),'utf8');
  assert.match(source,/const \{[^}]*\bnativeTheme\b[^}]*\} = require\('electron'\)/);
  assert.match(source,/function titleBarOverlayOptions\(\) \{\s*return \{ height: 52, color: '#00000000', symbolColor: nativeTheme.shouldUseDarkColors \? '#edf0f7' : '#17202e' \};/);
  assert.match(source,/function windowBackgroundColor\(\) \{\s*return nativeTheme.shouldUseDarkColors \? '#0f1118' : '#eef2f7';/);
  const constructors=source.match(/new BrowserWindow\(\{[\s\S]*?\}\);/g);
  assert(constructors);
  assert.equal(constructors.length,2);
  for(const config of constructors){
    assert.match(config,/process.platform === 'win32' \? \{ titleBarStyle: 'hidden', titleBarOverlay: titleBarOverlayOptions\(\) \} : \{\}/);
    assert.match(config,/backgroundColor: windowBackgroundColor\(\)/);
  }
  assert.match(source,/minWidth: process.platform === 'win32' \? 681 : 640/);
});

test('Windows desktop source wires live theme updates and CSP-safe inset injection through the shared guard',async()=>{
  const source=await readFile(new URL('../desktop/windows/main.cjs',import.meta.url),'utf8');
  const updates=source.slice(source.indexOf("nativeTheme.on('updated'"),source.indexOf('guard(window.webContents, true);'));
  assert.match(updates,/for \(const win of \[window, \.\.\.children\]\)/);
  assert.match(updates,/if \(win.isDestroyed\(\)\) continue;/);
  assert.match(updates,/win.setBackgroundColor\(windowBackgroundColor\(\)\)/);
  assert.match(updates,/if \(process.platform === 'win32' && typeof win.setTitleBarOverlay === 'function'\) win.setTitleBarOverlay\(titleBarOverlayOptions\(\)\)/);
  const guard=source.slice(source.indexOf('function guard('),source.indexOf('function trustedMedia('));
  assert.match(guard,/if \(process.platform === 'win32'\) \{\s*contents.on\('dom-ready', async \(\) => \{/);
  assert.match(guard,/if \(contents.isDestroyed\(\)\) return;/);
  assert.match(guard,/try \{ await contents\.insertCSS\(':root \{ --desktop-controls-inset: 144px !important; \}', \{ cssOrigin: 'user' \}\); \} catch \{\}/);
  assert.match(guard,/guard\(child.webContents\)/);
});
