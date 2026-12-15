// Keyboard navigation adapted directly from Basecoat 1.4.5 (MIT), Copyright (c) 2025 Ronan Berder.
// Source: https://github.com/hunvreus/basecoat/blob/21df3387d96586bbc63d4329f619ad44ce6f3489/src/js/tabs.js
// Kada: bind an existing tablist, delegate selection to its page, ignore IME composition,
// and omit Basecoat's panel mutation, registry, refresh and component lifecycle runtime.
// Styles use Kada's settings tokens. Full license and provenance: third_party/Basecoat/.
export const workspaceTabsStyle = String.raw`
  .workspace-tabs { display: flex; gap: var(--settings-space-1); border-bottom: 1px solid var(--line); }
  .workspace-tabs > button[role="tab"] {
    display: inline-flex; flex: none; align-items: center; gap: var(--settings-space-1);
    min-height: var(--settings-control-height); margin: 0; padding: 0 var(--settings-space-2);
    border: 0; border-bottom: var(--settings-selection-width) solid transparent; border-radius: 0;
    background: transparent; box-shadow: none; color: var(--muted);
    font-size: var(--settings-font-control); line-height: var(--line-control); font-weight: 500; white-space: nowrap;
  }
  .workspace-tabs > button[role="tab"][aria-selected="true"] { border-bottom-color: var(--brand); color: var(--ink); font-weight: 600; }
  .workspace-tabs > button[role="tab"]:focus-visible { outline: 2px solid var(--focus); outline-offset: -3px; }
  .workspace-tabs > button[role="tab"]:is(:disabled, [aria-disabled="true"]) { opacity: .55; cursor: default; }
  @media (hover: hover) {
    .workspace-tabs > button[role="tab"]:not(:disabled):not([aria-disabled="true"]):hover { background: transparent; color: var(--ink); }
  }
  /* Page-owned warning colors remain distinct; count containers stay plain. */
  .workspace-tabs .workspace-tab-count { color: var(--muted); }
  .workspace-tabs > button[role="tab"] .workspace-tab-count {
    min-height: 0; padding: 0; border: 0; border-radius: 0; background: transparent;
    font-size: var(--settings-font-caption); line-height: var(--line-caption); font-weight: 500; font-variant-numeric: tabular-nums;
  }
`;

export const workspaceTabsScript = String.raw`
/*
Adapted from Basecoat src/js/tabs.js @ 21df3387d96586bbc63d4329f619ad44ce6f3489.
https://github.com/hunvreus/basecoat

MIT License

Copyright (c) 2025 Ronan Berder

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function bindWorkspaceTabs(tablist, activate) {
  const isDisabled = (tab) => tab.disabled || tab.getAttribute('aria-disabled') === 'true';
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const requestTab = (tabToSelect, focus = false) => {
    if (!tabs.includes(tabToSelect) || isDisabled(tabToSelect)) return;
    activate(tabToSelect);
    if (focus && tabToSelect.getAttribute('aria-selected') === 'true') tabToSelect.focus();
  };

  const handleClick = (event) => {
    const clickedTab = event.target.closest('[role="tab"]');
    if (clickedTab) requestTab(clickedTab);
  };

  const handleKeydown = (event) => {
    if (event.isComposing) return;
    const currentTab = event.target;
    if (!tabs.includes(currentTab)) return;

    const enabledTabs = tabs.filter(tab => !isDisabled(tab));
    const currentIndex = enabledTabs.indexOf(currentTab);
    const orientation = tablist.getAttribute('aria-orientation') || 'horizontal';
    if (currentIndex === -1) return;

    const forward = getComputedStyle(tablist).direction === 'rtl' ? -1 : 1;
    let nextTab;
    if (event.key === 'ArrowRight' && orientation === 'horizontal') nextTab = enabledTabs[(currentIndex + forward + enabledTabs.length) % enabledTabs.length];
    if (event.key === 'ArrowLeft' && orientation === 'horizontal') nextTab = enabledTabs[(currentIndex - forward + enabledTabs.length) % enabledTabs.length];
    if (event.key === 'ArrowDown' && orientation === 'vertical') nextTab = enabledTabs[(currentIndex + 1) % enabledTabs.length];
    if (event.key === 'ArrowUp' && orientation === 'vertical') nextTab = enabledTabs[(currentIndex - 1 + enabledTabs.length) % enabledTabs.length];
    if (event.key === 'Home') nextTab = enabledTabs[0];
    if (event.key === 'End') nextTab = enabledTabs[enabledTabs.length - 1];
    if (!nextTab) return;

    event.preventDefault();
    requestTab(nextTab, true);
  };

  tablist.addEventListener('click', handleClick);
  tablist.addEventListener('keydown', handleKeydown);
}
`;
