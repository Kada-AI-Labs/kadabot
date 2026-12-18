import type { McpPin, McpTools } from './mcp-tools.js';

// Only unambiguous, read-only web tools can stand in for a provider. Other
// tools stay available by their own name through Pi's normal approval path.
const names = {
  search: new Set(['web_search', 'search_web', 'brave_web_search', 'tavily_search', 'web_search_exa']),
  fetch: new Set(['web_fetch', 'fetch_web', 'fetch_url', 'read_web_page']),
};

type Kind = keyof typeof names;
export type WebSource = { title: string; url: string; date?: string; summary?: string; snippet?: string };

function selectTool(pins: McpPin[], kind: Kind) {
  const matches = pins.flatMap(pin => (pin.discovery ?? []).flatMap(tool => {
    if (!tool.readOnly || !pin.tools.includes(tool.name) || pin.approvalTools?.includes(tool.name) ||
        !names[kind].has(tool.name.toLowerCase().replaceAll('-', '_'))) return [];
    const schema = tool.inputSchema;
    const properties = schema.properties ?? {};
    const parameter = kind === 'fetch' ? 'url' : Object.hasOwn(properties, 'query') ? 'query' : 'q';
    if (!Object.hasOwn(properties, parameter) || schema.required?.some(key => key !== parameter)) return [];
    const field = properties[parameter];
    if (!field || typeof field !== 'object' || !('type' in field) || field.type !== 'string') return [];
    return [{ id: pin.id, revision: pin.revision, tool: tool.name, parameter }];
  }));
  if (matches.length > 1) throw new Error('项目中有多个可用的网页工具，请在「项目工具」中选择一个，或按名称调用。');
  return matches[0];
}

function unpack(text: string): unknown {
  try { return JSON.parse(text); } catch { return text; }
}

function sources(data: unknown): WebSource[] {
  if (Array.isArray(data)) return data.flatMap(sources);
  if (typeof data === 'string') {
    return [...data.matchAll(/https?:\/\/[^\s<>"')\]]+/g)].map(([url]) => ({ url, title: url, snippet: data.slice(0, 500) }));
  }
  if (!data || typeof data !== 'object') return [];
  const row = data as Record<string, unknown>;
  if (Array.isArray(row.results)) return sources(row.results);
  const url = row.url ?? row.link;
  if (typeof url !== 'string') return [];
  const summary = row.snippet ?? row.description ?? row.content ?? row.summary;
  return [{ url, title: typeof row.title === 'string' ? row.title : url,
    summary: typeof summary === 'string' ? summary : '', date: typeof row.date === 'string' ? row.date : undefined }];
}

function pageText(data: unknown): string {
  if (typeof data === 'string') return data;
  if (!data || typeof data !== 'object') return '';
  const row = data as Record<string, unknown>;
  const body = row.content ?? row.text ?? row.markdown;
  return typeof body === 'string' ? body : '';
}

export function projectWebTools(mcp: Pick<McpTools, 'runReadOnly'>, workspace: string, pins: McpPin[]) {
  async function read(kind: Kind, value: string, signal?: AbortSignal) {
    const selected = selectTool(pins, kind);
    if (!selected) return;
    const { parameter, ...tool } = selected;
    const result = await mcp.runReadOnly(workspace, { ...tool, arguments: { [parameter]: value } }, signal);
    if (result.isError) throw new Error('MCP 网页工具执行失败，请检查连接。');
    const data = result.structuredContent ?? result.content.flatMap(item => item.type === 'text' ? [item.text] : []);
    if (Buffer.byteLength(JSON.stringify(data)) > 1_000_000) throw new Error('MCP 网页结果超过大小限制。');
    const items = Array.isArray(data) ? data.map(unpack) : [data];
    return { provider: 'mcp:' + tool.id, items };
  }
  return {
    async search(query: string, count: number, signal?: AbortSignal) {
      const result = await read('search', query, signal);
      if (!result) return;
      const unique = new Map<string, WebSource>();
      for (const row of sources(result.items)) {
        const url = URL.parse(row.url);
        if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) continue;
        unique.set(url.href, { ...row, title: row.title.slice(0, 500) });
        if (unique.size >= count) break;
      }
      return { provider: result.provider, results: [...unique.values()] };
    },
    async fetch(url: string, signal?: AbortSignal) {
      const result = await read('fetch', url, signal);
      if (!result) return;
      const content = result.items.map(pageText).join('\n').trim();
      if (!content) throw new Error('MCP 工具没有返回可读取的网页正文。');
      return { provider: result.provider, page: { title: url, content } };
    },
  };
}
