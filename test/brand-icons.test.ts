import assert from 'node:assert/strict';
import test from 'node:test';
import { brandIcon, brandIcons } from '../src/brand-icons.js';
import { templateInstallDocument } from '../src/template-install-page.js';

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

