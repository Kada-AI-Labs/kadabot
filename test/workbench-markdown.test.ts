import assert from 'node:assert/strict';
import test from 'node:test';
import { workbenchMarkdown } from '../src/workbench-markdown.js';

test('assistant markdown presents headings, emphasis and tables while keeping HTML and links inert', () => {
  const html = workbenchMarkdown('## 报价\n\n建议 **晨星**，`12 × 120`。\n\n| 供应商 | 总价 |\n| --- | --- |\n| 晨星 | ¥1,440 |\n\n<script>alert(1)</script>\n\n[运行](javascript:alert(1)) ![跟踪](https://remote.invalid/private)');
  assert.match(html, /<h2>报价<\/h2>/);
  assert.match(html, /<strong>晨星<\/strong>/);
  assert.match(html, /<table>/); assert.match(html, /<td>¥1,440<\/td>/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script|<img|href=|src=|javascript:/i);
  assert.equal(workbenchMarkdown('普通文字 & <svg onload=alert(1)>'), '<p>普通文字 &amp; &lt;svg onload=alert(1)&gt;</p>\n');
});
