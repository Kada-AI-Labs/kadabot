export const workbenchPreviewScript = String.raw`
    const previewPath = record => taskPath(record.id) + '/files/' + record.file.index;
    const fileIdentity = ({ sha256, deliveryId }) => ({ sha256, deliveryId });
    async function showPreview(id, file, anchor) {
      if (quicklook.open) closePreview();
      const record = { id, file, anchor, loading: false };
      preview = record;
      byId('preview-name').textContent = (file.deliveryId ? '历史交付 · ' : '') + file.name;
      byId('open-file').setAttribute('aria-label','打开交付文件');
      byId('open-file-label').textContent = '打开文件';
      openInspector('preview');
      await loadPreview(record);
    }
    async function loadPreview(record) {
      if (preview !== record || !quicklook.open || record.loading) return;
      record.loading = true;
      const file = record.file, content = byId('preview-content'), history = byId('preview-history');
      byId('open-file').disabled = true; history.hidden = true;
      content.setAttribute('aria-busy', 'true');
      content.replaceChildren(element('p', '正在读取交付…'));
      try {
        const result = await api(previewPath(record) + '/preview', fileIdentity(file));
        if (preview !== record || !quicklook.open) return;
        if(result.kind==='report')reportQuicklook(record,result);
        else if (result.kind === 'page') {
          const frame = element('iframe'); frame.title = '交付页面';
          frame.setAttribute('sandbox', 'allow-scripts'); frame.referrerPolicy = 'no-referrer';
          frame.src = result.url; content.replaceChildren(frame); record.openUrl = result.openUrl;
        } else if (result.kind === 'text') content.replaceChildren(element('pre', result.text));
        else content.replaceChildren(element('p', '使用本机应用打开此交付。'));
        if (file.deliveryId) {
          history.replaceChildren(icon('verified'), deliveryTime(file.completedAt), ' · 已验证'); history.hidden = false;
        }
        if (['report', 'page', 'text'].includes(result.kind)) rememberInspectorFile(record, 'read');
        byId('open-file').disabled = false;
      } catch (failure) {
        if (preview !== record || !quicklook.open) return;
        if (failure.status === 409) rememberInspectorFile(record, 'changed');
        const message = failure.status === 409 ? '文件已在验收后变化，请回到原会话核对交付。'
          : failure.status === 401 ? '工作台连接已失效，请从 Kada 重新打开。' : '暂时无法读取预览，请重新打开此交付。原交付文件和任务记录保留。';
        const notice = element('p', message); notice.setAttribute('role', 'alert');
        const retry = button('重新打开文件', () => loadPreview(record));
        const detail = element('details'); detail.append(element('summary', '错误详情'), element('pre', failure.message));
        content.replaceChildren(notice, retry, detail);
      } finally {
        record.loading = false;
        if (preview === record) content.removeAttribute('aria-busy');
      }
    }
`;
