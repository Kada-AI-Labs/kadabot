import { kadaWebTheme } from '../web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from '../kada-brand.js';
import { workspaceIcon, workspaceIcons } from '../workspace-shell.js';
import { settingsFrameStyle } from '../settings-frame.js';

export const remotePage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kada</title>
  <link rel="manifest" href="/remote/manifest.webmanifest">
  <style>
    ${kadaWebTheme}
    ${settingsFrameStyle}
    body.kada-desktop { height:100dvh; min-height:0; padding:0; overflow:hidden; background:var(--surface); -webkit-font-smoothing:antialiased; }
    main.kada-window {
      --window-width: none;
      --phone-gutter: clamp(13px, 3.5vw, 18px);
      --reply-indent: clamp(39px, 10.55vw, 54px);
      --composer-bottom: 0px;
      --phone-glass: var(--surface);
      --phone-shadow: none;
      height:100dvh; min-height:0; display:flex; flex-direction:column;
      border:0; border-radius:0; box-shadow:none; background:var(--surface); color:var(--ink); overflow-wrap:anywhere;
      font-size:var(--font-body);line-height:var(--line-body); font-variant-numeric: tabular-nums;
    }
    main > .kada-content, #assistant { display:flex; flex:1; flex-direction:column; min-width:0; min-height:0; }
    main > .kada-content { width:100%; max-width:var(--settings-content-width); margin-inline:auto; padding:0 var(--settings-content-inline) max(var(--settings-content-bottom),env(safe-area-inset-bottom)); overflow:hidden; }
    main:has(#pair:not([hidden])) > .kada-content { overflow-y:auto; }
    button { min-width: 44px; min-height: 44px; max-width: 100%; padding: .55rem .85rem; overflow-wrap: anywhere; }
    button:disabled { cursor: wait; }
    summary { min-height: 44px; align-content: center; }
    .kada-titlebar { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; gap: 8px;
      height:var(--settings-toolbar-height); min-height:var(--settings-toolbar-height); flex:none; border-radius:0; padding:0 var(--settings-content-inline); padding-inline-end:calc(var(--settings-content-inline) + var(--desktop-controls-inset));
      background: var(--toolbar); border-bottom: 1px solid var(--line);
      -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
    .kada-titlebar h1 { font-size:var(--font-section);line-height:var(--line-section); font-weight: 650; letter-spacing: -.02em; }
    .kada-title-identity { gap: 7px; }
    .kada-title-identity > .kada-brand-mark { width: 30px; height: 30px; }
    .workspace-icon { display: block; width: 21px; height: 21px; flex: none; fill: none; stroke: currentColor;
      stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
    h2 { margin: 0 0 .55rem; font-size:var(--font-section);line-height:var(--line-section); font-weight: 600; }
    h3 { margin: 0 0 .3rem; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
    p { margin: 0; }
    section, article { min-width: 0; max-width: 100%; margin-bottom: .75rem; }
    .panel { border:1px solid var(--line); padding:16px; background:var(--phone-glass); border-radius:var(--panel-radius); box-shadow:none; }
    .controls { display: flex; flex-wrap: wrap; align-items: end; gap: 8px; margin-bottom: 12px; }
    .controls > * { min-width: 0; max-width: 100%; }
    .child-actions { flex-wrap: wrap; }
    .chat-controls { align-items:center; gap:4px; padding:0 0 12px; margin:12px 0 16px;
      flex-wrap:nowrap; border:0; border-bottom:1px solid var(--line); border-radius:0; background:transparent; box-shadow:none; }
    .chat-controls button { display: inline-flex; align-items: center; justify-content: center; min-width: 44px;
      border-color: transparent; padding: 0 8px; background: transparent; color: var(--muted); }
    .chat-controls button:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
    .conversation-arrows { display: flex; flex: none; }
    .chat-controls .conversation-arrows button { padding: 0; }
    #conversation-field { flex: 1; min-width: 0; }
    #conversation { margin: 0; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); padding-block: 0; text-align: start;
      color:var(--ink); font-weight:550; text-overflow:ellipsis; box-shadow:none; }
    #new span { display: none; }
    #task-notifications { align-self: flex-end; margin-bottom: 10px; }
    label { display: block; font-size:var(--font-control);line-height:var(--line-control); font-weight: 600; }
    select, input:not([type=file], [type=checkbox], [type=radio]), textarea { display: block; margin-top: .3rem;
      width: 100%; min-width: 0; min-height: 44px; padding: .66rem .75rem; font-size:var(--font-section);line-height:var(--line-section); }
    #status, #connection, #voice-status { color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    #status { margin: 12px 0 4px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); overflow-wrap: anywhere; }
    #status:empty { display: none; }
    #connection { min-width: 0; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    main:has(#assistant:is([data-view=chat], [data-view=threads])) #connection { display: none; }
    .phone-toolbar { margin-inline-start: auto; display: flex; flex: none; align-items: center; gap: 1px; }
    .phone-toolbar button { display: grid; place-items: center; min-width: 44px; padding: 0;
      color: var(--ink); border-color: transparent; background: transparent; }
    .phone-toolbar button:hover:not(:disabled) { background: var(--hover); }
    #shared-navigation[data-back] { background: var(--brand-soft); color: var(--brand-ink); }
    #shared-navigation[data-back] .shared-navigation-open, #shared-navigation:not([data-back]) .shared-navigation-back { display: none; }
    main:has(#assistant:not([data-view=chat])) .phone-chat-action,
    main:has(#assistant[data-view=chat]) #signout { display: none; }
    #signout { flex: none; padding-inline: .5rem; border-color: transparent; background: transparent; }
    main:has(#pair:not([hidden])) {
      background: var(--inspector-bg);
    }
    #pair { flex:none; width:min(100%,452px); margin:clamp(32px,8vh,72px) auto 0; }
    #pair > .kada-brand-mark { width: 64px; height: 64px; margin: 0 auto 16px; }
    #pair h2 { margin-bottom: 24px; text-align: center;
      font-size:var(--font-title); font-weight: 650; line-height:var(--line-title); letter-spacing: -.02em; }
    #pair form { padding:24px; border-radius:var(--panel-radius); background:var(--surface); box-shadow:none; }
    #pair label { font-size:var(--font-body);line-height:var(--line-body); }
    .pair-field { position: relative; margin-top: 14px; }
    .pair-field > .workspace-icon { position: absolute; inset: 50% auto auto 17px; transform: translateY(-50%);
      color: var(--muted); pointer-events: none; }
    #token { min-height: 48px; padding-inline-start: 48px; border-radius: 12px; background: var(--panel); font-size:var(--font-section);line-height:var(--line-section); }
    #pair button { display:flex; align-items:center; justify-content:center; gap:10px;
      width:100%; min-height:var(--settings-control-height); margin-top:16px; border-radius:var(--control-radius);
      font-size:var(--font-body);line-height:var(--line-body); }
    .pair-hint { display: flex; align-items: center; justify-content: center; gap: 9px;
      text-align: center; margin-top: 20px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    .pair-hint .workspace-icon { width: 16px; height: 16px; }
    #computers { margin:0; padding:4px 0; border:0; border-bottom:1px solid var(--line); border-radius:0; color:var(--muted); }
    #computers summary { cursor:pointer; overflow-wrap:anywhere; font-size:var(--font-control);line-height:var(--line-control); }
    #computer-links { display: flex; flex-wrap: wrap; gap: .5rem 1rem; list-style: none; padding: 0; margin: .5rem 0 0; }
    #computer-links a { display: inline-flex; align-items: center; min-height: 44px; overflow-wrap: anywhere; }
    #messages { display: grid; gap: 16px; margin: 8px 0 20px; }
    #messages:empty { display: none; }
    .message { position: relative; width: fit-content; max-width: 86%; margin: 0;
      padding: clamp(10px, 2.4vw, 12px) clamp(13px, 3.6vw, 18px); border-radius: 16px;
      overflow-wrap: anywhere; white-space: pre-wrap; font-size:var(--font-body); line-height:var(--line-body); }
    .message-user { justify-self: end; background: var(--user-bubble); color: var(--user-ink); border-end-end-radius: 8px; }
    .message-assistant { max-width: min(384px, calc(100% - var(--reply-indent))); background: var(--phone-glass); border: 1px solid var(--line);
      border-end-start-radius: 8px; box-shadow: var(--phone-shadow); margin-inline-start: var(--reply-indent); }
    .speaker { color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 600; }
    #messages .speaker { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    #messages .message-assistant .speaker { overflow: visible; clip-path: none; font-size:var(--font-hidden); }
    #messages .message-assistant .speaker, .delivery-avatar {
      position: absolute; inset-block-start: 5px; inset-inline-start: calc(3px - var(--reply-indent));
    }
    :is(.speaker, .delivery-avatar) .kada-brand-mark { width: clamp(30px, 7.45vw, 38px); height: auto; aspect-ratio: 1; }
    .reply-audio { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-top: .45rem; }
    .reply-audio audio { width: min(100%, 21rem); }
    .reply-audio span:empty { display: none; }
    .message-attachments { display: grid; gap: .5rem; margin: .65rem 0 0; padding: 0; list-style: none; }
    .message-attachments li { min-width: 0; padding: .6rem; background: var(--surface); border: 1px solid var(--line); border-radius: var(--control-radius); }
    .attachment-actions { display: flex; flex-wrap: wrap; gap: .35rem; margin-top: .35rem; }
    .attachment-preview img { display: block; max-width: 100%; max-height: 60vh; margin-top: .4rem; }
    .attachment-preview pre { max-height: 40vh; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; }
    .task { overflow-wrap: anywhere; }
    #task[data-status=answered]:has(h2:only-child) { display: none; }
    .task p + p, .task button, .task h3 { margin-top: .55rem; }
    .task ol, .task ul { margin: .3rem 0 0; padding-left: 1.4rem; }
    .task li { margin-top: .3rem; }
    .task li button { text-align: left; max-width: 100%; overflow-wrap: anywhere; }
    .task .delivery-files { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
    .delivery-files li { display: flex; align-items: center; gap: 8px; padding: 3px 7px 3px 11px;
      border-top: 1px solid var(--line); }
    .delivery-files button { flex: 1; min-width: 0; margin: 0; border-color: transparent; background: transparent; }
    .delivery-verified { padding: 2px 7px; border-radius: 999px; color: var(--mint-ink); background: var(--mint-bg); font-size:var(--font-caption);line-height:var(--line-caption); white-space: nowrap; }
    #task[data-status=completed]:has(.delivery-files) {
      margin-inline-start: var(--reply-indent); padding: 0; border: 0; background: transparent; box-shadow: none;
    }
    #task[data-status=completed] .delivery-summary {
      position: relative; width: fit-content; max-width: min(100%, 384px); margin: 0 0 clamp(12px, 4.25vw, 22px);
      padding: clamp(11px, 2.55vw, 13px) clamp(13px, 3.65vw, 19px); border: 1px solid var(--line); border-radius: 16px 16px 16px 8px;
      background: var(--phone-glass); box-shadow: var(--phone-shadow); font-size:var(--font-body); line-height:var(--line-body);
      overflow-wrap: anywhere;
    }
    #task:not([data-status=completed]:has(.delivery-files)) .delivery-avatar { display: none; }
    #task[data-status=completed] .delivery-files li {
      margin: 0; border: 1px solid var(--line); border-radius: var(--control-radius);
      background: var(--phone-glass); box-shadow: var(--phone-shadow);
    }
    #task[data-status=completed] .delivery-check { color: var(--mint-ink); }
    .delivery-evidence { margin-top: 7px; padding-inline: 7px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    #task[data-status=completed]:has(.delivery-files) + #child-questions[hidden] + #task-history:not([open]) {
      align-self: start; margin-inline-start: var(--reply-indent); padding: 0 7px; border: 0; background: transparent;
      box-shadow: none; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption);
    }
    #task-history:not([open]) > summary { align-content: center; min-height: 44px; }
    #child-questions form + form { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--line); }
    #child-questions label { margin-top: .55rem; }
    .shared-work { display: grid; gap: 7px; margin: 0 0 13px; }
    #assistant[data-view=chat] .shared-work:not(:has(> :is(#action-approvals, #pending-work):not([hidden]))) { display: none; }
    #assistant[data-view=chat] .shared-work > details:not(:is(#action-approvals, #pending-work)),
    #assistant:is([data-view=shared], [data-view=rooms]) .chat-controls,
    #assistant[data-view=threads] .shared-work > details:not(#shared-threads),
    #assistant[data-view=rooms] .shared-work > :is(details:not(#shared-rooms), #shared-thread-detail),
    #assistant:not([data-view=chat]) :is(#messages, #task, #child-questions, #task-history, #uncertain, #composer) { display: none; }
    .shared-work > details { min-width: 0; margin: 0; padding-inline: 9px; border: 1px solid var(--line);
      border-radius: var(--panel-radius); background: var(--phone-glass); box-shadow: var(--phone-shadow); }
    .shared-work > details > summary { display: flex; align-items: center; gap: 10px; padding: 8px 7px;
      min-height: 48px; list-style: none; }
    .shared-work > details > summary::-webkit-details-marker { display: none; }
    .shared-work > details > summary::after { content: ""; width: 7px; height: 7px; margin-inline: 3px 4px;
      border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(-45deg); }
    .shared-work > details[open] > summary::after { transform: rotate(225deg); }
    .shared-work > details > summary h2 { margin: 0; flex: 1; min-width: 0; font-size:var(--font-body); line-height:var(--line-body); }
    .shared-work > details > summary .workspace-icon { color: var(--muted); }
    #assistant[data-view=chat] #pending-summary .workspace-icon { width: 34px; height: 34px; padding: 6px;
      border-radius: var(--control-radius); background: var(--amber-bg); color: var(--amber-ink); }
    .section-count { display: inline-block; min-width: 24px; padding: 1px 6px; border-radius: 999px;
      color: var(--brand-ink); background: var(--brand-soft); text-align: center; font-size:var(--font-caption);line-height:var(--line-caption); font-variant-numeric: tabular-nums; }
    .section-count:empty { display: none; }
    #approvals-summary :is(.workspace-icon, .section-count) { color: var(--amber-ink); }
    #approvals-summary .section-count { background: var(--amber-bg); }
    #action-approvals { border-color: color-mix(in srgb, var(--amber-ink) 24%, var(--line)); }
    .shared-work > details[open] { padding-bottom: 9px; }
    #pending-tasks, #work-item-list, #shared-thread-list { display: grid; gap: 0; list-style: none; margin: 0; padding: 0; }
    :is(#pending-tasks, #work-item-list, #shared-thread-list) li { min-width: 0; }
    :is(#pending-tasks, #work-item-list, #shared-thread-list) li + li { border-top: 1px solid var(--line); }
    :is(#pending-tasks, #work-item-list, #shared-thread-list) button { width: 100%; min-height: 44px;
      border-color: transparent; background: transparent; text-align: left; overflow-wrap: anywhere; }
    :is(#pending-tasks, #work-item-list, #shared-thread-list) button:hover:not(:disabled) { background: var(--hover); }
    :is(#work-item-list, #shared-thread-list) button[aria-expanded=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 650; }
    #work-item-list li > p { padding-inline: 12px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); overflow-wrap: anywhere; }
    #work-item-list li > p:last-child { padding-bottom: 5px; }
    #shared-thread-list button { display: flex; align-items: center; gap: 9px; }
    #shared-thread-list button > span + span { min-width: 0; }
    #shared-thread-list strong { display: block; font-weight: 620; }
    #shared-thread-list small { display: block; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; }
    #shared-thread-list .thread-answered small { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); overflow: hidden; }
    #shared-thread-list [data-waiting=true] small { width: fit-content; margin-top: 3px; padding: 1px 7px;
      border-radius: 999px; background: var(--amber-bg); color: var(--amber-ink); }
    #shared-thread-list button::after { content: ""; width: 7px; height: 7px; margin-left: auto; flex: none;
      border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(-45deg); }
    .shared-work-heading { display: none; margin: 4px 4px 0; font-size:var(--font-title);line-height:var(--line-title); font-weight: 650; letter-spacing: -.02em; }
    #assistant[data-view=rooms] .shared-work-heading { display: block; }
    .paired-device { display: none; align-items: center; gap: 12px; min-height: 62px; padding: 11px 8px;
      border-bottom: 1px solid var(--line); }
    .paired-device > .workspace-icon, .room-identity > .workspace-icon, .approval-identity > .workspace-icon {
      width: 44px; height: 44px; padding: 10px; border-radius: var(--control-radius);
      color: var(--muted); background: var(--panel);
    }
    .approval-identity > .workspace-icon { color: var(--amber-ink); background: var(--amber-bg); }
    .paired-device strong { display: block; overflow-wrap: anywhere; }
    .paired-device-copy { flex: 1; min-width: 0; }
    .paired-device-copy small { display: block; color: var(--muted); }
    .paired-device .paired-status { color: var(--mint-ink); background: var(--mint-bg); border-radius: 999px; padding: 2px 9px; font-size:var(--font-caption);line-height:var(--line-caption); }
    #assistant[data-view=shared] .shared-work { gap: 0; align-content: start; flex: 1; margin-top: 14px; padding: 10px 12px; border: 1px solid var(--line);
      border-radius: var(--panel-radius); background: var(--phone-glass); box-shadow: var(--phone-shadow); }
    #assistant[data-view=shared] .shared-work > details { padding-inline: 0;
      border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: none; box-shadow: none; }
    #assistant[data-view=shared] .paired-device { display: flex; }
    #assistant[data-view=threads] .chat-controls {
      box-shadow: none; background: transparent; border-color: transparent; padding: 0; gap: 12px; margin-block: 0 14px;
    }
    #assistant[data-view=threads] .conversation-arrows { display: none; }
    #assistant[data-view=threads] #conversation { border: 1px solid var(--control-line); background: var(--phone-glass); text-align: start; }
    #assistant[data-view=threads] #new { gap:6px; color:var(--ink); background:var(--surface); border-color:var(--control-line); }
    #assistant[data-view=threads] #new:hover:not(:disabled) { background:var(--hover); }
    #assistant[data-view=threads] #new span { display: inline; white-space: nowrap; }
    #shared-assistant-project-list { list-style: none; margin: 0; padding: 0; }
    #shared-assistant-project-list li + li { border-top: 1px solid var(--line); }
    #shared-assistant-project-list a { display: flex; align-items: center; min-height: 44px; padding: 7px 10px; overflow-wrap: anywhere; }
    #shared-assistant-project-list a:hover { background: var(--hover); border-radius: var(--control-radius); }
    .shared-detail { margin-top: 10px; padding: 14px; background: var(--phone-glass);
      border: 1px solid var(--line); border-radius: var(--panel-radius); box-shadow: var(--phone-shadow); overflow-wrap: anywhere; }
    .shared-detail h3 { font-size:var(--font-section); line-height:var(--line-section); }
    .shared-detail h4 { margin: 13px 0 6px; }
    .shared-detail .controls { flex-wrap: wrap; }
    #work-item-detail, #shared-room-detail { background: var(--panel); box-shadow: none; border-color: var(--line); }
    #work-item-detail li + li { margin-top: .45rem; }
    .shared-detail p { white-space: pre-wrap; }
    .shared-queue { margin-block: .75rem; border-top: 1px solid var(--line); padding-top: .75rem; }
    .shared-queue :is(h4, h5) { margin: 0; }
    .shared-queue h5 { font-size:var(--font-control);line-height:var(--line-control); }
    .shared-queue-row { margin: 0; padding: .7rem 0; }
    .shared-queue-row + .shared-queue-row { border-top: 1px solid var(--line); }
    .shared-queue-row header { min-height: 0; justify-content: space-between; align-items: start; }
    .shared-queue-row h5 { min-width: 0; overflow-wrap: anywhere; }
    .shared-queue-meta { color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    .shared-queue summary { min-height: 44px; padding-block: .65rem; color: var(--link); }
    .shared-queue .controls { margin: .4rem 0 0; }
    .shared-queue .controls:empty { display: none; }
    .shared-queue button, .queue-editor button { max-width: 100%; overflow-wrap: anywhere; }
    .shared-queue [role=alert], #shared-queue-error { color: var(--error); background: var(--error-bg);
      padding: 8px 10px; border-radius: var(--control-radius); overflow-wrap: anywhere; }
    .queue-editor { width: min(31rem, calc(100% - 28px)); max-height: calc(100dvh - 28px); padding: clamp(14px, 4vw, 22px); }
    .queue-editor fieldset { display: grid; gap: .7rem; margin: 0; padding: 0; border: 0; min-width: 0; }
    .queue-editor p { margin-top: .65rem; }
    .queue-editor .kada-action-row { margin-top: .8rem; }
    .shared-thread-heading { border-bottom: 1px solid var(--line); padding-bottom: 10px; margin-bottom: 12px; }
    .shared-thread-heading h3 { margin: 0; }
    .thread-state { width: fit-content; margin-top: 5px; padding: 1px 8px; border-radius: 999px;
      color: var(--brand-ink); background: var(--brand-soft); font-size:var(--font-caption);line-height:var(--line-caption); }
    .shared-thread-messages { display: grid; gap: 13px; }
    .thread-message { display: grid; justify-items: start; gap: 3px; }
    .thread-message:has(.message-user) { justify-items: end; }
    .thread-message .message { max-width: 87%; font-size:var(--font-body);line-height:var(--line-body); padding: 10px 13px; border-radius: 16px; }
    .thread-message .message-user { border-end-end-radius: 8px; }
    .thread-message .message-assistant { margin: 0; border-end-start-radius: 8px; background: var(--panel); border: 1px solid var(--line); box-shadow: none; }
    .thread-message small { padding-inline: 4px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    #assistant[data-view=threads] .shared-work { flex: 1; grid-template-rows: auto minmax(min-content, 1fr); }
    #shared-thread-detail { margin-top: 0; }
    #assistant:not([data-view=threads]) #shared-thread-detail, #shared-threads:not([open]) + #shared-thread-detail { display: none; }
    #shared-thread-detail > .controls:last-child:empty { display: none; }
    .thread-answer { margin-block: 11px 0; }
    .thread-answer > p { font-weight: 550; }
    .thread-answer > .controls { flex-wrap: wrap; margin: 6px 0 8px; }
    .thread-reply { display: grid; grid-template-columns: minmax(0, 1fr) 44px; align-items: end; gap: 3px;
      padding: 4px 4px 4px 10px; border: 1px solid var(--control-line); border-radius: 12px;
      background: var(--surface); }
    .thread-reply:focus-within { outline: 2px solid var(--focus); outline-offset: -1px; }
    .thread-reply textarea { min-height: 44px; max-height: 25dvh; margin: 0; padding: 10px 3px;
      border: 0; outline: 0; background: transparent; font-size:var(--font-section);line-height:var(--line-section); resize: none; }
    @supports (field-sizing: content) { .thread-reply textarea { field-sizing: content; } }
    .thread-reply button { display: grid; place-items: center; width: 44px; padding: 5px;
      border-color: transparent; background-clip: content-box; font-size:var(--font-hidden); }
    .thread-reply .workspace-icon { width: 18px; height: 18px; }
    .room-selection { display: none; align-items: center; grid-template-columns: auto auto minmax(0, 1fr); gap: 10px;
      margin: 8px 0 14px; padding: 6px 10px; border: 1px solid var(--line);
      border-radius: 12px; background: var(--phone-glass); box-shadow: var(--card-shadow); }
    #assistant[data-view=rooms] .room-selection { display: grid; }
    .room-selection label { font-weight: 500; color: var(--muted); }
    #shared-room { margin: 0; border: 0; border-radius: 8px; background: var(--brand-soft); color: var(--brand-ink); }
    .room-identity { display: flex; align-items: center; gap: 10px; margin: -14px -14px 6px; padding: 12px 14px;
      border-bottom: 1px solid var(--line); border-radius: var(--panel-radius) var(--panel-radius) 0 0; background: var(--surface); }
    .room-identity > .workspace-icon { background: var(--brand-soft); color: var(--brand-ink); }
    .room-identity > div { min-width: 0; }
    .room-identity h3 { margin: 0; }
    .room-identity p { color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
    #shared-room-messages { list-style: none; margin: 0; padding: 0; }
    #shared-room-messages li { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 1px 10px; padding: .7rem 0; }
    #shared-room-messages li > :not(.room-speaker) { min-width: 0; grid-column: 2; }
    #shared-room-messages li strong { font-size:var(--font-body);line-height:var(--line-body); }
    .room-speaker { grid-row: 1 / span 2; align-self: start; display: grid; place-items: center;
      width: 28px; height: 28px; border-radius: 8px; background: var(--brand-soft); color: var(--brand-ink); }
    .room-speaker .workspace-icon { width: 16px; height: 16px; }
    #room-history-actions { flex-wrap: wrap; justify-content: center; margin: 8px 0 0; }
    #room-history-actions:not(:has(> button:not([hidden]))) { display: none; }
    #room-history-actions:has(> button:not([hidden])) { border-top: 1px solid var(--line); }
    #room-history-actions button { border-color: transparent; background: transparent; color: var(--link); }
    #shared-room-messages li + li { border-top: 1px solid var(--line); }
    #shared-room-composer { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px;
      position: sticky; bottom: var(--composer-bottom); margin-block: auto 0; padding: 12px;
      border: 1px solid var(--control-line); border-radius: 16px; background: var(--toolbar); box-shadow: var(--card-shadow);
      -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
    #assistant:not([data-view=rooms]) #shared-room-composer { display: none; }
    #shared-room-composer :is(select, textarea) { margin: 0; }
    #shared-room-prompt, #shared-room-feedback { grid-column: 1 / -1; }
    #shared-room-prompt { min-height: 44px; max-height: 26dvh; resize: none; }
    @supports (field-sizing: content) { #shared-room-prompt { field-sizing: content; } }
    #shared-room-send { grid-column: 3; grid-row: 1; }
    #shared-room-status:empty, #shared-room-feedback:empty { display: none; }
    #approval-list { display: grid; gap: .8rem; list-style: none; margin: 0; padding: 0; overflow-wrap: anywhere; }
    #approval-list li { padding: clamp(11px, 3vw, 16px); border: 1px solid var(--line);
      border-radius: var(--panel-radius); background: var(--surface); }
    .approval-identity { display: flex; align-items: center; gap: 11px; margin-bottom: 10px;
      padding-bottom: 10px; border-bottom: 1px solid var(--line); }
    .approval-identity > div { min-width: 0; }
    .approval-identity h3 { margin: 0; font-size:var(--font-section);line-height:var(--line-section); }
    #approval-list p { color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
    #approval-list pre { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 16rem; overflow: auto;
      margin: 0 0 12px; padding: 0 11px 10px; border-radius: 0 0 var(--control-radius) var(--control-radius);
      background: var(--panel); color: var(--ink); font-size:var(--font-control);line-height:var(--line-control); }
    #approval-list .approval-parameters { margin-top: 10px; padding: 7px 11px 4px; background: var(--panel);
      border-radius: var(--control-radius) var(--control-radius) 0 0; color: var(--ink); font-weight: 650; }
    #approval-list .controls { align-items: stretch; flex-wrap: wrap; margin: .55rem 0 0; }
    #approval-list .controls button { flex: 1 1 7rem; }
    .receipt { margin-top: .5rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .4rem; }
    #uncertain { background: var(--amber-bg); color: var(--amber-ink); }
    .receipt .pending-message { flex-basis: 100%; overflow-wrap: anywhere; white-space: pre-wrap; }
    #composer { display: grid; grid-template-columns: 44px minmax(0, 1fr) 44px; align-items: end; gap: 0 7px;
      position: sticky; bottom: var(--composer-bottom); z-index: 1; margin: auto 0 0;
      padding: clamp(8px, 2.35vw, 12px) clamp(10px, 2.65vw, 14px); border: 1px solid var(--control-line);
      border-radius: 16px; background: var(--toolbar); box-shadow: var(--card-shadow);
      -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
    #composer:focus-within { border-color: var(--focus); }
    button.primary.accent { border-color: var(--primary); background: var(--primary); color: var(--primary-fg); }
    button.primary.accent:hover:not(:disabled) { border-color: var(--primary-hover); background: var(--primary-hover); }
    #conversation-search-dialog { width: min(28rem, calc(100vw - 32px)); padding: 16px; }
    #conversation-search-dialog .actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    #conversation-search-dialog h2 { margin: 0; }
    #conversation-search-results { display: grid; gap: 5px; max-height: 46dvh; margin-top: 9px; overflow: auto; }
    #conversation-search-results button { text-align: start; overflow-wrap: anywhere; }
    #prompt { margin: 0; min-height: 44px; max-height: 28dvh; border: 0; background: transparent; padding: 10px 2px 10px 6px;
      font-size:var(--font-section);line-height:var(--line-section); resize: none; }
    #prompt::placeholder { color: var(--muted); }
    @supports (field-sizing: content) { #prompt { field-sizing: content; } }
    #send { display:grid; place-items:center; width:44px; height:44px; flex:none; border-radius:var(--control-radius); padding:0; }
    textarea { min-height: 6rem; line-height:var(--line-body); resize: vertical; }
    .compose-actions { grid-column: 1 / -1; display: flex; align-items: center; gap: .35rem; flex-wrap: wrap; }
    .compose-actions:has(#file-names[data-selected=true], button:not([hidden])) { margin-top: 7px; }
    #voice-status { grid-column: 1 / -1; }
    #voice-status:not(:empty) { margin-top: .5rem; }
    #file-label { position: relative; display: grid; place-items: center; min-height: 44px; color: var(--muted);
      border-radius: var(--control-radius); cursor: pointer; }
    #file-label:hover { background: var(--hover); }
    #file-label::after { content: ""; position: absolute; inset: 10px -3px 10px auto; border-right: 1px solid var(--line); }
    .visually-hidden, #file-names:not([data-selected=true]) { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
      overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    #file-label:focus-within { outline: 2px solid var(--focus); outline-offset: 2px; }
    #file-names { color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); overflow-wrap: anywhere; }
    #assistant { min-height:0; overflow-y:auto; overscroll-behavior-y:contain; scrollbar-gutter:stable; }
    #assistant > * { flex-shrink:0; }
    #assistant > :is(#composer,#shared-room-composer) { flex-shrink:0; }
    :is(.task,#approval-list,#uncertain) button.primary { background:var(--surface); color:var(--ink); border-color:var(--control-line); }
    :is(.task,#approval-list,#uncertain) button.primary:hover:not(:disabled) { background:var(--hover); }
    #assistant[data-view=chat] .shared-work { margin-bottom:var(--space-section); }
    #assistant[data-view=shared] .shared-work { margin-top:12px; }
    #assistant[data-view=shared] .shared-work > details:last-child { border-bottom:0; }
    @media (min-width:681px) {
      #assistant :is(button:not(#send),summary,input:not([type=checkbox],[type=radio],[type=file]),select) { min-height:var(--settings-control-height); }
      .phone-toolbar button { min-width:36px; height:36px; }
      #pair { width:min(100%,452px); }
      #assistant[data-view=chat] { max-width:780px; width:100%; margin-inline:auto; }
      #assistant[data-view=shared], #assistant[data-view=threads], #assistant[data-view=rooms] { width:100%; max-width:1040px; margin-inline:auto; }
      #assistant[data-view=shared] .shared-work { padding:16px 20px; }
      #assistant[data-view=shared] .shared-work > details { padding-inline:4px; }
      #composer { margin-inline:auto; width:min(100%,780px); }
    }
    @media (max-width: 680px) {
      body.kada-desktop { padding: 0; }
      main.kada-window { width:100%; min-height:0; }
      .kada-titlebar { height:calc(var(--settings-toolbar-height) + env(safe-area-inset-top)); min-height:calc(var(--settings-toolbar-height) + env(safe-area-inset-top)); padding-top:env(safe-area-inset-top); }
    }
    @media (prefers-reduced-transparency: reduce) {
      .kada-titlebar, #composer, #shared-room-composer { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
    }
    @media (prefers-contrast: more) {
      .kada-titlebar, #composer, #shared-room-composer { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
    }
    @media (max-width: 420px) {
      .panel { padding: .8rem; }
      .chat-controls { gap: 0; padding-inline: 1px; }
      #composer { padding: 5px 7px; }
      #shared-room-composer { gap: 6px; }
      #shared-room-send { padding-inline: 8px; white-space: nowrap; }
    }
  </style>
  <script src="/remote/app.js" defer></script>
</head>
<body class="kada-desktop kada-controls">
  ${kadaBrandSymbol}
  ${workspaceIcons}
  <svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="i-phone-clip" viewBox="0 0 24 24"><path d="m8 13 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7l9-9m4 6-8 8a1.5 1.5 0 0 1-2-2l8-8"/></symbol>
    <symbol id="i-phone-connect" viewBox="0 0 24 24"><path d="M2 12h9m-4-4 4 4-4 4m7-12a12 12 0 0 1 0 16m4-18a15 15 0 0 1 0 20"/></symbol>
    <symbol id="i-phone-key" viewBox="0 0 24 24"><path d="M15 3a6 6 0 0 0-5.8 7.5L3 17v4h4v-3h3v-3l2-2A6 6 0 1 0 15 3Z"/><circle cx="16" cy="8" r="1.5"/></symbol>
    <symbol id="i-phone-shield" viewBox="0 0 24 24"><path d="M12 2 21 6v5a10 10 0 0 1-9 10 10 10 0 0 1-9-10V6Z"/></symbol>
    <symbol id="i-phone-room" viewBox="0 0 24 24"><circle cx="10" cy="7" r="3.5"/><path d="M3 20v-2a7 5 0 0 1 14 0v2Zm14-16a3.5 3.5 0 0 1 0 7m2 3a5 4 0 0 1 3 4v2"/></symbol>
    <symbol id="i-phone-device" viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/></symbol>
    <symbol id="i-phone-layers" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8Zm10 9-10 5-10-5m20 4-10 5-10-5"/></symbol>
    <symbol id="i-phone-send" viewBox="0 0 24 24"><path d="m3 4 18 8-18 8 4-8zm4 8h14"/></symbol>
  </svg>
  <main class="kada-window">
    <header class="kada-titlebar">
      <div class="kada-title-identity">${kadaBrandMark}<h1>Kada</h1></div>
      <div class="phone-toolbar" id="phone-toolbar" hidden>
        <button type="button" class="phone-chat-action" id="search-conversations" aria-label="Search conversations" title="Search conversations" aria-haspopup="dialog">${workspaceIcon('search')}</button>
        <button type="button" class="phone-chat-action" id="open-pending-work" aria-label="Pending work and approvals" title="Pending work and approvals">${workspaceIcon('bell')}</button>
        <button type="button" id="shared-navigation" aria-label="Shared work" title="Shared work" aria-controls="shared-work">
          <span class="shared-navigation-open">${workspaceIcon('sliders')}</span>
          <span class="shared-navigation-back">${workspaceIcon('back')}</span>
        </button>
      </div>
      <p id="connection" hidden></p><button type="button" id="signout" hidden>Sign out</button>
    </header>
    <div class="kada-content">
    <p id="status" role="status" aria-live="polite"></p>
    <section id="pair" hidden>
      ${kadaBrandMark}
      <h2>Pair this device</h2>
      <form id="pair-form" class="panel">
        <label for="token">Device pairing token</label>
        <div class="pair-field">${workspaceIcon('phone-key')}<input id="token" type="password" required autocomplete="off" spellcheck="false" autocapitalize="off" aria-describedby="pair-hint"></div>
        <button class="primary">${workspaceIcon('phone-connect')}Connect</button>
      </form>
      <p class="pair-hint" id="pair-hint">${workspaceIcon('phone-shield')}<span>Use the pairing token from your host computer.</span></p>
    </section>
    <div id="assistant" data-view="chat" hidden>
      <details class="panel" id="computers" hidden>
        <summary id="current-computer"></summary>
        <ul id="computer-links"></ul>
      </details>
      <h2 class="shared-work-heading">Shared work</h2>
      <div class="controls chat-controls">
        <div class="conversation-arrows" role="group" aria-label="Conversations">
          <button type="button" id="conversation-previous" aria-label="Previous conversation" disabled>${workspaceIcon('back')}</button>
          <button type="button" id="conversation-next" aria-label="Next conversation" disabled>${workspaceIcon('forward')}</button>
        </div>
        <div id="conversation-field"><label class="visually-hidden" for="conversation">Conversation</label><select id="conversation"></select></div>
        <button type="button" id="new" aria-label="New chat" title="New chat">${workspaceIcon('new')}<span>New chat</span></button>
      </div>
      <div class="room-selection">
        ${workspaceIcon('phone-room')}<label for="shared-room">Room</label><select id="shared-room"></select>
      </div>
      <button type="button" id="task-notifications" hidden>Enable task notifications</button>
      <div class="shared-work" id="shared-work">
      <div class="paired-device">
        ${workspaceIcon('phone-device')}<div class="paired-device-copy"><strong id="paired-device-name"></strong><small>Paired for shared work</small></div>
        <span class="paired-status">Paired</span>
      </div>
      <details id="action-approvals" class="kada-disclosure" open hidden>
        <summary id="approvals-summary">${workspaceIcon('phone-shield')}<h2>Action approvals</h2><span class="section-count" id="approval-count"></span></summary>
        <ul id="approval-list"></ul>
      </details>
      <details id="pending-work" class="kada-disclosure" open hidden>
        <summary id="pending-summary">${workspaceIcon('file')}<h2>Pending work</h2><span class="section-count" id="pending-count"></span></summary>
        <ul id="pending-tasks"></ul>
      </details>
      <details id="shared-work-items" class="kada-disclosure" hidden>
        <summary>${workspaceIcon('phone-layers')}<h2>Shared work items</h2><span class="section-count" id="work-item-count"></span></summary>
        <ul id="work-item-list"></ul>
        <div class="shared-detail" id="work-item-detail" hidden></div>
      </details>
      <details id="shared-threads" class="kada-disclosure" hidden>
        <summary id="shared-threads-summary">${workspaceIcon('chat')}<h2>Shared threads</h2><span class="section-count" id="shared-thread-count"></span></summary>
        <ul id="shared-thread-list"></ul>
      </details>
      <div class="shared-detail" id="shared-thread-detail" hidden></div>
      <details id="shared-rooms" class="kada-disclosure" hidden>
        <summary id="shared-rooms-summary">${workspaceIcon('phone-room')}<h2>Shared rooms</h2><span class="section-count" id="shared-room-count"></span></summary>
        <div class="shared-detail" id="shared-room-detail" hidden>
          <div class="room-identity" id="room-identity" hidden>
            ${workspaceIcon('phone-layers')}<div><h3 id="room-name"></h3><p id="room-members"></p></div>
          </div>
          <p id="shared-room-status" role="status"></p>
          <ol id="shared-room-messages" aria-label="Room messages"></ol>
          <div class="controls" id="room-history-actions">
            <button type="button" id="shared-room-older" hidden>Older room messages</button>
            <button type="button" id="shared-room-latest" hidden>Latest room messages</button>
          </div>
        </div>
      </details>
      <details id="shared-assistant-projects" class="kada-disclosure" hidden>
        <summary><h2>Assistant settings</h2></summary>
        <ul id="shared-assistant-project-list"></ul>
      </details>
      </div>
      <form id="shared-room-composer" hidden>
        <label for="shared-room-member">Send to</label>
        <select id="shared-room-member"></select>
        <label class="visually-hidden" for="shared-room-prompt">Room message</label>
        <textarea id="shared-room-prompt" maxlength="8000" rows="1" placeholder="Message this room…" required></textarea>
        <button class="primary accent" type="submit" id="shared-room-send">Send to room</button>
        <p id="shared-room-feedback" role="status"></p>
      </form>
      <section id="messages" role="log" aria-label="Conversation messages"></section>
      <section id="task" class="panel task" hidden aria-label="Task progress"></section>
      <section id="child-questions" class="panel task" hidden aria-label="Child task questions"></section>
      <details id="task-history" class="panel task" hidden>
        <summary>Task history</summary>
        <ol id="task-events"></ol>
      </details>
      <section id="uncertain" class="panel receipt" hidden aria-label="Message receipt"></section>
      <form id="composer" class="panel">
        <label id="file-label" for="files" title="Attach files"><span class="visually-hidden">Attach files</span>${workspaceIcon('phone-clip')}<input class="visually-hidden" id="files" type="file" multiple aria-describedby="file-names"></label>
        <label class="visually-hidden" for="prompt">Message</label>
        <textarea id="prompt" rows="1" placeholder="Message Kada…" maxlength="12000"></textarea>
        <button class="primary" id="send" type="submit" aria-label="Send">${workspaceIcon('phone-send')}</button>
        <div class="compose-actions">
          <span id="file-names">Up to 4 files, 5 MB each</span>
          <button type="button" id="record-voice" aria-describedby="voice-status" hidden>Record voice</button>
          <button type="button" id="cancel-voice" hidden>Cancel recording</button>
        </div>
        <p id="voice-status" role="status"></p>
      </form>
    </div>
    </div>
  </main>
  <dialog id="conversation-search-dialog" aria-labelledby="conversation-search-title">
    <div class="actions"><h2 id="conversation-search-title">Search conversations</h2><button type="button" id="close-conversation-search" aria-label="Close search">${workspaceIcon('close')}</button></div>
    <input type="search" id="conversation-search-input" aria-label="Conversation title" autofocus>
    <div id="conversation-search-results" aria-live="polite"></div>
  </dialog>
  <dialog id="shared-queue-editor" class="queue-editor" aria-labelledby="shared-queue-title">
    <form id="shared-queue-form">
      <h2 id="shared-queue-title">Edit queued work</h2>
      <fieldset id="shared-queue-fields">
        <label>Full requirements<textarea id="shared-queue-message" required maxlength="32000"></textarea></label>
        <label>Cost ceiling (US$)<input id="shared-queue-cost" type="number" min="0" step="any" required></label>
        <label>Time limit (seconds)<input id="shared-queue-duration" type="number" min="0.001" step="0.001" required></label>
        <label>Token limit (optional)<input id="shared-queue-tokens" type="number" min="1" step="1"></label>
      </fieldset>
      <p id="shared-queue-error" role="alert" hidden></p>
      <div class="kada-action-row">
        <button type="button" id="shared-queue-cancel">Cancel changes</button>
        <button type="submit" id="shared-queue-save" class="primary">Save queued work</button>
      </div>
    </form>
  </dialog>
</body>
</html>`;

export const remoteScript = String.raw`
"use strict";

const field = (id) => document.getElementById(id);
const pair = field("pair");
const assistant = field("assistant");
const sharedNavigation = field("shared-navigation");
const signout = field("signout");
const notifications = field("task-notifications");
const status = field("status");
const conversations = field("conversation");
const previousConversation = field("conversation-previous");
const nextConversation = field("conversation-next");
const conversationSearch = field("conversation-search-dialog");
const conversationSearchInput = field("conversation-search-input");
const pendingWork = field("pending-work");
const pendingTasks = field("pending-tasks");
const approvalsPanel = field("action-approvals");
const approvalList = field("approval-list");
const workItemsPanel = field("shared-work-items");
const workItemList = field("work-item-list");
const workItemDetail = field("work-item-detail");
const sharedThreads = field("shared-threads");
const sharedThreadList = field("shared-thread-list");
const sharedThreadDetail = field("shared-thread-detail");
const assistantProjects = field("shared-assistant-projects");
const assistantProjectList = field("shared-assistant-project-list");
const roomPanel = field("shared-rooms");
const roomPicker = field("shared-room");
const roomDetail = field("shared-room-detail");
const roomStatus = field("shared-room-status");
const roomMessages = field("shared-room-messages");
const roomOlder = field("shared-room-older");
const roomLatest = field("shared-room-latest");
const roomComposer = field("shared-room-composer");
const roomMember = field("shared-room-member");
const roomPrompt = field("shared-room-prompt");
const roomSend = field("shared-room-send");
const roomFeedback = field("shared-room-feedback");
const task = field("task");
const childQuestions = field("child-questions");
const taskHistory = field("task-history");
const taskEvents = field("task-events");
const messages = field("messages");
const uncertain = field("uncertain");
const prompt = field("prompt");
const fileInput = field("files");
const send = field("send");
const recordVoice = field("record-voice");
const cancelVoice = field("cancel-voice");
const voiceStatus = field("voice-status");
const voiceSeconds = 30;
const voiceSampleRate = 16_000;

let token = sessionStorage.getItem("kada-device-token") || "";
let identity = null;
let connectionAttempt = 0;
let conversationId = "";
let pending;
let editor = { draft: undefined, saving: Promise.resolve() };
let voiceCapture;
let replyAudio;
let busy = false;
let canSend = true;
let refreshVersion = 0;
let listVersion = 0;
let approvalVersion = 0;
let approvalSnapshot = "";
const approvalDecisions = new Map();
let workItemsVersion = 0;
let workItemVersion = 0;
let selectedWorkItem = "";
let selectedWorkItemRun = "";
const workItemAnswerForms = new Map();
const workItemControlRequests = new Set();
const workItemEditForms = new Map();
let sharedThreadListVersion = 0;
let assistantProjectListVersion = 0;
let assistantProjectSnapshot = "";
let sharedThreadVersion = 0;
let sharedThreadListSnapshot = "";
let sharedThreadSnapshot = "";
let selectedSharedThread = "";
let sharedThreadBefore = null;
let sharedThreadAnswer;
const sharedThreadActions = new Map();
let sharedQueueOffset = 0;
let sharedQueueError = "";
let sharedQueueEdit;
const sharedQueueRequests = new Map();
const sharedQueueBusy = new Set();
const sharedQueueEditor = field("shared-queue-editor");
const sharedQueueForm = field("shared-queue-form");
let selectedRoom = "";
let roomBefore = null;
let roomListVersion = 0;
let roomViewVersion = 0;
let roomListSnapshot = "";
let roomMessageSnapshot = "";
let roomMemberSnapshot = "";
let roomView;
const roomDrafts = new Map();
let historyCursor = null;
let shownTask = "";
const childAnswerForms = new Map();
const questionAnswerForms = new Map();
const pendingChildActions = new Map();
let disconnected = false;
let pushSettings;

function bookKey() { return "kada:composer:" + identity.pairingId; }
function selectionKey() { return "kada:conversation:" + identity.pairingId; }

function composerRecords(key = bookKey()) {
  return new Map(JSON.parse(localStorage.getItem(key) || "[]"));
}

async function changeComposer(change, key = bookKey()) {
  if (!navigator.locks) throw new RequestError(409, "This browser cannot safely save or send drafts. Use a browser that supports Web Locks.");
  return navigator.locks.request(key, () => {
    const records = composerRecords(key);
    const result = change(records);
    try {
      if (records.size) localStorage.setItem(key, JSON.stringify([...records]));
      else localStorage.removeItem(key);
    } catch {
      throw new RequestError(409, "Browser storage is full or unavailable. Keep this page open and copy your draft before leaving.");
    }
    return result;
  });
}

function restoreComposer() {
  discardVoice();
  const record = composerRecords().get(conversationId);
  pending = record?.state === "pending" ? record : undefined;
  editor = { draft: record?.state === "draft" ? record : undefined, saving: Promise.resolve() };
  prompt.value = editor.draft?.text ?? "";
  fileInput.value = "";
  selectFiles();
}

async function migratePending(value, candidate) {
  if (sessionStorage.getItem("kada-device-token") !== value || sessionStorage.getItem("kada-composer-pairing")) return;
  const key = ["kada", "pending", candidate.accountId, candidate.deviceId].join(":");
  const legacy = JSON.parse(localStorage.getItem(key) || "[]");
  const saved = JSON.parse(sessionStorage.getItem(key) || "[]");
  if (!legacy.length && !saved.length) return;
  await changeComposer((records) => {
    for (const [id, message] of [...saved, ...legacy.map(([id, messageId]) => [id, { messageId }])]) {
      if (!records.has(id)) records.set(id, { ...message, state: "pending" });
    }
  }, "kada:composer:" + candidate.pairingId);
  sessionStorage.removeItem(key);
  localStorage.removeItem(key);
}

class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function request(path, init = {}, bearer = token) {
  const response = await fetch("/remote/api" + path, {
    ...init,
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    headers: { Authorization: "Bearer " + bearer, ...init.headers },
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => ({}));
    throw new RequestError(response.status, failure.error || "The request failed.");
  }
  return response;
}

async function get(path) { return (await request(path)).json(); }

async function post(path, value) {
  return (await request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })).json();
}

function report(error) {
  disconnected = !(error instanceof RequestError);
  status.textContent = error instanceof RequestError ? error.message : "The connection dropped. Reconnect to check your conversation.";
}

async function refreshPushSettings(device) {
  if (!navigator.serviceWorker || typeof PushManager === "undefined" || typeof Notification === "undefined") return;
  try {
    const settings = await get("/push");
    let subscribed = settings.subscribed;
    if (subscribed) {
      const registration = await navigator.serviceWorker.getRegistration("/remote/");
      subscribed = Boolean(await registration?.pushManager.getSubscription());
    }
    if (identity !== device) return;
    pushSettings = { ...settings, subscribed };
    notifications.hidden = !settings.publicKey;
    notifications.textContent = subscribed ? "Disable task notifications" : "Enable task notifications";
  } catch {
    if (identity === device) notifications.hidden = true;
  }
}

function element(tag, text, container) {
  const node = document.createElement(tag);
  node.textContent = text;
  container.append(node);
  return node;
}

function messageSpeaker(tag, fromUser, container) {
  const speaker = element(tag, fromUser ? "You" : "Kada", container);
  speaker.className = "speaker";
  if (!fromUser) speaker.innerHTML = ${JSON.stringify(kadaBrandMark)} + "Kada";
}

function sectionCount(id, count) {
  field(id).textContent = count ? String(count) : "";
}

function action(text, container, run) {
  const button = element("button", text, container);
  button.type = "button";
  button.addEventListener("click", async () => {
    button.disabled = true;
    try { await run(); }
    catch (error) { report(error); }
    finally { button.disabled = false; }
  });
  return button;
}

function showRemoteView(view) {
  const previous = assistant.dataset.view;
  assistant.dataset.view = view;
  const destination = view === "chat" ? "Shared work" : view === "shared" ? "Back to conversation" : "Back to shared work";
  if (view === "chat") delete sharedNavigation.dataset.back;
  else sharedNavigation.dataset.back = "";
  sharedNavigation.setAttribute("aria-label", destination);
  sharedNavigation.title = destination;
  if (view === "chat" || view === "shared" && previous === "chat") {
    pendingWork.open = approvalsPanel.open = view === "chat";
  }
  sharedThreads.open = view === "threads";
  roomPanel.open = view === "rooms";
}

function conversationPath(id = conversationId) { return "/conversations/" + encodeURIComponent(id); }

function conversationPosition() {
  return Array.from(conversations.children).findIndex(option => option.value === conversationId);
}

function updateConversationNavigation() {
  const position = conversationPosition();
  previousConversation.disabled = position <= 0;
  nextConversation.disabled = position < 0 || position + 1 >= conversations.children.length;
}

function renderConversationSearch() {
  const results = field("conversation-search-results");
  const query = conversationSearchInput.value.trim().toLocaleLowerCase();
  results.replaceChildren();
  for (const option of conversations.children) {
    if (!option.textContent.toLocaleLowerCase().includes(query)) continue;
    action(option.textContent, results, () => {
      conversationSearch.close();
      choose(option.value);
    });
  }
  if (!results.children.length) element("p", "No matching conversations.", results);
}

function addLocalConversation(id, record) {
  const title = record?.state === "draft" ? "Unsent conversation" : record ? "Pending conversation" : "New conversation";
  const option = element("option", title, conversations);
  option.value = id;
  if (!record) option.dataset.emptyConversation = "true";
}

function choose(id) {
  conversationId = id || crypto.randomUUID();
  localStorage.setItem(selectionKey(), conversationId);
  const empty = conversations.querySelector("[data-empty-conversation]");
  if (empty && empty.value !== conversationId) {
    const record = composerRecords().get(empty.value);
    empty.remove();
    if (record) addLocalConversation(empty.value, record);
  }
  conversations.value = conversationId;
  if (!conversations.value) {
    addLocalConversation(conversationId, composerRecords().get(conversationId));
    conversations.value = conversationId;
  }
  updateConversationNavigation();
  resetConversationView();
  restoreComposer();
  refresh().catch(report);
  updateComposer();
}

function resetConversationView() {
  stopReplyAudio();
  refreshVersion++;
  canSend = true;
  historyCursor = null;
  shownTask = "";
  messages.replaceChildren();
  taskEvents.replaceChildren();
  taskHistory.hidden = true;
  taskHistory.open = false;
  task.replaceChildren();
  task.hidden = true;
  childQuestions.replaceChildren();
  childQuestions.hidden = true;
  uncertain.hidden = true;
  uncertain.replaceChildren();
}

async function refreshList() {
  const version = ++listVersion;
  const [rows] = await Promise.all([get("/conversations"), refreshApprovals(), refreshWorkItems(), refreshSharedThreads(), refreshSharedRooms(), refreshAssistantProjects()]);
  if (version !== listVersion || !identity) return;
  conversations.replaceChildren();
  pendingTasks.replaceChildren();
  for (const row of rows) {
    const state = row.task && taskStatusLabel(row.task.status);
    const reason = row.task?.question ?? row.task?.reason;
    const option = element("option", [row.title, state, reason].filter(Boolean).join(" · "), conversations);
    option.value = row.conversationId;
    if (row.task?.group === "pending") {
      const item = element("li", "", pendingTasks);
      action([row.title, state].filter(Boolean).join(" · "), item, () => {
        showRemoteView("chat");
        if (conversationId !== row.conversationId) choose(row.conversationId);
      });
    }
  }
  pendingWork.hidden = !pendingTasks.children.length;
  sectionCount("pending-count", pendingTasks.children.length);
  for (const [id, record] of composerRecords()) {
    if (rows.some((row) => row.conversationId === id)) continue;
    addLocalConversation(id, record);
  }
  const hash = location.hash;
  const link = /^#conversation=([A-Za-z0-9][A-Za-z0-9_-]{0,79})(?:&pairing=([a-f0-9]{64}))?$/.exec(hash);
  const linked = link && (!link[2] || link[2] === identity.pairingId) && rows.find(row => row.conversationId === link[1]);
  if (hash.startsWith("#conversation=")) {
    history.replaceState(history.state, "", location.pathname + location.search);
    if (linked) showRemoteView("chat");
    else status.textContent = "This conversation is unavailable on this device.";
  }
  const selected = linked?.conversationId || conversationId || rows[0]?.conversationId;
  if (!selected) return choose("");
  if (selected !== conversationId) return choose(selected);
  conversations.value = selected;
  if (!conversations.value) {
    addLocalConversation(selected);
    conversations.value = selected;
  }
  updateConversationNavigation();
  if (conversationSearch.open) renderConversationSearch();
}

function clearApprovals() {
  approvalVersion++;
  approvalSnapshot = "";
  approvalDecisions.clear();
  approvalList.replaceChildren();
  approvalsPanel.hidden = true;
}

function selectWorkItem(id) {
  selectedWorkItem = id;
  selectedWorkItemRun = "";
  workItemVersion++;
  workItemDetail.replaceChildren();
  workItemDetail.hidden = !id;
  for (const row of workItemList.children) {
    const button = row.children[0];
    button.setAttribute("aria-expanded", String(button.value === id));
  }
}

function clearWorkItems() {
  workItemsVersion++;
  workItemAnswerForms.clear();
  workItemControlRequests.clear();
  workItemEditForms.clear();
  workItemList.replaceChildren();
  workItemsPanel.hidden = true;
  selectWorkItem("");
}

function sharedThreadSelectionKey(device) { return "kada:shared-thread:" + device.pairingId; }
function sharedThreadPath(id) { return "/shared-threads/" + encodeURIComponent(id); }

function selectSharedThread(id) {
  selectedSharedThread = id;
  sharedQueueOffset = 0;
  sharedQueueError = "";
  if (sharedQueueEditor.open) sharedQueueEditor.close();
  sharedThreadBefore = null;
  sharedThreadAnswer = undefined;
  sharedThreadSnapshot = "";
  sharedThreadVersion++;
  sharedThreadDetail.replaceChildren();
  sharedThreadDetail.hidden = !id;
  for (const row of sharedThreadList.children) {
    const button = row.children[0];
    button.setAttribute("aria-expanded", String(button.value === id));
  }
}

function clearSharedThreads() {
  sharedThreadListVersion++;
  sharedThreadListSnapshot = "";
  sharedThreadActions.clear();
  sharedQueueRequests.clear();
  sharedThreadList.replaceChildren();
  sharedThreads.hidden = true;
  selectSharedThread("");
  if (assistant.dataset.view === "threads") showRemoteView("shared");
}

async function openSharedThread(id, device) {
  if (device !== identity) return;
  sessionStorage.setItem(sharedThreadSelectionKey(device), id);
  selectSharedThread(id);
  if (id) {
    element("p", "Loading thread…", sharedThreadDetail).setAttribute("role", "status");
    await refreshSharedThread(device);
  }
}

async function refreshSharedThreads() {
  const device = identity;
  if (!device?.sharedThreads) return;
  const version = ++sharedThreadListVersion;
  const current = () => device === identity && version === sharedThreadListVersion;
  let rows;
  try { rows = await get("/shared-threads"); }
  catch (error) {
    if (!current()) return;
    if (error instanceof RequestError && error.status === 401) clearSharedThreads();
    throw error;
  }
  if (!current()) return;
  const saved = sessionStorage.getItem(sharedThreadSelectionKey(device));
  const id = rows.some(row => row.id === saved) ? saved : "";
  if (!id && saved) sessionStorage.removeItem(sharedThreadSelectionKey(device));
  if (id !== selectedSharedThread) selectSharedThread(id);
  const snapshot = JSON.stringify(rows);
  if (snapshot !== sharedThreadListSnapshot) {
    sharedThreadListSnapshot = snapshot;
    sharedThreadList.replaceChildren();
    for (const row of rows) {
      const item = element("li", "", sharedThreadList);
      const label = row.archived ? "Archived" : taskStatusLabel(row.status);
      const button = action("", item, () => {
        if (item.parentNode === sharedThreadList) return openSharedThread(selectedSharedThread === row.id ? "" : row.id, device);
      });
      element("span", "", button).innerHTML = ${JSON.stringify(workspaceIcon('file'))};
      const description = element("span", "", button);
      element("strong", row.title, description);
      const waiting = !row.archived && row.status === "waiting_user";
      button.dataset.waiting = String(waiting);
      if (!row.archived && row.status === "answered") button.classList.add("thread-answered");
      element("small", waiting ? "Needs your answer" : label, description);
      button.value = row.id;
      button.setAttribute("aria-controls", "shared-thread-detail");
      button.setAttribute("aria-expanded", String(row.id === id));
    }
  }
  sharedThreads.hidden = !rows.length;
  sectionCount("shared-thread-count", rows.length);
  if (!rows.length && assistant.dataset.view === "threads") showRemoteView("shared");
  if (id) await refreshSharedThread(device);
}

function clearAssistantProjects() {
  assistantProjectListVersion++;
  assistantProjectSnapshot = "";
  assistantProjects.hidden = true;
  assistantProjectList.replaceChildren();
}

async function refreshAssistantProjects() {
  const device = identity;
  if (!device?.assistantSettings) return;
  const version = ++assistantProjectListVersion;
  const projects = await get("/assistant-projects");
  if (device !== identity || version !== assistantProjectListVersion) return;
  const snapshot = JSON.stringify(projects);
  if (snapshot === assistantProjectSnapshot) return;
  assistantProjectSnapshot = snapshot;
  assistantProjectList.replaceChildren();
  for (const project of projects) {
    const item = element("li", "", assistantProjectList);
    const link = element("a", project.project, item);
    link.href = "/remote/assistant-settings?project=" + encodeURIComponent(project.id);
  }
  assistantProjects.hidden = !projects.length;
}

function roomSelectionKey(device) { return "kada:shared-room:" + device.pairingId; }
function sharedRoomPath(id) { return "/shared-rooms/" + encodeURIComponent(id); }
function roomDraftKey(device, id) { return roomSelectionKey(device) + ":draft:" + id; }

function restoreRoomDraft(device, id) {
  if (!roomDrafts.has(id)) {
    const stored = sessionStorage.getItem(roomDraftKey(device, id));
    roomDrafts.set(id, stored ? JSON.parse(stored) : {});
  }
  return roomDrafts.get(id);
}

function storeRoomDraft(device, id, draft) {
  const { text, memberId, attempt } = draft;
  sessionStorage.setItem(roomDraftKey(device, id), JSON.stringify({ text, memberId, attempt }));
}

function forgetRoomDraft(device, id) {
  roomDrafts.delete(id);
  sessionStorage.removeItem(roomDraftKey(device, id));
}

function selectRoom(id) {
  selectedRoom = id;
  roomBefore = null;
  roomView = undefined;
  roomViewVersion++;
  roomMessageSnapshot = roomMemberSnapshot = "";
  roomPicker.value = id;
  roomMessages.replaceChildren();
  roomMember.replaceChildren();
  roomDetail.hidden = !id;
  field("room-identity").hidden = true;
  roomComposer.hidden = roomOlder.hidden = roomLatest.hidden = true;
  roomStatus.textContent = id ? "Loading room…" : "";
  roomPrompt.value = id ? restoreRoomDraft(identity, id).text || "" : "";
  roomFeedback.textContent = "";
}

function clearSharedRooms() {
  roomListVersion++;
  roomListSnapshot = "";
  roomPanel.hidden = true;
  roomPicker.replaceChildren();
  roomDrafts.clear();
  selectRoom("");
  if (assistant.dataset.view === "rooms") showRemoteView("shared");
}

async function refreshSharedRooms() {
  const device = identity;
  if (!device?.sharedRooms) return;
  const version = ++roomListVersion;
  const rows = await get("/shared-rooms");
  if (device !== identity || version !== roomListVersion) return;
  const allowed = new Set(rows.map(row => row.id));
  for (const id of roomDrafts.keys()) if (!allowed.has(id)) forgetRoomDraft(device, id);
  const saved = sessionStorage.getItem(roomSelectionKey(device));
  const id = allowed.has(saved) ? saved : "";
  if (saved && !id) {
    sessionStorage.removeItem(roomSelectionKey(device));
    forgetRoomDraft(device, saved);
  }
  const snapshot = JSON.stringify(rows);
  if (snapshot !== roomListSnapshot) {
    roomListSnapshot = snapshot;
    roomPicker.replaceChildren();
    element("option", "Choose a room", roomPicker).value = "";
    for (const row of rows) element("option", row.title, roomPicker).value = row.id;
    roomPicker.value = id;
  }
  roomPanel.hidden = !rows.length;
  sectionCount("shared-room-count", rows.length);
  if (!rows.length && assistant.dataset.view === "rooms") showRemoteView("shared");
  if (id !== selectedRoom) selectRoom(id);
  if (id) await refreshSharedRoom();
}

async function refreshSharedRoom() {
  const device = identity, id = selectedRoom, before = roomBefore, version = ++roomViewVersion;
  const current = () => device === identity && id === selectedRoom && before === roomBefore && version === roomViewVersion;
  let view;
  try { view = await get(sharedRoomPath(id) + (before ? "?before=" + before : "")); }
  catch (error) {
    if (!current()) return;
    if (error instanceof RequestError && error.status === 404) {
      forgetRoomDraft(device, id);
      sessionStorage.removeItem(roomSelectionKey(device));
      selectRoom("");
      return;
    }
    throw error;
  }
  if (!current()) return;
  roomView = view;
  field("room-name").textContent = view.title;
  field("room-members").textContent = view.members.length + (view.members.length === 1 ? " member" : " members");
  field("room-identity").hidden = false;
  const messageSnapshot = JSON.stringify(view.messages);
  if (messageSnapshot !== roomMessageSnapshot) {
    roomMessageSnapshot = messageSnapshot;
    roomMessages.replaceChildren();
    for (const message of view.messages) {
      const item = element("li", "", roomMessages);
      const label = message.role === "user" ? "You" :
        message.role === "handoff" ? message.name + " handed off to " + message.toName : message.name;
      const icon = element("span", "", item);
      icon.className = "room-speaker";
      icon.innerHTML = ${JSON.stringify(workspaceIcon('phone-room'))};
      element("strong", label, item);
      if (message.text) element("p", message.text, item);
      for (const attachment of message.attachments ?? []) {
        const label = attachment.name + " · " + attachment.bytes + " bytes";
        if (attachment.href) action("Download " + label, item, () => {
          if (device === identity && id === selectedRoom && item.parentNode === roomMessages) return download(attachment, item);
        });
        else element("p", label, item);
      }
      if (["queued", "unanswered", "interrupted", "failed"].includes(message.status)) element("small", taskStatusLabel(message.status), item);
    }
  }
  const memberSnapshot = JSON.stringify(view.members);
  if (memberSnapshot !== roomMemberSnapshot) {
    roomMemberSnapshot = memberSnapshot;
    roomMember.replaceChildren();
    element("option", "Choose an assistant", roomMember).value = "";
    for (const member of view.members) element("option", member.name, roomMember).value = member.id;
    roomMember.value = roomDrafts.get(id)?.memberId || "";
  }
  const active = view.members.find(member => member.id === view.active?.memberId);
  roomStatus.textContent = active ? active.name + " is replying…" : view.control === "active" ? "" : taskStatusLabel(view.control);
  roomOlder.hidden = !view.nextBefore;
  roomLatest.hidden = !before;
  roomComposer.hidden = !view.canSend;
  roomSend.disabled = !view.canSend || !!roomDrafts.get(id)?.sending;
}

roomPicker.addEventListener("change", async () => {
  const id = roomPicker.value;
  if (!identity) return;
  sessionStorage.setItem(roomSelectionKey(identity), id);
  selectRoom(id);
  if (id) try { await refreshSharedRoom(); } catch (error) { report(error); }
});

for (const button of [roomOlder, roomLatest]) button.addEventListener("click", async () => {
  if (!roomView) return;
  roomBefore = button === roomOlder ? roomView.nextBefore : null;
  try { await refreshSharedRoom(); } catch (error) { report(error); }
});

function saveRoomDraft() {
  const draft = restoreRoomDraft(identity, selectedRoom);
  draft.text = roomPrompt.value;
  draft.memberId = roomMember.value;
  storeRoomDraft(identity, selectedRoom, draft);
  return draft;
}

roomPrompt.addEventListener("input", saveRoomDraft);
roomMember.addEventListener("change", saveRoomDraft);
roomComposer.addEventListener("submit", async event => {
  event.preventDefault();
  const device = identity, id = selectedRoom, view = roomView;
  if (!device || !id || !view?.canSend) return;
  const draft = saveRoomDraft();
  if (draft.sending || !draft.text.trim() || !view.members.some(member => member.id === draft.memberId)) return;
  const { text, memberId } = draft;
  if (draft.attempt?.text !== text || draft.attempt?.memberId !== memberId) draft.attempt = { text, memberId, id: crypto.randomUUID() };
  storeRoomDraft(device, id, draft);
  draft.sending = true;
  roomSend.disabled = true;
  roomFeedback.textContent = "Sending…";
  const current = () => device === identity && id === selectedRoom;
  try {
    await post(sharedRoomPath(id) + "/messages", { memberId, message: text, requestId: draft.attempt.id, roomRevision: view.revision });
    delete draft.attempt;
    if (draft.text === text && draft.memberId === memberId) draft.text = "";
    if (device === identity && roomDrafts.get(id) === draft) storeRoomDraft(device, id, draft);
    if (current()) {
      roomPrompt.value = draft.text;
      roomFeedback.textContent = "";
      roomBefore = null;
      try { await refreshSharedRoom(); } catch (error) { report(error); }
    }
  } catch (error) {
    if (current()) roomFeedback.textContent = error instanceof RequestError ? error.message : "Connection lost. Send again to check the original message.";
  } finally {
    draft.sending = false;
    if (current()) roomSend.disabled = !roomView?.canSend;
  }
});

async function refreshSharedThread(device) {
  const id = selectedSharedThread;
  const before = sharedThreadBefore;
  const offset = sharedQueueOffset;
  const version = ++sharedThreadVersion;
  const selected = () => device === identity && id === selectedSharedThread && before === sharedThreadBefore && offset === sharedQueueOffset;
  const current = () => selected() && version === sharedThreadVersion;
  const query = new URLSearchParams();
  if (before) query.set("before", before);
  if (offset) query.set("queueOffset", offset);
  let view;
  try { view = await get(sharedThreadPath(id) + (query.size ? "?" + query : "")); }
  catch (error) {
    if (!current()) return;
    if (error instanceof RequestError && error.status === 401) clearSharedThreads();
    if (error instanceof RequestError && error.status === 404) {
      await openSharedThread("", device);
      await refreshSharedThreads();
      return;
    }
    throw error;
  }
  if (!current()) return;
  const snapshot = JSON.stringify([before, offset, view, sharedQueueError]);
  if (snapshot === sharedThreadSnapshot) return;
  sharedThreadSnapshot = snapshot;
  sharedThreadDetail.replaceChildren();
  const heading = element("header", "", sharedThreadDetail);
  heading.className = "shared-thread-heading";
  element("h3", view.title, heading);
  if (view.status === "waiting_user") {
    element("p", view.canReply ? "Awaiting your reply" : "Waiting for an answer", heading).className = "thread-state";
  }
  const shown = () => selected() && heading.parentNode === sharedThreadDetail;
  presentSharedThreadControls(view, device, id, shown);
  if (view.workQueue) presentSharedQueue(view.workQueue, device, id, shown);
  if (view.summary) element("p", view.summary, sharedThreadDetail);
  for (const artifact of view.artifacts) {
    const item = element("div", "", sharedThreadDetail);
    if (artifact.unavailable) {
      element("p", artifact.name + " · Original verified file unavailable", item);
      continue;
    }
    action((artifact.deliveryId ? "Earlier: " : "") + artifact.name, item, () => {
      if (shown()) return download(artifact, item);
    });
  }
  if (view.notes.length) {
    element("h4", "Notes", sharedThreadDetail);
    for (const note of view.notes) {
      const row = element("div", "", sharedThreadDetail);
      if (note.sourceTaskId) action(note.sourceTitle || "Open sending thread", row, () => {
        if (shown()) return openSharedThread(note.sourceTaskId, device);
      });
      element("p", note.message, row);
    }
  }
  if (view.messages.length) {
    element("h4", "Messages", sharedThreadDetail).className = "visually-hidden";
    const messages = element("div", "", sharedThreadDetail);
    messages.className = "shared-thread-messages";
    for (const message of view.messages) {
      const mine = message.role === "user";
      const entry = element("div", "", messages);
      entry.className = "thread-message";
      const row = element("div", "", entry);
      row.className = "message " + (mine ? "message-user" : "message-assistant");
      element("p", message.text, row);
      const caption = element("small", mine ? "User" : "Kada", entry);
      if (message.timestamp) {
        const sentAt = new Date(message.timestamp);
        const time = element("time", " · " + sentAt.toLocaleTimeString([], {hour: "numeric", minute: "2-digit"}), caption);
        time.dateTime = sentAt.toISOString();
      }
    }
  }
  if (view.question) {
    const panel = element("div", "", sharedThreadDetail);
    panel.className = "thread-answer";
    element("p", view.question.text, panel);
    if (view.canReply) {
      const key = id + ":" + view.question.id;
      if (sharedThreadAnswer?.key !== key) sharedThreadAnswer = { key, text: "", pending: null, busy: false };
      const draft = sharedThreadAnswer;
      const choices = element("div", "", panel);
      choices.className = "controls";
      const reply = element("div", "", panel);
      reply.className = "thread-reply";
      const label = element("label", "", reply);
      element("span", "Your answer", label).className = "visually-hidden";
      const input = element("textarea", "", label);
      input.value = draft.text;
      input.rows = 1;
      input.placeholder = "Reply to this thread…";
      input.maxLength = 32000;
      input.addEventListener("input", () => { draft.text = input.value; });
      for (const option of view.question.options) action(option, choices, () => {
        input.value = option;
        draft.text = option;
        input.focus();
      });
      const submit = action("Send answer", reply, async () => {
        if (!shown() || draft.busy || !input.value.trim()) return;
        const answer = input.value.trim();
        if (draft.pending?.answer !== answer) draft.pending = { questionId: view.question.id, requestId: crypto.randomUUID(), answer };
        draft.busy = true;
        try {
          await post(sharedThreadPath(id) + "/answers", draft.pending);
          if (device === identity && selectedSharedThread === id) {
            sharedThreadAnswer = undefined;
            await refreshSharedThread(device);
          }
        } catch (error) {
          if (device === identity && selectedSharedThread === id && error instanceof RequestError && [403, 404, 409].includes(error.status)) {
            await refreshSharedThreads();
          }
          throw error;
        } finally {
          draft.busy = false;
          draft.button.disabled = false;
        }
      });
      submit.classList.add("primary", "accent");
      element("span", "", submit).innerHTML = ${JSON.stringify(workspaceIcon('phone-send'))};
      draft.button = submit;
      submit.disabled = draft.busy;
    } else sharedThreadAnswer = undefined;
  } else sharedThreadAnswer = undefined;
  const page = element("div", "", sharedThreadDetail);
  page.className = "controls";
  const showPage = async cursor => {
    if (!shown()) return;
    sharedThreadBefore = cursor;
    try { await refreshSharedThread(device); }
    catch (error) {
      if (device === identity && selectedSharedThread === id && sharedThreadBefore === cursor) sharedThreadBefore = before;
      throw error;
    }
  };
  if (view.before) action("Older messages", page, () => showPage(view.before));
  if (before) action("Newest messages", page, () => showPage(null));
}

function presentSharedThreadControls(view, device, id, shown) {
  const brief = view.brief;
  if (!brief && !view.controls?.length) return;
  if (brief) {
    element("h4", "Task brief", sharedThreadDetail);
    element("p", brief.outcome, sharedThreadDetail);
    for (const [label, values] of [["Deliverables", brief.deliverables], ["Inputs", brief.inputs], ["Scope", brief.scope], ["Assumptions", brief.assumptions], ["Additional checks", brief.checks]]) {
      if (!values?.length) continue;
      element("h4", label, sharedThreadDetail);
      const list = element("ul", "", sharedThreadDetail);
      for (const value of values) element("li", value, list);
    }
    element("h4", "Acceptance criteria", sharedThreadDetail);
    const criteria = element("ul", "", sharedThreadDetail);
    for (const criterion of brief.criteria) {
      const item = element("li", criterion.text + " · " + criterion.method, criteria);
      if (criterion.verification) {
        element("p", "Command " + criterion.verification.command, item);
        element("p", "Inputs " + criterion.verification.inputs.join(", "), item);
        element("p", "Outputs " + criterion.verification.outputs.join(", "), item);
      }
    }
    const budget = brief.budget;
    const limits = [budget.maxDurationMs / 1000 + " seconds", "$" + budget.maxEstimatedCostUsd];
    if (budget.maxTotalTokens !== undefined) limits.push(budget.maxTotalTokens + " tokens");
    element("p", "Budget · " + limits.join(" · "), sharedThreadDetail);
    element("p", "Tokens used in preparation · " + brief.usedTokens, sharedThreadDetail);
    if (brief.priceKnown === false) element("p", "Model pricing is unavailable. Time and token limits apply.", sharedThreadDetail);
  }
  const controls = element("div", "", sharedThreadDetail);
  controls.className = "controls";
  const key = device.pairingId + ":" + id;
  const selected = () => device === identity && selectedSharedThread === id;
  const addAction = (label, path, payload) => {
    const button = action(label, controls, async () => {
      if (!shown() || sharedThreadActions.has(key) || payload.action === "cancel" && !confirm("Cancel this task?")) return;
      const operation = Symbol();
      sharedThreadActions.set(key, operation);
      for (const control of controls.children) control.disabled = true;
      try { await post(sharedThreadPath(id) + path, payload); }
      catch (error) { if (selected()) report(error); }
      finally {
        if (sharedThreadActions.get(key) === operation) sharedThreadActions.delete(key);
        if (selected()) {
          sharedThreadSnapshot = "";
          await refreshSharedThreads();
        }
      }
    });
    button.disabled = sharedThreadActions.has(key);
    return button;
  };
  if (brief) addAction("Confirm this brief", "/confirm", { revision: brief.revision, digest: view.briefDigest }).classList.add("primary");
  const labels = { pause: "Pause", continue: "Continue", cancel: "Cancel task" };
  for (const control of view.controls ?? []) addAction(labels[control], "/control", { action: control, version: view.controlVersion });
}

function presentSharedQueue(queue, device, id, shown) {
  const panel = element("section", "", sharedThreadDetail);
  panel.className = "shared-queue";
  panel.setAttribute("aria-label", "Work queue");
  element("h4", "Work queue · " + queue.total, panel);
  const errorNote = element("p", sharedQueueError, panel);
  errorNote.setAttribute("role", "alert");
  errorNote.hidden = !sharedQueueError;

  const selected = () => device === identity && id === selectedSharedThread;
  const workActions = (work, parent) => {
    const row = element("div", "", parent);
    row.className = "controls child-actions";
    const workPath = sharedThreadPath(id) + "/queue/" + encodeURIComponent(work.id) + "/";
    const key = device.pairingId + ":" + workPath;
    const add = (label, run) => {
      const button = action(label, row, () => {
        if (shown() && !sharedQueueBusy.has(key)) return run();
      });
      button.disabled = sharedQueueBusy.has(key);
    };
    const decide = (label, decision, order = {}) => add(label, async () => {
      const intent = JSON.stringify([key, decision, work.stateVersion, order]);
      const requestId = sharedQueueRequests.get(intent) ?? crypto.randomUUID();
      sharedQueueRequests.set(intent, requestId);
      sharedQueueBusy.add(key);
      sharedQueueError = "";
      errorNote.hidden = true;
      for (const button of row.children) button.disabled = true;
      let saved = false;
      try {
        await post(workPath + decision, { requestId, stateVersion: work.stateVersion, ...order });
        saved = true;
        sharedQueueRequests.delete(intent);
      } catch (error) {
        if (error instanceof RequestError && error.status < 500) sharedQueueRequests.delete(intent);
        if (selected()) sharedQueueError = error instanceof RequestError ? error.message : "Connection lost. Try the same action again to check the original request.";
      } finally {
        sharedQueueBusy.delete(key);
        for (const button of row.children) button.disabled = false;
      }
      if (!selected()) return;
      sharedThreadSnapshot = "";
      try {
        await refreshSharedThread(device);
      } catch (error) {
        if (!selected()) return;
        sharedQueueError ||= saved ? "Decision saved. Could not read the work queue." : "Could not read the work queue.";
        errorNote.textContent = sharedQueueError;
        errorNote.hidden = false;
      }
    });
    return { add, decide };
  };

  if (queue.current?.canStop) {
    const current = element("article", "", panel);
    current.className = "shared-queue-row";
    element("h5", "Current work", current);
    element("p", queue.current.message, current);
    element("p", "Stopping keeps queued work and effects already produced.", current).className = "shared-queue-meta";
    workActions(queue.current, current).decide("Stop current work", "stop");
  }
  if (!queue.items.length) element("p", queue.total ? "No queued work on this page." : "No pending work.", panel);

  for (const work of queue.items) {
    const item = element("article", "", panel);
    item.className = "shared-queue-row";
    const heading = element("header", "", item);
    const title = work.message.trim().split(/\r?\n/, 1)[0].slice(0, 100);
    element("h5", title + (title.length < work.message.trim().length ? "…" : ""), heading);
    const state = { queued: "Waiting", blocked: "Blocked", started: "In progress" }[work.status];
    element("span", state, heading).className = "shared-queue-meta";
    const budget = work.budget;
    const limits = ["$" + budget.maxEstimatedCostUsd, budget.maxDurationMs / 1000 + " sec"];
    if (budget.maxTotalTokens !== undefined) limits.push(budget.maxTotalTokens + " tokens");
    element("p", "Requested budget · " + limits.join(" · "), item).className = "shared-queue-meta";
    const full = element("details", "", item);
    element("summary", "Full requirements", full);
    element("p", work.message, full);
    if (work.error) element("p", work.error, item);
    if (work.messageRedacted) element("p", "Edit requirements with protected values on the host.", item).className = "shared-queue-meta";

    const { add, decide } = workActions(work, item);
    if (work.canEdit) add("Edit queued work", () => openSharedQueueEditor(device, id, work));
    if (work.canMoveUp) decide("Move up", "up", { orderVersion: queue.orderVersion });
    if (work.canMoveDown) decide("Move down", "down", { orderVersion: queue.orderVersion });
    if (work.canRetry) decide("Continue preparation", "retry");
    if (work.canCancel) decide("Cancel queued work", "cancel");
  }

  const pages = element("div", "", panel);
  pages.className = "controls child-actions";
  for (const [label, offset] of [["Previous queue page", queue.previousOffset], ["Next queue page", queue.nextOffset]]) {
    if (offset === null) continue;
    action(label, pages, async () => {
      if (!shown()) return;
      const previous = sharedQueueOffset;
      sharedQueueOffset = offset;
      try { await refreshSharedThread(device); }
      catch (error) {
        if (selected() && sharedQueueOffset === offset) sharedQueueOffset = previous;
        throw error;
      }
    });
  }
}

function openSharedQueueEditor(device, id, work) {
  sharedQueueEdit = { device, id, work, saving: false, saved: false };
  field("shared-queue-message").value = work.message;
  field("shared-queue-cost").value = work.budget.maxEstimatedCostUsd;
  field("shared-queue-duration").value = work.budget.maxDurationMs / 1000;
  field("shared-queue-tokens").value = work.budget.maxTotalTokens ?? "";
  field("shared-queue-error").hidden = true;
  field("shared-queue-fields").disabled = false;
  field("shared-queue-save").disabled = false;
  field("shared-queue-cancel").disabled = false;
  field("shared-queue-save").textContent = "Save queued work";
  field("shared-queue-cancel").textContent = "Cancel changes";
  sharedQueueForm.removeAttribute("aria-busy");
  sharedQueueEditor.showModal();
}

sharedQueueForm.addEventListener("submit", async event => {
  event.preventDefault();
  const draft = sharedQueueEdit;
  if (!draft || draft.saving || draft.saved) return;
  const selected = () => draft === sharedQueueEdit && draft.device === identity && draft.id === selectedSharedThread;
  const fields = field("shared-queue-fields");
  const save = field("shared-queue-save");
  const cancel = field("shared-queue-cancel");
  const failure = field("shared-queue-error");
  const showError = message => { failure.textContent = message; failure.hidden = false; };
  if (!selected()) return;
  failure.hidden = true;
  const message = field("shared-queue-message").value;
  const cost = Number(field("shared-queue-cost").value);
  const duration = Number(field("shared-queue-duration").value);
  const tokens = field("shared-queue-tokens").value;
  const budget = { maxEstimatedCostUsd: cost, maxDurationMs: Math.round(duration * 1000) };
  if (tokens !== "") budget.maxTotalTokens = Number(tokens);
  if (!message.trim() || !Number.isFinite(cost) || cost <= 0) {
    showError("Enter full requirements and a positive cost ceiling.");
    return;
  }
  const workPath = sharedThreadPath(draft.id) + "/queue/" + encodeURIComponent(draft.work.id) + "/edit";
  const payload = { stateVersion: draft.work.stateVersion, message, budget };
  const intent = JSON.stringify(payload);
  if (draft.request?.intent !== intent) draft.request = { intent, id: crypto.randomUUID() };
  draft.saving = fields.disabled = save.disabled = cancel.disabled = true;
  sharedQueueForm.setAttribute("aria-busy", "true");
  try {
    await post(workPath, { ...payload, requestId: draft.request.id });
    draft.saved = true;
    if (!selected()) return;
    sharedThreadSnapshot = "";
    await refreshSharedThread(draft.device);
    if (selected()) sharedQueueEditor.close();
  } catch (error) {
    if (selected()) showError((draft.saved ? "Saved. Close this dialog and select the thread again. " : "") + error.message);
  } finally {
    draft.saving = false;
    if (sharedQueueEdit === draft) {
      fields.disabled = draft.saved;
      save.disabled = draft.saved;
      cancel.disabled = false;
      sharedQueueForm.removeAttribute("aria-busy");
      if (draft.saved) {
        save.textContent = "Saved";
        cancel.textContent = "Close";
      }
    }
  }
});
field("shared-queue-cancel").addEventListener("click", () => sharedQueueEditor.close());
sharedQueueEditor.addEventListener("cancel", event => {
  if (sharedQueueEdit?.saving) event.preventDefault();
});
sharedQueueEditor.addEventListener("close", () => {
  if (!sharedQueueEditor.open) sharedQueueEdit = undefined;
});

function workItemState(item) {
  return { open: "To do", parked: "On hold", done: "Done" }[item.status] + (item.archived ? " · Archived" : "");
}

function workItemPlanning(item) {
  const parts = ["Priority: " + item.priority];
  if (item.dueDate) parts.push("Due " + item.dueDate + " (" + item.timeZone + ")");
  else if (item.dueAt) parts.push("Due " + new Date(item.dueAt).toLocaleString("en-US", { timeZone: item.timeZone, timeZoneName: "short" }) + " (" + item.timeZone + ")");
  if (item.overdue) parts.push("Overdue");
  return parts.join(" · ");
}

async function refreshWorkItems() {
  const device = identity;
  if (!device?.workItems) return;
  const version = ++workItemsVersion;
  const current = () => device === identity && version === workItemsVersion;
  let rows;
  try {
    rows = await get("/work-items");
  } catch (error) {
    if (!current()) return;
    clearWorkItems();
    report(error);
    return;
  }
  if (!current()) return;
  const allowed = new Set(rows.map(row => row.id));
  for (const id of workItemEditForms.keys()) if (!allowed.has(id)) workItemEditForms.delete(id);
  const selected = rows.some(row => row.id === selectedWorkItem) ? selectedWorkItem : "";
  workItemList.replaceChildren();
  for (const row of rows) {
    const item = element("li", "", workItemList);
    const button = action(row.title + " · Revision " + row.revision, item, async () => {
      if (device !== identity || item.parentNode !== workItemList) return;
      const id = selectedWorkItem === row.id ? "" : row.id;
      selectWorkItem(id);
      if (id) {
        element("p", "Loading work item…", workItemDetail).setAttribute("role", "status");
        await refreshWorkItem(id, device);
      }
    });
    button.value = row.id;
    button.setAttribute("aria-controls", "work-item-detail");
    button.setAttribute("aria-expanded", String(row.id === selected));
    element("p", workItemState(row), item);
    element("p", workItemPlanning(row), item);
  }
  workItemsPanel.hidden = !rows.length;
  sectionCount("work-item-count", rows.length);
  if (selected) await refreshWorkItem(selected, device);
  else selectWorkItem("");
}

async function refreshWorkItem(id, device) {
  const version = ++workItemVersion;
  const current = () => device === identity && id === selectedWorkItem && version === workItemVersion;
  let workItem;
  try {
    workItem = await get("/work-items/" + encodeURIComponent(id));
  } catch (error) {
    if (!current()) return;
    if (error instanceof RequestError && error.status === 401) clearWorkItems();
    else if (error instanceof RequestError && error.status === 404) {
      selectWorkItem("");
      await refreshWorkItems();
    } else {
      selectWorkItem("");
      report(error);
    }
    return;
  }
  if (!current()) return;
  workItemDetail.replaceChildren();
  element("h3", workItem.title, workItemDetail);
  element("p", "Todo: " + workItemState(workItem), workItemDetail);
  element("p", workItemPlanning(workItem), workItemDetail);
  element("p", workItem.objective, workItemDetail);
  if (workItem.canEdit) {
    const edit = element("div", "", workItemDetail);
    renderWorkItemEdit(edit, workItem, device);
  } else workItemEditForms.delete(id);
  if (!workItem.runs.some(run => run.id === selectedWorkItemRun)) selectedWorkItemRun = "";
  if (!workItem.runs.length) {
    element("p", "No runs yet.", workItemDetail);
    return;
  }
  const runs = element("ul", "", workItemDetail);
  let selectedPanel;
  for (const run of workItem.runs) {
    const row = element("li", "", runs);
    const panelId = "work-item-run-" + run.id;
    const button = action(taskStatusLabel(run.status), row, async () => {
      if (!current() || runs.parentNode !== workItemDetail) return;
      selectedWorkItemRun = selectedWorkItemRun === run.id ? "" : run.id;
      for (const entry of runs.children) {
        const [control, panel] = [entry.children[0], entry.children[entry.children.length - 1]];
        control.setAttribute("aria-expanded", String(control.value === selectedWorkItemRun));
        panel.hidden = control.value !== selectedWorkItemRun;
        panel.replaceChildren();
      }
      if (selectedWorkItemRun) await refreshWorkItemRun(id, run.id, panel, current);
    });
    button.value = run.id;
    button.setAttribute("aria-controls", panelId);
    button.setAttribute("aria-expanded", String(run.id === selectedWorkItemRun));
    for (const note of new Set([run.question, run.reason, run.summary])) {
      if (note) element("p", note, row);
    }
    const panel = element("div", "", row);
    panel.id = panelId;
    panel.hidden = run.id !== selectedWorkItemRun;
    if (!panel.hidden) selectedPanel = panel;
  }
  if (selectedPanel) await refreshWorkItemRun(id, selectedWorkItemRun, selectedPanel, current);
}

function renderWorkItemEdit(host, item, device) {
  const id = item.id;
  const current = () => device === identity && id === selectedWorkItem && host.parentNode === workItemDetail;
  let draft = workItemEditForms.get(id);
  const open = () => {
    draft = { revision: item.revision, title: item.title, objective: item.objective, status: item.status,
      priority: item.priority, deadline: item.dueDate || item.dueAt || "", zone: item.timeZone };
    workItemEditForms.set(id, draft);
    renderWorkItemEdit(host, item, device);
  };
  host.replaceChildren();
  if (!draft) { action("Edit work item", host, open); return; }
  const form = element("form", "", host);
  const controls = [];
  const input = (key, label, tag, max) => {
    const control = element(tag, "", element("label", label, form));
    control.value = draft[key];
    control.required = key !== "deadline";
    control.maxLength = max;
    controls.push(control);
    control.addEventListener("input", () => { draft[key] = control.value; });
  };
  const select = (key, label, choices) => {
    const control = element("select", "", element("label", label, form));
    for (const [value, text] of choices) element("option", text, control).value = value;
    control.value = draft[key];
    controls.push(control);
    control.addEventListener("change", () => { draft[key] = control.value; });
  };
  input("title", "Work item title", "input", 120);
  input("objective", "Work item description", "textarea", 32000);
  select("status", "Status", [["open", "Open"], ["parked", "Parked"], ["done", "Done"]]);
  select("priority", "Priority", [["low", "Low"], ["normal", "Normal"], ["high", "High"], ["urgent", "Urgent"]]);
  input("deadline", "Deadline (date or ISO time)", "input", 80);
  input("zone", "Time zone", "input", 128);
  const save = element("button", "Save work item", form);
  save.type = "submit";
  save.disabled = !!draft.saving;
  action("Cancel edit", form, () => {
    if (draft.saving) return;
    workItemEditForms.delete(id);
    renderWorkItemEdit(host, item, device);
  });
  if (draft.revision !== item.revision) action("Load current fields", form, () => { if (!draft.saving) open(); });
  const setSaving = value => {
    draft.saving = save.disabled = value;
    for (const control of controls) control.disabled = value;
  };
  setSaving(!!draft.saving);
  const feedback = element("p", draft.feedback || "", form);
  feedback.setAttribute("role", "status");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!current() || draft.saving) return;
    const deadline = draft.deadline.trim(), dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(deadline);
    const fields = { revision: draft.revision, title: draft.title, objective: draft.objective, status: draft.status,
      priority: draft.priority, dueDate: dateOnly ? deadline : null, dueAt: deadline && !dateOnly ? deadline : null, timeZone: draft.zone };
    const fingerprint = JSON.stringify(fields);
    if (draft.fingerprint !== fingerprint) {
      draft.fingerprint = fingerprint;
      draft.requestId = crypto.randomUUID();
    }
    setSaving(true);
    feedback.textContent = "Saving…";
    let refresh = false;
    try {
      await request("/work-items/" + encodeURIComponent(id), {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, requestId: draft.requestId }),
      });
      if (workItemEditForms.get(id) === draft) workItemEditForms.delete(id);
      refresh = true;
    } catch (error) {
      if (current()) {
        draft.feedback = error instanceof RequestError ? error.message : "Connection lost. Save again to check the original edit.";
        feedback.textContent = draft.feedback;
        refresh = error instanceof RequestError && [403, 404, 409].includes(error.status);
      }
    } finally {
      setSaving(false);
    }
    if (current() && refresh) await refreshWorkItems();
  });
}

async function refreshWorkItemRun(workItemId, runId, panel, currentWorkItem) {
  const status = element("p", "Loading run…", panel);
  status.setAttribute("role", "status");
  const current = () => currentWorkItem() && selectedWorkItemRun === runId && status.parentNode === panel;
  let run;
  try {
    const path = "/work-items/" + encodeURIComponent(workItemId) + "/runs/" + encodeURIComponent(runId);
    run = await get(path);
  } catch (error) {
    if (!current()) return;
    if (error instanceof RequestError && error.status === 401) clearWorkItems();
    else if (error instanceof RequestError && error.status === 404) {
      selectedWorkItemRun = "";
      await refreshWorkItems();
    } else status.textContent = "Could not load this run. Close it and try again.";
    return;
  }
  if (!current()) return;
  panel.replaceChildren();
  element("p", run.objective, panel);
  for (const note of new Set([run.question, run.reason, run.summary])) {
    if (note) element("p", note, panel);
  }
  presentSteps(run.steps, panel);
  if (run.controls?.length) {
    const controls = element("div", "", panel);
    controls.className = "controls";
    const labels = { pause: "Pause", continue: "Continue", cancel: "Cancel task" };
    const device = identity;
    const selected = () => device === identity && selectedWorkItem === workItemId && selectedWorkItemRun === runId;
    for (const control of run.controls) {
      const button = action(labels[control], controls, async () => {
        if (device !== identity || !currentWorkItem() || selectedWorkItemRun !== runId || workItemControlRequests.has(runId) ||
          control === "cancel" && !confirm("Cancel this task?")) return;
        workItemControlRequests.add(runId);
        for (const button of controls.children) button.disabled = true;
        try {
          await post("/work-items/" + encodeURIComponent(workItemId) + "/runs/" + encodeURIComponent(runId) + "/control", { action: control, version: run.controlVersion });
        } catch (error) {
          if (selected()) report(error);
        } finally {
          if (device === identity) {
            workItemControlRequests.delete(runId);
            if (selected()) await refreshWorkItems();
          }
        }
      });
      button.disabled = workItemControlRequests.has(runId);
    }
  }
  const answerKeys = new Set();
  for (const question of run.childQuestions) {
    const entry = element("p", "", panel);
    element("strong", question.name, entry);
    element("span", " · " + question.text, entry);
    if (question.childId !== undefined && question.questionId !== undefined) {
      const key = runId + ":" + question.childId + ":" + question.questionId;
      const form = workItemAnswerForms.get(key)?.form ?? workItemAnswerForm(workItemId, run, question);
      workItemAnswerForms.set(key, { form });
      answerKeys.add(key);
      panel.append(form);
    }
  }
  if (run.answerVersion) {
    if (run.userQuestion?.credential) {
      element("p", "Provide this credential on the host computer.", panel);
    } else {
    const previous = workItemAnswerForms.get(runId);
    const form = previous?.version === run.answerVersion ? previous.form : workItemAnswerForm(workItemId, run);
    workItemAnswerForms.set(runId, { version: run.answerVersion, form });
    answerKeys.add(runId);
    panel.append(form);
    }
  }
  if (run.status !== "paused") for (const key of workItemAnswerForms.keys()) {
    if ((key === runId || key.startsWith(runId + ":")) && !answerKeys.has(key)) workItemAnswerForms.delete(key);
  }
}

function workItemAnswerForm(workItemId, run, child) {
  const device = identity;
  const key = child ? run.id + ":" + child.childId + ":" + child.questionId : run.id;
  const form = document.createElement("form");
  const label = element("label", child ? "Answer " + child.name : "Answer this run", form);
  const input = element("textarea", "", form);
  input.id = "work-item-answer-" + key;
  input.required = true;
  input.maxLength = child ? 4000 : 32000;
  label.htmlFor = input.id;
  const submit = element("button", "Send answer", form);
  submit.type = "submit";
  const feedback = element("p", "", form);
  feedback.setAttribute("role", "status");
  const question = child ?? run.userQuestion;
  const options = [];
  if (question?.detail) element("p", question.detail, form);
  let pending;
  const sendAnswer = async () => {
    if (identity !== device || selectedWorkItem !== workItemId || selectedWorkItemRun !== run.id ||
      workItemAnswerForms.get(key)?.form !== form || submit.disabled || !form.parentNode) return;
    if (!input.value.trim()) { feedback.textContent = "Enter your answer."; return; }
    pending ??= { requestId: crypto.randomUUID(), answer: input.value,
      ...(child ? { childId: child.childId, questionId: child.questionId } : { version: run.answerVersion }) };
    submit.disabled = true;
    options.forEach(button => button.disabled = true);
    input.readOnly = true;
    feedback.textContent = "Sending answer…";
    try {
      await post("/work-items/" + encodeURIComponent(workItemId) + "/runs/" + encodeURIComponent(run.id) + (child ? "/child-answers" : "/answers"), pending);
    } catch (error) {
      if (identity !== device) return;
      if (error instanceof RequestError && error.status < 500) {
        feedback.textContent = error.message;
        if ([401, 403, 404, 409].includes(error.status)) {
          submit.textContent = "Answer unavailable";
          return;
        }
        input.readOnly = false;
        options.forEach(button => button.disabled = false);
        pending = undefined;
        submit.textContent = "Send answer";
      } else {
        feedback.textContent = "Could not confirm delivery. Continue to check the original submission and send this answer if it was not received.";
        submit.textContent = "Continue answer";
      }
      submit.disabled = false;
      return;
    }
    if (identity !== device) return;
    feedback.textContent = "Answer received.";
    try { await refreshWorkItems(); }
    catch (error) { if (identity === device) report(error); }
  };
  for (const option of question?.options ?? []) {
    const button = action(option, form, () => { input.value = option; return sendAnswer(); }); button.type = "button"; options.push(button);
  }
  form.addEventListener("submit", event => { event.preventDefault(); return sendAnswer(); });
  return form;
}

async function refreshApprovals() {
  const device = identity;
  if (!device?.actionApprovals) return;
  const version = ++approvalVersion;
  const current = () => device === identity && version === approvalVersion;
  try {
    const rows = await get("/action-approvals");
    if (!current()) return;
    const visible = rows.filter(row => row.status === "pending" || row.status === "expired")
      .map(row => ({ ...row, expired: row.status === "expired" || Date.now() >= row.expiresAt }));
    const snapshot = JSON.stringify(visible);
    if (snapshot === approvalSnapshot) return;
    approvalSnapshot = snapshot;
    approvalList.replaceChildren();
    for (const row of visible) presentApproval(row, device);
    approvalsPanel.hidden = !visible.length;
    const pendingCount = visible.filter(row => !row.expired).length;
    field("approval-count").textContent = pendingCount ? pendingCount + " pending" : "";
  } catch (error) {
    if (current()) report(error);
  }
}

function presentApproval(approval, device) {
  const row = element("li", "", approvalList);
  const label = approval.connection + " / " + approval.tool;
  const header = element("div", "", row);
  header.className = "approval-identity";
  header.innerHTML = ${JSON.stringify(workspaceIcon('phone-shield'))};
  const title = element("div", "", header);
  element("h3", label, title);
  element("p", approval.expired ? "Approval expired" : "Needs your approval", title);
  element("p", (approval.expired ? "Expired " : "Expires ") + new Date(approval.expiresAt).toLocaleString(), row);
  const provenance = element("details", "", row);
  element("summary", "Task and action", provenance);
  element("p", "Task " + approval.taskId + " · Action " + approval.approvalId, provenance);
  element("p", "Parameters", row).className = "approval-parameters";
  element("pre", approval.argumentsPreview, row);
  const controls = element("div", "", row);
  controls.className = "controls";
  const path = "/action-approvals/" + encodeURIComponent(approval.taskId) + "/" + encodeURIComponent(approval.approvalId);
  async function decide(decision) {
    if (identity !== device || row.parentNode !== approvalList || approvalDecisions.has(path)) return;
    if (decision === "allow") {
      if (Date.now() >= approval.expiresAt) return refreshApprovals();
      if (!confirm("Allow this " + label + " action once?")) return;
    }
    const pending = { controls };
    approvalDecisions.set(path, pending);
    for (const button of controls.children) button.disabled = true;
    try {
      await post(path, { decision, digest: approval.digest });
      if (identity !== device) return;
      status.textContent = decision === "allow" ? "Action approved." : "Action denied.";
      await refreshApprovals();
      if (identity === device) await refresh();
    } catch (error) {
      if (identity !== device) return;
      if (error instanceof RequestError && (error.status === 404 || error.status === 409)) await refreshApprovals();
      if (identity === device) report(error);
    } finally {
      if (identity === device) {
        approvalDecisions.delete(path);
        for (const button of pending.controls.children) button.disabled = false;
      }
    }
  }
  if (!approval.expired) action("Allow once", controls, () => decide("allow")).classList.add("primary");
  action("Deny", controls, () => decide("deny"));
  const pending = approvalDecisions.get(path);
  if (pending) {
    pending.controls = controls;
    for (const button of controls.children) button.disabled = true;
  }
}

function updateComposer() {
  send.disabled = !canSend || busy || Boolean(pending);
  fileInput.disabled = send.disabled;
  prompt.readOnly = send.disabled;
  updateVoiceControls();
}

function updateVoiceControls() {
  recordVoice.hidden = !identity?.voiceInput || !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === "undefined" || typeof OfflineAudioContext === "undefined";
  recordVoice.disabled = voiceCapture ? !voiceCapture.finish : send.disabled;
  recordVoice.textContent = voiceCapture?.finish ? "Stop and transcribe" : "Record voice";
  cancelVoice.hidden = !voiceCapture;
  cancelVoice.textContent = voiceCapture?.uploading ? "Discard transcript" : "Cancel recording";
}

function discardVoice() {
  voiceCapture?.controller.abort();
  voiceCapture = undefined;
  voiceStatus.textContent = "";
  updateVoiceControls();
}

function recordClip(stream, capture) {
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  let timer;
  const signal = capture.controller.signal;
  const finish = capture.finish = () => {
    if (recorder.state === "recording") recorder.stop();
  };
  return new Promise((resolve, reject) => {
    recorder.addEventListener("dataavailable", event => chunks.push(event.data));
    recorder.addEventListener("stop", () => resolve(new Blob(chunks)), { once: true });
    recorder.addEventListener("error", event => reject(event.error), { once: true });
    signal.addEventListener("abort", finish, { once: true });
    recorder.start();
    timer = setTimeout(finish, voiceSeconds * 1000);
    voiceStatus.textContent = "Recording for up to 30 seconds. SiliconFlow will transcribe the audio.";
    updateVoiceControls();
  }).finally(() => {
    clearTimeout(timer);
    signal.removeEventListener("abort", finish);
    capture.finish = undefined;
  });
}

async function encodeVoiceClip(recording) {
  if (!recording.size) throw new RequestError(400, "No audio was recorded. Try a longer recording.");
  const decoder = new OfflineAudioContext(1, 1, voiceSampleRate);
  const decoded = await decoder.decodeAudioData(await recording.arrayBuffer());
  const samples = decoded.getChannelData(0).subarray(0, voiceSampleRate * voiceSeconds);
  const dataSize = samples.length * 2;
  const wave = new DataView(new ArrayBuffer(44 + dataSize));
  wave.setUint32(0, 0x52494646); // RIFF
  wave.setUint32(4, 36 + dataSize, true);
  wave.setUint32(8, 0x57415645); // WAVE
  wave.setUint32(12, 0x666d7420); // fmt
  wave.setUint32(16, 16, true);
  wave.setUint16(20, 1, true);
  wave.setUint16(22, 1, true);
  wave.setUint32(24, voiceSampleRate, true);
  wave.setUint32(28, voiceSampleRate * 2, true);
  wave.setUint16(32, 2, true);
  wave.setUint16(34, 16, true);
  wave.setUint32(36, 0x64617461); // data
  wave.setUint32(40, dataSize, true);
  samples.forEach((sample, index) => {
    const amplitude = Math.max(-1, Math.min(1, sample));
    wave.setInt16(44 + index * 2, amplitude * (amplitude < 0 ? 32768 : 32767), true);
  });
  return new Blob([wave.buffer], { type: "audio/wav" });
}

recordVoice.addEventListener("click", async () => {
  if (voiceCapture?.finish) { voiceCapture.finish(); return; }
  if (recordVoice.hidden || recordVoice.disabled || voiceCapture) return;
  stopReplyAudio();
  const capture = voiceCapture = { controller: new AbortController(), text: prompt.value };
  const { signal } = capture.controller;
  voiceStatus.textContent = "Waiting for microphone access…";
  updateVoiceControls();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } });
    let recording;
    try {
      if (signal.aborted) return;
      recording = await recordClip(stream, capture);
    } finally { stream.getTracks().forEach(track => track.stop()); }
    if (signal.aborted) return;
    capture.uploading = true;
    voiceStatus.textContent = "Transcribing with SiliconFlow…";
    updateVoiceControls();
    const wave = await encodeVoiceClip(recording);
    if (signal.aborted) return;
    const response = await request("/transcriptions", {
      method: "POST", headers: { "Content-Type": wave.type }, body: wave, signal,
    });
    const { text } = await response.json();
    if (signal.aborted) return;
    if (prompt.value !== capture.text || send.disabled) {
      throw new RequestError(409, "The draft changed during recording. Record again to add a transcript.");
    }
    const next = capture.text + (capture.text && !/\s$/.test(capture.text) ? " " : "") + text;
    if (next.length > 12_000) throw new RequestError(400, "The transcript will not fit in this draft.");
    prompt.value = next;
    await saveDraft();
    if (voiceCapture === capture && !editor.error) voiceStatus.textContent = "Transcript added to your draft.";
  } catch (error) {
    if (!signal.aborted) voiceStatus.textContent = error instanceof RequestError ? error.message :
      error?.name === "NotAllowedError" ? "Allow microphone access to record a message." :
      "Could not record or transcribe the audio. Try again.";
  } finally {
    if (voiceCapture === capture) {
      voiceCapture = undefined;
      updateVoiceControls();
    }
  }
});

cancelVoice.addEventListener("click", discardVoice);
window.addEventListener("pagehide", () => { discardVoice(); stopReplyAudio(); });

function stopReplyAudio() {
  const playback = replyAudio;
  if (!playback) return;
  replyAudio = undefined;
  playback.controller.abort();
  playback.notice.textContent = "";
  if (playback.audio) {
    playback.audio.pause();
    playback.audio.remove();
    URL.revokeObjectURL(playback.audio.src);
    playback.button.hidden = false;
  }
}

function presentReplyAudio(article, id, entryId) {
  const controls = element("div", "", article);
  controls.className = "reply-audio";
  const notice = element("span", "", controls);
  notice.setAttribute("role", "status");
  let requestId = "phone-reply-" + entryId;
  const button = action("Prepare audio", controls, async () => {
    if (voiceCapture) {
      notice.textContent = "Finish the recording first.";
      return;
    }
    stopReplyAudio();
    const playback = replyAudio = { controller: new AbortController(), notice, button };
    const { signal } = playback.controller;
    notice.textContent = "Preparing audio with SiliconFlow…";
    try {
      const response = await request(conversationPath(id) + "/voice-speech", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entryId, requestId }), signal,
      });
      const wave = await response.blob();
      if (signal.aborted) return;
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "metadata";
      audio.setAttribute("aria-label", "Assistant reply audio");
      audio.src = URL.createObjectURL(wave);
      playback.audio = audio;
      controls.append(audio);
      button.hidden = true;
      notice.textContent = "Audio ready.";
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof RequestError && error.status === 409) requestId = crypto.randomUUID();
      notice.textContent = error instanceof RequestError ? error.message : "The audio request failed. Try again.";
    }
  });
}

function displayReceipt(receipt, checked = false) {
  const id = conversationId;
  const message = pending;
  const canRetry = Boolean(checked && receipt.state === "unknown" && message?.attachmentIds);
  const key = id + "/" + message?.messageId + "/" + receipt.state + "/" + canRetry;
  if (!uncertain.hidden && uncertain.dataset.receipt === key) return;
  uncertain.dataset.receipt = key;
  uncertain.hidden = false;
  uncertain.replaceChildren();
  const copy = {
    unknown: "Delivery is uncertain.",
    interrupted: "The original message was interrupted.",
    accepted: "The message was received and is starting.",
  }[receipt.state] || "The message reached the original conversation.";
  element("span", copy, uncertain);
  if (message?.text) element("p", message.text, uncertain).classList.add("pending-message");
  const attachments = message?.attachmentIds?.length;
  if (attachments) element("span", attachments + (attachments === 1 ? " attachment" : " attachments"), uncertain);
  if (receipt.state === "unknown" || receipt.state === "accepted") {
    action("Check delivery", uncertain, async () => { await checkReceipt(); });
  }
  if (canRetry) {
    element("p", "Continue sending checks the receipt first and sends the original message only if it was not received.", uncertain);
    action("Continue sending", uncertain, async () => {
      if (busy || !canSend || conversationId !== id || pending !== message) return;
      await whileSending(async () => {
        if ((await checkReceipt())?.state === "unknown" && pending?.messageId === message.messageId &&
          composerRecords().get(id)?.messageId === message.messageId) await sendPending(id, message);
      });
    }).classList.add("primary");
  }
  if (receipt.state === "unknown" || receipt.state === "interrupted") {
    action(message?.attachmentIds ? "Discard pending message" : "Dismiss", uncertain, async () => {
      if (busy || conversationId !== id || pending !== message) return;
      await settlePending(message);
    });
  }
}

async function settlePending(message, restore = false) {
  const id = conversationId;
  const device = identity;
  const restored = restore && message.text ? { state: "draft", messageId: crypto.randomUUID(), text: message.text } : undefined;
  const changed = await changeComposer((records) => {
    const current = records.get(id);
    if (current?.state !== "pending" || current.messageId !== message.messageId) return false;
    if (restored) records.set(id, restored);
    else records.delete(id);
    return true;
  });
  if (device !== identity || id !== conversationId || pending !== message) return;
  if (changed && restored) {
    editor.draft = restored;
    prompt.value = restored.text;
  }
  pending = undefined;
  uncertain.hidden = true;
  updateComposer();
}

async function checkReceipt() {
  const id = conversationId;
  const device = identity;
  const record = composerRecords().get(id);
  if (record?.state === "pending" && pending?.messageId !== record.messageId) {
    pending = record;
    if (editor.draft?.messageId === record.messageId && prompt.value === record.text) { editor.draft = undefined; prompt.value = ""; }
    updateComposer();
  } else if (record?.state !== "pending" && pending) {
    pending = undefined;
    updateComposer();
  }
  const message = pending;
  if (!message) {
    uncertain.hidden = true;
    return;
  }
  const receipt = await get(conversationPath(id) + "?messageId=" + encodeURIComponent(message.messageId));
  if (device !== identity || id !== conversationId || pending !== message) return;
  if (receipt.state === "submitted") {
    await settlePending(message);
    if (device !== identity || id !== conversationId) return;
    await refreshList();
    return;
  }
  displayReceipt(receipt, true);
  return receipt;
}

async function download(artifact, container) {
  const href = artifact.href.replace(/^\/remote\/api/, "");
  const response = await request(href);
  if (artifact.kind === "directory") {
    const directory = await response.json();
    const list = document.createElement("ul");
    for (const file of directory.files) {
      const row = element("li", "", list);
      action(file.path, row, () => download({ ...file, name: file.path.split(/[\\/]/).at(-1) }, row));
    }
    if (!directory.files.length) element("li", "Empty directory", list);
    container.querySelector("ul")?.remove();
    container.append(list);
    return;
  }
  const hrefBlob = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = hrefBlob;
  link.download = artifact.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(hrefBlob), 1000);
}

function presentAttachments(attachments, article) {
  const list = element("ul", "", article);
  list.className = "message-attachments";
  for (const attachment of attachments) {
    const card = element("li", "", list);
    element("p", attachment.name, card);
    const controls = element("div", "", card);
    controls.className = "attachment-actions";
    const image = ["image/png", "image/jpeg", "image/gif", "image/webp"].includes(attachment.type);
    const text = attachment.type.startsWith("text/") || attachment.type === "application/json";
    if (image || text) {
      const preview = element("div", "", card);
      preview.className = "attachment-preview";
      const button = action("Preview", controls, async () => {
        if (preview.children.length) {
          preview.replaceChildren();
          button.textContent = "Preview";
          button.setAttribute("aria-expanded", "false");
          return;
        }
        const response = await request(attachment.href.replace(/^\/remote\/api/, ""));
        const blob = await response.blob();
        if (image) {
          const picture = element("img", "", preview);
          const href = URL.createObjectURL(new Blob([blob], { type: attachment.type }));
          picture.alt = attachment.name;
          picture.addEventListener("load", () => URL.revokeObjectURL(href), { once: true });
          picture.addEventListener("error", () => {
            URL.revokeObjectURL(href);
            preview.replaceChildren();
            element("p", "The image preview could not be opened.", preview);
          }, { once: true });
          picture.src = href;
        } else {
          const limit = 64 * 1024;
          element("pre", await blob.slice(0, limit).text(), preview);
          if (blob.size > limit) element("p", "Preview shows the first 64 KiB. Download to open the full file.", preview);
        }
        button.textContent = "Hide preview";
        button.setAttribute("aria-expanded", "true");
      });
      button.setAttribute("aria-expanded", "false");
    }
    action("Download", controls, () => download(attachment, card));
  }
}

function taskStatusLabel(status) {
  const labels = {
    pending: "Pending", queued: "Queued", running: "Running", working: "Working", clarifying: "Clarifying", awaiting_confirmation: "Ready for confirmation",
    submitted: "Submitted", verifying: "Verifying", completed: "Completed",
    waiting_user: "Waiting for you", blocked: "Blocked", needs_attention: "Needs attention",
    failed: "Failed", paused: "Paused", cancelled: "Cancelled", interrupted: "Current work stopped", budget_limited: "Budget limit reached", answered: "Answered",
  };
  return labels[status] || String(status || "Task").replace(/_/g, " ");
}

function presentSteps(items, parent) {
  if (!items?.length) return;
  const steps = element("ol", "", parent);
  for (const step of items) {
    const state = step.status === "done" ? "Done" : step.status === "running" ? "In progress" : "Pending";
    element("li", step.title + " · " + state, steps);
  }
}

function childAnswerForm(id, question) {
  const device = identity;
  const { childId, questionId, name, text } = question;
  const form = document.createElement("form");
  element("h3", name, form);
  const questionText = element("p", text, form);
  questionText.id = "child-question-" + childId + "-" + questionId;
  const label = element("label", "Answer", form);
  const input = element("textarea", "", form);
  input.id = questionText.id + "-answer";
  input.maxLength = 4000;
  input.required = true;
  input.setAttribute("aria-describedby", questionText.id);
  label.htmlFor = input.id;
  const submit = element("button", "Send answer", form);
  submit.type = "submit";
  const feedback = element("p", "", form);
  feedback.setAttribute("role", "status");
  if (question.detail) element("p", question.detail, form);
  const options = [];
  let pending;
  const sendAnswer = async () => {
    if (device !== identity || id !== conversationId || submit.disabled || form.parentNode !== childQuestions) return;
    const answer = input.value.trim();
    if (!answer) {
      feedback.textContent = "Enter your answer.";
      return;
    }
    pending ??= { childId, questionId, requestId: crypto.randomUUID(), answer };
    submit.disabled = true;
    options.forEach(button => button.disabled = true);
    input.readOnly = true;
    feedback.textContent = "";
    try { await post(conversationPath(id) + "/child-answers", pending); }
    catch (error) {
      if (device !== identity) return;
      if (error instanceof RequestError && error.status < 500) {
        feedback.textContent = error.message;
        input.readOnly = false;
        options.forEach(button => button.disabled = false);
        pending = undefined;
        submit.textContent = "Send answer";
      } else {
        feedback.textContent = "Could not confirm delivery. Continue to check the original submission and send this answer if it was not received.";
        submit.textContent = "Continue answer";
      }
      submit.disabled = false;
      return;
    }
    feedback.textContent = "Answer received.";
    if (device !== identity || id !== conversationId) return;
    try {
      await refresh();
      if (device === identity && id === conversationId) await refreshList();
    } catch (error) {
      if (device === identity && id === conversationId) report(error);
    }
  };
  for (const option of question.options ?? []) {
    const button = action(option, form, () => { input.value = option; return sendAnswer(); }); button.type = "button"; options.push(button);
  }
  form.addEventListener("submit", event => { event.preventDefault(); return sendAnswer(); });
  return form;
}

function presentChildQuestions(questions, id) {
  const forms = childAnswerForms.get(id) ?? new Map();
  const current = new Set(questions.map(({ childId, questionId }) => childId + ":" + questionId));
  for (const [key, form] of forms) {
    if (!current.has(key)) {
      form.remove();
      forms.delete(key);
    }
  }
  for (const question of questions) {
    const key = question.childId + ":" + question.questionId;
    const form = forms.get(key) ?? childAnswerForm(id, question);
    forms.set(key, form);
    if (form.parentNode !== childQuestions) childQuestions.append(form);
  }
  if (forms.size) childAnswerForms.set(id, forms);
  else childAnswerForms.delete(id);
  childQuestions.hidden = !forms.size;
}

function presentChildActions(view, id) {
  const stops = view.stoppableChildren ?? [];
  const tools = view.interruptibleChildTools ?? [];
  if (!stops.length && !tools.length) return;
  const device = identity;
  const controls = element("div", "", task);
  controls.className = "controls child-actions";
  const current = () => device === identity && id === conversationId;
  function add(label, route, payload, confirmation) {
    const key = device.pairingId + ":" + id + ":" + route + ":" + payload.childId + ":" + (payload.toolTaskId ?? "");
    const button = action(label, controls, async () => {
      if (!current() || controls.parentNode !== task || pendingChildActions.has(key)) return;
      if (confirmation && !confirm(confirmation)) return;
      const pending = { button };
      pendingChildActions.set(key, pending);
      try {
        const receipt = await post(conversationPath(id) + route, payload);
        if (current()) await refresh();
        if (device === identity) await refreshList();
        if (current() && route === "/child-interrupt") {
          status.textContent = receipt.pending ? "The tool is still stopping. Check its status shortly." : "Tool interrupted.";
        }
      } catch (error) {
        if (!current()) return;
        if (route === "/child-interrupt" && error instanceof RequestError && error.status === 409) {
          try { await refresh(); }
          catch (refreshError) {
            if (current()) report(refreshError);
            return;
          }
        }
        if (current()) report(error);
      } finally {
        pendingChildActions.delete(key);
        pending.button.disabled = false;
      }
    });
    const pending = pendingChildActions.get(key);
    if (pending) {
      pending.button = button;
      button.disabled = true;
    }
  }
  for (const { childId, name } of stops) add("Stop " + name, "/child-stop", { childId }, "Stop " + name + "?");
  for (const { childId, childName, toolTaskId, toolName } of tools) {
    add("Interrupt " + toolName + " in " + childName, "/child-interrupt", { childId, toolTaskId });
  }
}

function questionAnswerForm(id, question) {
  const device = identity;
  const form = document.createElement("form");
  element("p", question.text, form);
  if (question.detail) element("p", question.detail, form);
  const choices = element("div", "", form);
  const label = element("label", "Other answer", form);
  const input = element("textarea", "", form);
  input.id = "question-answer-" + question.id; input.maxLength = 32000; label.htmlFor = input.id;
  const submit = element("button", "Send answer", form); submit.type = "submit";
  const feedback = element("p", "", form); feedback.setAttribute("role", "status");
  let pending;
  const buttons = [];
  const sendAnswer = async value => {
    if (device !== identity || id !== conversationId || submit.disabled || !form.parentNode) return;
    if (!pending && !value.trim()) { feedback.textContent = "Enter your answer."; return; }
    pending ??= { questionId: question.id, requestId: crypto.randomUUID(), answer: value };
    submit.disabled = true; input.readOnly = true; buttons.forEach(button => button.disabled = true);
    feedback.textContent = "Sending answer…";
    try { await post(conversationPath(id) + "/question-answers", pending); }
    catch (error) {
      if (device !== identity || id !== conversationId) return;
      if (error instanceof RequestError && error.status < 500) {
        feedback.textContent = error.message;
        if ([401, 403, 404, 409].includes(error.status)) { submit.textContent = "Answer unavailable"; return; }
        pending = undefined; input.readOnly = false; buttons.forEach(button => button.disabled = false);
        submit.textContent = "Send answer";
      } else { feedback.textContent = "Could not confirm delivery. Continue to check the original submission and send this answer if it was not received."; submit.textContent = "Continue answer"; }
      submit.disabled = false; return;
    }
    feedback.textContent = "Answer received.";
    if (device === identity && id === conversationId) await refresh();
    if (device === identity) await refreshList();
  };
  for (const option of question.options) {
    const button = action(option, choices, () => sendAnswer(option)); button.type = "button"; buttons.push(button);
  }
  form.addEventListener("submit", event => { event.preventDefault(); return sendAnswer(input.value); });
  return form;
}

function presentTask(view, id) {
  canSend = view?.status !== "paused" && view?.status !== "cancelled";
  updateComposer();
  task.replaceChildren();
  task.hidden = !view;
  if (!view) return;
  task.dataset.status = view.status;
  element("h2", taskStatusLabel(view.status), task);
  if (view.userQuestion?.credential) element("p", "Provide this credential on the host computer.", task);
  else if (view.userQuestion && ["waiting_user", "clarifying"].includes(view.status)) {
    const key = identity.pairingId + ":" + id + ":" + view.userQuestion.id;
    const prefix = identity.pairingId + ":" + id + ":";
    for (const [old, form] of questionAnswerForms) if (old.startsWith(prefix) && old !== key) { form.remove(); questionAnswerForms.delete(old); }
    const form = questionAnswerForms.get(key) ?? questionAnswerForm(id, view.userQuestion);
    questionAnswerForms.set(key, form); task.append(form);
  } else if (view.question) element("p", view.question, task);
  if (view.reason && view.reason !== view.question) element("p", view.reason, task);
  presentSteps(view.progress?.steps, task);
  if (view.progress?.tools?.length) {
    element("p", "Running " + [...new Set(view.progress.tools.map((tool) => tool.name))].join(", "), task);
  }
  if (view.status === "awaiting_confirmation" && view.brief && view.briefDigest) {
    const brief = view.brief;
    if (brief.outcome) element("p", brief.outcome, task);
    const sections = [
      ["Deliverables", brief.deliverables], ["Inputs", brief.inputs], ["Scope", brief.scope],
      ["Assumptions", brief.assumptions], ["Questions", brief.questions],
      ["Acceptance criteria", brief.criteria?.map((criterion) => typeof criterion === "string" ? criterion : criterion.text)],
    ];
    for (const [label, values] of sections) {
      if (!values?.length) continue;
      element("h3", label, task);
      const list = element("ul", "", task);
      for (const item of values) element("li", item, list);
    }
    if (brief.budget) {
      const limits = [];
      if (typeof brief.budget.maxDurationMs === "number") limits.push(Math.ceil(brief.budget.maxDurationMs / 60000) + " min");
      if (typeof brief.budget.maxEstimatedCostUsd === "number") limits.push("$" + brief.budget.maxEstimatedCostUsd);
      if (limits.length) element("p", "Budget · " + limits.join(" · "), task);
      if (typeof view.budget?.totalTokens === 'number') element('p','Tokens used so far: '+view.budget.totalTokens,task);
      if (view.budget?.priceKnown === false) element('p','Model pricing is unavailable. The monetary cap cannot be measured; token and time limits apply.',task);
    }
    action("Confirm this brief", task, async () => {
      await post(conversationPath(id) + "/confirm", { revision: view.brief.revision, digest: view.briefDigest });
      await refresh();
    }).classList.add("primary");
  }
  if (view.controls?.length) {
    const controls = element("div", "", task);
    controls.className = "controls";
    const labels = { pause: "Pause", continue: "Continue", cancel: "Cancel task" };
    let updating = false;
    for (const control of view.controls) {
      action(labels[control], controls, async () => {
        if (updating || id !== conversationId || control === "cancel" && !confirm("Cancel this task?")) return;
        updating = true;
        const device = identity;
        try {
          await post(conversationPath(id) + "/control", { action: control, version: view.controlVersion });
          if (device === identity && id === conversationId) await refresh();
          if (device === identity) await refreshList();
        } catch (error) {
          if (device !== identity || id !== conversationId) return;
          if (error instanceof RequestError && error.status === 409) await refresh();
          if (device === identity && id === conversationId) report(error);
        } finally { updating = false; }
      });
    }
  }
  presentChildActions(view, id);
  if (view.delivery) {
    const title = task.children[0];
    title.className = "visually-hidden";
    if (view.delivery.summary) {
      const summary = element("p", view.delivery.summary, task);
      summary.className = "delivery-summary";
      const avatar = element("span", "", summary);
      avatar.className = "delivery-avatar";
      avatar.innerHTML = ${JSON.stringify(kadaBrandMark)};
    }
    if (view.delivery.artifacts.length) {
      const artifacts = element("ul", "", task);
      artifacts.className = "delivery-files";
      for (const artifact of view.delivery.artifacts) {
        const row = element("li", "", artifacts);
        if (artifact.unavailable) {
          element("p", artifact.name + " · Original verified file unavailable", row);
          continue;
        }
        element("span", "", row).innerHTML = ${JSON.stringify(workspaceIcon('verified'))};
        row.children[0].className = "delivery-check";
        const fileIcon = element("span", "", row);
        fileIcon.innerHTML = ${JSON.stringify(workspaceIcon('file'))};
        const file = action(artifact.name, row, () => download(artifact, row));
        file.setAttribute("aria-label", (artifact.kind === "directory" ? "Open " : "Download ") + artifact.name);
        element("small", "Verified", row).className = "delivery-verified";
      }
    }
    if (view.delivery.verification) {
      const evidence = element("details", "", task);
      evidence.className = "delivery-evidence";
      element("summary", "Verification details", evidence);
      element("p", view.delivery.verification, evidence);
    }
  }
}

async function refresh() {
  if (!identity || !conversationId) return;
  const version = ++refreshVersion;
  const id = conversationId;
  const current = () => version === refreshVersion;
  const path = conversationPath(id);
  let after = historyCursor;
  let view;
  try {
    await checkReceipt();
    if (!current()) return;
    view = await get(after === null ? path : path + "?after=" + after).catch((error) => {
      if (!current() || after === null || !(error instanceof RequestError) || error.status !== 400) throw error;
      after = null;
      return get(path);
    });
  } catch (error) {
    if (!current()) return;
    if (error instanceof RequestError && error.status === 404) {
      if (disconnected) status.textContent = "";
      disconnected = false;
      return;
    }
    throw error;
  }
  if (!current()) return;
  if (disconnected) status.textContent = "";
  disconnected = false;
  if (after === null && historyCursor !== null) {
    stopReplyAudio();
    messages.replaceChildren();
    taskEvents.replaceChildren();
    taskHistory.hidden = true;
  }
  for (const message of view.messages) {
    const fromUser = message.role === "user";
    const article = element("article", "", messages);
    article.className = "message " + (fromUser ? "message-user" : "message-assistant");
    messageSpeaker("p", fromUser, article);
    if (message.text) element("p", message.text, article);
    if (message.attachments?.length) presentAttachments(message.attachments, article);
    if (!fromUser && message.text && identity.voiceOutput) presentReplyAudio(article, id, message.sequence);
  }
  for (const event of view.progressEvents || []) {
    const row = element("li", event.label + " · ", taskEvents);
    const occurred = new Date(event.timestamp);
    const time = element("time", occurred.toLocaleString(), row);
    time.dateTime = occurred.toISOString();
    taskHistory.hidden = false;
  }
  historyCursor = view.cursor;
  const taskSnapshot = JSON.stringify(view.task);
  if (taskSnapshot !== shownTask) {
    shownTask = taskSnapshot;
    presentTask(view.task, id);
    presentChildQuestions(view.task?.childQuestions ?? [], id);
  }
}

function showComputers(device) {
  const computers = device.computers ?? [];
  const peers = computers.filter(computer => computer.origin !== location.origin);
  const links = field("computer-links");
  links.replaceChildren();
  field("computers").hidden = !peers.length;
  if (!peers.length) return;
  const current = computers.find(computer => computer.origin === location.origin);
  field("current-computer").textContent = "Computer · " + (current?.name ?? location.host);
  for (const computer of peers) {
    const link = element("a", computer.name, element("li", undefined, links));
    link.href = computer.origin + "/remote";
    link.rel = "noreferrer";
    link.addEventListener("click", async event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const draft = editor;
      let saving;
      do {
        saving = draft.saving;
        await saving;
      } while (saving !== draft.saving);
      if (identity !== device || editor !== draft || draft.error) return;
      if (busy) {
        status.textContent = "Wait for this message to finish sending before switching computers.";
      } else if (fileInput.files.length) {
        status.textContent = "Send or remove the selected files before switching computers.";
      } else {
        location.assign(link.href);
      }
    });
  }
}

async function connect(value) {
  const attempt = ++connectionAttempt;
  let candidate;
  try {
    candidate = await (await request("/session", {}, value)).json();
    if (attempt !== connectionAttempt) return;
    await migratePending(value, candidate);
  } catch (error) {
    if (attempt !== connectionAttempt) return;
    if (error instanceof RequestError && error.status === 401 && sessionStorage.getItem("kada-device-token") === value) {
      sessionStorage.removeItem("kada-device-token");
    }
    throw error;
  }
  if (attempt !== connectionAttempt) return;
  const sameSession = sessionStorage.getItem("kada-device-token") === value;
  token = value;
  identity = candidate;
  childAnswerForms.clear();
  questionAnswerForms.clear();
  pushSettings = undefined;
  notifications.hidden = true;
  sessionStorage.setItem("kada-device-token", token);
  sessionStorage.setItem("kada-composer-pairing", identity.pairingId);
  const oldSelection = sameSession && localStorage.getItem(["kada", "conversation", identity.accountId, identity.deviceId].join(":"));
  conversationId = localStorage.getItem(selectionKey()) || oldSelection || composerRecords().keys().next().value || "";
  if (conversationId) localStorage.setItem(selectionKey(), conversationId);
  listVersion++;
  conversations.replaceChildren();
  pendingTasks.replaceChildren();
  pendingWork.hidden = true;
  clearApprovals();
  clearWorkItems();
  clearSharedThreads();
  clearSharedRooms();
  clearAssistantProjects();
  resetConversationView();
  restoreComposer();
  if (pending) displayReceipt({ state: "unknown" });
  showComputers(identity);
  field("connection").textContent = identity.deviceId;
  field("paired-device-name").textContent = identity.deviceId;
  field("connection").hidden = false;
  pair.hidden = true;
  assistant.hidden = false;
  showRemoteView("chat");
  field("phone-toolbar").hidden = false;
  updateConversationNavigation();
  signout.hidden = false;
  status.textContent = "";
  updateComposer();
  await refreshList();
  await refresh();
  await refreshPushSettings(candidate);
}

function selectFiles() {
  const selected = [...fileInput.files];
  const names = field("file-names");
  names.dataset.selected = String(Boolean(selected.length));
  names.textContent = selected.length ? selected.map((file) => file.name).join(", ") : "Up to 4 files, 5 MB each";
}

async function upload(file, path) {
  const bytes = await file.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const sha = [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  const mime = ({
    json: "application/json", csv: "text/csv", md: "text/markdown", tsv: "text/tab-separated-values",
  })[file.name.split(".").at(-1)?.toLowerCase()] || file.type || "application/octet-stream";
  const known = ["application/json", "application/pdf", "image/png", "image/jpeg", "image/gif", "image/webp",
    "text/plain", "text/csv", "text/markdown", "text/tab-separated-values"];
  const response = await request(path + "/uploads", {
    method: "POST",
    headers: {
      "Content-Type": known.includes(mime) ? mime : "application/octet-stream",
      "X-Kada-Filename": encodeURIComponent(file.name),
      "X-Kada-Sha256": sha,
    },
    body: bytes,
  });
  return (await response.json()).id;
}

field("pair-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const entered = field("token");
  const value = entered.value.trim();
  entered.value = "";
  try { await connect(value); }
  catch (error) { report(error); entered.focus(); }
});

notifications.addEventListener("click", async () => {
  const device = identity;
  const bearer = token;
  const settings = pushSettings;
  if (!device || !settings?.publicKey || notifications.disabled || signout.disabled) return;
  notifications.disabled = true;
  signout.disabled = true;
  try {
    if (settings.subscribed) {
      await request("/push", { method: "DELETE" }, bearer);
    } else {
      if (await Notification.requestPermission() !== "granted") {
        throw new RequestError(409, "Allow notifications in your browser to enable task updates.");
      }
      const registration = await navigator.serviceWorker.register("/remote/sw.js", { scope: "/remote/" });
      const worker = registration.installing ?? registration.waiting;
      if (!registration.active && worker) await new Promise((resolve, reject) => {
        const changed = () => {
          if (worker.state !== "activated" && worker.state !== "redundant") return;
          worker.removeEventListener("statechange", changed);
          if (worker.state === "activated") resolve();
          else reject(new RequestError(409, "The notification worker could not start."));
        };
        worker.addEventListener("statechange", changed);
        changed();
      });
      if (identity !== device) return;
      const subscription = await registration.pushManager.getSubscription() ??
        await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: settings.publicKey });
      if (identity !== device) return;
      await request("/push", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      }, bearer);
    }
    await refreshPushSettings(device);
    if (identity === device) {
      if (status.textContent === notifications.dataset.error) status.textContent = "";
      delete notifications.dataset.error;
    }
  } catch (error) {
    if (identity === device) {
      report(error);
      notifications.dataset.error = status.textContent;
    }
  } finally { notifications.disabled = false; signout.disabled = false; }
});

signout.addEventListener("click", async () => {
  if (signout.disabled) return;
  const bearer = token;
  signout.disabled = true;
  sessionStorage.removeItem("kada-device-token");
  identity = null;
  discardVoice();
  stopReplyAudio();
  clearApprovals();
  clearWorkItems();
  clearSharedThreads();
  clearSharedRooms();
  clearAssistantProjects();
  childAnswerForms.clear();
  questionAnswerForms.clear();
  try {
    if (pushSettings?.publicKey) {
      await request("/push", { method: "DELETE", signal: AbortSignal.timeout(3_000) }, bearer);
    }
  } catch {
    // Keep sign-out local even when the daemon cannot receive the unsubscribe.
  } finally { location.reload(); }
});

sharedNavigation.addEventListener("click", () => {
  const view = assistant.dataset.view;
  showRemoteView(view === "chat" ? "shared" : view === "shared" ? "chat" : "shared");
});
for (const [summary, view] of [["shared-threads-summary", "threads"], ["shared-rooms-summary", "rooms"]]) {
  field(summary).addEventListener("click", event => {
    event.preventDefault();
    showRemoteView(assistant.dataset.view === view ? "shared" : view);
  });
}
conversations.addEventListener("change", () => { showRemoteView("chat"); choose(conversations.value); });
field("new").addEventListener("click", () => { showRemoteView("chat"); choose(""); prompt.focus(); });
for (const [button, step] of [[previousConversation, -1], [nextConversation, 1]]) {
  button.addEventListener("click", () => {
    if (button.disabled) return;
    choose(conversations.children[conversationPosition() + step].value);
    if (button.disabled) conversations.focus();
  });
}
field("search-conversations").addEventListener("click", () => {
  conversationSearchInput.value = "";
  renderConversationSearch();
  conversationSearch.showModal();
});
conversationSearchInput.addEventListener("input", renderConversationSearch);
field("close-conversation-search").addEventListener("click", () => conversationSearch.close());
field("open-pending-work").addEventListener("click", () => {
  showRemoteView("shared");
  const panel = approvalsPanel.hidden ? pendingWork : approvalsPanel;
  if (panel.hidden) return sharedNavigation.focus();
  panel.open = true;
  field(panel === approvalsPanel ? "approvals-summary" : "pending-summary").focus();
});

let returning = false;
async function refreshOnReturn() {
  if (!identity || document.hidden || returning || busy) return;
  returning = true;
  try { await refreshList(); }
  catch (error) { report(error); }
  finally { returning = false; }
}
document.addEventListener("visibilitychange", refreshOnReturn);
window.addEventListener("focus", refreshOnReturn);
window.addEventListener("hashchange", () => {
  if (identity && location.hash.startsWith("#conversation=")) refreshList().catch(report);
});
fileInput.addEventListener("change", selectFiles);

function saveDraft() {
  if (!identity || !conversationId) return;
  const text = prompt.value;
  const id = conversationId;
  const key = bookKey();
  const selected = editor;
  selected.saving = selected.saving.then(async () => {
    const previous = selected.draft;
    const next = text ? { state: "draft", messageId: previous?.messageId ?? crypto.randomUUID(), text } : undefined;
    await changeComposer((records) => {
      const record = records.get(id);
      if (record?.messageId !== previous?.messageId || record?.text !== previous?.text || record?.state === "pending") {
        throw new RequestError(409, "This draft changed in another tab. Copy your edits and reopen this conversation.");
      }
      if (next) records.set(id, next);
      else records.delete(id);
    }, key);
    selected.draft = next;
    if (selected === editor && selected.error === status.textContent) status.textContent = "";
    selected.error = undefined;
  }).catch((error) => {
    if (selected !== editor) return;
    report(error);
    selected.error = status.textContent;
  });
  return selected.saving;
}

prompt.addEventListener("input", saveDraft);

async function whileSending(run) {
  busy = true;
  conversations.disabled = true;
  field("new").disabled = true;
  updateComposer();
  try { await run(); }
  catch (error) { report(error); }
  finally {
    busy = false;
    conversations.disabled = false;
    field("new").disabled = false;
    updateComposer();
  }
}

async function sendPending(id, message) {
  status.textContent = "Sending…";
  let receipt;
  const { messageId, text, attachmentIds } = message;
  try { receipt = await post(conversationPath(id) + "/messages", { messageId, text, attachmentIds }); }
  catch (error) {
    if (error instanceof RequestError && error.status < 500 && error.status !== 401) {
      await settlePending(message, true);
      if (attachmentIds.length) {
        throw new RequestError(error.status, error.message + " Attach the files again to send this message.");
      }
    } else {
      displayReceipt({ state: "unknown" });
    }
    throw error;
  }
  status.textContent = "";
  if (receipt.state === "submitted") {
    await settlePending(message);
  } else {
    displayReceipt(receipt);
  }
  await refreshList();
  await refresh();
}

field("composer").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (send.disabled) return;
  const text = prompt.value;
  const selected = [...fileInput.files];
  if (!text.trim() && !selected.length) return;
  if (selected.length > 4 || selected.some((file) => file.size > 5 * 1024 * 1024)) {
    status.textContent = "Choose up to four files, each 5 MB or smaller.";
    return;
  }
  discardVoice();
  const id = conversationId;
  await whileSending(async () => {
    await editor.saving;
    const messageId = editor.draft?.messageId;
    const current = composerRecords().get(id);
    if (current?.state === "pending") { await checkReceipt(); return; }
    if (text && (current?.messageId !== messageId || current?.text !== text)) {
      throw new RequestError(409, "This draft changed in another tab. Copy your edits and reopen this conversation.");
    }
    if (selected.length) status.textContent = "Uploading attachments…";
    const attachmentIds = [];
    for (const file of selected) attachmentIds.push(await upload(file, conversationPath(id)));
    const message = { state: "pending", messageId: messageId ?? crypto.randomUUID(), text, attachmentIds };
    const claimed = await changeComposer((records) => {
      const record = records.get(id);
      if (record?.state === "pending" || record?.messageId !== messageId || record?.text !== (text || undefined)) return false;
      records.set(id, message);
      return true;
    });
    if (!claimed) {
      if (composerRecords().get(id)?.state === "pending") await checkReceipt();
      else throw new RequestError(409, "This draft changed in another tab. Copy your edits and reopen this conversation.");
      return;
    }
    pending = message;
    editor.draft = undefined;
    prompt.value = "";
    fileInput.value = "";
    selectFiles();
    await sendPending(id, message);
  });
});

let polling = false;
setInterval(async () => {
  if (!identity || polling || document.hidden || busy) return;
  const device = identity;
  polling = true;
  try {
    await refresh();
    if (selectedSharedThread) await refreshSharedThreads();
    await refreshSharedRooms();
    await refreshAssistantProjects();
  }
  catch (error) {
    if (device !== identity) return;
    if (error instanceof RequestError && error.status === 401) {
      identity = null;
      clearApprovals();
      clearWorkItems();
      clearSharedThreads();
      clearSharedRooms();
      clearAssistantProjects();
      childAnswerForms.clear();
      questionAnswerForms.clear();
      sessionStorage.removeItem("kada-device-token");
      assistant.hidden = true;
      pair.hidden = false;
      field("phone-toolbar").hidden = true;
      if (conversationSearch.open) conversationSearch.close();
      signout.hidden = true;
      field("connection").hidden = true;
    }
    report(error);
  }
  finally { polling = false; }
}, 1500);

if (token) connect(token).catch((error) => { pair.hidden = false; report(error); });
else pair.hidden = false;
`;
