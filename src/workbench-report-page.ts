export const reportViewStyle = String.raw`
  .report-view { min-width: 0; min-height: 0; display: grid; grid-template-columns: minmax(0,1fr) 320px; grid-template-rows: auto minmax(0,1fr); gap: 16px; padding: 20px 28px 32px; overflow: hidden; background: var(--surface); font-variant-numeric: tabular-nums; }
  .report-toc { grid-column: 1 / -1; min-width: 0; }
  .report-toc > h2 { display: none; margin: 0 10px 16px; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  .report-tabs { display: flex; gap: 4px; min-width: 0; overflow-x: auto; border-bottom: 1px solid var(--line); padding: 2px 2px 10px; }
  .report-tabs button { flex: none; min-height: 34px; padding: 7px 12px; border: 1px solid transparent; border-radius: 8px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; }
  .report-tabs button[aria-current=true] { color: var(--brand-ink, var(--ink)); background: var(--brand-soft, var(--selected)); border-color: var(--brand-border, var(--line)); }
  .report-document { min-width: 0; min-height: 0; overflow: auto; padding-right: 4px; line-height:var(--line-body); scrollbar-gutter:stable; }
  .report-document > h2 { margin:0 0 4px; }
  .report-document h2 { font-size:var(--font-title); font-weight: 650; letter-spacing: -.02em; line-height:var(--line-title); margin-bottom: 10px; overflow-wrap: anywhere; }
  .report-document > p { font-size:var(--font-body);line-height:var(--line-body); margin: 12px 0 18px; overflow-wrap: anywhere; }
  .report-document > .report-subtitle { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); margin-bottom: 18px; }
  .report-summary { background: var(--mint-bg, var(--panel)); color: var(--mint-ink, var(--ink)); padding: 12px 14px; border-radius: 10px; font-size:var(--font-body); line-height:var(--line-body); margin: 16px 0 20px; white-space: pre-wrap; overflow-wrap: anywhere; }
  .report-section h3 { font-size:var(--font-section);line-height:var(--line-section); font-weight:600; margin:0 0 var(--space-heading); overflow-wrap:anywhere; }
  .report-section > p { font-size:var(--font-body);line-height:var(--line-body); white-space: pre-wrap; overflow-wrap: anywhere; margin: 14px 0; }
  .report-chart { margin: 10px 60px 18px 0; }
  .report-bar-row { display: grid; grid-template-columns: minmax(60px, 26%) minmax(0,1fr); align-items: center; gap: 12px; min-height: 38px; font-size:var(--font-caption);line-height:var(--line-caption); }
  .report-bar-row > span { overflow-wrap: anywhere; }
  .report-bar-track { height: 20px; position: relative; border-inline-start: 1px solid var(--control-line); background: repeating-linear-gradient(90deg, transparent 0, transparent calc(50% - 1px), var(--line) calc(50% - 1px), var(--line) 50%); }
  .report-bar { background: var(--control-line, var(--muted)); height: 100%; border-radius: 0 4px 4px 0; position: relative; }
  .report-bar[data-highlight] { background: var(--brand, var(--link)); }
  .report-bar-value { position:absolute; left:calc(100% + 8px); top:0; line-height:var(--line-caption); white-space:nowrap; font-size:var(--font-caption); color:var(--ink); background:var(--surface); }
  .report-axis { display: flex; justify-content: space-between; margin-left: calc(26% + 9px); border-top: 1px solid var(--control-line); padding-top: 7px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  .report-table-wrap { overflow-x: auto; margin-top: 26px; border: 1px solid var(--line); border-radius: 12px; }
  .report-table { border-collapse: collapse; width: 100%; font-size:var(--font-body);line-height:var(--line-body); font-variant-numeric: tabular-nums; }
  .report-table th, .report-table td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: start; }
  .report-table th { background: var(--panel); font-weight: 600; color: var(--muted); }
  .report-table tr:last-child td { border-bottom: 0; }
  .report-sources { min-width:0; min-height:0; overflow:auto; border:0; border-inline-start:1px solid var(--line); background:var(--inspector-bg,var(--panel)); border-radius:0; padding:20px 20px 32px; display:flex; flex-direction:column; scrollbar-gutter:stable; }
  .report-source-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .report-source-head h2 { font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  #report-source-section { color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); margin: 8px 0 16px; }
  #report-source-list { display: grid; gap: 10px; }
  .report-source { display:grid; grid-template-columns:24px minmax(0,1fr) auto; align-items:center; gap:10px; padding:12px 0; border:0; border-bottom:1px solid var(--line); border-radius:0; background:transparent; }
  .report-source > svg { align-self: start; width: 24px; height: 28px; padding: 4px; background: var(--panel); color: var(--muted); border-radius: 5px; }
  .report-source > span { min-width: 0; grid-column: 2 / -1; }
  .report-source strong { font-size:var(--font-control); line-height:var(--line-control); font-weight: 550; display: block; overflow-wrap: anywhere; }
  .report-source small { display: block; font-size:var(--font-caption); line-height:var(--line-caption); color: var(--muted); margin-top: 4px; }
  .report-source-tags { display: flex; flex-wrap: wrap; gap: 5px; grid-column: 1 / 3; }
  .report-source-status { display: inline-flex; align-items: center; padding: 3px 7px; border-radius: 6px; font-size:var(--font-caption); line-height:var(--line-caption); background: var(--panel); color: var(--muted); }
  .report-source-status[data-state=verified] { background: var(--mint-bg, var(--panel)); color: var(--mint-ink, var(--ink)); }
  .report-source-read { background: var(--brand-soft, var(--panel)); color: var(--brand-ink, var(--muted)); }
  .report-source-status[data-state=unavailable], .report-source-status[data-state=changed] { background: var(--amber-bg, var(--panel)); color: var(--amber-ink, var(--warning)); }
  .report-source button { grid-column:3; border:1px solid var(--control-line); border-radius:var(--control-radius); background:var(--surface); font-size:var(--font-control);line-height:var(--line-control); font-weight:500; min-height:var(--settings-control-height); padding:7px 10px; white-space:nowrap; }
  .report-scope { margin-top:var(--space-group); padding:0; border:0; border-radius:0; background:transparent; }
  .report-scope h3 { font-size:var(--font-control);line-height:var(--line-control); margin: 0 0 8px; font-weight: 600; }
  .report-scope p { color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); white-space: pre-wrap; overflow-wrap: anywhere; }
  .report-question { margin-top: auto; padding-top: 20px; }
  .report-question button { display: flex; justify-content: space-between; align-items: center; gap: 10px; border: 1px solid var(--control-line); border-radius: 10px; background: var(--surface); width: 100%; padding: 8px 10px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
  .report-question .workspace-icon { width: 28px; height: 28px; padding: 6px; background: var(--primary); border-radius: 7px; color: var(--primary-fg, var(--surface)); }
  .report-view[data-sources-closed] { grid-template-columns: minmax(0,1fr); }
  .report-view[data-sources-closed] .report-sources { display: none; }
  .report-view[data-sources-closed] .report-document { max-width: var(--content-max-width); width:100%; justify-self:center; }
  #report-source-dialog { width:min(850px,calc(100vw - 28px)); padding:0; overflow:hidden; }
  #report-source-dialog[open] { display:flex; flex-direction:column; }
  #report-source-dialog .dialog-bar { flex:none; min-height:52px; margin:0; padding:8px 20px; border-bottom:1px solid var(--line); }
  #report-source-content { min-width:0; min-height:0; overflow:auto; padding:20px; }
  #report-source-content pre { white-space:pre-wrap; overflow-wrap:anywhere; font:var(--font-control)/var(--line-control) var(--ui-font); }
  #report-source-content iframe { display:block;width:100%;height:65vh;border:0; }
  .report-quick-summary { margin: 14px 16px; padding: 11px 12px; background:var(--mint-bg, var(--panel)); color:var(--mint-ink, var(--ink)); border-radius:10px; font-size:var(--font-body); line-height:var(--line-body); }
  .report-quick-table { margin: 12px 16px; font-size:var(--font-control);line-height:var(--line-control); width:calc(100% - 32px); border-collapse:collapse; font-variant-numeric:tabular-nums; }
  .report-quick-table th, .report-quick-table td { padding:9px 8px;border-bottom:1px solid var(--line);text-align:start;overflow-wrap:anywhere; }
  .report-quick-table th {font-weight:450;color:var(--muted);}
  .preview-content p.report-quick-caption {margin:14px 16px;padding:0;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control);}
  .preview-content p.report-quick-meta {margin:16px;padding:0;color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption);text-align:end;}
  .report-export-menu { position:fixed;inset:var(--report-menu-top,100px) var(--report-menu-right,70px) auto auto;margin:0;padding:6px;
    border:1px solid var(--line);border-radius:13px;background:var(--surface);box-shadow:var(--dialog-shadow);color:var(--ink); }
  .report-export-menu :is(button,a) {display:block;width:100%;padding:8px 12px;font-size:var(--font-control);line-height:var(--line-control);text-align:start;border-radius:7px;text-decoration:none;}
  .report-export-menu { max-height: calc(100dvh - 32px); overflow: auto; overscroll-behavior: contain; }
  @media (hover: hover) { .report-export-menu :is(button,a):hover {background:var(--hover);} }
  @media (min-width:1180px) {
    .workbench-desktop #app[data-view=report] { grid-template-columns:58px minmax(0,1fr); }
    #app[data-view=report] :is(#sidebar, #toggle) { display:none; }
    .report-view { grid-template-columns:184px minmax(0,1fr) 340px; grid-template-rows:minmax(0,1fr); gap:0; padding:0; }
    .report-toc { grid-column:1; grid-row:1; min-height:0; overflow:auto; padding:24px 12px; border-inline-end:1px solid var(--line); background:var(--sidebar, var(--panel)); -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); }
    .report-toc > h2 { display:block; }
    .report-tabs { flex-direction:column; border:0; padding:2px; gap:5px; overflow:visible; }
    .report-tabs button { flex:none; justify-content:flex-start; text-align:start; white-space:normal; overflow-wrap:anywhere; }
    .report-document { grid-column:2; grid-row:1; padding:24px clamp(20px,2.5vw,40px) 32px; }
    .report-sources { grid-column:3; grid-row:1; margin:0; padding-top:24px; }
    .report-view[data-sources-closed] { grid-template-columns:184px minmax(0,1fr); }
  }
  @media(max-width:800px) {
    .report-view { display:block; overflow:auto; padding:20px 16px 24px; }
    .report-toc { margin-bottom:20px; }
    .report-document { overflow:visible; padding:0; }
    .report-sources { overflow:visible; margin-top:24px; padding:20px 0 0; border-inline-start:0; border-top:1px solid var(--line); }
  }
  @media(max-width:680px) {
    .report-tabs button, .report-source button, .report-export-menu :is(button,a), #report-ask, #report-source-close { min-height:44px; }
    .report-chart { margin-right:54px; }
  }
  @media (hover:hover) { .report-tabs button:hover, .report-source button:hover:not(:disabled) { background:var(--hover); } }
  @media print {
    body.workbench-desktop {display:block;padding:0;background:Canvas;color:CanvasText;}
    .workbench-desktop .workspace-frame {display:block;height:auto;width:100%;margin:0;border:0;box-shadow:none;overflow:visible;}
    .product-rail,.workspace-sidebar,.toolbar,.report-toc,.report-sources,.report-export-menu {display:none!important;}
    .main,.report-view {display:block!important;height:auto;overflow:visible;}
    .report-view {padding:0;}
    .report-document {overflow:visible;padding:0;max-width:none!important;}
  }
`;

export const reportViewMarkup = String.raw`
  <section id="report-view" class="report-view" hidden aria-label="报告阅读"><aside class="report-toc" aria-label="报告目录"><h2>目录</h2><nav id="report-toc" class="report-tabs" aria-label="报告章节"></nav></aside><article id="report-document" class="report-document"></article>
    <aside class="report-sources" aria-label="本节来源与核验范围"><div class="report-source-head"><h2>本节来源与核验范围</h2><button class="workspace-icon-button" id="report-close-sources" type="button" aria-label="关闭来源"></button></div><p id="report-source-section"></p><div id="report-source-list"></div>
      <div class="report-scope"><h3>核对范围</h3><p id="report-scope-text"></p></div><div class="report-question"><button id="report-ask" type="button">就本节继续提问… <span id="report-ask-icon"></span></button></div>
    </aside></section>
  <dialog class="modal kada-controls" id="report-source-dialog" aria-labelledby="report-source-title"><div class="dialog-bar"><h2 id="report-source-title"></h2><button type="button" class="subtle" id="report-source-close">关闭</button></div><div id="report-source-content"></div></dialog>
  <div id="report-export-menu" class="report-export-menu" popover><a id="report-download" download>下载报告数据</a><button id="report-print" type="button">打印当前章节 / PDF</button></div>
`;

export const reportViewScript = String.raw`
    let reportView, sourceRead = 0;
    function reportTable(table, className = 'report-table') {
      const node = element('table','',className), head = element('thead'), tr = element('tr');
      for (const column of table.columns) tr.append(element('th',column)); head.append(tr);node.append(head);
      const body = element('tbody');for(const row of table.rows){const tr=element('tr');for(const value of row)tr.append(element('td',value));body.append(tr);} node.append(body);return node;
    }
    function reportQuicklook(record, data) {
      const content=byId('preview-content');content.replaceChildren(element('p',data.report.summary,'report-quick-summary'));
      byId('preview-name').textContent=data.report.title;
      const table=data.report.sections.find(section=>section.table)?.table;
      if(table)content.append(reportTable({columns:table.columns.slice(0,3),rows:table.rows.slice(0,5).map(row=>row.slice(0,3))},'report-quick-table'));
      if(data.report.description)content.append(element('p',data.report.description,'report-quick-caption'));
      if(data.report.subtitle)content.append(element('p',data.report.subtitle,'report-quick-meta'));
      byId('open-file').setAttribute('aria-label','阅读完整报告');
      byId('open-file-label').textContent='阅读完整报告';
      record.report=data;
      inspectorReport=record;
    }
    function openReport(record,data) {
      reportView={record,data,section:data.report.sections[0].id,readSources:new Set()};
      byId('report-download').href=data.downloadUrl;
      closePreview();changeView('report');byId('report-view').removeAttribute('data-sources-closed');renderReport();
    }
    function closeReport() { if(view==='report') {reportView=undefined;changeView('chat');renderChat();} }
    function renderReport() {
      const state=reportView;if(!state)return;const report=state.data.report;
      const document=byId('report-document');document.replaceChildren(element('h2',report.title));
      if(report.subtitle)document.append(element('p',report.subtitle,'report-subtitle'));
      if(report.description)document.append(element('p',report.description));
      const tabs=byId('report-toc'),focused=tabs.contains(window.document.activeElement)?window.document.activeElement.dataset.reportSection:undefined;tabs.replaceChildren();
      for(const section of report.sections){const tab=button(section.title,()=>{state.section=section.id;renderReport();});tab.dataset.reportSection=section.id;tab.setAttribute('aria-current',String(section.id===state.section));tabs.append(tab);}tabs.append(button('来源',()=>byId('report-view').removeAttribute('data-sources-closed')));document.append(element('div',report.summary,'report-summary'));
      if(focused)tabs.querySelector('[data-report-section="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
      const section=report.sections.find(section=>section.id===state.section),content=element('section','','report-section');content.append(element('h3',section.title));
      if(section.chart){const chart=element('div','','report-chart');const fmt=value=>section.chart.unit+new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(value);
        for(const item of section.chart.items){const row=element('div','','report-bar-row'),track=element('div','','report-bar-track'),bar=element('div','','report-bar');bar.style.width=(item.value/section.chart.max*100)+'%';if(item.highlight)bar.setAttribute('data-highlight','');bar.append(element('span',fmt(item.value),'report-bar-value'));track.append(bar);row.append(element('span',item.label),track);chart.append(row);}const axis=element('div','','report-axis');for(const value of [0,section.chart.max/2,section.chart.max])axis.append(element('span',fmt(value)));chart.append(axis);content.append(chart);}
      if(section.chart?.note)content.append(element('p',section.chart.note));
      if(section.table){const wrap=element('div','','report-table-wrap');wrap.append(reportTable(section.table));content.append(wrap);}if(section.text)content.append(element('p',section.text));document.append(content);
      byId('report-source-section').textContent='对应：'+section.title;
      const list=byId('report-source-list');list.replaceChildren();
      for(const source of section.sources||[]){const file=state.data.sources.find(file=>file.index===source.artifact),row=element('div','','report-source'),text=element('span');row.dataset.sourceIndex=String(source.artifact);text.append(element('strong',file?.name||source.name),element('small',source.note||'与本报告同时交付的文件'));row.append(icon('file'),text);
        const tags=element('div','','report-source-tags'),status=element('span','','report-source-status');status.dataset.state=file?.state==='verified'?'verified':file?.name?'changed':'unavailable';status.textContent=({verified:'已核验',changed:'已变化',unavailable:'未提供'})[status.dataset.state];status.title=file?.state==='verified'?'交付文件与验收时一致；结论核验范围见下方说明。':'原文件未交付或已在交付后变化。';tags.append(status);
        if(state.readSources.has(source.artifact))tags.append(element('span','已读取','report-source-status report-source-read'));
        const open=button('查看原文',()=>openReportSource(state,source,file));open.disabled=file?.state!=='verified';row.append(tags,open);list.append(row);}
      if(!(section.sources||[]).length)list.append(element('p','本节未附来源文件。','status-text'));
      byId('report-scope-text').textContent='已核验表示交付文件与验收时一致，已读取表示在此处打开过原文；文件存在或已读取，不代表其中每项结论均已核实。';
      renderTitle();
    }
    async function openReportSource(state,source,file){
      const read=++sourceRead,dialog=byId('report-source-dialog'),content=byId('report-source-content');byId('report-source-title').textContent=file.name;content.replaceChildren(element('p','正在读取…'));dialog.showModal();
      try {const result=await api(taskPath(state.record.id)+'/files/'+file.index+'/preview',fileIdentity(file));if(read!==sourceRead||!dialog.open)return;
        if(result.kind==='text'||result.kind==='page'){rememberInspectorFile({id:state.record.id,file},'read');state.readSources.add(file.index);const tags=byId('report-source-list').querySelector('[data-source-index="'+file.index+'"] .report-source-tags');if(reportView===state&&tags&&!tags.querySelector('.report-source-read'))tags.append(element('span','已读取','report-source-status report-source-read'));}
        if(result.kind==='text')content.replaceChildren(element('pre',result.text));else if(result.kind==='page'){const frame=element('iframe');frame.title=file.name;frame.setAttribute('sandbox','allow-scripts');frame.src=result.url;content.replaceChildren(frame);}else content.replaceChildren(element('p','请使用本机应用查看此文件。'),button('打开原文件',async()=>{try{await api(taskPath(state.record.id)+'/files/'+file.index+'/open',fileIdentity(file));}catch(failure){content.append(element('p',failure.message));}}));
      }catch(failure){if(read===sourceRead&&dialog.open){if(failure.status===409)rememberInspectorFile({id:state.record.id,file},'changed');content.replaceChildren(element('p',failure.message));}}
    }
    byId('report-close-sources').append(icon('close'));byId('report-ask-icon').append(byId('send-icon').content.cloneNode(true));
    byId('report-close-sources').addEventListener('click',()=>byId('report-view').setAttribute('data-sources-closed',''));
    byId('report-source-close').addEventListener('click',()=>byId('report-source-dialog').close());
    byId('report-source-dialog').addEventListener('close',()=>{++sourceRead;});
    byId('report-ask').addEventListener('click',()=>{const title=reportView.data.report.sections.find(section=>section.id===reportView.section).title;closeReport();if(!field.value)field.value='关于报告中的“'+title+'”：';field.focus();});
    byId('report-back').addEventListener('click',closeReport);
    workspacePopover(byId('report-export-menu'));
    byId('report-download').addEventListener('click',()=>byId('report-export-menu').hidePopover());
    byId('report-print').addEventListener('click',()=>{byId('report-export-menu').hidePopover();window.print();});
`;
