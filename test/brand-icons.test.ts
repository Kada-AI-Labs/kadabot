import assert from 'node:assert/strict';
import test from 'node:test';
import { brandIcon, brandIcons } from '../src/brand-icons.js';
import { providerBrandIcons, resolveProviderBrand } from '../src/provider-brand-icons.js';
import { cloudModels } from '../src/models.js';
import { templateInstallDocument } from '../src/legacy-pages/template-install-page.js';

test('shared templates retain inline brand symbols without the owner sidebar', () => {
  const page = templateInstallDocument(false, 'fixture-nonce');
  assert.match(page, /id="kada-brand-app"/);
  assert.match(page, /id="kada-brand-feishu"/);
  assert.ok(!page.includes('id="settings-nav-sidebar"'));
});

test('inline brand symbols and paint definitions keep unique document IDs', () => {
  const ids = [...brandIcons.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test('brand identities resolve to existing inline symbols without embedding external text', () => {
  const cases: Array<[string, string]> = [
    ['https://mail.google.com', 'gmail'], ['https://calendar.google.com', 'calendar'],
    ['https://drive.google.com', 'drive'], ['github-mcp', 'github'],
    ['Microsoft Teams', 'teams'], ['iPhone', 'apple'], ['android', 'android'],
    ['remote', 'remote'], ['voice', 'voice'], ['transcript', 'transcript'], ['devices', 'devices'],
    ['飞书', 'feishu'], ['钉钉', 'dingtalk'], ['企业微信', 'wecom'],
    ['bioscience-mcp', 'app'], ['notional-tool', 'app'], ['slackware-archive', 'app'],
    ['unknown"><script>alert(1)</script>', 'app'],
  ];
  for (const [identity, expected] of cases) {
    const markup = brandIcon(identity);
    assert.match(markup, new RegExp('href="#kada-brand-' + expected + '"'));
    assert.ok(brandIcons.includes('id="kada-brand-' + expected + '"'));
    assert.ok(!markup.includes('<script>'));
  }
});

test('official provider sprite covers all Pi vendor providers plus e2b, boat, siliconflow, and mcp with unique IDs', () => {
  const providerIds = [...providerBrandIcons.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(providerIds).size, providerIds.length);
  const brandIds = new Set([...brandIcons.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const id of providerIds) assert.ok(!brandIds.has(id), 'duplicate ID across brand sprites: ' + id);

  const genericGateways = new Set(['radius']);
  for (const provider of cloudModels().getProviders()) {
    if (genericGateways.has(provider.id)) continue;
    const brand = resolveProviderBrand(provider.id);
    assert.notEqual(brand, 'other', 'missing official brand icon for Pi provider: ' + provider.id);
    assert.ok(providerBrandIcons.includes('id="provider-brand-' + brand + '"'), 'missing symbol for: ' + brand);
  }
  for (const extra of ['e2b', 'boat', 'siliconflow', 'mcp']) {
    const brand = resolveProviderBrand(extra);
    assert.notEqual(brand, 'other', 'missing official brand icon for: ' + extra);
    assert.ok(providerBrandIcons.includes('id="provider-brand-' + brand + '"'));
    assert.ok(brandIcons.includes('id="kada-brand-' + extra + '"'));
  }
});

