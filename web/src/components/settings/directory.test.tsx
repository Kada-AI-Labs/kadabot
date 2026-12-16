import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Panel } from './directory';

const grants = new Map<string, string>();
beforeEach(() => {
  vi.stubGlobal('location', new URL('http://localhost/workbench?view=settings'));
  vi.stubGlobal('sessionStorage', { getItem: (key: string) => grants.get(key) ?? null });
});
afterEach(() => {
  grants.clear();
  vi.unstubAllGlobals();
});

it('keeps every settings destination and opens each hub at its first panel', async () => {
  const { routes } = await import('@/lib/api');
  const { settingsDirectory, settingsPanels, settingsPath, hubOf, hubSubPanels } = await import('./directory');
  const hubs = settingsDirectory.flatMap(group => group.panels);
  expect(hubs.map(hub => hub.key)).toEqual([
    'appearance', 'model', 'assistants', 'teams', 'memory', 'mcp', 'logins',
    'channels', 'subscriptions', 'computers', 'organizations',
  ]);
  expect(settingsPanels.map(panel => settingsPath(panel.key)).sort()).toEqual([
    '/workbench?view=settings&panel=appearance', ...Object.values(routes).map(route => route.path),
  ].sort());
  for (const hub of hubs) {
    expect(hubOf(hub.key)).toBe(hub.key);
    const panels = hubSubPanels(hub.key);
    if (panels.length) expect(panels[0]?.key).toBe(hub.key);
    for (const panel of panels) expect(hubOf(panel.key)).toBe(hub.key);
  }
});

it('keeps each hub distinct and preserves the grouping metadata in search results', async () => {
  const { hubTone, searchSettings, settingsDirectory } = await import('./directory');
  const tones = settingsDirectory.flatMap(group => group.panels.map(hub => hubTone(hub.key)));
  expect(new Set(tones).size).toBe(11);
  for (const [query, tone] of [['预算', 'violet'], ['模板', 'purple'], ['保存的页面', 'sky'], ['日历', 'orange'], ['示范', 'indigo']] as const) {
    const result = searchSettings(query)[0]?.panels[0];
    expect(result && hubTone(result.key), query).toBe(tone);
  }
});

it('uses the two-column shell for settings only, including the workbench settings home', async () => {
  const { isSettingsRoute } = await import('@/components/shell/ProductShell');
  const { settingsPanels, settingsPath } = await import('./directory');
  const settings = (path: string) => isSettingsRoute(new URL(path, 'http://localhost'));
  for (const panel of settingsPanels) expect(settings(settingsPath(panel.key)), panel.label).toBe(true);
  expect(settings('/workbench?view=settings')).toBe(true);
  for (const path of ['/workboard', '/workbench', '/workbench?view=feed', '/workbench?view=settings&thread=a', '/workbench?task=b&view=settings']) {
    expect(settings(path), path).toBe(false);
  }
}, 15_000);

it('shows a bounded usage bar only for a real daily limit', async () => {
  const { BudgetSummary } = await import('./BudgetSummary');
  const render = (limitUsd: number | null) => renderToStaticMarkup(<BudgetSummary budget={{
    limitUsd, usedUsd: 3, tokens: 0, day: '2026-12-14', resetsAt: '2026-12-15T00:00:00Z',
    timeZone: 'UTC', remainingUsd: null, priceKnown: true, blocked: false,
  }} />);
  expect(render(null)).not.toContain('role="progressbar"');
  expect(render(5)).toContain('aria-valuenow="60"');
  expect(render(2)).toContain('aria-valuenow="100"');
}, 15_000);

it('searches names, aliases and child keywords without duplicating hub routes', async () => {
  const { searchSettings, settingsDirectory, settingsPanels } = await import('./directory');
  const results = (term: string) => searchSettings(term).flatMap(group => group.panels);
  expect(searchSettings('  ')).toEqual(settingsDirectory);
  for (const panel of settingsPanels) expect(results(panel.label)[0]?.key).toBe(panel.key);
  for (const [term, target] of Object.entries({
    'ＭＣＰ': 'connections', 云电脑: 'cloudComputers', gmail: 'gmailWatches', 日历: 'calendarWatches',
    预算: 'dailyBudget', 'api key': 'modelLogin', 模型账号登录: 'modelLogin', 示范: 'teaching',
    模板: 'templates', 技能: 'skills', 保存: 'pages', 应用与能力: 'mcp',
  })) {
    expect(results(term)[0]?.key, term).toBe(target);
  }
  expect(results('登录').map(panel => panel.key)).toEqual(expect.arrayContaining(['logins', 'modelLogin']));
  expect(results('保存')[0]?.hubLabel).toBe('网页与资料');
  expect(results('无此设置')).toEqual([]);
});

async function renderHeader(panel: Panel['key']) {
  const { SettingsPageHeader } = await import('./SettingsPrimitives');
  const { settingsPath } = await import('./directory');
  return renderToStaticMarkup(<MemoryRouter initialEntries={[settingsPath(panel)]}>
    <Routes><Route element={<Outlet context={panel} />}>
      <Route path="*" element={<SettingsPageHeader title="设置" />} />
    </Route></Routes>
  </MemoryRouter>);
}

it('shows sibling routes and the current destination on all five multi-page hubs', async () => {
  const { hubOf, hubSubPanels, settingsPath } = await import('./directory');
  for (const key of ['dailyBudget', 'skills', 'pages', 'calendarWatches', 'teaching'] as const) {
    const html = await renderHeader(key);
    for (const panel of hubSubPanels(hubOf(key))) {
      expect(html).toContain(panel.key === key ? `aria-current="page">${panel.label}` : `href="${settingsPath(panel.key)}"`);
    }
  }
  expect(await renderHeader('memory')).not.toContain('<nav');
});

it('keeps MCP administration scoped and leaves login tickets untouched by navigation', async () => {
  const { routes, queueOpeningTicket, takeOpeningTicket } = await import('@/lib/api');
  const { settingsAccessNotice, settingsPath } = await import('./directory');
  expect(settingsAccessNotice('model')).toContain('连接工作区');
  grants.set('kada.workbench', 'project');
  expect(settingsPath('mcp')).toBe('/project-mcp');
  expect(settingsAccessNotice('mcp')).toBe('');
  expect(settingsAccessNotice('connections')).toBe('MCP 连接属于本机全局设置，请从 Kada 终端打开专属管理入口。');
  expect(await renderHeader('mcp')).toContain('需从终端打开');
  grants.set(routes.connections.storage, 'machine');
  expect(settingsAccessNotice('connections')).toBe('');
  queueOpeningTicket('modelLogin', 'single-use');
  await renderHeader('modelLogin');
  expect(takeOpeningTicket('modelLogin')).toBe('single-use');
  expect(takeOpeningTicket('modelLogin')).toBeUndefined();
});
