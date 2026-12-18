import { canOpen, routes } from '@/lib/api';

import { settingsDirectory, settingsPanels, type Panel, type DirectoryGroup } from '../../../../src/ui-routes';
export { settingsDirectory, settingsPanels, type Panel } from '../../../../src/ui-routes';

export const settingsHome = '/workbench?view=settings';
export const settingsPath = (key: Panel['key']) => key === 'appearance' ? settingsHome + '&panel=appearance' : routes[key].path;

const hubs = settingsDirectory.flatMap(group => group.panels);
function findHub(key: Panel['key']) {
  return hubs.find(hub => hub.key === key || hub.subPanels?.some(panel => panel.key === key));
}
export function hubOf(key: Panel['key']) {
  return findHub(key)?.key ?? key;
}
export function hubSubPanels(key: Panel['key']) {
  return findHub(key)?.subPanels ?? [];
}
export function hubLabel(key: Panel['key']) {
  return findHub(key)?.label ?? '设置';
}

export function settingsAccessNotice(key: Panel['key'], connecting = false) {
  if (key === 'appearance') return '';
  if (connecting) return '正在连接工作区…';
  if (canOpen(key)) return '';
  return '请先连接工作区，再打开项目设置。';
}

const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

export function searchSettings(query: string): DirectoryGroup<Panel>[] {
  const term = normalize(query);
  if (!term) return settingsDirectory;

  const matches = settingsPanels.map(panel => {
    const label = normalize(panel.label);
    const rank = label === term ? 0 : label.startsWith(term) ? 1 : label.includes(term) ? 2
      : normalize(panel.key).includes(term) || normalize(panel.keywords).includes(term) ? 3
      : normalize(panel.group).includes(term) ? 4 : -1;
    return { panel, rank };
  }).filter(item => item.rank >= 0).sort((a, b) => a.rank - b.rank);
  return matches.length ? [{ title: '', panels: matches.map(item => item.panel) }] : [];
}

