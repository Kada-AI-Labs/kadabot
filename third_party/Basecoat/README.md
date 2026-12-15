# Basecoat tabs navigation

- Project: [hunvreus/basecoat](https://github.com/hunvreus/basecoat), version 1.4.5.
- Fixed source: [`src/js/tabs.js` at `21df3387d96586bbc63d4329f619ad44ce6f3489`](https://github.com/hunvreus/basecoat/blob/21df3387d96586bbc63d4329f619ad44ce6f3489/src/js/tabs.js).
- License: MIT, Copyright (c) 2025 Ronan Berder. Full text: [LICENSE.md](LICENSE.md).
- Adapted destination: [`src/workspace-tabs.ts`](../../src/workspace-tabs.ts). This copies the native tab click/keyboard navigation, rather than installing the complete Basecoat library.

The copied navigation retains `isDisabled`, the `enabledTabs` filter, current-index lookup, horizontal/vertical orientation, RTL direction, wraparound arrows, Home/End, and default prevention only for a matching navigation key.

Kada replaces Basecoat's direct selection and panel mutations with the caller's activation callback. Only the page writes `aria-selected`, roving `tabIndex`, panel visibility, and business state; keyboard focus follows only when the callback has selected the target. IME composition bypasses navigation. Each existing tablist binds once, with no Basecoat registry, initialization attributes, refresh/select methods, component events, or observer runtime. Existing page DOM owns the static list of tab elements; disabled state is read on every interaction.

The component's CSS is Kada code using the existing settings tokens, not copied Basecoat/Tailwind CSS. Full MIT text is also included in the browser script string so generated pages retain the notice.

Source-only integration: memory management and skills catalog. No other Basecoat components, Tailwind reset, new dependency, remote asset, Liquid Glass, or Web Awesome runtime is included.
