# Enterprise macOS Sequoia Frontend Rewrite Plan (2026-12-04)

## 1. Approved Visual Direction & Design System ("macOS Sequoia Frosted Studio")

- **Base Branch:** `codex/enterprise-macos-ui` (branched from `codex/g01-g13-ports`, full 97-route / 50-UI-file backend & runtime baseline).
- **Approved Style:** Direction A — **macOS Sequoia Frosted Studio** (default light + automatic `@media (prefers-color-scheme: dark)` support, `prefers-reduced-motion`, `prefers-contrast: more`).
- **Archived High-Resolution Reference Mockups:**
  - `M01`: [01-workbench-chat-quicklook.jpg](../../prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/01-workbench-chat-quicklook.jpg) — 4-column Workbench (Icon Rail + Grouped Context Sidebar + Conversation/Inline Comparison/Next-Step Stage + Segmented QuickLook/Sources/Routine Inspector).
  - `M02`: [02-followups-and-workboard.jpg](../../prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/02-followups-and-workboard.jpg) — Master-Detail Follow-ups, Workboard & Calendar with status filters, metadata grid, mint next-run callout, and recent run history.
  - `M03`: [03-report-reader-and-sources.jpg](../../prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/03-report-reader-and-sources.jpg) — Deep Report Reader with left TOC, mint summary banner, zero-baseline single-violet-peak bar chart, aligned table, and section-bound Sources & Verification Scope sidebar.
  - `M04`: [04-library-and-settings-shell.jpg](../../prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/04-library-and-settings-shell.jpg) — Unified macOS System Settings grouped sidebar + inset preference cards + budget & safety guardrail controls.

### Multi-Product Interaction Synthesis Matrix

| Reference Product | Synthesized Pattern in Kada | Boundary / Kada Contract Preserved |
| --- | --- | --- |
| **Codync** | Slim frosted icon rail + grouped assistant/project sidebar + live status dots + persistent selection across split views | Bound to Kada's real local project, named assistants, and threads; no fake remote machines |
| **Grok Bot** | Colleague attribution, compact schedule receipts, Preview/Source separation, explicit verification scope | Verification scope strictly distinguishes `已核验` / `已读取` / `未提供`; never claims unverified facts |
| **Muse** | Report delivery card, post-report next-step choices, side-by-side report reading & revision continuity | Choosing a follow-up option NEVER implicitly creates a routine or grants execution approval |
| **PopAgent** | Adjacent floating QuickLook preview that preserves prior valid delivery while updating | Sandbox-isolated verified HTML preview bound to `taskId` + `index` + `sha256` |
| **Claude Artifacts & ChatGPT Deep Research** | Document TOC, zero-baseline comparison chart (1 peak bar highlighted), section-bound sources & export menu | Export downloads verified artifact bytes; no fabricated queries or external links |
| **豆包小豆 & Rakazo / DuskBot** | Status-grouped follow-up list (`全部 / 进行中 / 已暂停 / 已完成`), inline comparison tables, pause/resume/edit controls | Explicit per-run USD cost cap, duration cap, IANA timezone, revision/requestId idempotency |
| **AppuBot** | Strict visual & functional separation between ordinary follow-up questions and privileged tool/action approvals | Approvals keep dedicated high-clarity card near composer; never conflated with preferences |

### Token System (85 : 10 : 5 Discipline, WCAG AA ≥ 4.5:1)

- **Light (default):**
  - Backdrop: `radial-gradient(ellipse at 72% 100%, #DDEBFB 0%, #EAF2FC 48%, #F2F6FB 100%)`
  - Rail: `#EEF2F7` · Sidebar: `#F5F7FA` · Primary Surface: `#FFFFFF` · Inspector/Card Subtle: `#FAFBFC` · Secondary Panel: `#F4F6F9` · Toolbar: `rgba(251, 252, 254, 0.92)` with subtle `backdrop-filter: blur(18px) saturate(1.3)`
  - Hairlines: `--line: rgba(15, 23, 42, 0.08)` · `--control-line: rgba(15, 23, 42, 0.14)`
  - Text: `--ink: #17202E` (contrast 16.3:1 on white) · `--muted: #556274` (contrast 6.1:1 on white)
  - Primary Action: `--primary: #1F242D` / hover `#323946` (matte charcoal-graphite, white text 15.4:1)
  - Brand Signal (5% budget): `--brand: #7040BF` · `--brand-ink: #572DA6` (contrast 7.6:1) · `--brand-soft: rgba(112, 64, 191, 0.09)` · `--brand-border: rgba(112, 64, 191, 0.24)`
  - Semantic Status: Mint (`#E7F8EF` / `#0F764B`, 5.6:1), Amber (`#FEF3C7` / `#9A4D09`, 5.9:1), Danger (`#FEECEC` / `#B42318`, 6.2:1), User Message (`#EAF2FC` / `#16273E`)
- **Dark (`@media (prefers-color-scheme: dark)`):**
  - Rail: `#0F1118` · Sidebar: `#13161F` · Primary Surface: `#161922` · Inspector: `#1B1F2B` · Panel: `#1F2433` · Toolbar: `rgba(22, 25, 34, 0.88)`
  - Hairlines: `rgba(255, 255, 255, 0.08)` · Control line: `rgba(255, 255, 255, 0.14)`
  - Text: `--ink: #EDF0F7` · `--muted: #939DB2`
  - Primary Action: `--primary: #EDF0F7` with `#11131A` ink
  - Brand Signal: `--brand: #9B74F5` · `--brand-ink: #C8B2FF` · `--brand-soft: rgba(155, 116, 245, 0.16)`
  - Semantic Status: Mint (`rgba(52, 211, 153, 0.14)` / `#6EE7B7`), Amber (`rgba(251, 191, 36, 0.14)` / `#FCD34D`), Danger (`rgba(248, 113, 113, 0.16)` / `#FCA5A5`)
- **Typography Scale (macOS Web Enterprise):**
  - Font Stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans SC", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif`
  - Page Title: `22px / 1.3` (weight 650, tracking `-0.02em`) · Section Title: `15–16px / 1.4` (weight 600) · Body / Chat: `14px / 1.6` (`15px` max for long prose) · Controls / Table: `13px / 1.45` · Meta / Captions: `12px / 1.4` · Micro Badges: `11px` · All numbers use `font-variant-numeric: tabular-nums`.
  - Mobile inputs (`max-width: 680px`): `16px` font size and `44px` minimum tap targets.

## 2. Codex (GPT-6.1-Sol max) Implementation Waves

### Wave 1 — Foundation Tokens, macOS Sequoia Shell & Navigation Chrome
- **Files:** `src/web-theme.ts`, `src/product-ui-style.ts`, `src/light-workspace-style.ts`, `src/workspace-shell.ts`, `src/workbench-product-shell.ts`, `src/workbench-brand-style.ts`, `src/workspace-feedback.ts`.
- **Deliverables:** Unified Sequoia light+dark semantic tokens, frosted translucent icon rail (`56px`) & context sidebar (`244px`), refined `⌘K` search field, clean monochrome SVG icons, normalized macOS typography scale, accessible focus rings, reduced-motion/contrast fallbacks, zero broken DOM IDs/contracts.

### Wave 2 — Core Workbench, Chat/Decisions, Contextual Inspector, Report Reader, Overview & Library
- **Files:** `src/workbench-page.ts`, `src/workbench-followup-page.ts`, `src/workbench-report-page.ts`, `src/workbench-product-pages.ts`, `src/workbench-overview-page.ts`.
- **Deliverables:** M01 chat/inline-table/choice/composer craft, elevated contextual QuickLook inspector, M03 report reader with left TOC + single-violet-peak zero-baseline chart + section-bound sources/scope panel, refined Overview Dashboard / Inbox / Ideas / Library cards, `⌘K` / `Ctrl+K` quick search shortcut, clean human-readable status/verification copy without breaking backend APIs or requestId/revision contracts.

### Wave 3 — Follow-ups, Workboard, Calendar & Unified macOS Settings / Management Subpages
- **Files:** `src/workbench-followups-view.ts`, `src/workboard-style.ts`, `src/workboard-page.ts`, `src/workspace-settings.ts`, `src/daily-budget-page.ts`, `src/saved-pages-style.ts`, `src/saved-pages-page.ts`, `src/project-assistants-page.ts`, `src/project-model-page.ts`, `src/project-mcp-page.ts`, `src/mcp-connections-page.ts`, `src/assistant-teams-page.ts`, `src/team-routines-page.ts`, `src/team-routine-watch-editor.ts`, `src/team-workflow-editor.ts`, `src/workspace-snapshot-page.ts`, `src/organization-page.ts`, `src/browser-logins-page.ts`, `src/computer-work-page.ts`, `src/model-login-page.ts`, `src/subscription-page.ts`, `src/teaching-page.ts`, `src/template-install-page.ts`, `src/gmail-watch-page.ts`, `src/calendar-watch-page.ts`, `src/cloud-desktop-page.ts`, `src/native-workflow-schedules-page.ts`.
- **Deliverables:** M02 master-detail Follow-ups & Workboard/Calendar with segmented controls & filter pills; M04 macOS System Settings inset preference cards & unified frosted header/sidebar across ALL management pages so every Settings link transitions cleanly within one cohesive enterprise macOS shell.

### Wave 4 — Preview Pages, Mobile Remote Portal, Full Regression & Real-Browser E2E Audit
- **Files:** `src/chart-preview-page.ts`, `src/page-preview.ts`, `src/remote-page.ts` + targeted fixes from E2E & visual audit.
- **Verification:** `npm run typecheck`, `npm run build`, comprehensive UI/API regression tests (`workbench`, `workboard`, `workbench-report`, `workbench-routines`, `workbench-product-pages`, `workbench-entry`, `workbench-preview-ui`, `budget-snapshot-ui`, `daily-budget`, `assistant-teams-page`, `remote`, `page-preview`, `chart-preview`, `workspace-settings`, `workspace-feedback`), plus isolated live-server Playwright/Chromium E2E & screenshot inspection at `1440×900` (Light & Dark), `1536×1024`, and `390×844`.
