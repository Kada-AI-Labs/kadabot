// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { ChatMarkdown } from '../../components/chat-markdown/markdown.web';

it('keeps a real URL clickable, confirms external navigation and lets the reader cancel', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  const opened = vi.spyOn(window, 'open').mockReturnValue(null);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    const url = 'https://example.org/report?q=1';
    await act(async () => root.render(<ChatMarkdown>{'报告 ' + url}</ChatMarkdown>));
    expect(host.querySelector('img')).toBeNull();
    const link = host.querySelector<HTMLAnchorElement>('a')!;
    expect(link.href).toBe(url);
    const button = (label: string) => [...document.querySelectorAll('button')].find(item => item.textContent === label)!;
    await act(async () => link.click());
    expect(document.body.textContent).toContain('打开外部链接？');
    expect(opened).not.toHaveBeenCalled();
    await act(async () => button('取消').click());
    expect(opened).not.toHaveBeenCalled();
    await act(async () => link.click());
    await act(async () => button('打开').click());
    expect(opened).toHaveBeenCalledExactlyOnceWith(url, '_blank', 'noopener,noreferrer');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
