// Extracted from Kada's existing settings markup: OpenMausBot@3aec210 and
// rakazo@e64d732 grouped rows, Amuse@a71da98873f0 split surfaces (Apache-2.0).
// Kada adaptation: typed, presentation-only HTML builders; no scripts or controls runtime.
// Text and attributes are escaped. HTML slots (body, actions, meta, icon, list,
// detail, emptyState, toolbar, footer, valueHtml, chevron) accept trusted application markup only.

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function optionalId(id?: string): string {
  return id ? ` id="${escapeHtml(id)}"` : '';
}

export interface SettingsPageHeaderOptions {
  id?: string;
  title: string;
  titleId?: string;
  level?: 'h1' | 'h2';
  subtitle?: string;
  subtitleId?: string;
  actions?: string;
}

export function settingsPageHeader(options: SettingsPageHeaderOptions): string {
  const heading = options.level ?? 'h2';
  return `<header class="settings-page-head"${optionalId(options.id)}>
    <div><${heading}${optionalId(options.titleId)}>${escapeHtml(options.title)}</${heading}>${options.subtitle ? `<p class="settings-subtitle"${optionalId(options.subtitleId)}>${escapeHtml(options.subtitle)}</p>` : ''}</div>
    ${options.actions ? `<div class="actions">${options.actions}</div>` : ''}
  </header>`;
}

export interface SettingsFormGroupOptions {
  id?: string;
  title?: string;
  titleId?: string;
  meta?: string;
  body: string;
  footer?: string;
  footnote?: string;
}

export function settingsFormGroup(options: SettingsFormGroupOptions): string {
  const titleId = options.titleId ?? (options.id && options.title ? options.id + '-title' : undefined);
  return `<section class="settings-group"${optionalId(options.id)}${titleId ? ` aria-labelledby="${escapeHtml(titleId)}"` : ''}>
    ${options.title || options.meta ? `<div class="settings-group-head">${options.title ? `<h3${optionalId(titleId)}>${escapeHtml(options.title)}</h3>` : ''}${options.meta ? `<span class="settings-group-meta">${options.meta}</span>` : ''}</div>` : ''}
    <div class="settings-group-surface">${options.body}${options.footer ? `<div class="settings-group-footer">${options.footer}</div>` : ''}</div>
    ${options.footnote ? `<p class="settings-group-footnote">${escapeHtml(options.footnote)}</p>` : ''}
  </section>`;
}

export interface SettingsSwitchRowOptions {
  id: string;
  label: string;
  description?: string;
  descriptionId?: string;
  checked?: boolean;
  disabled?: boolean;
}

export function settingsSwitchRow(options: SettingsSwitchRowOptions): string {
  const descriptionId = options.description ? options.descriptionId ?? options.id + '-description' : undefined;
  return `<label class="settings-form-row c1-row" for="${escapeHtml(options.id)}">
    <span class="c1-row-copy"><strong>${escapeHtml(options.label)}</strong>${options.description ? `<small${optionalId(descriptionId)}>${escapeHtml(options.description)}</small>` : ''}</span>
    <input type="checkbox" role="switch" id="${escapeHtml(options.id)}" aria-label="${escapeHtml(options.label)}"${descriptionId ? ` aria-describedby="${escapeHtml(descriptionId)}"` : ''}${options.checked ? ' checked' : ''}${options.disabled ? ' disabled' : ''}>
  </label>`;
}

export interface SettingsLinkRowOptions {
  tag?: 'button' | 'summary' | 'div';
  id?: string;
  className?: string;
  icon?: string;
  label: string;
  description?: string;
  value?: string;
  valueId?: string;
  valueHtml?: string;
  chevron?: string;
  disabled?: boolean;
}

export function settingsLinkRow(options: SettingsLinkRowOptions): string {
  const tag = options.tag ?? 'button';
  return `<${tag}${tag === 'button' ? ' type="button"' : ''}${optionalId(options.id)} class="settings-link-row c1-row${options.className ? ' ' + escapeHtml(options.className) : ''}"${options.disabled ? tag === 'button' ? ' disabled' : ' aria-disabled="true"' : ''}>
    ${options.icon ? `<span class="settings-row-icon" aria-hidden="true">${options.icon}</span>` : ''}
    <span class="c1-row-copy"><strong>${escapeHtml(options.label)}</strong>${options.description ? `<small>${escapeHtml(options.description)}</small>` : ''}</span>
    ${options.value !== undefined || options.valueHtml !== undefined || options.valueId ? `<span${optionalId(options.valueId)} class="settings-row-value">${options.valueHtml ?? escapeHtml(options.value ?? '')}</span>` : ''}
    <span class="settings-row-chevron" aria-hidden="true">${options.chevron ?? '&gt;'}</span>
  </${tag}>`;
}

export interface ResourceListSurfaceOptions {
  id?: string;
  label?: string;
  toolbar?: string;
  body: string;
}

export function resourceListSurface(options: ResourceListSurfaceOptions): string {
  return `<section class="settings-resource-list"${optionalId(options.id)}${options.label ? ` aria-label="${escapeHtml(options.label)}"` : ''}>
    <div class="settings-resource-surface">${options.toolbar ? `<div class="settings-resource-toolbar">${options.toolbar}</div>` : ''}${options.body}</div>
  </section>`;
}

export interface SettingsEmptyCardOptions {
  id?: string;
  className?: string;
  icon: string;
  title: string;
  titleId?: string;
  description: string;
  descriptionId?: string;
  actions?: string;
}

export function settingsEmptyCard(options: SettingsEmptyCardOptions): string {
  return `<section class="settings-empty settings-empty-card${options.className ? ' ' + escapeHtml(options.className) : ''}"${optionalId(options.id)}>
    <span class="settings-empty-icon" aria-hidden="true">${options.icon}</span>
    <strong${optionalId(options.titleId)}>${escapeHtml(options.title)}</strong>
    <p${optionalId(options.descriptionId)}>${escapeHtml(options.description)}</p>
    ${options.actions ? `<div class="settings-empty-actions">${options.actions}</div>` : ''}
  </section>`;
}

export interface MasterDetailSurfaceOptions {
  id?: string;
  empty: boolean;
  listLabel: string;
  listClassName?: string;
  detailClassName?: string;
  splitClassName?: string;
  list: string;
  detail: string;
  emptyState: string;
}

export function masterDetailSurface(options: MasterDetailSurfaceOptions): string {
  return `<div class="settings-master-detail"${optionalId(options.id)} data-empty="${options.empty}">
    <div class="settings-split${options.splitClassName ? ' ' + escapeHtml(options.splitClassName) : ''}">
      <aside class="settings-list${options.listClassName ? ' ' + escapeHtml(options.listClassName) : ''}" aria-label="${escapeHtml(options.listLabel)}">${options.list}</aside>
      <div class="settings-detail${options.detailClassName ? ' ' + escapeHtml(options.detailClassName) : ''}">${options.detail}</div>
    </div>
    <div class="settings-master-empty">${options.emptyState}</div>
  </div>`;
}
