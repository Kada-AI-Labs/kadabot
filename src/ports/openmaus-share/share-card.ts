// Ported from milind-soni/OpenMausBot@3aec210054cdbafec0701100796335f0de1a5b8e (Apache-2.0).
// Source and changes: third_party/OpenMausBot/SHARE-SOURCES.json.
// Keep the local library schema. Kada does not publish community template cards.
export type TemplateScope = "bot" | "department";

export interface TeamTemplate {
  slug: string;
  name: string;
  scope: TemplateScope;
  tagline: string;
  /** Who added it last, by name or address. */
  addedBy?: string;
  addedAt: number;
}
