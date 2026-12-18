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
  for (const removed of ['assistants', 'teams', 'organizations']) expect(routes).not.toHaveProperty(removed);
  const hiddenRoutes = new Set(['templates', 'pages', 'subscriptions', 'computers', 'teaching', 'gmailWatches', 'calendarWatches']);
  expect(hubs.map(hub => hub.key)).toEqual([
    'appearance', 'model', 'memory', 'connections', 'skills',
    'channels', 'logins', 'cloudComputers',
  ]);
  expect(settingsPanels.map(panel => settingsPath(panel.key)).sort()).toEqual([
    '/workbench?view=settings&panel=appearance',
    ...Object.entries(routes).filter(([key]) => !hiddenRoutes.has(key)).map(([, route]) => route.path),
  ].sort());
  for (const hub of hubs) {
    expect(hubOf(hub.key)).toBe(hub.key);
    const panels = hubSubPanels(hub.key);
    if (panels.length) expect(panels[0]?.key).toBe(hub.key);
    for (const panel of panels) expect(hubOf(panel.key)).toBe(hub.key);
  }
});

it('puts each search result under its visible settings hub', async () => {
  const { hubOf, searchSettings } = await import('./directory');
  for (const [query, hub] of [['预算', 'model'], ['网页登录', 'logins'], ['日历', 'channels'], ['云电脑', 'cloudComputers']] as const) {
    const result = searchSettings(query)[0]?.panels[0];
    expect(result && hubOf(result.key), query).toBe(hub);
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
    云电脑: 'cloudComputers', gmail: 'channels', 日历: 'channels',
    预算: 'dailyBudget', 'api key': 'modelLogin', 模型账号登录: 'modelLogin',
    记忆: 'memory',
  })) {
    expect(results(term)[0]?.key, term).toBe(target);
  }
  expect(results('登录').map(panel => panel.key)).toEqual(expect.arrayContaining(['logins', 'modelLogin']));
  expect(results('技能')[0]?.key).toBe('skills');
  expect(results('skills')[0]?.key).toBe('skills');
  expect(results('MCP')[0]?.key).toBe('connections');
  expect(results('工具范围')[0]?.key).toBe('mcp');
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

it('shows sibling routes and the current destination on multi-page hubs', async () => {
  const { hubOf, hubSubPanels, settingsPath } = await import('./directory');
  for (const key of ['dailyBudget', 'mcp', 'connections'] as const) {
    const html = await renderHeader(key);
    for (const panel of hubSubPanels(hubOf(key))) {
      expect(html).toContain(panel.key === key ? `aria-current="page">${panel.label}` : `href="${settingsPath(panel.key)}"`);
    }
  }
  expect(await renderHeader('memory')).not.toContain('<nav');
});

it('allows opening MCP connections from a connected workbench and leaves login tickets untouched', async () => {
  const { queueOpeningTicket, takeOpeningTicket } = await import('@/lib/api');
  const { settingsAccessNotice, settingsPath } = await import('./directory');
  expect(settingsAccessNotice('model')).toContain('连接工作区');
  expect(settingsAccessNotice('connections')).toContain('连接工作区');
  grants.set('kada.workbench', 'project');
  expect(settingsPath('mcp')).toBe('/project-mcp');
  expect(settingsAccessNotice('mcp')).toBe('');
  expect(settingsAccessNotice('connections')).toBe('');
  expect(await renderHeader('mcp')).not.toContain('需从终端打开');
  queueOpeningTicket('modelLogin', 'single-use');
  await renderHeader('modelLogin');
  expect(takeOpeningTicket('modelLogin')).toBe('single-use');
  expect(takeOpeningTicket('modelLogin')).toBeUndefined();
});
