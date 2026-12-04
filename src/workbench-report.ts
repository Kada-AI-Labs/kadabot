import { ArtifactError, artifactList, artifactTarget } from './artifacts.js';
import type { TaskStatus } from './client.js';
import { Workspace } from './workspace.js';

type Source = { name: string; artifact: number; note?: string };
type Section = { id: string; title: string; text?: string;
  chart?: { unit: string; max: number; note?: string; items: { label: string; value: number; highlight?: boolean }[] };
  table?: { columns: string[]; rows: string[][] }; sources?: Source[] };
export type WorkbenchReport = { title: string; subtitle?: string; description?: string; summary: string; sections: Section[] };

export function parseWorkbenchReport(text: string): WorkbenchReport {
  const fail = (): never => { throw new ArtifactError(400, '报告内容格式无效，请重新生成后交付。'); };
  let input: unknown; try { input = JSON.parse(text); } catch { return fail(); }
  const object = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const string = (value: unknown, limit = 8000): value is string => typeof value === 'string' && value.length > 0 && value.length <= limit && !value.includes('\0');
  const list = (value: unknown, max: number): value is unknown[] => Array.isArray(value) && value.length > 0 && value.length <= max;
  if (!object(input) || Object.keys(input).some(key=>!['title','subtitle','description','summary','sections'].includes(key)) || !string(input.title, 160) || !string(input.summary) || input.subtitle !== undefined && !string(input.subtitle, 300) || input.description!==undefined&&!string(input.description,1000) || !list(input.sections, 24)) return fail();
  const ids = new Set();
  for (const section of input.sections) {
    if (!object(section) || Object.keys(section).some(key=>!['id','title','text','chart','table','sources'].includes(key)) || !string(section.id, 64) || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(section.id) || ids.has(section.id) || !string(section.title, 160) || section.text !== undefined && !string(section.text)) return fail();
    ids.add(section.id);
    if (section.chart !== undefined) {
      const chart = section.chart;
      if (!object(chart) || !string(chart.unit, 20) || typeof chart.max !== 'number' || !Number.isFinite(chart.max) || chart.max <= 0 || chart.note!==undefined&&!string(chart.note,1000) || !list(chart.items, 30)) return fail();
      for (const item of chart.items) if (!object(item) || !string(item.label, 120) || typeof item.value !== 'number' || !Number.isFinite(item.value) || item.value < 0 || item.value > chart.max || item.highlight !== undefined && typeof item.highlight !== 'boolean') return fail();
    }
    if (section.table !== undefined) {
      const table = section.table;
      if (!object(table) || !list(table.columns, 12) || !table.columns.every(value => string(value, 160)) || !Array.isArray(table.rows) || table.rows.length > 200) return fail();
      for (const row of table.rows) if (!Array.isArray(row) || row.length !== table.columns.length || !row.every(value => typeof value === 'string' && value.length <= 2000 && !value.includes('\0'))) return fail();
    }
    if (section.sources !== undefined) {
      if (!Array.isArray(section.sources) || section.sources.length > 30) return fail();
      for (const source of section.sources) if (!object(source) || !string(source.name, 200) || !Number.isSafeInteger(source.artifact) || Number(source.artifact) < 0 || Object.keys(source).some(key => !['name', 'artifact', 'note'].includes(key)) || source.note !== undefined && !string(source.note, 1000)) return fail();
    }
  }
  return input as WorkbenchReport;
}

export async function workbenchReport(status: TaskStatus, index: number, deliveryId?: string) {
  const artifact = await artifactTarget(status, index, deliveryId);
  if (artifact.kind !== 'file' || artifact.bytes > 1_048_576) throw new ArtifactError(400, '请选择1MiB以内的报告。');
  const snapshot = await (await Workspace.open(artifact.workspace, { create: false })).readSnapshot(artifact.path);
  if (snapshot.file.sha256 !== artifact.sha256) throw new ArtifactError(409, '报告已变化，请重新核验后打开。');
  const report = parseWorkbenchReport(snapshot.text);
  const files = (await artifactList(status, Boolean(deliveryId))).filter(file => ('deliveryId' in file ? file.deliveryId : undefined) === deliveryId);
  return { report, sources: [...new Set(report.sections.flatMap(section => section.sources?.map(source => source.artifact) ?? []))].map(index => {
    const file = files.find(file => file.index === index);
    return file?.state === 'verified' ? { index, name: file.name, state: file.state, sha256: file.sha256, ...(deliveryId ? { deliveryId } : {}) }
      : { index, name: file?.name, state: 'unavailable' };
  }) };
}
