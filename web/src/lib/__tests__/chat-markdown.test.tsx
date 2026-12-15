import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChatMarkdown } from '../../components/chat-markdown/markdown.web';
import { closeUnterminatedFence, sanitizeMarkdownUrl } from '../../components/chat-markdown/markdown';

it('closes only the active streaming fence, including longer tildes and backticks', () => {
  expect(closeUnterminatedFence('```ts\nconst x = 1')).toBe('```ts\nconst x = 1\n```');
  expect(closeUnterminatedFence('~~~~js\nx\n~~~')).toBe('~~~~js\nx\n~~~\n~~~~');
  expect(closeUnterminatedFence('```js\nx\n```')).toBe('```js\nx\n```');
  expect(closeUnterminatedFence('inline `x`')).toBe('inline `x`');
});
it('renders unfinished code as code, GFM tables and tasks, and drops active HTML and unsafe URLs', () => {
  const html = renderToStaticMarkup(<ChatMarkdown streaming>{'| 文件 | 状态 |\n| --- | --- |\n| x.ts | 好 |\n\n- [x] 完成\n\n<script>window.evil()</script>\n\n[危险](javascript:alert(1))\n\n```ts\nconst value = 42'}</ChatMarkdown>);
  expect(html).toContain('<table');
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('const value = 42');
  expect(html).not.toContain('<script>');
  expect(html).not.toContain('href="javascript:');
  expect(sanitizeMarkdownUrl('data:text/html,evil')).toBeUndefined();
});
it('keeps an unfinished Mermaid fence as readable code until it is closed', () => {
  const html = renderToStaticMarkup(<ChatMarkdown streaming>{'```mermaid\ngraph TD\n A --> B'}</ChatMarkdown>);
  expect(html).toContain('language-mermaid');
  expect(html).not.toContain('data-testid="chat-diagram"');
});
