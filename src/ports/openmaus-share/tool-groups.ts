// Ported from milind-soni/OpenMausBot@3aec210054cdbafec0701100796335f0de1a5b8e (Apache-2.0).
// Source and changes: third_party/OpenMausBot/SHARE-SOURCES.json.
// Imported packages use these identifiers when validating toolsOff.
const TOOL_GROUPS = ["meetings", "data", "pages", "images", "email"] as const;
type ToolGroup = (typeof TOOL_GROUPS)[number];

export function isToolGroup(value: unknown): value is ToolGroup {
  return typeof value === "string" && (TOOL_GROUPS as readonly string[]).includes(value);
}
