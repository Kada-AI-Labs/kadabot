// Presentation adapted from Amuse Ideas/Discover/Spaces (Apache-2.0, a71da98873f0).
// Data and actions stay on Kada's original workspace, task and verified-delivery APIs.
export const productLibraryModelScript = String.raw`
  function productFileKind(name) {
    const extension = name.split('.').pop().toLowerCase();
    if (['html','htm','jsx','tsx'].includes(extension)) return 'pages';
    if (['png','jpg','jpeg','webp','gif','svg'].includes(extension)) return 'images';
    return 'documents';
  }
  function productLibraryFiles(data, query = '', kind = 'all') {
    const search = query.trim().toLocaleLowerCase();
    return data.delivered.flatMap(task => task.files.map(file => ({ ...file, taskId: task.id, taskTitle: task.title, completedAt: task.completedAt, kind: productFileKind(file.name) })))
      .filter(file => (kind === 'all' || file.kind === kind) && (file.name + ' ' + file.taskTitle).toLocaleLowerCase().includes(search))
      .sort((a, b) => b.completedAt - a.completedAt);
  }
`;

export const productPagesMarkup = String.raw`
<section id="product-view" class="product-page" hidden aria-labelledby="product-title">
  <header class="product-page-heading"><div><h2 id="product-title"></h2><p id="product-description"></p></div><button id="product-refresh" type="button" class="subtle">刷新</button></header>
  <p id="product-error" class="product-page-error" role="alert" hidden></p>
  <div id="product-content" class="product-pages-content"></div>
</section>`;

export const productPagesStyle = String.raw`
  .product-page, .product-settings-view { min-width:0; min-height:0; overflow:auto; padding:36px 32px 48px; scrollbar-gutter:stable; }
  .product-page-heading { display:flex; align-items:start; gap:20px; justify-content:space-between; width:min(100%,900px); margin:0 auto 32px; }
  .product-page-heading > div { min-width:0; }
  .product-page-heading h2 { font-size:32px; line-height:1.3; font-weight:650; letter-spacing:-.025em; }
  .product-page-heading p { font-size:15px; line-height:1.7; margin-top:10px; color:var(--muted); }
  .product-page-heading > button { flex:none; }
  .product-pages-content, .product-page-error { width:min(100%,900px); margin:auto; }
  .product-page-error { margin-bottom:20px; color:var(--error); }
  .product-library-tools { display:flex; flex-wrap:wrap; gap:12px; align-items:center; margin-bottom:25px; }
  .product-library-search { display:flex; align-items:center; gap:8px; min-width:200px; flex:1; max-width:300px; border:1px solid var(--line); border-radius:22px; padding:8px 13px; }
  .product-library-search input { width:100%; min-width:0; border:0; background:transparent; font-size:14px; }
  .product-library-search input:focus-visible { outline:none; }
  .product-library-search:focus-within { outline:2px solid var(--focus); outline-offset:2px; }
  .product-library-filters { display:flex; flex-wrap:wrap; gap:5px; }
  .product-library-filters button { min-height:36px; padding:7px 13px; border-radius:20px; font-size:14px; color:var(--muted); }
  .product-library-filters button[aria-pressed=true] { color:var(--ink); background:var(--selected); }
  .product-library-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; }
  .product-file-card { min-width:0; display:flex; flex-direction:column; text-align:start; padding:0; border:1px solid var(--line); border-radius:18px; overflow:hidden; background:var(--surface); color:var(--ink); }
  .product-file-cover { position:relative;overflow:hidden;display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; height:170px; width:100%; padding:22px; background:var(--panel); border-bottom:1px solid var(--line); color:var(--muted); }
  .product-file-cover iframe { position:absolute;inset:0;border:0;width:300%;height:300%;transform:scale(.333334);transform-origin:top left;pointer-events:none;background:var(--surface); }
  .product-file-cover .workspace-icon { width:36px; height:36px; }
  .product-file-cover span { font-size:12px; letter-spacing:.04em; text-transform:uppercase; }
  .product-file-copy { padding:16px; display:grid; gap:6px; min-width:0; width:100%; }
  .product-file-copy strong { font-size:15px; line-height:1.5; overflow-wrap:anywhere; }
  .product-file-copy small { font-size:12px; color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .product-file-copy time { font-size:12px; color:var(--muted); }
  .product-file-card:disabled { opacity:1; color:var(--muted); }
  .product-file-card:disabled .product-file-cover { opacity:.65; }
  .product-page-empty { padding:54px 0; display:grid; justify-items:start; gap:12px; }
  .product-page-empty h3 { font-size:19px; font-weight:600; }
  .product-page-empty p { font-size:15px; line-height:1.7; color:var(--muted); }
  .product-idea-group + .product-idea-group { margin-top:35px; }
  .product-idea-group h3 { margin:0 0 15px; font-size:18px; font-weight:600; }
  .product-idea { display:flex; width:100%; text-align:start; align-items:start; gap:17px; padding:16px 0; border-radius:10px; color:var(--ink); }
  .product-idea > .workspace-icon { width:28px; height:28px; margin-top:1px; color:var(--muted); flex:none; }
  .product-idea > span { flex:1; min-width:0; }
  .product-idea strong { display:block; font-size:16px; line-height:1.6; font-weight:500; }
  .product-idea small { display:block; margin-top:3px; font-size:14px; line-height:1.7; color:var(--muted); }
  .product-idea > .workspace-icon:last-child { width:17px; height:17px; margin-top:7px; }
  .product-setting-groups { width:min(100%,900px); margin:auto; }
  .product-setting-groups section + section { margin-top:32px; }
  .product-setting-groups h3 { font-size:15px; color:var(--muted); font-weight:500; margin:0 0 10px; }
  .product-setting-groups button { width:100%; display:flex; align-items:center; text-align:start; gap:14px; min-height:55px; border-bottom:1px solid var(--line); padding:12px 2px; font-size:16px; }
  .product-setting-groups button svg:last-child { margin-left:auto; width:15px; color:var(--muted); }
  @media(hover:hover) { .product-file-card:hover:not(:disabled) { background:var(--hover); } .product-idea:hover, .product-setting-groups button:hover { background:var(--hover); } }
  @media(max-width:1050px) { .product-library-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @media(max-width:680px) {
    .product-page, .product-settings-view { padding:20px 20px 30px; }
    .product-page-heading { margin-bottom:23px; gap:10px; }
    .product-page-heading h2 { font-size:28px; }
    .product-page-heading p { font-size:14px; }
    .product-page-heading button { min-height:44px; }
    .product-library-tools { gap:15px; }
    .product-library-search { max-width:none; width:100%; flex-basis:100%; min-height:44px; }
    .product-library-search input { font-size:16px; }
    .product-library-filters button { min-height:44px; }
    .product-library-grid { gap:14px; }
    .product-file-cover { height:120px; padding:16px; }
    .product-file-copy { padding:12px; }
    .product-file-copy strong { font-size:14px; }
    .product-idea { gap:12px; padding-block:15px; }
    .product-idea small { font-size:14px; }
  }
  @media(max-width:350px) { .product-library-grid { grid-template-columns:minmax(0,1fr); } }
`;

export const productPagesScript = String.raw`
  ${productLibraryModelScript}
  let productPagesRead = 0, productLibraryRender = 0, productLibraryData, productLibraryKind = 'all', productLibraryQuery = '';
  function productPageError(message) { byId('product-error').textContent = message || ''; byId('product-error').hidden = !message; }
  async function openProductPage(name, remember = true) {
    closePreview(); closeReport();
    if (followupDialog.open) followupDialog.close();
    if (remember) rememberView(name, null);
    changeView(name); updateAddress({ view:name }); productPageError();
    byId('product-title').textContent = name === 'library' ? '资源库' : '点子';
    byId('product-description').textContent = name === 'library' ? 'Kada 为你完成的页面、文档和文件。' : '从一件具体的事开始。选择后补充要求，再由你发送。';
    byId('product-refresh').hidden = name !== 'library';
    const read = ++productPagesRead;
    byId('product-content').removeAttribute('aria-busy');
    if (name === 'ideas') { renderProductIdeas(); return; }
    const content = byId('product-content');
    content.replaceChildren();
    const finish = workspaceLoading(content);
    content.setAttribute('aria-busy','true');
    try {
      const data = await api('/overview');
      if (view !== name || read !== productPagesRead) return;
      productLibraryData = data; renderProductLibrary();
    } catch (failure) { if (view === name && read === productPagesRead) productPageError('暂时无法读取资源库：' + failure.message); }
    finally { finish(); if (read === productPagesRead) content.removeAttribute('aria-busy'); }
  }
  function renderProductLibrary() {
    const host = byId('product-content'), tools = element('div','','product-library-tools');
    const label = element('label','','product-library-search');
    const input = element('input'); input.type = 'search'; input.placeholder = '搜索文件'; input.value = productLibraryQuery; input.setAttribute('aria-label','搜索资源');
    label.append(icon('search'),input); tools.append(label);
    const filters = element('nav','','product-library-filters'); filters.setAttribute('aria-label','资源类型');
    const grid = element('div','','product-library-grid'); grid.setAttribute('aria-label','交付文件');
    for (const [value,name] of [['all','全部'],['pages','页面'],['documents','文档'],['images','图片']]) {
      const control = button(name,()=>{ productLibraryKind = value; update(); }); control.dataset.kind = value; filters.append(control);
    }
    tools.append(filters); host.replaceChildren(tools,grid);
    const update = () => {
      const render = ++productLibraryRender;
      for (const control of filters.children) control.setAttribute('aria-pressed',String(control.dataset.kind === productLibraryKind));
      const files = productLibraryFiles(productLibraryData,productLibraryQuery,productLibraryKind);
      grid.replaceChildren(...files.map((file,index) => {
        const control = button('',async()=>{
          try {
            await select(file.taskId);
            if (current?.id !== file.taskId || view !== 'chat') return;
            const original = current.files.find(row => !row.deliveryId && row.index === file.index && row.sha256 === file.sha256 && row.state === 'verified');
            if (!original) throw new Error('文件已在验收后变化，请在原会话核对。');
            await showPreview(file.taskId,original,control);
          } catch (failure) { error(failure.message); }
        },'product-file-card');
        control.disabled = file.state !== 'verified'; control.title = file.name + ' · ' + file.taskTitle;
        const cover = element('div','','product-file-cover'); cover.append(icon(file.kind === 'pages' ? 'globe' : file.kind === 'images' ? 'eye' : 'file'),element('span',file.kind === 'pages' ? '页面' : file.kind === 'images' ? '图片' : file.name.split('.').pop()));
        if (file.kind === 'pages' && file.state === 'verified' && index < 6) {
          // Reuse the verified sandbox snapshot; never load an arbitrary workspace path into a card.
          void api(taskPath(file.taskId) + '/files/' + file.index + '/preview',{sha256:file.sha256}).then(result=>{
            if (view !== 'library' || render !== productLibraryRender || result.kind !== 'page' || !cover.isConnected) return;
            const frame=element('iframe');frame.title=file.name+' 缩略预览';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';frame.src=result.url;cover.replaceChildren(frame);
          }).catch(()=>{ if(view==='library'&&render===productLibraryRender&&cover.isConnected)cover.lastElementChild.textContent='点击查看原交付'; });
        }
        const copy = element('div','','product-file-copy');
        copy.append(element('strong',file.name),element('small',file.taskTitle));
        const time = element('time',deliveryDate.format(new Date(file.completedAt))); time.dateTime = new Date(file.completedAt).toISOString(); copy.append(time);
        if (file.state !== 'verified') copy.append(element('small','验收后已变化，请回原会话核对'));
        control.append(cover,copy); return control;
      }));
      if (!files.length) {
        const all = productLibraryFiles(productLibraryData), empty = element('div','','product-page-empty');
        empty.append(element('h3',all.length ? '没有匹配的文件' : '这里会留下完成的作品'),element('p',all.length ? '换个关键词，或查看全部类型。' : '让 Kada 整理资料或生成报告，完成的文件会出现在这里。'));
        empty.append(button(all.length ? '清除筛选' : '开始一件事',()=>{
          if (all.length) { productLibraryQuery='';productLibraryKind='all';input.value='';update(); }
          else composeProductPrompt('请帮我整理一份资料。先和我确认需要哪些文件与结果。');
        },'subtle')); grid.append(empty);
      }
    };
    input.addEventListener('input',()=>{productLibraryQuery=input.value;update();}); update();
  }
  function renderProductIdeas() {
    const groups = [
      {title:'整理与决策',items:[
        ['file','把几份报价放到同一张表里','比较价格、数量与交付时间，把待确认条件单独列出。','请比较我提供的几份报价，整理总价、交付时间和待确认条件。先等我提供资料，再确认执行方案。'],
        ['folder','把零散资料整理成一份说明','读已有文件，留下摘要、关键数据和原资料出处。','请帮我把项目资料整理成一份简洁说明，保留原文件和关键数据出处。先确认资料范围和交付格式。'],
        ['globe','把结果做成一个可打开的页面','将需要反复查看的信息整理成页面，完成后留在资源库。','请帮我做一个方便反复查看的页面。先问清用途、资料和页面内容，再给执行方案。']
      ]},
      {title:'持续跟进',items:[
        ['calendar','每周回来核对一次进展','先确认跟进内容、时间、时区和每次预算，再安排执行。','我想安排每周项目回顾。请先和我确认要跟进什么、星期几、时间、时区和每次预算，再创建跟进。'],
        ['product-tasks','把一个目标拆成能推进的工作','明确完成标准和先后顺序，确认后再开始。','请帮我把一个目标拆成具体工作。我会告诉你目标，请先确认完成标准、资料、时限与预算。']
      ]}
    ];
    byId('product-content').replaceChildren(...groups.map(group=>{
      const section=element('section','','product-idea-group');section.append(element('h3',group.title));
      for(const [glyph,title,description,prompt] of group.items){
        const row=button('',()=>composeProductPrompt(prompt),'product-idea'),copy=element('span');
        copy.append(element('strong',title),element('small',description));row.append(icon(glyph),copy,icon('forward'));section.append(row);
      }
      return section;
    }));
  }
  byId('product-refresh').addEventListener('click',()=>openProductPage('library',false));
`;
