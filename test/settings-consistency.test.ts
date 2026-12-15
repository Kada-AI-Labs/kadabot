import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { settingsFrameStyle } from '../src/settings-frame.js';
import { masterDetailSurface, resourceListSurface, settingsEmptyCard, settingsFormGroup, settingsLinkRow, settingsPageHeader, settingsSwitchRow } from '../src/settings-components.js';
import { projectMcpPage } from '../src/project-mcp-page.js';
import { skillsCatalogPage } from '../src/skills-catalog-page.js';
import { assistantTeamsPage } from '../src/assistant-teams-page.js';
import { browserLoginsDocument } from '../src/browser-logins-page.js';
import { savedPagesPage } from '../src/saved-pages-page.js';
import { templateInstallDocument } from '../src/template-install-page.js';
import { mcpConnectionsPage } from '../src/mcp-connections-page.js';
import { teachingPage } from '../src/teaching-page.js';
import { projectAssistantsPage } from '../src/project-assistants-page.js';
import { computerWorkDocument } from '../src/computer-work-page.js';
import { organizationDocument } from '../src/organization-page.js';
import { projectModelPage } from '../src/project-model-page.js';
import { modelLoginPage } from '../src/model-login-page.js';
import { dailyBudgetPage } from '../src/daily-budget-page.js';
import { memoryManagementPage } from '../src/memory-management-page.js';
import { channelsHubPage } from '../src/channels-hub-page.js';
import { gmailWatchDocument } from '../src/gmail-watch-page.js';
import { calendarWatchDocument } from '../src/calendar-watch-page.js';
import { subscriptionDocument } from '../src/subscription-page.js';

const sourceDirectory = new URL('../src/', import.meta.url);
const pageAndStyleNames = (await readdir(sourceDirectory)).filter(name => /-(?:page|style)\.ts$/.test(name));
const accessPageNames = ['cloud-computers-access.ts', 'voice-call-access.ts'];
const documentAndStyleNames = [...pageAndStyleNames, ...accessPageNames];
const sourceFiles = await Promise.all([
  ...documentAndStyleNames,
  'workspace-settings.ts', 'settings-frame.ts', 'settings-components.ts', 'web-theme.ts', 'web-typography.ts',
].map(async name => ({ name, source: await readFile(new URL(name, sourceDirectory), 'utf8') })));
const sources = new Map(sourceFiles.map(file => [file.name, file.source]));
const exemplars = [
  { name: 'project-mcp-page.ts', html: projectMcpPage, builders: ['settingsFormGroup', 'settingsSwitchRow', 'settingsLinkRow'] },
  { name: 'skills-catalog-page.ts', html: skillsCatalogPage, builders: ['resourceListSurface'] },
  { name: 'assistant-teams-page.ts', html: assistantTeamsPage, builders: ['masterDetailSurface', 'settingsEmptyCard'] },
];
const batchOne = [
  { name: 'browser-logins-page.ts', html: browserLoginsDocument('settings-contract'), builders: ['resourceListSurface', 'settingsFormGroup', 'settingsEmptyCard'] },
  { name: 'saved-pages-page.ts', html: savedPagesPage, builders: ['masterDetailSurface', 'settingsEmptyCard'] },
  { name: 'template-install-page.ts', html: templateInstallDocument(true, 'settings-contract'), builders: ['masterDetailSurface', 'settingsEmptyCard'] },
  { name: 'mcp-connections-page.ts', html: mcpConnectionsPage, builders: ['resourceListSurface', 'settingsFormGroup', 'settingsEmptyCard'] },
  { name: 'teaching-page.ts', html: teachingPage('settings-contract'), builders: ['masterDetailSurface', 'settingsEmptyCard'] },
  { name: 'project-assistants-page.ts', html: projectAssistantsPage, builders: ['masterDetailSurface', 'settingsEmptyCard'] },
  { name: 'computer-work-page.ts', html: computerWorkDocument('settings-contract'), builders: ['masterDetailSurface', 'settingsEmptyCard'] },
  { name: 'organization-page.ts', html: organizationDocument(true, 'settings-contract'), builders: ['masterDetailSurface', 'settingsEmptyCard'] },
];
const migratedPages = [...exemplars, ...batchOne];
const batchTwo = [
  {
    name: 'project-model-page.ts', html: projectModelPage, builders: ['settingsFormGroup', 'resourceListSurface'],
    ids: ['model-back', 'project', 'settings', 'active-model-hero', 'active-model-icon', 'selected', 'active-model-dot', 'active-model-provider', 'check', 'model-search', 'model-shortcut', 'model', 'model-search-status', 'model-filters', 'model-list', 'model-empty', 'model-option', 'model-hint', 'model-actions', 'reset', 'save', 'status'],
  },
  {
    name: 'model-login-page.ts', html: modelLoginPage('settings-contract'), builders: ['settingsFormGroup'],
    ids: ['login-ready-copy', 'begin', 'panel', 'provider', 'way', 'login-vendors', 'login-vendor', 'login-empty', 'login-auth', 'login-ways', 'login-replace', 'replace', 'start', 'cancel', 'done', 'events', 'question', 'prompt', 'answer', 'choices', 'status'],
  },
  {
    name: 'daily-budget-page.ts', html: dailyBudgetPage, builders: ['settingsFormGroup', 'settingsSwitchRow'],
    ids: ['budget-back', 'budget-load-error', 'budget-content', 'budget-used', 'budget-limit', 'budget-indicator', 'budget-dot', 'budget-state', 'budget-progress', 'budget-remaining', 'budget-tokens', 'budget-reset', 'budget-rules-title', 'form', 'budget-fields', 'budget-auto-pause', 'budget-pause-help', 'budget-limit-help', 'budget-currency', 'limit', 'budget-presets', 'zone', 'save', 'status', 'budget-save', 'budget-pricing'],
  },
  {
    name: 'memory-management-page.ts', html: memoryManagementPage, builders: ['settingsFormGroup', 'resourceListSurface'],
    ids: ['workspace', 'memory-title', 'add-memory', 'memory-rules-title', 'capture-label', 'capture-description', 'capture', 'review-label', 'review-description', 'review', 'memory-count', 'memory-scope-count', 'pending-kpi', 'pending-count', 'saved-filter', 'saved-badge', 'pending-filter', 'pending-badge', 'saved-panel', 'memory-toolbar', 'search', 'results', 'facts', 'pending-panel', 'pending-note', 'status'],
  },
  {
    name: 'channels-hub-page.ts', html: channelsHubPage, builders: ['settingsFormGroup', 'settingsLinkRow'],
    ids: ['workspace', 'channel-overview', 'channel-count', 'device-count', 'mobile-count', 'status', 'groups', 'im-tab', 'mobile-tab', 'devices-tab', 'devices-tab-count', 'im-filters', 'im-panel', 'mobile-panel', 'devices-panel'],
  },
  {
    name: 'gmail-watch-page.ts', html: gmailWatchDocument('settings-contract'), builders: ['settingsFormGroup', 'resourceListSurface', 'settingsEmptyCard'],
    ids: ['project', 'watch-dot', 'watch-overview', 'rule', 'new', 'active-count', 'source-count', 'scheduled-count', 'notice', 'pending', 'source-title', 'source-accounts', 'profiles', 'watch-directory-title', 'watch-filters', 'watches', 'watch-list-empty', 'detail'],
  },
  {
    name: 'calendar-watch-page.ts', html: calendarWatchDocument('settings-contract'), builders: ['settingsFormGroup', 'resourceListSurface', 'settingsEmptyCard'],
    ids: ['project', 'watch-dot', 'watch-overview', 'rule', 'new', 'active-count', 'source-count', 'scheduled-count', 'notice', 'pending', 'source-title', 'source-preview', 'profiles', 'watch-directory-title', 'watch-filters', 'watches', 'watch-list-empty', 'detail'],
  },
  {
    name: 'subscription-page.ts', html: subscriptionDocument('settings-contract'), builders: ['settingsFormGroup', 'resourceListSurface', 'settingsEmptyCard'],
    ids: ['project', 'rule', 'new', 'active-count', 'scheduled-count', 'attention-count', 'notice', 'pending', 'provider-title', 'provider', 'inventory', 'sync-toggle', 'sync', 'sync-confirm', 'subscription-directory-title', 'subscription-filters', 'subscriptions', 'detail'],
  },
  {
    name: 'cloud-computers-access.ts', builders: ['settingsFormGroup', 'settingsLinkRow', 'settingsEmptyCard'],
    ids: ['project', 'notice', 'resources', 'cloud-action-title', 'form', 'fields', 'provider', 'action', 'ttl-label', 'ttl', 'preview', 'preview-body', 'apply', 'operations', 'recovery-panel', 'recovery-form', 'recovery-fields', 'recovery-provider', 'recovery-kind', 'recovery-operation-label', 'recovery-operation', 'recovery-machine-label', 'recovery-machine', 'recovery-unproved-label', 'recovery-unproved', 'recovery-release-label', 'recovery-release', 'recovery-reason-label', 'recovery-reason', 'recovery-inventory', 'recovery-preview', 'recovery-inventory-body', 'recovery-preview-body', 'recovery-apply', 'recovery-records'],
  },
  {
    name: 'voice-call-access.ts', builders: ['settingsFormGroup', 'resourceListSurface'],
    ids: ['voice-target', 'voice-status', 'voice-target-settings', 'voice-member', 'voice-cost', 'voice-duration', 'voice-tokens', 'voice-scope', 'voice-members', 'voice-start', 'voice-end', 'voice-mute', 'voice-interrupt', 'voice-lines'],
  },
];

// The computer control and voice documents belong to one Settings entry.
const direction02Pages = [
  { name:'应用与工具', files:['project-mcp-page.ts'] },
  { name:'项目模型', files:['project-model-page.ts'] },
  { name:'模型账号登录', files:['model-login-page.ts'] },
  { name:'每日预算', files:['daily-budget-page.ts'] },
  { name:'消息渠道与设备', files:['channels-hub-page.ts'] },
  { name:'长期记忆', files:['memory-management-page.ts'] },
  { name:'Gmail 邮箱事件', files:['gmail-watch-page.ts'] },
  { name:'日历推送', files:['calendar-watch-page.ts'] },
  { name:'应用事件', files:['subscription-page.ts'] },
  { name:'电脑与云电脑', files:['cloud-computers-access.ts','voice-call-access.ts'] },
  { name:'技能目录', files:['skills-catalog-page.ts'] },
  { name:'MCP 连接', files:['mcp-connections-page.ts'] },
  { name:'网页登录资料', files:['browser-logins-page.ts'] },
  { name:'我的助手', files:['project-assistants-page.ts'] },
  { name:'团队', files:['assistant-teams-page.ts'] },
  { name:'保存的页面', files:['saved-pages-page.ts'] },
  { name:'模板与方法', files:['template-install-page.ts'] },
  { name:'示范教助手', files:['teaching-page.ts'] },
  { name:'跨电脑派工', files:['computer-work-page.ts'] },
  { name:'组织与权限', files:['organization-page.ts'] },
];

// Follow interpolated style imports so savedPagesStyle and future bundles obey the same contract.
function includedStyles(name: string, files = new Set<string>(), bundles = new Set<string>()) {
  if (files.has(name)) return { files, bundles };
  const source = sources.get(name);
  assert.ok(source !== undefined, 'Missing source for ' + name);
  files.add(name);
  const interpolations = new Set([...localCss({ name, source }).matchAll(/\$\{\s*([\w$]+)\s*\}/g)].map(match => match[1]));
  for (const match of source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/([^'"]+)\.js['"]/g)) {
    const [, bindings = '', module = ''] = match;
    const dependency = module + '.ts';
    if (!sources.has(dependency)) continue;
    for (const binding of bindings.split(',')) {
      const [exported, local = exported] = binding.trim().split(/\s+as\s+/);
      if (!interpolations.has(local)) continue;
      bundles.add(dependency + ':' + exported);
      includedStyles(dependency, files, bundles);
    }
  }
  return { files, bundles };
}

const pageFiles = sourceFiles.filter(file => file.name.endsWith('-page.ts') || accessPageNames.includes(file.name));
const settingsPages = pageFiles.filter(file => /workspace-settings|settingsFrameStyle/.test(file.source)
  || includedStyles(file.name).files.has('workspace-settings.ts'));
const settingsSourceNames = new Set(settingsPages.flatMap(file => [...includedStyles(file.name).files]));
const settingsFiles = sourceFiles.filter(file => documentAndStyleNames.includes(file.name)
  && (settingsSourceNames.has(file.name) || /workspace-settings|settingsFrameStyle/.test(file.source)));

function localCss(file: { name: string; source: string }) {
  const embeddedStyle = file.name.endsWith('-access.ts')
    ? /const pageStyle\s*=\s*String\.raw`([\s\S]*?)`/.exec(file.source)?.[1] ?? '' : '';
  const css = /-(?:page|access)\.ts$/.test(file.name)
    ? [...file.source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n') : file.source;
  const inline = [...file.source.matchAll(/\bstyle\s*=\s*(['"])(.*?)\1/g)].map(match => '* {' + match[2] + '}').join('\n');
  return (css + '\n' + embeddedStyle + '\n' + inline).replace(/\/\*[\s\S]*?\*\//g, '');
}

function cssRules(css: string) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(match => {
    const [, selector = '', declarations = ''] = match;
    return { selector: selector.trim(), declarations };
  });
}

test('workspace settings pages include the shared frame and typography through their style bundles', () => {
  const workspacePages = pageFiles.filter(file => /class\s*=\s*['"][^'"]*\bworkspace-settings\b/.test(file.source));
  assert.ok(workspacePages.length > 0, 'No workspace settings pages were discovered');
  assert.ok(includedStyles('workspace-settings.ts').bundles.has('settings-frame.ts:settingsFrameStyle'), 'workspaceSettingsStyle must bundle settingsFrameStyle');
  assert.ok(includedStyles('web-theme.ts').bundles.has('web-typography.ts:webTypography'), 'kadaWebTheme must bundle webTypography');
  for (const file of workspacePages) {
    const included = includedStyles(file.name).bundles;
    assert.ok(included.has('workspace-settings.ts:workspaceSettingsStyle'), file.name + ' must include workspaceSettingsStyle');
    assert.ok(included.has('web-theme.ts:kadaWebTheme'), file.name + ' must include kadaWebTheme');
  }
});

test('exemplars and batch one assemble shared HTML components without dashboard summary strips', () => {
  assert.equal(migratedPages.length, 11);
  for (const page of migratedPages) {
    const source = sources.get(page.name);
    assert.ok(source !== undefined);
    const imported = /import\s*\{([^}]+)\}\s*from\s*['"]\.\/settings-components\.js['"]/.exec(source)?.[1];
    assert.ok(imported, page.name + ' must import settings-components');
    for (const builder of ['settingsPageHeader', ...page.builders]) {
      assert.match(imported, new RegExp('\\b' + builder + '\\b'), page.name + ' must import ' + builder);
      assert.match(source, new RegExp('\\b' + builder + '\\s*\\('), page.name + ' must call ' + builder);
    }
    assert.match(page.html, /<header class="settings-page-head"/);
    assert.doesNotMatch(page.html, /class\s*=\s*['"][^'"]*\bsettings-kpis\b/,
      page.name + ' must enter its task directly');
  }
  assert.match(projectMcpPage, /<section class="settings-group" id="settings"/);
  assert.match(projectMcpPage, /<section class="settings-group" id="app-bindings"/);
  assert.doesNotMatch(projectMcpPage, /class="scope-nav"|id="(?:scope-link|bindings-link)"/);
  assert.match(projectMcpPage, /id="mcp-overview" class="settings-form-stack" hidden>/);
  assert.match(skillsCatalogPage, /<section class="settings-resource-list"/);
  assert.equal([...skillsCatalogPage.matchAll(/class="settings-resource-toolbar"/g)].length, 1);
  assert.match(skillsCatalogPage, /id="status-filter"/);
  assert.match(skillsCatalogPage, /id="skills-issues"[^>]*hidden/);
  assert.match(assistantTeamsPage, /class="settings-master-detail" id="team-master-detail" data-empty="true"/);
  for (const id of ['intro', 'member-panel', 'current-members', 'topology-links', 'work-tab', 'flow-tab', 'editor', 'workflow-editor']) {
    assert.equal([...assistantTeamsPage.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1, 'Team markup must retain ' + id);
  }
  assert.doesNotMatch(assistantTeamsPage, /topology-title/);
});

test('batch one object libraries start with one shared empty entry and retain their creation and detail targets', () => {
  const libraries = [
    { name: 'saved-pages-page.ts', surface: 'pages-master-detail', entry: 'pages-entry-save', targets: ['catalog', 'detail', 'empty', 'import-form', 'import-open', 'empty-save'] },
    { name: 'template-install-page.ts', surface: 'template-master-detail', targets: ['catalog', 'detail', 'template-empty', 'template-search', 'template-filter'] },
    { name: 'teaching-page.ts', surface: 'teaching-master-detail', entry: 'teaching-empty-new', targets: ['create', 'recording', 'screen', 'drafts', 'draft-list', 'draft-detail', 'draft-filters'] },
    { name: 'project-assistants-page.ts', surface: 'assistant-master-detail', entry: 'assistant-empty-new', targets: ['settings', 'role-choices', 'assistant-details', 'assistant-empty', 'editor', 'fields', 'new-role', 'save'] },
    { name: 'computer-work-page.ts', surface: 'computer-work-master-detail', entry: 'computer-work-empty-compose', targets: ['jobs', 'detail', 'compose', 'connections', 'cloud'] },
    { name: 'organization-page.ts', surface: 'organization-master-detail', entry: 'organization-empty-create', targets: ['directory', 'detail', 'create', 'pending', 'invitations'] },
  ];
  for (const library of libraries) {
    const page = batchOne.find(page => page.name === library.name);
    assert.ok(page);
    assert.match(page.html, new RegExp('class="settings-master-detail" id="' + library.surface + '" data-empty="true"'));
    assert.match(page.html, /<div class="settings-master-empty"><section class="settings-empty settings-empty-card/);
    const ids = [library.surface, ...library.targets, ...(library.entry ? [library.entry] : [])];
    for (const id of ids) assert.equal([...page.html.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1, library.name + ' must retain one ' + id);
    const source = sources.get(page.name);
    assert.ok(source !== undefined);
    assert.match(source, /\.dataset\.empty\s*=/, page.name + ' must update its shared empty state with the original page lifecycle');
  }
});

test('batch two settings forms use shared builders and preserve their page and access document targets', () => {
  assert.equal(batchTwo.length, 10);
  assert.equal(batchTwo.filter(page => page.name.endsWith('-page.ts')).length, 8);
  assert.equal(batchTwo.filter(page => page.name.endsWith('-access.ts')).length, 2);
  for (const page of batchTwo) {
    const source = sources.get(page.name);
    assert.ok(source !== undefined);
    const imported = /import\s*\{([^}]+)\}\s*from\s*['"]\.\/settings-components\.js['"]/.exec(source)?.[1];
    assert.ok(imported, page.name + ' must import settings-components');
    for (const builder of ['settingsPageHeader', ...page.builders]) {
      assert.match(imported, new RegExp('\\b' + builder + '\\b'), page.name + ' must import ' + builder);
      assert.match(source, new RegExp('\\b' + builder + '\\s*\\('), page.name + ' must call ' + builder);
    }
    const html = 'html' in page ? page.html : undefined;
    const markup = html ?? source;
    assert.match(markup, /class="settings-form-stack"|class="[^"]*\bsettings-form-stack\b/);
    assert.doesNotMatch(markup, /class\s*=\s*['"][^'"]*\bsettings-kpis\b/, page.name + ' must not render a summary strip');
    const ids = html === undefined
      ? [...source.matchAll(/\bid="([\w-]+)"|\b(?:id|titleId)\s*:\s*['"]([\w-]+)['"]/g)].map(match => match[1] ?? match[2])
      : [...html.matchAll(/\bid="([\w-]+)"/g)].map(match => match[1]);
    for (const id of page.ids) assert.equal(ids.filter(value => value === id).length, 1, page.name + ' must retain one ' + id);
    if (html !== undefined) {
      assert.match(html, /<header class="settings-page-head"/);
      const visibleCopy = html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, '');
      assert.doesNotMatch(visibleCopy, /修订|原回执|UUID|本机发现|主人批准|内置/, page.name + ' must use human copy');
    }
    const css = localCss({ name: page.name, source });
    const declarations = cssRules(css).map(rule => rule.declarations).join('\n');
    assert.doesNotMatch(declarations, /#[\da-f]{3,8}\b|rgba?\(/i, page.name + ' must use theme color tokens');
    assert.doesNotMatch(declarations, /\bfont-size\s*:\s*[\d.]+px\b/i, page.name + ' must use typography tokens');
    for (const toggle of source.matchAll(/<button\b[^>]*\bid="settings-nav-toggle"[^>]*>/g)) {
      assert.match(toggle[0], /\bhidden\b/, page.name + ' must hide the desktop directory button');
    }
  }
});

test('batch two keeps clean save states quiet and pending memory hints conditional', () => {
  assert.match(dailyBudgetPage, /id="save"[^>]*hidden/);
  assert.match(dailyBudgetPage, /id="budget-save"[^>]*hidden/);
  assert.match(projectModelPage, /id="model-actions"[^>]*hidden/);
  assert.match(memoryManagementPage, /pendingBadge\.hidden = pending\.length === 0/);
  assert.match(memoryManagementPage, /field\('pending-note'\)\.hidden = pending\.length === 0/);
  for (const page of batchTwo.filter(page => accessPageNames.includes(page.name))) {
    const source = sources.get(page.name);
    assert.ok(source !== undefined);
    assert.match(source, /'Content-Security-Policy'/);
    assert.ok(source.includes("script-src 'nonce-${nonce}'"), page.name + ' must retain nonce-based scripts');
    assert.match(source, /'Cache-Control':'no-store'/);
    assert.match(source, /'Referrer-Policy':'no-referrer'/);
    assert.match(source, /'X-Content-Type-Options':'nosniff'/);
  }
  const voice = sources.get('voice-call-access.ts');
  assert.ok(voice !== undefined);
  assert.match(voice, /'Permissions-Policy':'microphone=\(self\), camera=\(\), geolocation=\(\)'/);
  assert.match(voice, /src="\/voice-call\/script\.js"/);
});

test('Direction 02 covers all 20 Settings entries and keeps page CSS on semantic color and typography tokens', () => {
  assert.equal(direction02Pages.length,20);
  const names = direction02Pages.flatMap(page => page.files);
  assert.equal(new Set(names).size,21);
  assert.deepEqual(new Set(names),new Set([...migratedPages,...batchTwo].map(page => page.name)));
  for (const name of [...names,'saved-pages-style.ts','settings-frame.ts','workspace-settings.ts','product-ui-style.ts']) {
    const source = sources.get(name);
    assert.ok(source !== undefined,'Missing Direction 02 source: ' + name);
    const rules = cssRules(localCss({ name,source }));
    const declarations = rules.map(rule => rule.declarations).join('\n');
    assert.doesNotMatch(declarations,/#[\da-f]{3,8}\b|rgba?\(|hsla?\(/i,name + ' must consume theme colors');
    assert.doesNotMatch(declarations,/\bfont-size\s*:\s*[\d.]+px\b|\bfont\s*:[^;{}]*\b[\d.]+px\b/i,name + ' must consume typography roles');
    for (const rule of rules.filter(rule => /(?:button|a)\.primary\b/.test(rule.selector))) {
      assert.doesNotMatch(rule.declarations,/border-radius\s*:\s*(?:999px|var\(--settings-radius-pill\))/,
        name + ' must keep primary actions compact');
    }
  }
});

test('shared HTML builders own semantic structures and escape text and attribute values', () => {
  const header = settingsPageHeader({ title: '<工具>', titleId: 'tools"title', subtitle: '项目 & 全局', subtitleId: 'tools"subtitle', actions: '<button type="button">管理</button>' });
  assert.match(header, /<header class="settings-page-head">/);
  assert.match(header, /<h2 id="tools&quot;title">&lt;工具&gt;<\/h2>/);
  assert.match(header, /项目 &amp; 全局/);
  assert.match(header, /<p class="settings-subtitle" id="tools&quot;subtitle">/);
  const row = settingsSwitchRow({ id: 'inherit', label: '继承 <工具>', description: '开启 & 沿用', checked: true });
  const group = settingsFormGroup({ id: 'tools', title: '工具范围', meta: '<span>全部</span>', body: row, footer: '<span>保存后生效</span>', footnote: '<权限> & 项目' });
  assert.match(group, /<section class="settings-group" id="tools" aria-labelledby="tools-title">/);
  assert.match(group, /<div class="settings-group-head"><h3 id="tools-title">工具范围<\/h3><span class="settings-group-meta">/);
  assert.match(group, /<div class="settings-group-surface"><label class="settings-form-row c1-row"/);
  assert.match(group, /<input type="checkbox" role="switch" id="inherit"[^>]*aria-describedby="inherit-description"[^>]* checked>/);
  assert.match(group, /<small id="inherit-description">开启 &amp; 沿用<\/small>/);
  assert.match(group, /<div class="settings-group-footer">/);
  assert.match(group, /<div class="settings-group-footer"><span>保存后生效<\/span><\/div><\/div>\s*<p class="settings-group-footnote">&lt;权限&gt; &amp; 项目<\/p>/);
  assert.doesNotMatch(settingsFormGroup({ body: row }), /settings-group-footnote/);
  const resources = resourceListSurface({ toolbar: '<input type="search" aria-label="搜索">', body: '<div id="items"></div>' });
  assert.match(resources, /<div class="settings-resource-surface"><div class="settings-resource-toolbar">/);
  const emptyState = settingsEmptyCard({ title: '还没有团队', description: '创建团队后开始协作。', icon: '<svg aria-hidden="true"></svg>', actions: '<button class="primary" type="button">新建团队</button>' });
  assert.match(emptyState, /<section class="settings-empty settings-empty-card">/);
  assert.match(emptyState, /<span class="settings-empty-icon" aria-hidden="true"><svg/);
  for (const empty of [true, false]) {
    const split = masterDetailSurface({ empty, listLabel: '团队列表', list: '<ul></ul>', detail: '<article></article>', emptyState });
    assert.match(split, new RegExp('data-empty="' + empty + '"'));
    assert.match(split, /<div class="settings-split">/);
    assert.match(split, /<aside class="settings-list" aria-label="团队列表">/);
    assert.match(split, /<div class="settings-detail">/);
    assert.match(split, /<div class="settings-master-empty"><section class="settings-empty settings-empty-card">/);
    assert.doesNotMatch(split, /settings-kpis|role="tablist"|style=|<script\b|\bonclick=/);
  }
});

test('settings link rows share flat button and disclosure structures with escaped plain values', () => {
  for (const tag of ['button', 'summary', 'div'] as const) {
    const row = settingsLinkRow({
      tag, id: 'row"id', className: 'custom"class', label: '<连接> & 应用',
      value: '管理 <连接>', valueId: 'value"id', disabled: true,
      icon: '<svg data-icon="link"></svg>', chevron: '<svg data-icon="forward"></svg>',
    });
    assert.match(row, new RegExp('^<' + tag + '\\b'));
    assert.match(row, /id="row&quot;id" class="settings-link-row c1-row custom&quot;class"/);
    assert.match(row, /<span class="settings-row-icon" aria-hidden="true"><svg data-icon="link"><\/svg><\/span>/);
    assert.match(row, /<strong>&lt;连接&gt; &amp; 应用<\/strong>/);
    assert.match(row, /<span id="value&quot;id" class="settings-row-value">管理 &lt;连接&gt;<\/span>/);
    assert.match(row, /<span class="settings-row-chevron" aria-hidden="true"><svg data-icon="forward"><\/svg><\/span>/);
    if (tag === 'button') assert.match(row, /^<button type="button"[^>]* disabled>/);
    else {
      assert.match(row, / aria-disabled="true">/);
      assert.doesNotMatch(row, / type="button"/);
    }
    assert.doesNotMatch(row, /<small\b|settings-badge|c1-dot/);
  }
  const plain = settingsLinkRow({ label: 'MCP 连接', description: '项目 & 工具' });
  assert.match(plain, /^<button type="button" class="settings-link-row c1-row">/);
  assert.match(plain, /<small>项目 &amp; 工具<\/small>/);
  assert.match(plain, /class="settings-row-chevron" aria-hidden="true">&gt;<\/span>/);
  assert.doesNotMatch(plain, /settings-row-icon|settings-row-value| disabled/);
  const rich = settingsLinkRow({ tag: 'div', label: '状态', valueHtml: '<em>已连接</em>' });
  assert.match(rich, /<span class="settings-row-value"><em>已连接<\/em><\/span>/);
});

test('project tools place connection actions in groups and keep idle controls and binding values quiet', () => {
  const header = projectMcpPage.match(/<header class="settings-page-head"[^>]*>[\s\S]*?<\/header>/)?.[0];
  assert.ok(header);
  assert.match(header, /设置本项目可调用的工具与应用。/);
  assert.doesNotMatch(header, /<button\b|class="actions"/);
  assert.match(projectMcpPage, /<button type="button" id="manage-connections" class="settings-link-row c1-row" disabled>/);
  assert.match(projectMcpPage, /id="scope-search" class="scope-search" hidden>/);
  assert.match(projectMcpPage, /id="connections" hidden>/);
  assert.match(projectMcpPage, /id="scope-actions" class="c1-footer scope-footer" hidden>/);
  assert.match(projectMcpPage, /<p class="settings-group-footnote">连接后可在项目中配置应用访问权限。<\/p>/);
  const disclosures = projectMcpPage.match(/<summary class="settings-link-row c1-row">[\s\S]*?<\/summary>/g) ?? [];
  assert.equal(disclosures.length, 2);
  for (const [index, app] of ['gmail', 'calendar'].entries()) {
    const summary = disclosures[index];
    assert.ok(summary);
    assert.match(summary, new RegExp('<span id="' + app + '-state" class="settings-row-value">未连接<\\/span>'));
    assert.doesNotMatch(summary, /<small\b|settings-badge|c1-dot/);
  }
  for (const id of ['gmail-binding', 'calendar-binding', 'bindings-status', 'page-error', 'connection-access', 'app-bindings']) {
    assert.equal([...projectMcpPage.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1, 'Project tools must retain ' + id);
  }
  assert.doesNotMatch(projectMcpPage, /id="(?:scope|connection-count|binding-count|gmail-bound|calendar-bound)"|field\('(?:scope|connection-count|binding-count)'\)|field\(kind \+ '-bound'\)|当前工具范围已同步/);
});

test('exemplar labels and toolbars use human copy without engineering jargon', () => {
  const jargon = /来源异常|已加载(?:的)?派活|不可用|本地沉淀|本机发现/;
  for (const page of exemplars) {
    const source = sources.get(page.name);
    assert.ok(source !== undefined);
    assert.doesNotMatch(source, jargon, page.name + ': keep primary labels free of engineering jargon');
  }
  assert.match(assistantTeamsPage, /id="total-work-count"><\/strong><span>项任务<\/span>/);
  assert.match(assistantTeamsPage, /id="member-picker-hint" class="muted">选择 2–8 位成员。<\/p>/);
  assert.match(skillsCatalogPage, /启停当前项目可用的技能。/);
});

test('skills put status tabs and search in the primary toolbar while retaining source IDs off the primary surface', () => {
  const toolbarStart = skillsCatalogPage.indexOf('<div class="settings-resource-toolbar">');
  const panelStart = skillsCatalogPage.indexOf('<div id="skills-panel"');
  assert.ok(toolbarStart >= 0 && panelStart > toolbarStart);
  const toolbar = skillsCatalogPage.slice(toolbarStart, panelStart);
  for (const [value, label] of [['all', '全部'], ['enabled', '已启用'], ['disabled', '未启用']]) {
    assert.match(toolbar, new RegExp('data-status="' + value + '"[^>]*>' + label + ' <span[^>]*class="workspace-tab-count"'));
  }
  assert.match(toolbar, /id="search" type="search"/);
  assert.doesNotMatch(toolbar, /data-source=|<select\b|skills-issues|本机|内置|沉淀/);
  assert.match(skillsCatalogPage, /class="skills-source-tabs workspace-tabs"[^>]* hidden>/);
  for (const id of ['skills-source-all', 'skills-source-project', 'skills-source-user', 'skills-source-bundled', 'skills-source-managed', 'status-filter', 'skills-total', 'skills-enabled', 'skills-issues', 'results']) {
    assert.equal([...skillsCatalogPage.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1, 'Skills must retain ' + id);
  }
});

test('remaining settings summaries inherit all KPI presentation from settings-frame', () => {
  const summaryPages = settingsPages.filter(file => /class\s*=\s*['"][^'"]*\bsettings-kpis\b/.test(file.source));
  const summarySources = new Set(summaryPages.flatMap(file => [...includedStyles(file.name).files]));
  for (const file of settingsFiles.filter(file => summarySources.has(file.name))) {
    for (const rule of cssRules(localCss(file))) {
      assert.doesNotMatch(rule.selector, /\.(?:[\w-]+-)?kpis?(?:-[\w-]+)?\b/i,
        file.name + ': move KPI rules to settings-frame.ts: ' + rule.selector);
    }
  }
});

test('page and style sources do not introduce refresh buttons', () => {
  const refreshLabel = /刷新|\b(?:refresh|reload)\b/i;
  for (const file of sourceFiles.filter(file => documentAndStyleNames.includes(file.name))) {
    for (const match of file.source.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/gi)) {
      const button = match[0];
      assert.doesNotMatch(button.replace(/<[^>]*>/g, ''), refreshLabel, file.name + ' has a refresh button');
      for (const label of button.matchAll(/\b(?:aria-label|title)\s*=\s*['"]([^'"]*)['"]/gi)) {
        assert.doesNotMatch(label[1] ?? '', refreshLabel, file.name + ' has a refresh button label');
      }
    }
    assert.doesNotMatch(file.source, /(?:\.textContent\s*=\s*|\bbutton\([^,\n]+,\s*|\bel\(\s*['"]button['"]\s*,\s*)['"][^'"\n]*刷新/,
      file.name + ' creates a refresh button label');
  }
});

test('settings surfaces do not hardcode tall empty or split-pane heights', () => {
  for (const file of settingsFiles) {
    assert.doesNotMatch(localCss(file), /(?<![\w-])(?:min-height|height)\s*:\s*[4-9]\d{2}px\b/i,
      file.name + ': surface and empty-state heights belong to settings-frame.ts; max-height scroll limits remain allowed');
  }
});

test('only the team topology and workflow host may override the settings content width', () => {
  const contentWidthAllowlist = new Set(['assistant-teams-page.ts']);
  for (const file of settingsFiles) {
    if (contentWidthAllowlist.has(file.name)) continue;
    assert.doesNotMatch(localCss(file), /--settings-content-width\s*:/,
      file.name + ': use the shared settings content width');
  }
});

const frameRules = cssRules(settingsFrameStyle);
function expectDeclarations(selector: string, expected: Record<string, string>) {
  const compact = (value: string) => value.replace(/\s+/g, '');
  const rule = frameRules.find(rule => compact(rule.selector) === compact(selector));
  assert.ok(rule, 'Missing settings-frame rule: ' + selector);
  const declarations = new Map(rule.declarations.split(';').filter(value => value.includes(':')).map(value => {
    const colon = value.indexOf(':');
    return [value.slice(0, colon).trim(), compact(value.slice(colon + 1))];
  }));
  for (const [property, value] of Object.entries(expected)) {
    assert.equal(declarations.get(property), compact(value), selector + ': ' + property);
  }
}

test('Direction 02 uses a pure canvas, recessed controls and shadow-free Light and Dark settings surfaces', () => {
  const theme = sources.get('web-theme.ts');
  assert.ok(theme !== undefined);
  const [light, dark] = theme.split('  @media (prefers-color-scheme: dark) {');
  assert.ok(light && dark);
  for (const [token, value] of Object.entries({
    '--ink':'#0f1419','--muted':'#647082','--rail-bg':'#f2f4f7','--sidebar':'#f7f8fa','--inspector-bg':'#ffffff',
    '--toolbar':'rgba(255, 255, 255, 0.9)','--line':'#eceef2','--control-line':'#dde1e8','--card-border':'transparent','--surface':'#ffffff',
    '--panel':'#f3f4f7','--hover':'#f5f6f9','--card-shadow':'none','--control-radius':'7px',
    '--brand':'#7040bf','--brand-ink':'#572da6','--brand-soft':'rgba(112, 64, 191, 0.085)',
    '--primary':'#111318','--primary-hover':'#242934',
  })) {
    assert.ok(light.includes(token + ': ' + value + ';'), 'Light theme must declare ' + token);
  }
  for (const [token,value] of Object.entries({
    '--rail-bg':'#0f1118','--sidebar':'#13161f','--surface':'#161922','--inspector-bg':'#161922',
    '--elevated':'#1b1f2b','--panel':'#1f2433','--line':'rgba(255, 255, 255, 0.08)',
    '--ink':'#edf0f7','--brand':'#9b74f5','--mint-ink':'#6ee7b7','--card-border':'transparent','--card-shadow':'none',
  })) assert.ok(dark.includes(token + ': ' + value + ';'), 'Dark theme must declare ' + token);
  assert.match(theme,/--dialog-shadow:\s*0/,'Floating dialogs retain an overlay shadow');
});

test('Direction 02 shares the 740px reading axis, compact controls and precise title typography', () => {
  expectDeclarations(':root', {
    '--settings-radius-card':'0px','--settings-radius-control':'7px','--settings-reading-width':'740px',
    '--settings-content-width':'none','--settings-content-top':'24px','--settings-group-gap':'34px','--settings-control-height':'32px',
    '--settings-list-width':'272px','--settings-nav-height':'32px',
    '--settings-font-title':'var(--font-title)','--settings-line-title':'var(--line-title)',
  });
  expectDeclarations('.settings-page-head :is(h1,h2,.settings-page-title),.product-settings-home > .product-page-heading h2', {
    'font-size':'var(--settings-font-title)','line-height':'var(--settings-line-title)','font-weight':'640','letter-spacing':'-0.025em',
  });
  expectDeclarations('.workspace-settings .settings-content button.primary', {
    'min-height':'var(--settings-control-height)','border-radius':'var(--settings-radius-control)','padding-inline':'13px','box-shadow':'none',
  });
});

test('archetype surfaces and empty entry geometry stay centralized without redefining the palette', () => {
  expectDeclarations('.settings-group-surface', {
    border:'0',background:'transparent','border-radius':'0','box-shadow':'none',overflow:'visible',
  });
  expectDeclarations('.settings-resource-surface', {
    flex:'0 0 auto','min-height':'0',border:'0',background:'transparent','border-radius':'0','box-shadow':'none',overflow:'visible',
  });
  expectDeclarations('.settings-resource-toolbar', {
    display:'flex','align-items':'center',padding:'10px 0','border-bottom':'1px solid var(--line)',
  });
  expectDeclarations('.workspace-settings .settings-content .settings-form-row', {
    padding:'14px 0','min-height':'52px','border-bottom':'1px solid var(--line)',background:'transparent',
  });
  expectDeclarations('.settings-form-stack', {
    width: '100%', 'max-width': '100%', display: 'flex', 'flex-direction': 'column', gap: 'var(--settings-group-gap)',
  });
  expectDeclarations('.settings-group-head h3', {
    margin:'0',color:'var(--muted)','font-size':'var(--settings-font-caption)','line-height':'var(--settings-line-caption)','font-weight':'600',
  });
  expectDeclarations('.settings-group-head', { padding:'0 0 10px 0','border-bottom':'1px solid var(--line)' });
  expectDeclarations('.workspace-settings .settings-content .settings-link-row', {
    width:'100%','min-height':'52px',padding:'14px 0',border:'0','border-bottom':'1px solid var(--line)','border-radius':'0',background:'transparent','text-align':'start','font-weight':'500',
  });
  expectDeclarations('.settings-row-value', {
    color: 'var(--muted)', 'font-size': 'var(--settings-font-control)', 'font-weight': '450', 'white-space': 'nowrap',
  });
  expectDeclarations('.settings-row-chevron', { color: 'var(--muted)', opacity: '.7' });
  expectDeclarations('.settings-group-footnote', {
    margin:'8px 0 0','padding-inline':'0',color:'var(--muted)','font-size':'var(--settings-font-caption)',
  });
  expectDeclarations('.settings-group-footer:has(> [hidden]:only-child)', { display: 'none' });
  expectDeclarations('.settings-content .settings-master-detail > .settings-split', {
    border:'0','border-top':'1px solid var(--line)',background:'transparent','border-radius':'0','box-shadow':'none',
  });
  expectDeclarations('.settings-content .settings-master-detail[data-empty="true"]', { flex: '0 0 auto' });
  expectDeclarations('.settings-master-detail[data-empty="true"] > .settings-split', { display: 'none' });
  expectDeclarations('.settings-master-empty', {
    display:'none',width:'100%',margin:'0',border:'0','border-top':'1px solid var(--line)',background:'transparent','border-radius':'0','box-shadow':'none',
  });
  expectDeclarations('.settings-master-detail[data-empty="true"] > .settings-master-empty', { display: 'block' });
  expectDeclarations('.settings-content .settings-empty.settings-empty-card', { 'min-height': '0', flex: '0 0 auto' });
  assert.doesNotMatch(settingsFrameStyle, /--(?:inspector-bg|surface|line|brand(?:-soft|-ink|-border)?|primary(?:-hover)?)\s*:/,
    'settings-frame consumes the existing palette; theme modules own color values');
  assert.doesNotMatch(settingsFrameStyle, /#[\da-f]{3,8}\b|rgba?\(/i,
    'shared archetype styling must use existing color tokens');
});

test('flat inputs, inherited legacy surfaces and populated splits use the same zero-card frame', () => {
  const controls = '.workspace-settings .settings-content :is(input:not([type=checkbox],[type=radio],[type=file]),select,textarea)';
  expectDeclarations(controls,{
    'min-height':'var(--settings-control-height)',border:'1px solid transparent','border-radius':'var(--settings-radius-control)',
    'background-color':'var(--panel)','box-shadow':'none',
  });
  expectDeclarations(controls + ':focus',{ 'border-color':'var(--brand)','background-color':'var(--surface)' });
  expectDeclarations('.workspace-settings .settings-content :is(.c1-surface,.settings-card)',{
    border:'0','border-radius':'0',background:'transparent','box-shadow':'none',overflow:'visible',
  });
  expectDeclarations('.settings-split > .settings-list',{ 'border-inline-end':'1px solid var(--line)' });
  expectDeclarations('.workspace-settings .settings-content:has(.settings-master-detail:not([data-empty="true"])),.workspace-settings .settings-content:has(.settings-split):not(:has(.settings-master-detail[data-empty="true"]))',{
    'max-width':'var(--settings-content-width)','padding-inline':'0','padding-bottom':'0',
  });
  expectDeclarations('.product-ui .settings-nav-item',{ 'min-height':'var(--settings-nav-height)','border-radius':'6px' });
  expectDeclarations('.product-ui .settings-nav-item[aria-current=page]::before',{ width:'var(--settings-selection-width)',background:'var(--brand)' });
});

test('Direction 02 keeps budget metrics on a four-column hairline strip and the login tabs recessed', () => {
  assert.match(dailyBudgetPage,/<dl class="budget-overview">/);
  assert.equal([...dailyBudgetPage.matchAll(/class="budget-metric"/g)].length,4);
  assert.match(dailyBudgetPage,/\.budget-overview\s*\{[^}]*grid-template-columns:1\.4fr 1fr 1fr 1fr/);
  assert.match(dailyBudgetPage,/#budget-progress\s*\{[^}]*height:4px/);
  assert.match(dailyBudgetPage,/#budget-presets button\[aria-pressed=true\]\s*\{[^}]*background:var\(--surface\)/);
  const logins = browserLoginsDocument('settings-contract');
  assert.match(logins,/\.login-tabs\s*\{[^}]*background:var\(--panel\)/);
  assert.match(logins,/\.login-tabs button\[aria-selected=true\]\s*\{[^}]*background:var\(--surface\)/);
  assert.match(logins,/\.login-list-tools > select\s*\{[^}]*width:\s*auto/);
  assert.match(projectAssistantsPage,/\.assistant-tabs\s*\{[^}]*scrollbar-width:\s*none/);
  assert.match(projectAssistantsPage,/\.assistant-editor-footer:not\(:has\(button:not\(\[hidden\]\)\)\)\s*\{\s*display:\s*none/);
  assert.match(assistantTeamsPage,/background-image:\s*radial-gradient\(circle,\s*var\(--control-line\)/);
  assert.match(assistantTeamsPage,/\.topology-links path\s*\{[^}]*stroke:\s*var\(--brand\)/);
});

test('the shared KPI contract stays a quiet wrapping inline bar with accessible semantic pills', () => {
  expectDeclarations('.settings-content .settings-kpis', {
    display: 'flex', 'flex-wrap': 'wrap', 'align-items': 'center',
    gap: 'var(--settings-space-2) var(--settings-space-5)', margin: '0',
    padding: '0 0 var(--settings-space-3)', 'border-bottom': '1px solid var(--line)', flex: 'none',
  });
  const item = '.settings-content .settings-kpis > :is(div,button,.c1-surface)';
  expectDeclarations(item, {
    display: 'inline-flex', 'align-items': 'baseline', gap: 'var(--settings-space-2)',
    'min-width': '0', 'min-height': '0', margin: '0', padding: '0', border: '0',
    'border-radius': '0', background: 'transparent', 'box-shadow': 'none', 'text-align': 'start',
  });
  expectDeclarations(item + ' > :first-child', {
    color: 'var(--muted)', 'font-size': 'var(--settings-font-caption)',
    'line-height': 'var(--settings-line-caption)', 'font-weight': '500',
  });
  expectDeclarations(item + ' > :last-child', {
    'margin-top': '0', color: 'var(--ink)', 'font-size': 'var(--settings-font-control)',
    'line-height': 'var(--settings-line-caption)', 'font-weight': '650', 'font-variant-numeric': 'tabular-nums',
  });
  expectDeclarations(item + ' > :last-child small', {
    color: 'var(--muted)', 'font-size': 'var(--settings-font-caption)', 'font-weight': '500',
  });
  const summary = '.workspace-settings .settings-content .settings-kpis';
  expectDeclarations(summary + ' > button', {
    padding: '3px 10px', border: '1px solid var(--line)', 'border-radius': 'var(--settings-radius-pill)',
    background: 'var(--surface)', 'min-height': '28px',
  });
  expectDeclarations(summary + ' > :is(.has-pending,.has-issue)', { padding: '2px 9px', 'border-radius': 'var(--settings-radius-pill)' });
  expectDeclarations(summary + ' > .has-pending', { background: 'var(--amber-bg)', color: 'var(--amber-ink)' });
  expectDeclarations(summary + ' > .has-issue', { background: 'var(--error-bg)', color: 'var(--error)' });
  expectDeclarations(summary + ' > :is(.has-pending,.has-issue) > :is(:first-child,:last-child)', { color: 'inherit' });
  expectDeclarations(summary + ' > button,.settings-content .settings-list-tools :is(.pages-filters,.filters) button', {
    'min-height': 'var(--settings-control-height)',
  });
  assert.match(settingsFrameStyle, /@media\s*\(\s*max-width\s*:\s*680px\s*\)\s*\{\s*:root\s*\{[^}]*--settings-control-height\s*:\s*44px/);
});

test('surface height, semantic empty icons and compact list filters remain shared contracts', () => {
  assert.match(settingsFrameStyle, /--settings-empty-height\s*:\s*220px/);
  expectDeclarations('.settings-content .settings-surface:not(:has(.settings-split)):not(.settings-split)', {
    flex: '0 0 auto', 'min-height': 'auto',
  });
  expectDeclarations('.settings-content .settings-surface.settings-split,.settings-content .settings-surface:has(> .settings-split)', {
    flex: '1', 'min-height': 'clamp(420px,calc(100dvh - 200px),680px)',
  });
  expectDeclarations('.settings-empty > .settings-empty-icon,.settings-list-empty > .settings-empty-icon', {
    display:'inline-grid','place-items':'center',width:'38px',height:'38px',border:'0','border-radius':'9px',background:'var(--panel)',color:'var(--muted)',
  });
  expectDeclarations('.settings-empty:has(> .settings-empty-icon)::before,.settings-list-empty:has(> .settings-empty-icon)::before', { display: 'none' });
  expectDeclarations('.settings-empty::before,.settings-list-empty::before', { content: "''", display: 'block' });
  expectDeclarations('.settings-content .settings-list-tools :is(.pages-filters,.filters) button', {
    'min-height': '28px', padding: '2px var(--settings-space-2)', 'white-space': 'nowrap', 'font-size': 'var(--settings-font-caption)',
  });
});
