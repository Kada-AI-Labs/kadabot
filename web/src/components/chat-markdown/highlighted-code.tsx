import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react';
import { Highlight, type PrismTheme } from 'prism-react-renderer';

const theme: PrismTheme = {
  plain: { color: 'var(--ink)', backgroundColor: 'transparent' },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'], style: { color: 'var(--muted)' } },
    { types: ['keyword', 'tag', 'operator'], style: { color: 'var(--syntax-keyword)' } },
    { types: ['string', 'attr-value', 'template-string'], style: { color: 'var(--syntax-string)' } },
    { types: ['number', 'boolean', 'constant', 'symbol'], style: { color: 'var(--syntax-number)' } },
    { types: ['function', 'class-name', 'attr-name'], style: { color: 'var(--ink)', fontWeight: '600' } },
  ],
};
export default function HighlightedCode({ children }: { children: ReactNode }) {
  const code = Children.toArray(children).find(child => isValidElement(child));
  if (!isValidElement<ComponentProps<'code'>>(code) || typeof code.props.children !== 'string') return children;
  const language = /language-([\w+-]+)/.exec(code.props.className ?? '')?.[1] ?? 'text';
  return <Highlight theme={theme} code={code.props.children.replace(/\n$/, '')} language={language}>
    {({ tokens, getLineProps, getTokenProps }) => <code className={code.props.className} data-testid="highlighted-code">
      {tokens.map((line, index) => <span {...getLineProps({ line })} key={index}>
        {line.map((token, i) => <span {...getTokenProps({ token })} key={i} />)}{index < tokens.length - 1 ? '\n' : ''}
      </span>)}
    </code>}
  </Highlight>;
}
