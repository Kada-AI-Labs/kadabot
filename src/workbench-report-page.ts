export const reportViewStyle = String.raw`
  .report-view { min-height: 0; display: grid; grid-template-columns: minmax(0,1fr) 450px; gap: 30px; padding: 38px 20px 28px 36px; }
  .report-document { min-width: 0; overflow: auto; padding-right: 3px; }
  .report-document h2 { font-size: 36px; font-weight: 600; line-height: 1.3; margin-bottom: 10px; }
  .report-document > p { font-size: 19px; margin: 12px 0 20px; }
  .report-document > .report-subtitle { font-size: 17px; color: var(--muted); margin-bottom: 20px; }
  .report-tabs { display: flex; gap: 12px; border-bottom: 1px solid var(--line); padding-bottom: 12px; margin-bottom: 22px; flex-wrap: wrap; }
  .report-tabs button { font-size: 19px; padding: 5px 18px; border-radius: 11px; }
  .report-tabs button,.report-source button{font-weight:400;}
  .report-tabs button[aria-current=true] { background: var(--brand-selection); }
  .report-summary { background: #e2f8ee; padding: 10px 21px; border-radius: 12px; font-size: 22px; margin-bottom: 22px; }
  .report-section h3 { font-size: 27px; font-weight: 600; margin: 0 0 22px; }
  .report-section > p { font-size: 18px; white-space: pre-wrap; overflow-wrap: anywhere; margin: 14px 0; }
  .report-chart { margin: 10px 36px 16px 0; }
  .report-bar-row { display: grid; grid-template-columns: 35px minmax(0,1fr); align-items: center; gap: 12px; height: 39px; font-size: 18px; }
  .report-bar-track { height: 23px; position: relative; }
  .report-bar { background: #cdd4de; height: 100%; border-radius: 0 4px 4px 0; position: relative; }
  .report-bar[data-highlight] { background: linear-gradient(90deg,#9678dc,#8d6bd2); }
  .report-bar-value { position: absolute; left: calc(100% + 10px); top: -3px; white-space: nowrap; font-size: 18px; }
  .report-axis { display: flex; justify-content: space-between; margin-left: 47px; border-top: 1px solid #9fadc2; padding-top: 8px; font-size: 16px; }
  .report-table-wrap { overflow-x: auto; margin-top: 26px; border: 1px solid var(--line); border-radius: 12px; }
  .report-table { border-collapse: collapse; width: 100%; font-size: 18px; }
  .report-table th, .report-table td { padding: 9px 18px; border-bottom: 1px solid var(--line); text-align: start; }
  .report-table th { background: #eef2f8; font-weight: 500; }
  .report-table tr:last-child td { border-bottom: 0; }
  .report-sources { min-width: 0; overflow: auto; border: 1px solid var(--line); background: var(--surface); border-radius: 25px; box-shadow: var(--dialog-shadow); padding: 24px 25px; display: flex; flex-direction: column; }
  .report-source-head { display: flex; align-items: center; justify-content: space-between; }
  .report-source-head h2 { font-size: 28px; font-weight: 600; }
  #report-source-section { color: var(--muted); font-size: 18px; margin: 7px 0 16px; }
  .report-source { display: flex; align-items: center; gap: 14px; padding: 18px 0; border-bottom: 1px solid var(--line); }
  .report-source > svg { width: 34px; height: 34px; padding: 6px; background: var(--panel); border-radius: 9px; }
  .report-source > span { flex: 1; min-width: 0; }
  .report-source strong { font-size: 20px; font-weight: 500; display: block; overflow-wrap: anywhere; }
  .report-source small { display: block; font-size: 16px; color: var(--muted); margin-top: 3px; }
  .report-source button { border: 1px solid var(--control-line); border-radius: 10px; font-size: 16px; padding: 6px 12px; flex: none; }
  .report-scope { margin-top: 25px; }
  .report-scope h3 { font-size: 22px; margin: 0 0 10px; font-weight: 550; }
  .report-scope p { color: var(--muted); font-size: 17px; overflow-wrap: anywhere; }
  .report-question { margin-top: auto; padding-top: 25px; }
  .report-question button { display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--line); border-radius: 18px; width: 100%; padding: 13px 17px; box-shadow: 0 3px 6px #26394f0e; color: var(--muted); font-size: 17px; }
  .report-question .workspace-icon { width: 36px; height: 36px; padding: 8px; background: var(--primary); border-radius: 50%; color: white; }
  .report-view[data-sources-closed] { grid-template-columns: minmax(0,1fr); }
  .report-view[data-sources-closed] .report-sources { display: none; }
  .report-view[data-sources-closed] .report-document { max-width: 960px; width:100%; margin:auto; }
  #report-source-dialog { width:min(850px,calc(100vw - 28px)); padding:22px; }
  #report-source-content pre { white-space:pre-wrap; overflow-wrap:anywhere; font:16px/1.7 var(--ui-font); }
  #report-source-content iframe { display:block;width:100%;height:65vh;border:0; }
  .report-quick-summary { margin: 15px 25px; padding: 10px 18px; background:#e2f8ee; border-radius:12px; font-size:22px; }
  .report-quick-table { margin: 12px 25px; font-size:20px; width:calc(100% - 50px); border-collapse:collapse; }
  .report-quick-table th, .report-quick-table td { padding:11px 12px;border-bottom:1px solid var(--line);text-align:start; }
  .report-quick-table th {font-weight:450;color:var(--muted);}
  .preview-content p.report-quick-caption {margin:15px 25px;padding:0;color:var(--muted);font-size:18px;}
  .preview-content p.report-quick-meta {margin:20px 25px 24px;padding:0;color:var(--muted);font-size:15px;text-align:end;}
  .report-export-menu { position:fixed;inset:var(--report-menu-top,100px) var(--report-menu-right,70px) auto auto;margin:0;padding:6px;
    border:1px solid var(--line);border-radius:13px;background:var(--surface);box-shadow:var(--dialog-shadow);color:var(--ink); }
  .report-export-menu :is(button,a) {display:block;width:100%;padding:9px 15px;font-size:16px;text-align:start;border-radius:9px;text-decoration:none;}
  .report-export-menu { max-height: calc(100dvh - 32px); overflow: auto; overscroll-behavior: contain; }
  @media (hover: hover) { .report-export-menu :is(button,a):hover {background:var(--hover);} }
  @media print {
    body.workbench-desktop {display:block;padding:0;background:white;}
    .workbench-desktop .workspace-frame {display:block;height:auto;width:100%;margin:0;border:0;box-shadow:none;overflow:visible;}
    .workspace-sidebar,.toolbar,.report-sources,.report-export-menu {display:none!important;}
    .main,.report-view {display:block!important;height:auto;overflow:visible;}
    .report-view {padding:0;}
    .report-document {overflow:visible;padding:0;max-width:none!important;}
  }
  @media(max-width:1100px) { .report-view { grid-template-columns:minmax(0,1fr) 330px;gap:20px;padding:25px 20px; } .report-sources{padding:20px 16px;} .report-document h2{font-size:29px;} }
  @media(max-width:800px) { .report-view { display:block;overflow:auto;padding:22px 16px; } .report-document{overflow:visible;} .report-sources{margin-top:25px;} .report-chart{margin-right:55px;} .report-source strong{font-size:17px;} .report-document h2{font-size:26px;} .report-bar-value{font-size:15px;} .report-quick-summary{font-size:17px;margin:10px 18px;} .report-quick-table{font-size:15px;margin:10px 15px;width:calc(100% - 30px);} }
`;

export const reportViewMarkup = String.raw`
  <section id="report-view" class="report-view" hidden aria-label="报告阅读"><article id="report-document" class="report-document"></article>
    <aside class="report-sources" aria-label="本节来源"><div class="report-source-head"><h2>本节来源</h2><button class="workspace-icon-button" id="report-close-sources" type="button" aria-label="关闭来源"></button></div><p id="report-source-section"></p><div id="report-source-list"></div>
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
      record.report=data;
    }
    function openReport(record,data) {
      reportView={record,data,section:data.report.sections[0].id};
      byId('report-download').href=data.downloadUrl;
      closePreview();changeView('report');byId('report-view').removeAttribute('data-sources-closed');renderReport();
    }
    function closeReport() { if(view==='report') {reportView=undefined;changeView('chat');renderChat();} }
    function renderReport() {
      const state=reportView;if(!state)return;const report=state.data.report;
      const document=byId('report-document');document.replaceChildren(element('h2',report.title));
      if(report.subtitle)document.append(element('p',report.subtitle,'report-subtitle'));
      if(report.description)document.append(element('p',report.description));
      const tabs=element('nav','','report-tabs');tabs.setAttribute('aria-label','报告章节');
      for(const section of report.sections){const tab=button(section.title,()=>{state.section=section.id;renderReport();});tab.setAttribute('aria-current',String(section.id===state.section));tabs.append(tab);}tabs.append(button('来源',()=>byId('report-view').removeAttribute('data-sources-closed')));document.append(tabs,element('div',report.summary,'report-summary'));
      const section=report.sections.find(section=>section.id===state.section),content=element('section','','report-section');content.append(element('h3',section.title));
      if(section.chart){const chart=element('div','','report-chart');const fmt=value=>section.chart.unit+new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(value);
        for(const item of section.chart.items){const row=element('div','','report-bar-row'),track=element('div','','report-bar-track'),bar=element('div','','report-bar');bar.style.width=(item.value/section.chart.max*100)+'%';if(item.highlight)bar.setAttribute('data-highlight','');bar.append(element('span',fmt(item.value),'report-bar-value'));track.append(bar);row.append(element('span',item.label),track);chart.append(row);}const axis=element('div','','report-axis');for(const value of [0,section.chart.max/2,section.chart.max])axis.append(element('span',fmt(value)));chart.append(axis);content.append(chart);}
      if(section.chart?.note)content.append(element('p',section.chart.note));
      if(section.table){const wrap=element('div','','report-table-wrap');wrap.append(reportTable(section.table));content.append(wrap);}if(section.text)content.append(element('p',section.text));document.append(content);
      byId('report-source-section').textContent='对应：'+section.title;
      const list=byId('report-source-list');list.replaceChildren();
      for(const source of section.sources||[]){const file=state.data.sources.find(file=>file.index===source.artifact),row=element('div','','report-source'),text=element('span');text.append(element('strong',file?.name||source.name),element('small',source.note||'与本报告同时交付的文件'));row.append(icon('file'),text);
        const open=button('查看原文',()=>openReportSource(state,source,file));open.disabled=file?.state!=='verified';if(open.disabled)text.append(element('small','原文件未交付或已变化'));row.append(open);list.append(row);}
      if(!(section.sources||[]).length)list.append(element('p','本节未附来源文件。','status-text'));
      byId('report-scope-text').textContent=section.text||'来源与该节关联；文件已交付不代表其中每项结论均已核实。';
      renderTitle();
    }
    async function openReportSource(state,source,file){
      const read=++sourceRead,dialog=byId('report-source-dialog'),content=byId('report-source-content');byId('report-source-title').textContent=file.name;content.replaceChildren(element('p','正在读取…'));dialog.showModal();
      try {const result=await api(taskPath(state.record.id)+'/files/'+file.index+'/preview',fileIdentity(file));if(read!==sourceRead||!dialog.open)return;
        if(result.kind==='text')content.replaceChildren(element('pre',result.text));else if(result.kind==='page'){const frame=element('iframe');frame.title=file.name;frame.setAttribute('sandbox','allow-scripts');frame.src=result.url;content.replaceChildren(frame);}else content.replaceChildren(element('p','请使用本机应用查看此文件。'),button('打开原文件',async()=>{try{await api(taskPath(state.record.id)+'/files/'+file.index+'/open',fileIdentity(file));}catch(failure){content.append(element('p',failure.message));}}));
      }catch(failure){if(read===sourceRead&&dialog.open)content.replaceChildren(element('p',failure.message));}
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
