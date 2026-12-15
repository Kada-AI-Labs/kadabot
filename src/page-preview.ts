import { randomBytes } from 'node:crypto';
import type { IncomingMessage,ServerResponse } from 'node:http';
import { defineExtension,defineTool,section } from '@earendil-works/pi-durable';
import {Type} from '@earendil-works/pi-ai';
import { ArtifactError,artifactTarget } from './artifacts.js';
import type { TaskStatus } from './client.js';
import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceIcon, workspaceIcons } from './workspace-shell.js';
import { TextFileError, Workspace } from './workspace.js';
import {pageKitGuide,renderJsxPage} from './rakazo-page-kit.js';
import { pageDataClientScript,pageDataHostScript,type PageDataBinding } from './page-data-bridge.js';

export const pageArtifactExtension=(jsx=false)=>defineExtension({name:'local_page_delivery',tools:jsx?[defineTool({
  name:'page_kit_help',description:'Read the original JSX page-kit component, chart, form and layout guide only when creating a requested interactive page. Native files, original verification and isolated preview remain the delivery mechanism.',
  parameters:Type.Object({},{additionalProperties:false}),replay:'safe',execute:async()=>({output:[{type:'text' as const,text:await pageKitGuide()}]}),
})]:[],sections:[section('page_delivery',()=>
  'For a requested interactive report, dashboard, comparison or tracker, use native write/edit to create or update a self-contained .html or .htm file up to 1 MiB, then submit that file with the original task delivery. Read before editing and inspect actual bytes before retrying an interrupted write. Keep data from the originally permitted sources inline; inline CSS/JavaScript and data images can drive local filters, tabs and calculations. The isolated local preview has no network, external scripts/fonts, host storage, form submission, popups, downloads or application bridge. Controls can change this page only and grant no actions or permissions. Verify real rendering and interactions when a browser is available; file checks alone do not prove page behavior. After any edit, re-submit/re-verify before offering a new preview. The owner opens the verified file using /preview and its artifact number; do not invent preview URLs or claim a local HTML file is publicly shared.'+
  (jsx?' For JSX pages up to 256 KiB, call page_kit_help on demand and use the original component library. Default-export a React component in a .jsx file and deliver it through the same native files and verification. The owner may later save it and enable its narrow page-data store; read the guide for that explicit opt-in API. The imported kit gives no tool or application permission.':''))]} );

const lifetimeMs=10*60_000;
const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]!));
const pageCsp="sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
const guard=`<script>for(const name of ['RTCPeerConnection','webkitRTCPeerConnection'])Object.defineProperty(globalThis,name,{value:undefined,writable:false,configurable:false});document.addEventListener('click',event=>{const link=event.target instanceof Element?event.target.closest('a[href]'):null;if(link){event.preventDefault();const href=link.getAttribute('href')||'';if(href.startsWith('#'))location.hash=href;}},true);document.addEventListener('submit',event=>event.preventDefault(),true);</script>`;

function previewShell(name: string, token: string,prefix:string,bridge?:string,nonce?:string) {
  const title = escapeHtml(name);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Kada</title>
  <style>
    ${kadaWebTheme}
    body.kada-desktop { min-height: 100dvh; padding: 0; background: var(--surface); }
    main.kada-window { display: grid; grid-template-rows: auto minmax(0, 1fr); width: 100%; min-height: 0;
      height: 100dvh; overflow: hidden; margin: 0; border: 0; border-radius: 0; box-shadow: none; }
    .kada-titlebar { min-width: 0; min-height: 52px; gap: 12px; padding: 8px 20px; padding-inline-end: calc(20px + var(--desktop-controls-inset));
      border-radius: 0; border-bottom: 1px solid var(--line); background: var(--toolbar);
      -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
    .kada-titlebar h1 { overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-size:var(--font-body); font-weight: 600; line-height:var(--line-body); }
    .kada-titlebar p { display: inline-flex; flex: none; max-width: 100%; margin: 0; padding: 2px 8px;
      border: 1px solid var(--line); border-radius: 999px; background: var(--mint-bg); color: var(--mint-ink); font-size:var(--font-caption); line-height:var(--line-caption); }
    .kada-brand-mark { width: 28px; height: 28px; }
    .file-identity { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
    .preview-actions { display: flex; align-items: center; flex: none; gap: 6px; }
    .preview-actions > :is(a, button) { display: grid; place-items: center; width: 36px; height: 36px; min-height: 36px; padding: 0;
      border: 1px solid transparent; border-radius: var(--control-radius); background: transparent; color: var(--ink); }
    .preview-actions > :is(a, button):hover { background: var(--hover); }
    .preview-actions > :is(a, button):active { background: var(--selected); }
    .preview-actions > svg { box-sizing: content-box; padding-inline-end: 12px; border-inline-end: 1px solid var(--line); color: var(--muted); }
    .workspace-icon { width: 18px; height: 18px; fill: none; stroke: currentColor;
      stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
    .preview-canvas { min-width: 0; min-height: 0; padding: 16px; background: var(--inspector-bg); }
    iframe { display: block; width: 100%; min-height: 0; height: 100%; border: 1px solid var(--line); border-radius: 12px;
      background: var(--surface); box-shadow: var(--card-shadow); }
    @media (max-width: 680px) {
      main { height: 100dvh; margin: 0; }
      .kada-titlebar { gap: 8px; padding: max(4px, env(safe-area-inset-top)) 12px 4px; padding-inline-end: calc(12px + var(--desktop-controls-inset)); }
      .file-identity { display: grid; gap: 3px; justify-items: start; padding-inline-start: 4px; }
      .file-identity h1 { max-width: 100%; }
      .preview-actions { gap: 2px; }
      .preview-actions > :is(a, button) { width: 44px; height: 44px; min-height: 44px; }
      .workspace-icon { width: 20px; height: 20px; }
      .preview-actions > svg { display: none; }
      .preview-canvas { padding: 12px 12px max(12px, env(safe-area-inset-bottom)); }
    }
    @media print {
      html, .kada-desktop, .kada-window { display: block; min-height: 0; margin: 0; padding: 0; background: white; }
      main.kada-window { width: 100%; height: auto; border: 0; box-shadow: none; }
      .kada-titlebar { display: none; }
      .preview-canvas { padding: 0; background: white; }
      iframe { height: 98vh; border: 0; border-radius: 0; background: white; box-shadow: none; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls">
  ${kadaBrandSymbol}
  ${workspaceIcons}
  <main class="kada-window">
    <header class="kada-titlebar kada-title-identity">
      ${kadaBrandMark}<div class="file-identity"><h1 title="${title}">${title}</h1><p title="此预览链接 10 分钟内有效">已验收 · 只读交付</p></div>
      <div class="preview-actions">${workspaceIcon('file')}
        <a href="${prefix}/${token}/download" download aria-label="下载原文件" title="下载原文件">${workspaceIcon('download')}</a>
        <button type="button" id="print-page" aria-label="打印预览" title="打印预览">${workspaceIcon('print')}</button>
      </div>
    </header>
    <div class="preview-canvas"><iframe title="交付页面" sandbox="allow-scripts" referrerpolicy="no-referrer" src="${prefix}/${token}/document"></iframe></div>
  </main>
  <script nonce="${nonce}">document.getElementById('print-page').addEventListener('click', () => window.print());</script>
  ${bridge?'<script nonce="'+nonce+'">'+pageDataHostScript(bridge,prefix+'/'+token+'/data')+'</script>':''}
</body>
</html>`;
}

export function createPagePreviews(origin:string,options:{prefix?:string;embedded?:boolean}={}) {
  const prefix=options.prefix??'/page-preview',host=new URL(origin).host,snapshots=new Map<string,{name:string;source:string;originalBytes:Buffer;expiresAt:number;available?:()=>Promise<boolean>;data?:PageDataBinding;bridge?:string}>();
  async function issueSource(name:string,text:string,jsx:boolean,available?:()=>Promise<boolean>,data?:PageDataBinding,originalBytes:Buffer=Buffer.from(text)) {
    if(!text.trim()||Buffer.byteLength(text)>(jsx?256*1024:1_048_576))throw new ArtifactError(400,'Choose a nonblank page within the original preview limits.');
    let source=text;
    if(jsx)try{source=await renderJsxPage(text);}catch(error){throw new ArtifactError(400,'The JSX page could not compile: '+(error as Error).message);}
    const now=Date.now();for(const [token,snapshot]of snapshots)if(snapshot.expiresAt<=now)snapshots.delete(token);
    while(snapshots.size>=16)snapshots.delete(snapshots.keys().next().value!);
    const token=randomBytes(24).toString('base64url'),expiresAt=now+lifetimeMs,bridge=data?randomBytes(18).toString('base64url'):undefined;snapshots.set(token,{name,source,originalBytes,expiresAt,...(available?{available}:{}),...(data?{data,bridge}:{})});
    return {url:origin+prefix+'/'+token,expiresAt};
  }
  async function issue(status:TaskStatus,index:number,deliveryId?:string) {
    const artifact=await artifactTarget(status,index,deliveryId);
    const jsx=/\.jsx$/i.test(artifact.name);
    if(artifact.kind!=='file'||!(/\.html?$/i.test(artifact.name)||jsx)||artifact.bytes>(jsx?256*1024:1_048_576))throw new ArtifactError(400,'Choose a verified HTML file up to 1 MiB or JSX file up to 256 KiB.');
    const {file,data}=await(await Workspace.open(artifact.workspace,{create:false})).readBinarySnapshot(artifact.path,jsx?256*1024:1_048_576);
    if(file.sha256!==artifact.sha256)throw new ArtifactError(409,'This artifact changed after verification.');
    if(data.includes(0))throw new TextFileError('HTML previews do not accept binary NUL bytes.');
    let text:string;try{text=new TextDecoder('utf-8',{fatal:true}).decode(data);}catch{throw new TextFileError('HTML previews require valid UTF-8.');}
    if(!text.trim())throw new ArtifactError(400,'Choose a nonblank HTML page.');
    return issueSource(artifact.name,text,jsx,undefined,undefined,data);
  }
  async function handle(request:IncomingMessage,response:ServerResponse,url:URL) {
    if(!url.pathname.startsWith(prefix+'/'))return false;
    const match=/^([A-Za-z0-9_-]{32})(?:\/(document|data|download))?$/.exec(url.pathname.slice(prefix.length+1));if(!match)return false;
    const snapshot=snapshots.get(match[1]!),document=match[2]==='document',data=match[2]==='data',download=match[2]==='download';
    if(!snapshot||snapshot.expiresAt<=Date.now()||!['GET',...(data?['POST']:[])].includes(request.method??'')||request.headers.host!==host||document&&(request.headers['sec-fetch-dest']!=='iframe'||request.headers['sec-fetch-site']!=='same-origin')||download&&request.headers['sec-fetch-site']!=='same-origin'||snapshot.available&&!await snapshot.available()) {
      response.writeHead(404,{'Cache-Control':'no-store'});response.end('This page preview is unavailable. Open it again from Kada.');return true;
    }
    if(download){
      const filename=encodeURIComponent(snapshot.name).replace(/[!'()*]/g,character=>'%'+character.charCodeAt(0).toString(16));
      response.writeHead(200,{'Content-Type':'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Disposition':"attachment; filename*=UTF-8''"+filename});
      response.end(snapshot.originalBytes);return true;
    }
    if(data){
      const send=(status:number,value:unknown)=>{response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});response.end(JSON.stringify(value));return true;};
      if(!snapshot.data||request.headers['sec-fetch-site']!=='same-origin'||request.method==='POST'&&request.headers.origin!==origin)return send(403,{error:'Open data only through its original page.'});
      try{
        if(request.method==='GET')return send(200,await snapshot.data.read());
        if(!snapshot.data.writable)return send(403,{error:'This page data is read-only.'});
        let length=0;const chunks:Buffer[]=[];for await(const part of request){length+=part.length;if(length>820000)throw new ArtifactError(400,'Page data request exceeds its limit.');chunks.push(Buffer.from(part));}
        return send(200,await snapshot.data.write(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))));
      }catch(error){const status=error&&typeof error==='object'&&'status'in error&&typeof error.status==='number'?error.status:400;return send(status,{error:error instanceof Error?error.message:'Page data is unavailable.'});}
    }
    const nonce=randomBytes(18).toString('base64url');
    response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-DNS-Prefetch-Control':'off',
      'Permissions-Policy':'camera=(), microphone=(), geolocation=(), display-capture=(), clipboard-read=(), clipboard-write=(), payment=(), usb=(), serial=()',
      'Content-Security-Policy':document?pageCsp:"default-src 'none'; style-src 'unsafe-inline'; frame-src 'self'; connect-src 'self'; script-src 'nonce-"+nonce+"'; frame-ancestors "+(options.embedded?"'self'":"'none'")+"; form-action 'none'; base-uri 'none'"});
    response.end(document ? '<!doctype html><meta charset="utf-8">' + guard +(snapshot.bridge?pageDataClientScript(snapshot.bridge,snapshot.data!.writable):'')+ snapshot.source : previewShell(snapshot.name, match[1]!,prefix,snapshot.bridge,nonce));
    return true;
  }
  return {issue,issueSource,handle};
}
