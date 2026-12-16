import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import type { LocalInventory } from "./discovery.js";
import { mapConcurrent } from "./util.js";

export type MemoryDomain = "general" | "work" | "life" | "unknown";
export type MemoryProvider = "shared" | "pi" | "codex" | "claude" | "cursor" | "codebuddy" | "workbuddy" | "openclaw" | "chatgpt" | "dot" | "gemini" | "other";
export type SourceSpec = { path: string; kind: "guidance" | "memory"; scope: "global" | "project"; provider: MemoryProvider; domain?: MemoryDomain; project?: string; explicit?: boolean };

const inside = (root: string, path: string) => { const rel = relative(root, path); return !isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + sep); };
export const claudeProject = (workspace: string) => `claude:${workspace.replace(/[^a-zA-Z0-9]/g, "-")}`;

/** The nearest repository root is a stable identity for both project instructions and recall. */
export async function memoryProject(workspace?: string, { allowMissing = false } = {}): Promise<string | undefined> {
  if (!workspace) return;
  const requested = resolve(workspace);
  let candidate = requested;
  let actual: string;
  while (true) {
    try {
      actual = await realpath(candidate);
      break;
    } catch (error) {
      const parent = dirname(candidate);
      if (!allowMissing || (error as NodeJS.ErrnoException).code !== "ENOENT" || parent === candidate) return;
      candidate = parent;
    }
  }
  if (!(await stat(actual).catch(() => undefined))?.isDirectory()) return;
  let dir = actual;
  while (true) {
    const [marker, git] = await Promise.all([stat(join(dir, ".kada-project")).catch(() => undefined), stat(join(dir, ".git")).catch(() => undefined)]);
    if (marker?.isFile() || git) return dir;
    const parent = dirname(dir);
    if (parent === dir) return candidate === requested ? actual : undefined;
    dir = parent;
  }
}

/** Only known text memory locations and explicitly registered text exports, never chat/log databases. */
export async function memorySources(inventory: LocalInventory, directory: string, workspace?: string): Promise<{ specs: SourceSpec[]; project?: string; notices: string[] }> {
  const home = inventory.home, specs = new Map<string, SourceSpec>(), notices: string[] = [];
  const add = (path: string, provider: MemoryProvider, kind: SourceSpec["kind"], scope: SourceSpec["scope"] = "global", extra: Partial<SourceSpec> = {}) => {
    specs.set(resolve(path), { path: resolve(path), provider, kind, scope, ...extra });
  };
  const entriesAt = (folder: string) => readdir(folder, { withFileTypes: true }).catch(() => []);
  const scanFiles = async (folder: string, extensions = /\.md$/i) => {
    const entries = await entriesAt(folder);
    const files = entries.filter(e => e.isFile() && extensions.test(e.name)).sort((a, b) => a.name.localeCompare(b.name));
    return { folder, files };
  };
  const addFiles = ({ folder, files }: Awaited<ReturnType<typeof scanFiles>>, provider: MemoryProvider, kind: SourceSpec["kind"], project?: string) => {
    if (files.length > 128) notices.push(`Memory directory partially scanned (128 files): ${folder}`);
    for (const entry of files.slice(0, 128)) add(join(folder, entry.name), provider, kind, project ? "project" : "global", project ? { project } : {});
  };
  const override = join(home, ".codex/AGENTS.override.md"), claude = join(home, ".claude/projects");
  const [project, overrideInfo, rules, memories, codebuddyEntries, claudeEntries] = await Promise.all([
    memoryProject(workspace), stat(override).catch(() => undefined),
    scanFiles(join(home, ".codebuddy/rules")), scanFiles(join(home, ".codebuddy/memories/global")),
    entriesAt(join(home, ".codebuddy/memories")), entriesAt(claude),
  ]);
  for (const [name, provider] of [["AGENTS.md", "shared"], ["CLAUDE.md", "claude"], ["GEMINI.md", "gemini"], ["USER.md", "shared"], [".cursorrules", "cursor"]] as const)
    add(join(home, name), provider, "guidance");
  for (const name of ["MEMORY.md", "memory.md"]) add(join(home, name), "shared", "memory");
  for (const a of inventory.agents) {
    const provider: MemoryProvider = ["pi", "codex", "claude", "cursor", "gemini"].includes(a.id) ? a.id as MemoryProvider : "other";
    for (const name of ["AGENTS.md", "CLAUDE.md", "GEMINI.md", "USER.md"]) add(join(a.root, name), provider, "guidance");
    for (const name of ["MEMORY.md", "memory.md"]) add(join(a.root, name), provider, "memory");
  }
  for (const g of inventory.guidance) add(g.path, (["pi", "codex", "claude", "cursor", "gemini"].includes(g.owner) ? g.owner : "other") as MemoryProvider, "guidance");
  // Prefer Codex's active global override, rather than merging a disabled base instruction.
  if (overrideInfo?.isFile()) { specs.delete(join(home, ".codex/AGENTS.md")); add(override, "codex", "guidance"); }
  for (const name of ["MEMORY.md", "memory_summary.md", "raw_memories.md"]) add(join(home, ".codex/memories", name), "codex", "memory");
  add(join(home, ".codebuddy/CODEBUDDY.md"), "codebuddy", "guidance");
  addFiles(rules, "codebuddy", "guidance");
  // CodeBuddy documents this as the cross-project Auto Memory directory. The
  // sibling project-id directories have no documented path-to-project mapping;
  // do not guess and accidentally recall another project's memory.
  addFiles(memories, "codebuddy", "memory");
  const codebuddyProjects = codebuddyEntries.filter(e => e.isDirectory() && e.name !== "global");
  if (codebuddyProjects.length) notices.push("CodeBuddy project Auto Memory requires explicit registration with its project path.");
  for (const name of ["USER.md", "MEMORY.md", "memory.md"]) add(join(home, ".openclaw/workspace", name), "openclaw", name === "USER.md" ? "guidance" : "memory");
  const projects = claudeEntries.filter(e => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
  if (projects.length > 256) notices.push("Claude project memory scan was partial (256 directories).");
  const folders = await mapConcurrent(projects.slice(0, 256), 16, async entry =>
    ({ project: `claude:${entry.name}`, scan: await scanFiles(join(claude, entry.name, "memory")) }));
  for (const folder of folders) addFiles(folder.scan, "claude", "memory", folder.project);
  if (project) {
    // Read only the active workspace and its repository root, not unrelated local projects.
    const actual = await realpath(workspace!).catch(() => project);
    const dirs: string[] = []; let dir = actual;
    while (inside(project, dir)) { dirs.push(dir); if (dir === project) break; dir = dirname(dir); }
    for (const root of dirs.reverse()) {
      add(join(root, "GEMINI.md"), "gemini", "guidance", "project", { project });
      for (const name of ["MEMORY.md", "USER.md"]) add(join(root, name), "shared", name === "USER.md" ? "guidance" : "memory", "project", { project });
      const [overrideInfo, cursorRules, codebuddyRules, claudeRules] = await Promise.all([
        stat(join(root, "AGENTS.override.md")).catch(() => undefined), scanFiles(join(root, ".cursor/rules"), /\.(?:md|mdc)$/i),
        scanFiles(join(root, ".codebuddy/rules")), scanFiles(join(root, ".claude/rules")),
      ]);
      const codexFile = overrideInfo?.isFile() ? "AGENTS.override.md" : "AGENTS.md";
      for (const [file, provider] of [[codexFile, "codex"], ["CLAUDE.md", "claude"], ["CLAUDE.local.md", "claude"], [".claude/CLAUDE.md", "claude"], ["CODEBUDDY.md", "codebuddy"], ["CODEBUDDY.local.md", "codebuddy"], [".codebuddy/CODEBUDDY.md", "codebuddy"], [".cursorrules", "cursor"]] as const)
        add(join(root, file), provider, "guidance", "project", { project });
      addFiles(cursorRules, "cursor", "guidance", project);
      addFiles(codebuddyRules, "codebuddy", "guidance", project);
      addFiles(claudeRules, "claude", "guidance", project);
    }
  }
  // Registration is a user-maintained file: no guessed vendor-internal databases or exports.
  const manifest = join(directory, "memory-imports.json");
  try {
    const info = await stat(manifest);
    if (info.size > 65536) throw new Error("manifest exceeds 64 KiB");
    const imports: unknown = JSON.parse(await readFile(manifest, "utf8"));
    if (!Array.isArray(imports) || imports.length > 128) throw new Error("expected an array of at most 128 imports");
    for (const [index, item] of imports.entries()) {
      if (!item || typeof item !== "object") { notices.push(`Invalid memory import #${index + 1}`); continue; }
      const x = item as Record<string, unknown>;
      if (typeof x.path !== "string" || !isAbsolute(x.path) || !/\.(?:md|mdc|txt)$/i.test(x.path) ||
        !["chatgpt", "dot", "cursor", "workbuddy", "codebuddy", "openclaw", "codex", "claude", "other"].includes(String(x.provider)) ||
        !["global", "project"].includes(String(x.scope)) || !["general", "work", "life", "unknown"].includes(String(x.domain)) ||
        (x.scope === "project" && (typeof x.project !== "string" || !isAbsolute(x.project)))) {
        notices.push(`Invalid memory import #${index + 1}`); continue;
      }
      const targetProject = x.scope === "project" ? await memoryProject(x.project as string) : undefined;
      if (x.scope === "project" && !targetProject) { notices.push(`Unavailable project for memory import #${index + 1}`); continue; }
      add(x.path, x.provider as MemoryProvider, "memory", x.scope as "global" | "project", { domain: x.domain as MemoryDomain, project: targetProject, explicit: true });
    }
  } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") notices.push(`Cannot read memory-imports.json: ${error instanceof Error ? error.message : String(error)}`); }
  return { specs: [...specs.values()], project, notices };
}

export function allowedMemoryPath(spec: SourceSpec, actual: string, home: string, project?: string): boolean {
  if (spec.explicit) return true;
  return inside(home, actual) || (!!project && inside(project, actual));
}
