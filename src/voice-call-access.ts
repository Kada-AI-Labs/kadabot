import { randomBytes } from 'node:crypto';
import type { IncomingMessage,ServerResponse } from 'node:http';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import type { LocalRuntime } from './runtime.js';
import { VoiceCallError } from './voice-calls.js';
import { kadaWebTheme } from './web-theme.js';
import { workspaceSettingsStyle } from './workspace-settings.js';
import { resourceListSurface, settingsFormGroup, settingsPageHeader } from './settings-components.js';

let browserScript:Promise<string>|undefined;
function script(){return browserScript??=build({entryPoints:[fileURLToPath(new URL('../src/voice-call-browser.ts',import.meta.url))],bundle:true,write:false,platform:'browser',format:'iife',target:'es2022',logLevel:'silent'}).then(result=>{const output=result.outputFiles[0];if(!output)throw new VoiceCallError(503,'The voice client is unavailable.');return output.text;}).catch(error=>{browserScript=undefined;throw error;});}
const pageStyle=String.raw`
body.voice-management{background:var(--inspector-bg)}
.voice-management .settings-window{background:var(--inspector-bg)}
.voice-content.settings-content{gap:var(--settings-section-gap)}
.voice-content .settings-page-head{margin:0}
.voice-content #voice-status{margin:0;color:var(--muted);font-size:var(--settings-font-control);line-height:var(--line-body);overflow-wrap:anywhere}
.voice-content #voice-status:empty{display:none}
.voice-content #voice-target-settings{min-width:0;margin:0;padding:0;border:0;background:transparent}
.voice-content .settings-group:has(#voice-target-settings[hidden]){display:none}
.voice-target-grid{display:flex;flex-direction:column;gap:0}
.voice-target-grid>label{min-width:0;margin:0;font-size:var(--settings-font-control);line-height:var(--line-body)}
.voice-target-grid>label>span{flex:1;min-width:0}
.voice-target-grid :is(input:not([type=checkbox]),select){width:min(55%,300px);min-width:0;max-width:100%}
#voice-members{min-width:0;margin:0;padding:var(--settings-card-padding);border:0;background:var(--panel);color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-body);white-space:pre-wrap;overflow-wrap:anywhere}
.voice-content .actions{display:flex;align-items:center;gap:var(--settings-space-2);flex-wrap:wrap;padding:14px 0}
.voice-content .actions>button{border-radius:var(--settings-radius-control)}
.voice-content button:disabled{border-style:solid;background:var(--panel);color:var(--muted)}
.voice-content button.primary:disabled{border-color:var(--control-line)}
.voice-content #voice-end:not(:disabled){color:var(--error);border-color:transparent;background:transparent}
.voice-content #voice-mute[aria-pressed=true]{color:var(--brand-ink);border-color:var(--brand-border);background:var(--brand-soft)}
.voice-content .voice-transcript:has(#voice-lines:empty){display:none}
.voice-transcript h3{margin:0;font-size:var(--settings-font-control);line-height:var(--line-body);font-weight:600}
#voice-lines{display:flex;flex-direction:column;min-height:0;max-height:60dvh;overflow:auto;overscroll-behavior:contain;padding:0;gap:0;white-space:pre-wrap;overflow-wrap:anywhere}
#voice-lines>p{margin:0;padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;font-size:var(--font-body);line-height:var(--line-prose)}
@media(hover:hover){.voice-content #voice-end:hover:not(:disabled){background:var(--error-bg)}}
@media(min-width:1021px){.voice-management .kada-titlebar{border-bottom-color:transparent;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none}.voice-management .kada-titlebar h1{display:none}}
@media(max-width:680px){.voice-target-grid>label:has(> :is(select,input:not([type=checkbox]))){align-items:stretch;flex-direction:column}.voice-target-grid :is(input:not([type=checkbox]),select){width:100%}.voice-content .actions>button{flex:1 1 calc(50% - var(--settings-space-2))}.voice-management .kada-titlebar h1{flex:none}.voice-management .kada-titlebar #voice-target{max-width:65%}}
`;
const page=(nonce:string)=>`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>实时通话 · Kada</title><style>${kadaWebTheme}${workspaceSettingsStyle}${pageStyle}</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management voice-management"><div class="settings-window"><header class="kada-titlebar"><h1>实时通话</h1><p id="voice-target"></p></header>
<main class="settings-content voice-content">
${settingsPageHeader({ title: '实时通话', subtitle: '与助手语音交流。审批、登录和额度设置请回到工作台处理。' })}
<p id="voice-status" role="status" aria-live="polite">正在连接会话…</p>
<div class="settings-form-stack">
${settingsFormGroup({ title: '通话目标与预算', titleId: 'voice-budget-title', body: `<fieldset id="voice-target-settings" aria-labelledby="voice-budget-title" hidden><div class="voice-target-grid">
<label class="settings-form-row c1-row"><span>接收成员</span><select id="voice-member"></select></label>
<label class="settings-form-row c1-row"><span>总工作预算（美元）</span><input id="voice-cost" type="number" min="0.001" step="0.001" max="1000"></label>
<label class="settings-form-row c1-row"><span>总工作时长（分钟）</span><input id="voice-duration" type="number" min="1" step="1" max="1440"></label>
<label class="settings-form-row c1-row"><span>总 Token 上限（可留空）</span><input id="voice-tokens" type="number" min="1" step="1"></label>
<label class="settings-form-row c1-row"><input id="voice-scope" type="checkbox"><span>已核对成员、版本和项目范围</span></label><pre id="voice-members"></pre></div></fieldset>` })}
${settingsFormGroup({ title: '通话控制', footnote: '音频直接发送到已配置的实时语音服务。', body: '<div class="actions" aria-label="通话控制"><button id="voice-start" class="primary" disabled>开始通话</button><button id="voice-end" disabled>结束通话</button><button id="voice-mute" aria-pressed="false" disabled>静音</button><button id="voice-interrupt" disabled>打断播放</button></div>' })}
<div class="voice-transcript">${resourceListSurface({ label: '本次通话', toolbar: '<h3>通话文字</h3>', body: '<section id="voice-lines" aria-label="本次通话文字"></section>' })}</div>
</div></main></div><script nonce="${nonce}" src="/voice-call/script.js"></script></body></html>`;
export function createVoiceCallAccess(runtime:LocalRuntime,origin:string,body:(req:IncomingMessage)=>Promise<Record<string,unknown>>){
  const host=new URL(origin).host,sessions=createLocalBrowserSessions();
  async function link(id:string){
    if (!await runtime.hasRealtimeVoice()) throw new VoiceCallError(409, '请先在「设置 → 消息渠道与设备 → 手机与语音」中连接实时语音通话。');
    await runtime.realtimeVoiceTarget(id);
    return {url:origin+'/voice-call#'+sessions.ticket(id)};
  }
  async function handle(req:IncomingMessage,res:ServerResponse,url:URL){
    if(url.pathname!=='/voice-call'&&!url.pathname.startsWith('/voice-call/'))return false;
    const send=(status:number,value:unknown)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));return true;};
    if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin||!['GET','HEAD'].includes(req.method??'')&&req.headers.origin!==origin)return send(403,{error:'请使用原本机通话页面。'});
    if(url.pathname==='/voice-call'&&req.method==='GET'){
      const nonce=randomBytes(18).toString('base64url');res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
        'Permissions-Policy':'microphone=(self), camera=(), geolocation=()',
        'Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self' https://api.openai.com wss://generativelanguage.googleapis.com; media-src blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`});res.end(page(nonce));return true;
    }
    if(url.pathname==='/voice-call/script.js'&&req.method==='GET'){const source=await script();res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(source);return true;}
    if(url.pathname==='/voice-call/session'&&req.method==='POST'){const token=sessions.exchange((await body(req)).ticket);return token?send(200,{token}):send(401,{error:'请从原会话重新打开通话。'});}
    const taskId=sessions.scope(req.headers.authorization);if(!taskId)return send(401,{error:'请从原会话重新打开通话。'});
    if(url.pathname==='/voice-call/target'&&req.method==='GET')return send(200,await runtime.realtimeVoiceTarget(taskId));
    const match=/^\/voice-call\/calls\/([a-f0-9-]{36})\/(start|lines|tools|state|end)$/.exec(url.pathname);if(!match)return send(404,{error:'未找到原通话入口。'});
    const [,call,action]=match;
    if(action==='state'&&req.method==='GET'){const after=url.searchParams.has('after')?Number(url.searchParams.get('after')):undefined;if(after!==undefined&&(!Number.isSafeInteger(after)||after<1))throw new VoiceCallError(400,'Use the original conversation cursor.');return send(200,await runtime.realtimeVoiceState(taskId,call,after));}
    if(req.method!=='POST')return send(405,{error:'Method not allowed.'});
    const input=await body(req);
    if(action==='start'){if(Object.keys(input).some(key=>key!=='target'))throw new VoiceCallError(400,'The call uses the host’s explicit voice configuration and selected original target.');return send(200,await runtime.startRealtimeVoice(taskId,call,undefined,input.target));}
    if(action==='tools')return send(200,await runtime.realtimeVoiceTool(taskId,call,input));
    if(Object.keys(input).some(key=>key!=='lines'))throw new VoiceCallError(400,'Provide only original call lines.');
    return send(200,action==='end'?await runtime.endRealtimeVoice(taskId,call,input.lines):await runtime.recordRealtimeVoice(taskId,call,input.lines));
  }
  return {link,handle};
}
