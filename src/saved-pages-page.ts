// UI adapted for Kada's Settings shell and existing saved-page APIs.
// rakazo@e64d732 (Apache-2.0): apps/web/src/pages/space/Artifacts.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (IndexPane / PreviewPane, search, filters and hairline rows).
// OpenMausBot@3aec210 (Apache-2.0): src/components/published-apps/PublishedAppsPage.tsx,
// src/components/published-apps/PublishedAppCard.tsx and src/components/SettingsPrimitives.tsx
// (status and visibility pills, version bar and preview frame).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (underline inspector tabs).
import { kadaWebTheme } from './web-theme.js';
import { followPageData } from './ports/page-data-follow.js';
import { followPageCollaboration } from './page-data-merge.js';
import { savedPagesStyle } from './saved-pages-style.js';
import { workspaceSettingsScript } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

const pageIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>';

/** Owner and paired reviewers share the same page UI; the host owns their different permissions. */
export const savedPagesPage=String.raw`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>保存的页面 · Kada</title>
<style>${kadaWebTheme}${savedPagesStyle}</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui__PAGES_SHELL_CLASS__">__PAGES_RAIL__
<main class="settings-window">
  <header class="kada-titlebar pages-header">
    <a id="owner-back" class="settings-back" href="/workbench?view=settings" hidden>← 返回设置</a>
    <a id="back" class="settings-back" href="/remote" hidden>← 返回会话</a>
    <span class="pages-separator" aria-hidden="true">/</span>
    <span class="pages-crumb">保存的页面</span>
    <p id="project"></p>
  </header>

  <div class="pages-content settings-content">
    <div class="pages-heading">
      <div>
        <h1 class="settings-page-title">保存的页面</h1>
        <p class="muted">管理已交付的 HTML/JSX 页面与小应用，统一配置共享权限、数据同步与修订。</p>
      </div>
      <div class="actions">
        <button id="reload" type="button">刷新</button>
        <button id="import-open" class="primary" type="button" hidden>+ 保存页面</button>
      </div>
    </div>

    <div class="pages-kpis">
      <div class="c1-surface"><span>已保存页面</span><strong id="pages-total"></strong></div>
      <div class="c1-surface"><span>可访问</span><strong id="pages-active"></strong></div>
      <div class="c1-surface"><span>已归档</span><strong id="pages-archived"></strong></div>
    </div>

    <p id="notice" role="status" aria-live="polite" hidden></p>
    <form id="import-form" class="pages-card" hidden>
      <fieldset class="settings-fields pages-stack">
        <h2>保存原交付版本</h2>
        <p id="delivery-empty" class="muted" hidden>当前项目还没有可保存的已核验 HTML/JSX 文件。先在工作台完成页面交付，再回来保存。</p>
        <div id="delivery-fields" class="pages-form-grid">
          <label class="pages-field">搜索已核验文件<input id="delivery-search" type="search" placeholder="搜索文件名或原任务" aria-describedby="delivery-search-status"></label>
          <label class="pages-field">已核验文件<select id="delivery" aria-describedby="delivery-search-status delivery-context"></select></label>
          <p id="delivery-search-status" class="muted pages-full" role="status"></p>
          <div class="pages-full muted">
            <strong>原任务说明</strong>
            <p id="delivery-context"></p>
          </div>
          <label class="pages-field">页面名称<input id="import-title" maxlength="200" required></label>
          <label class="pages-field">保存到<select id="import-target"></select></label>
        </div>
        <div class="actions pages-submit">
          <button id="import-cancel" type="button">取消</button>
          <button id="import-save" class="primary" type="submit">保存页面版本</button>
        </div>
      </fieldset>
    </form>

    <div class="pages-layout c1-surface">
      <aside class="pages-roster">
        <div class="pages-roster-header">
          <label class="c1-search-bar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 5 5"/></svg>
            <input id="page-search" type="search" placeholder="搜索页面…" aria-label="搜索保存的页面">
          </label>
          <div class="pages-filters" role="group" aria-label="按访问状态筛选">
            <button type="button" data-page-filter="all" aria-pressed="true">全部</button>
            <button type="button" data-page-filter="active" aria-pressed="false">可访问</button>
            <button type="button" data-page-filter="archived" aria-pressed="false">已归档</button>
          </div>
        </div>
        <nav id="catalog" aria-label="保存的页面"></nav>
      </aside>

      <div class="pages-inspector">
        <section id="empty" class="settings-empty pages-empty">
          <span class="settings-empty-icon" aria-hidden="true">${pageIcon}</span>
          <strong id="empty-title">选择一个页面</strong>
          <p id="empty-note">查看版本、共享和评论。</p>
          <button id="empty-save" class="primary" type="button" hidden>保存已交付页面</button>
        </section>

        <section id="detail" hidden>
          <header class="page-detail-heading">
            <span class="c1-hero-icon" aria-hidden="true">${pageIcon}</span>
            <div class="page-detail-copy">
              <div class="page-title-row">
                <h2 id="title"></h2>
                <span id="page-status" class="pages-badge"></span>
                <span id="page-visibility" class="pages-badge accent" hidden></span>
              </div>
              <p id="meta" class="muted"></p>
            </div>
            <div class="actions page-version-controls">
              <select id="version" aria-label="源码版本"></select>
              <button id="open-preview" class="primary" type="button">打开页面</button>
            </div>
          </header>

          <div class="pages-tabs" role="tablist" aria-label="页面详情">
            <button id="page-tab-overview" type="button" role="tab" aria-controls="page-overview" aria-selected="true">预览与共享</button>
            <button id="page-tab-review" type="button" role="tab" aria-controls="page-review" aria-selected="false" tabindex="-1">评论与修订 <span id="comment-count" class="pages-badge" hidden></span></button>
            <button id="page-tab-data" type="button" role="tab" aria-controls="page-data" aria-selected="false" tabindex="-1">小应用数据 <span id="data-badge" class="pages-badge" hidden>已启用</span></button>
          </div>

          <section id="page-overview" class="pages-tab-panel" role="tabpanel" aria-labelledby="page-tab-overview" tabindex="0">
            <div class="pages-preview">
              <div class="pages-preview-bar">
                <span class="pages-preview-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span>页面预览</span>
              </div>
              <iframe id="preview" title="已保存页面" referrerpolicy="no-referrer" hidden></iframe>
              <p class="pages-preview-idle muted">打开页面后，在此查看所选版本。</p>
            </div>

            <div id="page-sharing" class="c1-surface" hidden>
              <div class="c1-row">
                <div class="c1-row-copy">
                  <strong>共享范围与数据策略</strong>
                  <small id="sharing-summary"></small>
                  <a id="share-link" target="_blank" rel="noopener noreferrer" hidden>打开分享页面</a>
                </div>
                <div class="actions">
                  <button id="settings-open" type="button">权限设置</button>
                  <button id="get-link" type="button" hidden>获取链接</button>
                  <button id="organization-open" type="button" hidden>组织页面授权</button>
                </div>
              </div>
            </div>

            <form id="settings" class="pages-card" hidden>
              <fieldset class="settings-fields pages-stack">
                <div class="pages-form-grid">
                  <label class="pages-field">页面名称<input id="settings-title" required maxlength="200"></label>
                  <label class="pages-field">可见范围<select id="visibility"><option value="private">仅本机 owner</option><option value="people">组织授权成员</option><option value="link">持有者链接</option></select></label>
                </div>
                <p class="muted">组织成员须获得页面授权。公开链接仅可查看。</p>
                <div class="pages-switches">
                  <label class="pages-switch-row">启用小应用数据<input id="data-enabled" type="checkbox" role="switch"></label>
                  <label class="pages-switch-row">允许公开链接读取数据<input id="data-public" type="checkbox" role="switch"></label>
                  <label class="pages-switch-row">允许获授权成员写入数据<input id="data-write" type="checkbox" role="switch"></label>
                  <label class="pages-switch-row">归档并停止访问<input id="archived" type="checkbox" role="switch"></label>
                </div>
                <div class="actions pages-submit">
                  <button id="settings-cancel" type="button">取消</button>
                  <button type="submit" class="primary">保存权限</button>
                </div>
              </fieldset>
            </form>

            <section id="organization-panel" class="pages-card pages-stack" hidden>
              <h3>当前组织页面权限</h3>
              <div class="pages-field-actions">
                <label class="pages-field">组织<select id="organization"></select></label>
                <button id="organization-load" type="button">读取组织权限</button>
              </div>
              <p id="organization-meta" class="muted"></p>

              <form id="organization-register" class="pages-subsection" hidden>
                <fieldset class="settings-fields pages-stack">
                  <h4>本机可授予的权限上限</h4>
                  <div class="pages-switches">
                    <label class="pages-switch-row">允许授予评论权限<input id="maximum-comment" type="checkbox" role="switch"></label>
                    <label class="pages-switch-row">允许授予页面数据编辑权限<input id="maximum-data" type="checkbox" role="switch"></label>
                    <label class="pages-switch-row">允许授予源码导出权限<input id="maximum-files" type="checkbox" role="switch"></label>
                  </div>
                  <div class="actions pages-submit"><button type="submit">登记 / 更新此页面上限</button></div>
                </fieldset>
              </form>

              <form id="organization-grant" class="pages-subsection" hidden>
                <fieldset class="settings-fields pages-stack">
                  <h4>授予或拒绝当前成员</h4>
                  <div class="pages-form-grid">
                    <label class="pages-field">范围<select id="audience-kind"><option value="organization">整个组织</option><option value="department">部门</option><option value="account">账户</option></select></label>
                    <label id="audience-label" class="pages-field" hidden>对象<select id="audience"></select></label>
                    <label class="pages-field">决定<select id="grant-decision"><option value="allow">允许</option><option value="deny">拒绝</option></select></label>
                  </div>
                  <div class="pages-switches">
                    <label id="descendants-label" class="pages-switch-row" hidden>包含子部门<input id="audience-descendants" type="checkbox" role="switch"></label>
                    <label class="pages-switch-row">评论<input id="grant-comment" type="checkbox" role="switch"></label>
                    <label class="pages-switch-row">页面数据编辑<input id="grant-data" type="checkbox" role="switch"></label>
                    <label class="pages-switch-row">源码导出<input id="grant-files" type="checkbox" role="switch"></label>
                  </div>
                  <div class="actions pages-submit"><button type="submit">保存本条组织权限</button></div>
                </fieldset>
              </form>

              <div id="organization-grants" class="pages-stack"></div>
              <div class="actions pages-submit">
                <button id="organization-archive" type="button" hidden>撤回此组织页面入口</button>
                <button id="organization-close" type="button">关闭组织授权</button>
              </div>
            </section>
          </section>

          <section id="page-review" class="pages-tab-panel" role="tabpanel" aria-labelledby="page-tab-review" tabindex="0" hidden>
            <section class="pages-stack" aria-labelledby="comments-title">
              <div class="pages-card-heading">
                <h3 id="comments-title">版本评论</h3>
                <button id="comments-reload" type="button">刷新评论</button>
              </div>
              <div id="comments" class="pages-stack"></div>
              <form id="comment-form" class="pages-card" hidden>
                <fieldset class="settings-fields pages-stack">
                  <label class="pages-field">章节<input id="comment-section" maxlength="200" value="页面" required></label>
                  <label class="pages-field">意见<textarea id="comment-body" maxlength="4000" required></textarea></label>
                  <div class="actions pages-submit"><button type="submit">添加当前版本评论</button></div>
                </fieldset>
              </form>
            </section>
            <section id="revision-panel" class="pages-card pages-stack" hidden>
              <h3>助手修订草稿</h3>
              <p class="muted">选定原评论后创建独立 Pi 任务，先在原任务确认范围。已完成草稿只在你明确发布后成为页面新版本。</p>
              <label class="pages-field">当前待处理评论<select id="revision-comment"></select></label>
              <form id="revision-form">
                <fieldset class="settings-fields pages-stack">
                  <div class="pages-form-grid">
                    <label class="pages-field">本次费用上限（USD）<input id="revision-cost" type="number" min="0.01" step="0.01" value="1" required></label>
                    <label class="pages-field">本次时限（分钟）<input id="revision-duration" type="number" min="1" max="120" value="10" required></label>
                  </div>
                  <div class="actions pages-submit">
                    <button id="revision-refresh" type="button">读取修订任务</button>
                    <button type="submit" class="primary">请求原助手修订此评论</button>
                  </div>
                </fieldset>
              </form>
              <div id="revisions" class="pages-stack"></div>
            </section>
          </section>

          <section id="page-data" class="pages-tab-panel" role="tabpanel" aria-labelledby="page-tab-data" tabindex="0" hidden>
            <details id="data-panel" class="pages-card" open hidden>
              <summary>小应用数据</summary>
              <div class="pages-stack">
                <div class="pages-card-heading">
                  <p id="data-meta" class="muted"></p>
                  <div class="actions">
                    <button id="data-load" type="button">读取当前数据</button>
                    <button id="data-discard" type="button" hidden>放弃草稿，采用当前数据</button>
                    <button id="data-merge" type="button" hidden>预览三方合并</button>
                  </div>
                </div>
                <p class="muted">未发送的 JSON 草稿保存在此浏览器。重新联网后可按原基准预览三方合并。草稿不会自动覆盖或上传。</p>
                <form id="data-form" hidden>
                  <fieldset class="settings-fields pages-stack">
                    <label class="pages-field">保存的数据（JSON）<textarea id="data-value" spellcheck="false"></textarea></label>
                    <div class="actions pages-submit"><button id="data-save" type="submit" class="primary">保存原数据修订</button></div>
                  </fieldset>
                </form>
                <section id="data-pending" class="pages-card pages-stack" hidden>
                  <p>原数据请求结果待确认，保留同一字段和请求编号。</p>
                  <div class="actions">
                    <button id="data-receipt" type="button">读取原记录</button>
                    <button id="data-continue" type="button">续办原请求</button>
                    <button id="data-stop" type="button">仅结束本机等待</button>
                  </div>
                </section>
                <section id="data-merge-panel" class="pages-card pages-stack" hidden>
                  <h4>原草稿合并预览</h4>
                  <p id="data-merge-meta"></p>
                  <div id="data-conflicts" class="pages-stack"></div>
                  <pre id="data-merge-value"></pre>
                  <div class="actions pages-submit"><button id="data-merge-save" type="button">确认保存这个合并</button></div>
                </section>
                <pre id="data-readonly" hidden></pre>
              </div>
            </details>
            <p class="pages-data-empty muted">此页面未启用小应用数据<span id="data-enable-hint" hidden>，可在「预览与共享 → 权限设置」中开启</span>。</p>
          </section>
        </section>
      </div>
    </div>
  </div>
</main><script nonce="__PAGES_NONCE__">
${workspaceSettingsScript}
${workspaceFeedbackScript}
const owner=__OWNER_MODE__,el=id=>document.getElementById(id),followData=(${followPageData.toString()}),followCollaboration=(${followPageCollaboration.toString()});let token='',items=[],selected='',current,deliveries=[],dataBase,pending=new Map(),busy=false,organization,stopDataFollow,observedData,dataRefused=false,stopCollaboration,observedCollaboration,collaborationRefused=false,storageScope='',lastDraftRaw=null,draftReady=true,dataIntent,dataLast,mergePlan,mergeChoices=[],mergeText='',settingsBase,commentVersion;
const readFields = ids => ids.map(id => { const control=el(id); return [id,control.type==='checkbox'?control.checked:control.value]; });
const importGuard=workspaceUnsaved(()=>readFields(['delivery','import-title','import-target']));
const settingsGuard=workspaceUnsaved(()=>readFields(['settings-title','visibility','data-enabled','data-public','data-write','archived']));
const commentGuard=workspaceUnsaved(()=>readFields(['comment-section','comment-body']));
const pageGuards=[importGuard,settingsGuard,commentGuard];
el('owner-back').hidden=!owner;
el('back').hidden=owner;
el('data-enable-hint').hidden=!owner;
const leave=()=>!busy&&workspaceLeave(pageGuards);
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link=>{
  link.addEventListener('click',event=>{if(!leave())event.preventDefault();});
});
document.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(link&&!link.closest('.product-rail, .settings-nav-sidebar')&&link.target!=='_blank'&&!link.getAttribute('href').startsWith('#')&&!leave())event.preventDefault();});
const deliverySearch=workspaceSelectSearch(el('delivery'),el('delivery-search'),el('delivery-search-status'),'文件');
let pageSubmitter;
document.addEventListener('submit',event=>{pageSubmitter=event.submitter;queueMicrotask(()=>{pageSubmitter=undefined;});},true);
const node=(tag,text)=>{const item=document.createElement(tag);if(text!==undefined)item.textContent=text;return item;};
const path=id=>'/pages/'+encodeURIComponent(id),root=owner?'/saved-pages':'/remote/api/shared-pages';
function url(route){return owner?root+route:root+route.replace(/^\/pages(?=\/|$)/,'');}
function report(text,error=false){
  const notice=el('notice');
  notice.hidden=!text;
  notice.classList.toggle('error',error);
  notice.textContent=text;
}
async function request(route,method='GET',value){const response=await fetch(url(route),{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(value===undefined?{}:{body:JSON.stringify(value)}),signal:AbortSignal.timeout(25000)}),body=await response.json();if(!response.ok){const error=new Error(body.error||'页面请求失败。');error.status=response.status;throw error;}return body;}
async function perform(work,control=pageSubmitter){if(busy)return;busy=true;const fields=[...document.querySelectorAll('button:not([role=tab]),input,textarea,select,fieldset')],disabled=fields.map(item=>item.disabled);if(control)workspaceButtonBusy(control,true);fields.forEach(item=>item.disabled=true);report(control?'正在保存…':'');try{await work();if(control&&el('notice').textContent==='正在保存…')report('已保存。');}catch(error){report(error.message||'操作失败。',true);}finally{if(control)workspaceButtonBusy(control,false);fields.forEach((item,index)=>item.disabled=disabled[index]);busy=false;flushCollaboration();flushDataFollow();sync();}}
function receipt(key,body){const signature=JSON.stringify(body),previous=pending.get(key);if(previous?.signature===signature)return {...body,requestId:previous.id};const value={id:crypto.randomUUID(),signature};pending.set(key,value);return {...body,requestId:value.id};}
function sync(){el('import-open').hidden=!owner;el('empty-save').hidden=!owner||items.length>0;el('page-sharing').hidden=el('settings-open').hidden=!owner;el('organization-open').hidden=!owner;el('revision-panel').hidden=!owner||!current||current.archived;el('get-link').hidden=!owner||current?.visibility!=='link'||current?.archived;el('data-panel').hidden=!current||!pageDataEnabled(current)&&!dataBase;el('data-badge').hidden=!pageDataEnabled(current);el('data-save').hidden=!owner&&!current?.canEditData;el('comment-form').hidden=!current||current.archived||!owner&&!current.canComment;el('open-preview').disabled=busy||!current||current.archived||collaborationRefused;el('data-save').disabled=busy||dataRefused||collaborationRefused||!draftReady||!!dataIntent;el('data-merge').hidden=!dataBase||!dataBase.baseToken||!owner&&!current?.canEditData;el('data-merge').disabled=busy||dataRefused||collaborationRefused||!draftReady||!!dataIntent;el('data-discard').hidden=!dataBase;el('data-discard').disabled=busy||!!dataIntent||!draftReady;el('data-pending').hidden=!dataIntent;el('data-value').disabled=busy||!!dataIntent;el('data-value').readOnly=!draftReady||dataRefused||collaborationRefused;el('data-merge-save').disabled=busy||!!dataIntent||!mergePlan||mergePlan.unresolved.length>0||mergeText!==el('data-value').value||dataRefused||collaborationRefused||!draftReady;el('import-save').hidden=!deliveries.length;el('import-save').disabled=busy||!deliveries.length;}
function canReplacePage(except) {
  if(!el('organization-panel').hidden||dirtyData()||dataIntent){report('先处理当前组织授权或 JSON 数据草稿，再切换或重新读取页面。原输入保留。',true);return false;}
  return !pageGuards.some(guard=>guard!==except&&guard.dirty())||confirm('修改尚未保存。放弃这些修改并继续？选择取消可保留编辑。');
}
function resetPageEditors(){el('settings').hidden=el('import-form').hidden=true;el('comment-body').value='';el('comment-section').value='页面';for(const guard of pageGuards)guard.reset();}

const pageTabs=[...document.querySelectorAll('.pages-tabs [role=tab]')];
function showPageTab(active,focus=false){
  for(const tab of pageTabs){
    const selectedTab=tab===active;
    tab.setAttribute('aria-selected',String(selectedTab));
    tab.tabIndex=selectedTab?0:-1;
    el(tab.getAttribute('aria-controls')).hidden=!selectedTab;
  }
  if(focus)active.focus();
}
const showOverview=(focus=false)=>showPageTab(el('page-tab-overview'),focus);
pageTabs.forEach((tab,index)=>{
  tab.onclick=()=>showPageTab(tab);
  tab.onkeydown=event=>{
    const last=pageTabs.length-1;
    const next=event.key==='ArrowLeft'?(index+last)%pageTabs.length
      :event.key==='ArrowRight'?(index+1)%pageTabs.length
      :event.key==='Home'?0:event.key==='End'?last:-1;
    if(next<0)return;
    event.preventDefault();
    showPageTab(pageTabs[next],true);
  };
});

function visibilityLabel(visibility){
  switch(visibility){
    case 'private': return '仅本机 owner';
    case 'people': return '组织授权成员';
    case 'link': return '持有者链接';
    default: return '';
  }
}
const pageDataEnabled=page=>!!(owner?page?.dataPolicy?.enabled:page?.dataEnabled);
function renderPageHeading(following=false){
  const status=el('page-status'),visibility=visibilityLabel(current.visibility);
  status.textContent=current.archived?'已归档':'可访问';
  status.className='pages-badge '+(current.archived?'warn':'mint');
  el('page-visibility').textContent=visibility;
  el('page-visibility').hidden=!visibility;
  el('title').textContent=current.title;
  el('meta').textContent='源码 v'+current.currentVersion+' · 修订 '+current.revision
    +(following?' · 正在跟随评论与版本':'');
  el('sharing-summary').textContent=[visibility,pageDataEnabled(current)?'小应用数据已启用':'小应用数据未启用'].filter(Boolean).join(' · ');
}
const pageFilters=[...document.querySelectorAll('[data-page-filter]')];
let pageFilter='all';
function renderCatalog(){
  const catalog=el('catalog'),query=el('page-search').value.trim().toLocaleLowerCase();
  catalog.replaceChildren();
  for(const page of items){
    if(pageFilter==='archived'&&!page.archived||pageFilter==='active'&&page.archived)continue;
    const label=page.archived?'已归档':visibilityLabel(page.visibility)||'可访问';
    const summary=label+(!page.archived&&pageDataEnabled(page)?' · 已开数据':'');
    const versionLabel='v'+page.currentVersion;
    if(![page.title,summary,versionLabel].join(' ').toLocaleLowerCase().includes(query))continue;
    const button=node('button'),dot=node('span'),copy=node('span'),version=node('span',versionLabel);
    button.type='button';
    button.className='c1-row page-choice';
    button.setAttribute('aria-current',String(page.id===selected));
    dot.className='c1-dot';
    dot.dataset.state=page.archived?'warn':'ready';
    dot.setAttribute('aria-hidden','true');
    copy.className='c1-row-copy';
    copy.title=page.title;
    copy.append(node('strong',page.title),node('small',summary));
    version.className='page-version';
    button.append(dot,copy,version);
    button.onclick=()=>{if(busy||page.id===selected||!canReplacePage())return;void perform(async()=>{await select(page.id);resetPageEditors();});};
    catalog.append(button);
  }
  if(!catalog.childElementCount){
    const empty=node('p',items.length?'没有匹配的页面':'暂无保存页面');empty.className='settings-list-empty';empty.setAttribute('role','status');catalog.append(empty);
  }
}
pageFilters.forEach(button=>{
  button.onclick=()=>{
    pageFilter=button.dataset.pageFilter;
    for(const filter of pageFilters)filter.setAttribute('aria-pressed',String(filter===button));
    renderCatalog();
  };
});
el('page-search').addEventListener('input',renderCatalog);
async function load(){const state=await request(owner?'/state':'');if(!storageScope){storageScope=owner?'owner:'+state.workspace:'paired:'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))).map(value=>value.toString(16).padStart(2,'0')).join('');}items=owner?state.pages:state;
  const archived=items.filter(page=>page.archived).length;
  el('pages-total').textContent=String(items.length);
  el('pages-active').textContent=String(items.length-archived);
  el('pages-archived').textContent=String(archived);
  if(!owner&&selected&&!items.some(page=>page.id===selected)){stopDataFollow?.();stopCollaboration?.();collaborationRefused=true;dataRefused=true;el('preview').removeAttribute('src');el('preview').hidden=true;report('此页面授权已撤回；未发送草稿保留在本浏览器。',true);}if(owner){el('project').title=state.workspace;el('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;}else{el('project').removeAttribute('title');el('project').textContent='组织共享页面';}el('empty-title').textContent=items.length?'选择一个页面':'还没有保存页面';el('empty-note').textContent=items.length?'查看版本、共享和评论。':owner?'从工作台保存已核验的 HTML/JSX 交付。':'获得授权的页面会显示在这里。';renderCatalog();}
async function select(id){stopDataFollow?.();stopCollaboration?.();stopDataFollow=undefined;observedData=undefined;observedCollaboration=undefined;dataBase=undefined;dataRefused=false;collaborationRefused=false;lastDraftRaw=null;draftReady=true;commentVersion=undefined;dataIntent=undefined;dataLast=undefined;mergePlan=undefined;mergeChoices=[];el('data-merge-panel').hidden=true;const changedPage=id!==selected;selected=id;current=await request(path(id));if(changedPage){
    showOverview();
    el('comments').replaceChildren();
    el('revisions').replaceChildren();
    el('revision-comment').replaceChildren();
    el('data-panel').open=true;
    el('data-meta').textContent='';
  }renderCatalog();el('detail').hidden=false;el('empty').hidden=true;renderPageHeading();el('version').replaceChildren();for(const version of current.versions){const option=node('option','v'+version.version);option.value=String(version.version);el('version').append(option);}el('version').value=String(current.currentVersion);el('preview').hidden=true;el('preview').removeAttribute('src');el('share-link').hidden=true;el('data-form').hidden=true;el('data-readonly').hidden=true;el('organization-panel').hidden=true;organization=undefined;dataBase=undefined;el('comment-count').hidden=true;sync();await comments();if(owner)await revisions();const original=id;stopCollaboration=followCollaboration(()=>request(path(original)+'/collaboration'),snapshot=>{if(original!==selected)return;observedCollaboration=snapshot;flushCollaboration();},error=>{if(original!==selected)return;collaborationRefused=true;dataRefused=true;el('preview').removeAttribute('src');el('preview').hidden=true;report('页面更新跟随已停止：'+(error?.message||'原授权或版本已变化')+'。原输入保留。',true);sync();},()=>!document.hidden);sync();}
async function comments(){if(!selected)return;const original=selected,reply=await request(path(original)+'/comments');if(original===selected)renderComments(reply);}
function renderComments(reply){
  const original=selected,picked=el('revision-comment').value;
  el('comment-count').textContent=String(reply.items.length);
  el('comment-count').hidden=false;
  el('comments').replaceChildren();
  el('revision-comment').replaceChildren();
  for(const comment of reply.items){
    const card=node('article'),heading=node('div');
    card.className='review';
    heading.className='pages-card-heading';
    heading.append(node('strong','v'+comment.version+' · '+comment.section+' · '+comment.author+(comment.resolvedAt?' · 已解决':'')));
    if(comment.canResolve){
      const button=node('button',comment.resolvedAt?'重新打开':'解决');
      button.type='button';
      button.onclick=()=>void perform(async()=>{
        await request(path(original)+'/comments/'+comment.id,'POST',receipt('resolve:'+comment.id,{revision:comment.revision,resolved:!comment.resolvedAt}));
        await comments();
      });
      heading.append(button);
    }
    card.append(heading,node('p',comment.body));
    if(owner&&!comment.resolvedAt&&comment.version===current.currentVersion){
      const option=node('option',comment.section+' · '+comment.body.slice(0,80));
      option.value=comment.id;
      el('revision-comment').append(option);
    }
    el('comments').append(card);
  }
  if([...el('revision-comment').options].some(option=>option.value===picked))el('revision-comment').value=picked;
  if(!reply.items.length){
    const empty=node('p','当前没有评论。');
    empty.className='muted';
    el('comments').append(empty);
  }
}
function flushCollaboration(){if(busy||!observedCollaboration||!current)return;const snapshot=observedCollaboration;observedCollaboration=undefined;if(snapshot.page.id!==selected)return;const version=el('version').value,changed=current.currentVersion!==snapshot.page.currentVersion;current={...current,...snapshot.page};renderPageHeading(true);el('version').replaceChildren();for(const row of current.versions){const option=node('option','v'+row.version);option.value=String(row.version);el('version').append(option);}el('version').value=[...el('version').options].some(option=>option.value===version)?version:String(current.currentVersion);renderComments(snapshot.comments);if(owner&&snapshot.revisions)renderRevisions(snapshot.revisions);if(changed){el('preview').removeAttribute('src');el('preview').hidden=true;mergePlan=undefined;el('data-merge-panel').hidden=true;if(dataBase){dataRefused=true;report('页面已有新的源码版本；原数据草稿仍绑定旧版本，保留草稿并明确处理后再写入。',true);}}sync();}
async function revisions(){
  if(!owner||!selected)return;const original=selected,rows=await request(path(original)+'/revisions');if(original===selected)renderRevisions(rows);
}
function renderRevisions(rows){const original=selected;el('revisions').replaceChildren();
  for(const row of rows){const card=node('article');card.className='review';card.append(node('strong',row.status+' · 原页面 v'+row.baseVersion),node('p','任务 ID：'+row.taskId),node('p',row.instructions));
    const refresh=node('button','读取原任务结果');refresh.type='button';refresh.onclick=()=>void perform(async()=>{const result=await request(path(original)+'/revisions/'+row.id);report('修订状态：'+result.status+' · 任务状态：'+(result.taskStatus||'已保存'));await revisions();});card.append(refresh);
    if(row.status==='pending'){const resume=node('button','继续登记原修订请求');resume.type='button';resume.onclick=()=>void perform(async()=>{await request(path(original)+'/revisions','POST',{requestId:row.requestId,version:row.baseVersion,commentId:row.commentId,budget:row.budget,...(row.assistant?{assistant:row.assistant}:{})});await revisions();});card.append(resume);}
    if(row.status==='ready'&&row.output){const preview=node('button','预览已核验草稿'),publish=node('button','发布此草稿为新版本');preview.type='button';publish.type='button';preview.onclick=()=>{if(busy)return;showOverview(true);void perform(async()=>{const result=await request(path(original)+'/revisions/'+row.id+'/preview','POST',{});el('preview').src=result.url;el('preview').hidden=false;});};publish.onclick=()=>void perform(async()=>{await request(path(original)+'/revisions/'+row.id+'/publish','POST',row.publish?{requestId:row.publish.requestId,revision:row.publish.revision,sha256:row.publish.source.sha256}:receipt('publish:'+row.id,{revision:current.revision,sha256:row.output.sha256}));await load();await select(original);report('已发布原草稿的新页面版本。');});card.append(preview,publish);}
    if(row.resultVersion)card.append(node('p','已发布 v'+row.resultVersion));el('revisions').append(card);
  }
}
function audienceOptions(){el('audience').replaceChildren();const kind=el('audience-kind').value;el('audience-label').hidden=kind==='organization';el('descendants-label').hidden=kind!=='department';for(const item of kind==='department'?organization?.departments??[]:organization?.members??[]){const option=node('option',item.name||item.accountId);option.value=item.id||item.accountId;el('audience').append(option);}}
async function organizationState(){
  organization=await request('/organizations/'+el('organization').value+'?pageId='+selected);el('organization-meta').textContent=organization.name+' · 组织修订 '+organization.revision+(organization.resource?.archived?' · 此页面入口已撤回':'');
  el('organization-register').hidden=false;el('organization-grant').hidden=!organization.resource||organization.resource.archived;el('organization-archive').hidden=!organization.resource;el('organization-archive').textContent=organization.resource?.archived?'恢复此组织页面入口':'撤回此组织页面入口';
  el('maximum-comment').checked=organization.resource?.maximum.role==='participant';el('maximum-data').checked=!!organization.resource?.maximum.edits;el('maximum-files').checked=!!organization.resource?.maximum.files;
  el('organization-grants').replaceChildren();for(const grant of organization.grants){const card=node('div');card.className='review';card.append(node('p',grant.decision+' · '+JSON.stringify(grant.audience)+' · '+JSON.stringify(grant.access||{})));const button=node('button','撤回此条权限');button.type='button';button.onclick=()=>void perform(async()=>{await request('/organizations/'+organization.id+'/pages/'+selected,'POST',receipt('grant-revoke:'+grant.id,{action:'revoke',revision:organization.revision,grantId:grant.id}));await organizationState();});card.append(button);el('organization-grants').append(card);}audienceOptions();
}
el('reload').onclick=()=>void perform(async()=>{await load();report('已读取列表，当前编辑内容保留。');});
el('open-preview').onclick=()=>{
  if(busy)return;
  showOverview();
  void perform(async()=>{const reply=await request(path(selected)+'/preview','POST',{version:Number(el('version').value)});el('preview').src=reply.url;el('preview').hidden=false;});
};
el('version').onchange=()=>{el('preview').hidden=true;el('preview').removeAttribute('src');};
el('settings-open').onclick=()=>{if(busy||!settingsGuard.allow())return;showOverview();settingsBase={id:selected,revision:current.revision,policy:current.dataPolicy};el('settings-title').value=current.title;el('visibility').value=current.visibility;el('data-enabled').checked=!!current.dataPolicy?.enabled;el('data-public').checked=!!current.dataPolicy?.publicRead;el('data-write').checked=!!current.dataPolicy?.participantWrite;el('archived').checked=!!current.archived;el('settings').hidden=false;settingsGuard.reset();};
el('settings-cancel').onclick=()=>{if(busy||!settingsGuard.allow())return;el('settings').hidden=true;settingsGuard.reset();};
el('settings').onsubmit=event=>{event.preventDefault();if(busy||!canReplacePage(settingsGuard))return;const submit=event.submitter;void perform(async()=>{if(settingsBase?.id!==selected)throw new Error('原设置目标已变化。');const policy={enabled:el('data-enabled').checked,publicRead:el('data-public').checked,participantWrite:el('data-write').checked},body={revision:settingsBase.revision,title:el('settings-title').value,visibility:el('visibility').value,archived:el('archived').checked};if(JSON.stringify([policy.enabled,policy.publicRead,policy.participantWrite])!==JSON.stringify([!!settingsBase.policy?.enabled,!!settingsBase.policy?.publicRead,!!settingsBase.policy?.participantWrite]))body.dataPolicy=policy;await request(path(selected)+'/changes','POST',receipt('settings:'+selected,body));await load();await select(selected);resetPageEditors();report('已保存当前权限；需要重新打开页面。');},submit);};
el('get-link').onclick=()=>void perform(async()=>{const reply=await request(path(selected)+'/link','POST',{revision:current.revision});el('share-link').href=reply.url;el('share-link').textContent=reply.url;el('share-link').hidden=false;});
function draftKey(){return 'kada-page-data-draft:v1:'+storageScope+':'+selected;}
function dirtyData(){return !!dataBase&&!el('data-form').hidden&&el('data-value').value!==JSON.stringify(dataBase.value,null,2);}
function saveDataDraft(){if(!dataBase)return;if(!draftReady)throw new Error('原草稿记录不可写，保留输入并停止新写入。');const key=draftKey();if(localStorage.getItem(key)!==lastDraftRaw){draftReady=false;throw new Error('另一个标签页已经更新原草稿；本页保留输入并停止新写入。');}const record={version:1,pageId:selected,base:dataBase,text:el('data-value').value,...(dataIntent?{intent:dataIntent}:{}),...(dataLast?{last:dataLast}:{})},raw=JSON.stringify(record);if(new TextEncoder().encode(raw).length>2200000)throw new Error('本机草稿超出保存上限，请缩小 JSON 后继续。');localStorage.setItem(key,raw);lastDraftRaw=raw;}
function restoreDataDraft(snapshot){lastDraftRaw=localStorage.getItem(draftKey());if(lastDraftRaw===null)return;try{const record=JSON.parse(lastDraftRaw);if(record.version!==1||record.pageId!==selected||typeof record.text!=='string'||!record.base||!Number.isSafeInteger(record.base.revision)||!Number.isSafeInteger(record.base.version)||typeof record.base.generation!=='string'||!Object.hasOwn(record.base,'value')||record.intent&&(!record.intent.body||typeof record.intent.body.requestId!=='string'))throw new Error('invalid');dataBase=record.base;el('data-value').value=record.text;dataIntent=record.intent;dataLast=record.last;observedData={id:selected,snapshot};if(dataBase.version!==snapshot.version||dataBase.generation!==snapshot.generation){dataRefused=true;el('data-meta').textContent='已恢复旧版本或旧权限代次的草稿，不能自动移到当前数据。';}else el('data-meta').textContent='已恢复原数据修订 '+dataBase.revision+' 的草稿'+(dataIntent?'；原请求结果待确认':'')+'。';}catch{draftReady=false;dataRefused=true;el('data-meta').textContent='原本机草稿不可读，保留原记录并停止新写入。';}}
function showData(snapshot){dataBase=snapshot;dataRefused=false;mergePlan=undefined;mergeChoices=[];el('data-merge-panel').hidden=true;el('data-meta').textContent='数据修订 '+snapshot.revision+' · 正在跟随其他成员保存的更新';el('data-load').textContent='读取当前数据';if(owner||current.canEditData){el('data-value').value=JSON.stringify(snapshot.value,null,2);el('data-form').hidden=false;el('data-readonly').hidden=true;}else{el('data-readonly').textContent=JSON.stringify(snapshot.value,null,2);el('data-readonly').hidden=false;el('data-form').hidden=true;}sync();}
function flushDataFollow(){if(!observedData||observedData.id!==selected||!dataBase)return;const snapshot=observedData.snapshot;if(snapshot.version!==dataBase.version||snapshot.generation!==dataBase.generation){dataRefused=true;el('data-meta').textContent='源码版本或数据权限代次已变化；原草稿和请求保留，不自动迁移。';sync();return;}if(dataRefused){sync();return;}if(snapshot.revision<=dataBase.revision){observedData=undefined;return;}if(busy||dirtyData()||dataIntent){el('data-meta').textContent='其他成员已保存修订 '+snapshot.revision+'；你的草稿仍以修订 '+dataBase.revision+' 为基准，可明确预览三方合并。';return;}showData(snapshot);observedData=undefined;if(owner||current.canEditData)saveDataDraft();}
async function loadData(){const original=selected,snapshot=await request(path(original)+'/data');if(original!==selected)return;if(!dataBase){showData(snapshot);if(owner||current.canEditData)restoreDataDraft(snapshot);}else{observedData={id:original,snapshot};flushDataFollow();}stopDataFollow?.();stopDataFollow=followData(()=>request(path(original)+'/data'),snapshot=>{if(original!==selected)return;observedData={id:original,snapshot};try{flushDataFollow();}catch(error){report(error.message,true);sync();}},error=>{if(original!==selected)return;dataRefused=true;el('data-meta').textContent='数据同步已停止：'+(error?.message||'原页面访问已变化')+'。原草稿保留，重新读取当前数据后继续。';sync();});sync();}
el('data-load').onclick=()=>void perform(loadData);
el('data-discard').onclick=()=>void perform(async()=>{if(dataIntent)throw new Error('先处理原请求结果。');const snapshot=await request(path(selected)+'/data');showData(snapshot);observedData=undefined;saveDataDraft();report('已明确放弃此原草稿，采用当前原数据。');});
el('data-value').addEventListener('input',()=>{mergePlan=undefined;mergeChoices=[];el('data-merge-panel').hidden=true;try{saveDataDraft();}catch(error){report(error.message,true);}sync();});
function prepareData(body){if(dataIntent)throw new Error('先处理原数据请求。');if(!dataBase||!draftReady||dataRefused||collaborationRefused)throw new Error('先核对原数据与草稿记录。');const signature=JSON.stringify(body),prior=dataLast?.body,comparable=prior?JSON.stringify(Object.fromEntries(Object.entries(prior).filter(([key])=>key!=='requestId'))):'';const intent={body:{...body,requestId:dataLast?.status!=='recorded'&&signature===comparable?prior.requestId:crypto.randomUUID()},text:el('data-value').value};dataIntent=intent;try{saveDataDraft();}catch(error){dataIntent=undefined;throw error;}sync();return intent;}
function closeDataIntent(intent,status,revision){if(dataIntent!==intent)throw new Error('原待续请求已变化。');const previous=dataLast;dataLast={body:intent.body,status,...(revision===undefined?{}:{revision})};dataIntent=undefined;try{saveDataDraft();}catch(error){dataIntent=intent;dataLast=previous;throw error;}}
async function dataReceipt(intent){const result=await request(path(selected)+'/receipts','POST',{kind:'page-data',requestId:intent.body.requestId,body:intent.body});if(result.id!==selected||result.kind!=='page-data'||result.requestId!==intent.body.requestId)throw new Error('原数据回执目标不匹配，保留原请求。');return result.result;}
async function finishData(intent,result){if(!Number.isSafeInteger(result?.revision)||result.revision!==intent.body.revision+1)throw new Error('原保存修订未匹配，保留原请求。');closeDataIntent(intent,'recorded',result.revision);mergePlan=undefined;el('data-merge-panel').hidden=true;const original=selected,snapshot=await request(path(original)+'/data');if(original!==selected)return;if(snapshot.version!==intent.body.version||snapshot.generation!==intent.body.generation){observedData={id:original,snapshot};dataRefused=true;report('原保存已确认，但源码或权限代次后来变化；原草稿保留，不自动迁移。',true);return;}if(el('data-value').value===intent.text){showData(snapshot);saveDataDraft();}else observedData={id:original,snapshot};report('已确认原数据请求，当前保存修订 '+result.revision+'。');}
async function sendData(intent){if(dataIntent!==intent||!draftReady||localStorage.getItem(draftKey())!==lastDraftRaw)throw new Error('原待续命令或草稿记录已变化，不发送替代请求。');try{const result=await request(path(selected)+'/data','POST',intent.body);await finishData(intent,result);}catch(error){if(dataIntent===intent&&error.status>=400&&error.status<500&&![408,429].includes(error.status)){const result=await dataReceipt(intent);if(result){await finishData(intent,result);return;}closeDataIntent(intent,'refused');}throw error;}}
el('data-form').onsubmit=event=>{event.preventDefault();void perform(async()=>{if(!dataBase||dataRefused||!draftReady)throw new Error('先核对原数据范围。');const value=JSON.parse(el('data-value').value),intent=prepareData({revision:dataBase.revision,version:dataBase.version,generation:dataBase.generation,value});await sendData(intent);});};
el('data-receipt').onclick=()=>void perform(async()=>{if(!dataIntent)return;const intent=dataIntent,result=await dataReceipt(intent);if(result)await finishData(intent,result);else report('尚未找到原记录；保留同一字段和请求编号。');});
el('data-continue').onclick=()=>void perform(async()=>{if(dataIntent)await sendData(dataIntent);});
el('data-stop').onclick=()=>void perform(async()=>{if(!dataIntent)return;closeDataIntent(dataIntent,'stopped');report('仅结束本浏览器等待，宿主原记录和草稿保留；没有取消或重做原保存。');});
function renderMerge(plan){mergePlan=plan;el('data-merge-panel').hidden=false;el('data-merge-meta').textContent='原基准修订 '+dataBase.revision+' → 当前修订 '+plan.revision+'；冲突 '+plan.conflicts.length+' 项，未选择 '+plan.unresolved.length+' 项。';el('data-conflicts').replaceChildren();for(const conflict of plan.conflicts){const card=node('article');card.className='review';card.append(node('strong',conflict.path||'根节点'));for(const [key,label] of [['base','原基准'],['local','本地草稿'],['remote','当前已保存']]){const details=node('details');details.append(node('summary',label),node('pre',conflict[key].exists?JSON.stringify(conflict[key].value,null,2):'（此属性不存在）'));card.append(details);}const label=node('label','明确选择此冲突'),choose=node('select');for(const [value,text] of [['','请选择'],['local','保留本地草稿'],['remote','采用当前已保存值']]){const option=node('option',text);option.value=value;choose.append(option);}choose.value=mergeChoices.find(choice=>choice.path===conflict.path)?.choose||'';choose.onchange=()=>{mergeChoices=mergeChoices.filter(choice=>choice.path!==conflict.path);if(choose.value)mergeChoices.push({path:conflict.path,choose:choose.value});mergePlan=undefined;el('data-merge-meta').textContent='已改冲突选择，请再次点击“预览三方合并”核对结果。';sync();};label.append(choose);card.append(label);el('data-conflicts').append(card);}el('data-merge-value').textContent=Object.hasOwn(plan,'value')?JSON.stringify(plan.value,null,2):'选择全部冲突后，再预览完整合并值。';sync();}
el('data-merge').onclick=()=>void perform(async()=>{if(!dataBase?.baseToken||dataRefused||!draftReady||dataIntent)throw new Error('原数据范围或待续请求尚未核对。');mergeText=el('data-value').value;const value=JSON.parse(mergeText),base={revision:dataBase.revision,value:dataBase.value,token:dataBase.baseToken},plan=await request(path(selected)+'/data','POST',{mode:'merge-preview',version:dataBase.version,generation:dataBase.generation,base,value,choices:mergeChoices});renderMerge(plan);});
el('data-merge-save').onclick=()=>void perform(async()=>{if(!mergePlan||mergePlan.unresolved.length||mergeText!==el('data-value').value)throw new Error('先预览当前草稿与每项冲突选择。');const plan=mergePlan,intent=prepareData({mode:'merge',version:dataBase.version,generation:dataBase.generation,revision:plan.revision,previewToken:plan.previewToken,base:{revision:dataBase.revision,value:dataBase.value,token:dataBase.baseToken},value:JSON.parse(mergeText),choices:mergeChoices});await sendData(intent);});
addEventListener('storage',event=>{if(selected&&event.key===draftKey()&&event.newValue!==lastDraftRaw){draftReady=false;report('另一标签页已保存此草稿；本页保留输入并停止新写入，避免清除更新。',true);sync();}});
addEventListener('pagehide',()=>{stopDataFollow?.();stopCollaboration?.();});
el('comments-reload').onclick=()=>void perform(comments);
for(const id of ['comment-body','comment-section'])el(id).addEventListener('input',()=>{if(commentVersion===undefined)commentVersion=Number(el('version').value);});
el('comment-form').onsubmit=event=>{event.preventDefault();const submit=event.submitter;void perform(async()=>{await request(path(selected)+'/comments','POST',receipt('comment:'+selected,{version:commentVersion??Number(el('version').value),section:el('comment-section').value,body:el('comment-body').value}));el('comment-body').value='';commentVersion=undefined;commentGuard.reset();pending.delete('comment:'+selected);await comments();},submit);};
function deliveryContext(){el('delivery-context').textContent=deliveries[Number(el('delivery').value)]?.taskTitle||'';}
el('empty-save').onclick=()=>el('import-open').click();
el('import-open').onclick=()=>{if(busy||!importGuard.allow())return;void perform(async()=>{deliveries=await request('/deliveries');el('delivery').replaceChildren();deliveries.forEach((file,index)=>{const title=file.taskTitle.length>44?file.taskTitle.slice(0,44)+'…':file.taskTitle;const option=node('option',file.name+' · '+title);option.value=String(index);option.dataset.search=file.taskTitle+' '+file.name;el('delivery').append(option);});deliverySearch.sync();el('import-target').replaceChildren();const fresh=node('option','新建页面');fresh.value='';el('import-target').append(fresh);for(const page of items.filter(page=>!page.archived)){const option=node('option',page.title+' · 新版本');option.value=page.id;el('import-target').append(option);}el('import-title').value=deliveries[0]?.name||'';el('delivery-fields').hidden=!deliveries.length;el('delivery-fields').inert=!deliveries.length;el('import-title').required=deliveries.length>0;el('delivery-empty').hidden=deliveries.length>0;el('import-form').hidden=false;deliveryContext();importGuard.reset();});};
el('delivery').onchange=()=>{el('import-title').value=deliveries[Number(el('delivery').value)]?.name||'';deliveryContext();};
el('import-target').onchange=()=>{const page=items.find(page=>page.id===el('import-target').value);if(page)el('import-title').value=page.title;};
el('import-cancel').onclick=()=>{if(busy||!importGuard.allow())return;el('import-form').hidden=true;importGuard.reset();};
el('import-form').onsubmit=event=>{event.preventDefault();if(busy||!canReplacePage(importGuard))return;const submit=event.submitter;void perform(async()=>{const source=deliveries[Number(el('delivery').value)];if(!source)throw new Error('请选择原交付文件。');const target=items.find(page=>page.id===el('import-target').value),body={...(target?{id:target.id}:{}),revision:target?.revision??0,title:el('import-title').value,source:{taskId:source.taskId,index:source.index,sha256:source.sha256,...(source.deliveryId?{deliveryId:source.deliveryId}:{})}},saved=await request('/pages','POST',receipt('import',body));await load();await select(saved.id);pending.delete('import');resetPageEditors();},submit);};
el('organization-open').onclick=()=>{
  if(busy)return;
  showOverview();
  void perform(async()=>{
    const rows=await request('/organizations');
    el('organization').replaceChildren();
    for(const row of rows.filter(row=>!row.archived)){
      const option=node('option',row.name);
      option.value=row.id;
      el('organization').append(option);
    }
    el('organization-panel').hidden=false;
    if(el('organization').value)await organizationState();
    else report('当前没有组织。先通过 organizations create 登记你的组织与成员。');
  });
};
el('maximum-data').onchange=()=>{if(el('maximum-data').checked)el('maximum-comment').checked=true;};el('grant-data').onchange=()=>{if(el('grant-data').checked)el('grant-comment').checked=true;};el('organization-load').onclick=()=>void perform(organizationState);el('organization-close').onclick=()=>{el('organization-panel').hidden=true;};el('audience-kind').onchange=audienceOptions;
el('organization-register').onsubmit=event=>{event.preventDefault();void perform(async()=>{await request('/organizations/'+organization.id+'/pages/'+selected,'POST',receipt('register:'+selected,{action:'register',revision:organization.revision,comment:el('maximum-comment').checked,editData:el('maximum-data').checked,files:el('maximum-files').checked}));await organizationState();report('已保存本机授权上限；还需选定对象并保存具体权限。');});};
el('organization-grant').onsubmit=event=>{event.preventDefault();void perform(async()=>{const kind=el('audience-kind').value,audience=kind==='organization'?{kind}:kind==='account'?{kind,accountId:el('audience').value}:{kind,departmentId:el('audience').value,descendants:el('audience-descendants').checked};await request('/organizations/'+organization.id+'/pages/'+selected,'POST',receipt('grant:'+selected,{action:'grant',revision:organization.revision,audience,decision:el('grant-decision').value,comment:el('grant-comment').checked,editData:el('grant-data').checked,files:el('grant-files').checked}));await organizationState();report('已保存此组织、部门或账户的页面权限。');});};
el('organization-archive').onclick=()=>void perform(async()=>{await request('/organizations/'+organization.id+'/pages/'+selected,'POST',receipt('archive-resource:'+selected,{action:'archive',revision:organization.revision,archived:!organization.resource.archived}));await organizationState();});
el('revision-form').onsubmit=event=>{event.preventDefault();void perform(async()=>{const commentId=el('revision-comment').value;if(!commentId)throw new Error('请选择当前版本未解决的评论。');const row=await request(path(selected)+'/revisions','POST',receipt('revision:'+selected,{commentId,version:current.currentVersion,budget:{maxEstimatedCostUsd:Number(el('revision-cost').value),maxDurationMs:Math.round(Number(el('revision-duration').value)*60000)}}));pending.delete('revision:'+selected);await revisions();report('已创建原修订任务 '+row.taskId+'。请在原任务确认范围后执行；草稿不会自动发布。');});};
el('revision-refresh').onclick=()=>void perform(revisions);
(async()=>{try{if(owner){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);if(ticket){const response=await fetch('/saved-pages/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticket})}),data=await response.json();if(!response.ok)throw new Error(data.error||'请重新打开页面管理。');token=data.token;sessionStorage.setItem('kada-saved-pages',token);}else token=sessionStorage.getItem('kada-saved-pages')||'';}else{token=sessionStorage.getItem('kada-device-token')||'';if(!token)throw new Error('请先在原手机门户配对，再打开共享页面。');}await load();for(const guard of pageGuards)guard.reset();sync();}catch(error){report(error.message,true);}})();
</script></body></html>`;

export function pagesDocument(owner:boolean,nonce:string){return savedPagesPage.replace('__PAGES_NONCE__',nonce).replace('__OWNER_MODE__',String(owner)).replace('__PAGES_SHELL_CLASS__',owner?' settings-shell':'').replace('__PAGES_RAIL__',owner?settingsProductRailMarkup({ panel: 'pages' }):'');}
