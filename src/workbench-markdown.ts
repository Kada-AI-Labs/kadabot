import { Marked } from 'marked';

const escape = (text: string) => text.replace(/[&<>"']/g, value => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[value]!);
// Model output supplies text and structure only; HTML, links and remote images never become active content.
const markdown = new Marked({ async: false, gfm: true, renderer: {
  html({ text }) { return escape(text); },
  link({ tokens }) { return this.parser.parseInline(tokens); },
  image({ text }) { return escape(text); },
  text(token) { return 'tokens' in token && token.tokens ? this.parser.parseInline(token.tokens) : escape(token.text); },
} });

export function workbenchMarkdown(text: string): string {
  return markdown.parse(text, { async: false });
}
