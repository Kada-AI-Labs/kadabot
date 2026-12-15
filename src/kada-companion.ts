/**
 * Live animated Kada pixel companion (Plan A: zero-dependency layered SVG + CSS + micro-motion).
 * Inspired by Amuse AgentHeader floating medallion and nanoMuse mood-driven companion presence.
 */
export const kadaCompanionSvg = String.raw`<svg class="kada-companion-svg" viewBox="0 0 160 160" aria-hidden="true">
  <g class="kada-root">
    <g class="kada-tail">
      <path fill="#9c79dc" d="M9 100h16V80h24v36H24v10H9z"/>
    </g>
    <g class="kada-feet">
      <path fill="#9c79dc" d="M64 128h52v17H64z"/>
      <path fill="#bda1f6" d="M40 112h27v15H40z"/>
      <path fill="#7152ad" d="M25 112h21v20H25zM79 128h24v17H79z"/>
    </g>
    <g class="kada-crest">
      <path fill="#9c79dc" d="M88 16h48v18h-16v20H48V40h40z"/>
      <path fill="#bda1f6" d="M39 36h48v18H39zM119 54h29v25h-29z"/>
    </g>
    <path fill="#20272f" d="M42 52h88v19h18v21h-15v17h-9v17H50v-12H39V70h3z"/>
    <path fill="#303943" d="M45 61h77v41h-9v16H55V103H45z"/>
    <g class="kada-eyes-wrap">
      <g class="kada-blink">
        <g class="eye-set eye-idle">
          <rect x="59" y="78" width="17" height="17" fill="#92edcc"/>
          <rect x="97" y="78" width="17" height="17" fill="#92edcc"/>
          <rect x="62" y="80" width="5" height="5" fill="#eafff7"/>
          <rect x="100" y="80" width="5" height="5" fill="#eafff7"/>
        </g>
        <g class="eye-set eye-work">
          <rect x="57" y="81" width="19" height="10" fill="#92edcc"/>
          <rect x="95" y="81" width="19" height="10" fill="#92edcc"/>
          <rect x="69" y="83" width="5" height="5" fill="#eafff7"/>
          <rect x="107" y="83" width="5" height="5" fill="#eafff7"/>
        </g>
        <g class="eye-set eye-happy">
          <path fill="#92edcc" d="M57 89h5v-5h9v5h5v-9h-5v-4h-9v4h-5zM95 89h5v-5h9v5h5v-9h-5v-4h-9v4h-5z"/>
          <rect x="51" y="96" width="9" height="5" fill="#f472b6" opacity="0.65"/>
          <rect x="112" y="96" width="9" height="5" fill="#f472b6" opacity="0.65"/>
        </g>
        <g class="eye-set eye-error">
          <path fill="#fda4af" d="M58 78h6v5h5v6h-5v5h-6v-5h5v-6h-5zM108 78h6v5h-5v6h5v5h-6v-5h-5v-6h5z"/>
        </g>
      </g>
    </g>
  </g>
  <g class="kada-prop prop-work">
    <rect x="131" y="24" width="8" height="8" fill="#92edcc"/>
    <rect x="142" y="34" width="6" height="6" fill="#bda1f6"/>
    <rect x="22" y="28" width="6" height="6" fill="#92edcc" opacity="0.8"/>
  </g>
  <g class="kada-prop prop-wait">
    <rect x="132" y="18" width="10" height="14" rx="2" fill="#f59e0b"/>
    <rect x="134" y="36" width="6" height="6" rx="1" fill="#f59e0b"/>
  </g>
  <g class="kada-prop prop-happy">
    <path fill="#fde047" d="M136 16h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>
    <path fill="#92edcc" d="M22 26h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/>
  </g>
  <g class="kada-prop prop-error">
    <path fill="#60a5fa" d="M134 52h6v6h4v8h-14v-8h4z"/>
  </g>
</svg>`;

export const kadaCompanionStyle = String.raw`
  @property --kada-spin {
    syntax: '<angle>';
    inherits: false;
    initial-value: 0deg;
  }

  /* Muse-inspired floating top-center companion medallion */
  .toolbar.has-companion { position: relative; overflow: visible; z-index: 8; }
  .toolbar.has-companion h1#title {
    position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap; border: 0;
  }
  .kada-header-companion {
    position: absolute;
    left: 50%;
    top: 4px;
    transform: translateX(-50%);
    z-index: 12;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    animation: kada-medallion-in .24s cubic-bezier(.22,1,.36,1) both;
  }
  @keyframes kada-medallion-in {
    from { opacity: 0; transform: translateX(-50%) translateY(6px) scale(.88); }
    to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
  }
  .kada-header-companion[hidden] { display: none; }
  .kada-header-companion:focus-visible { outline: none; }
  .kada-header-companion:focus-visible .kada-avatar-ring {
    outline: 2px solid var(--focus);
    outline-offset: 3px;
  }

  .kada-avatar-ring {
    position: relative;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    padding: 2.5px;
    background: var(--line);
    box-shadow: 0 3px 12px color-mix(in srgb, #000000 12%, transparent);
    transition: transform .2s cubic-bezier(.22,1,.36,1), background .28s ease, box-shadow .28s ease;
  }
  @media (hover: hover) {
    .kada-header-companion:hover .kada-avatar-ring { transform: scale(1.06); }
  }
  .kada-header-companion:active .kada-avatar-ring { transform: scale(.94); }

  .kada-companion-host[data-companion-state="working"] .kada-avatar-ring {
    background: conic-gradient(from var(--kada-spin, 0deg), var(--brand), #92edcc, #8b5cf6, var(--brand));
    animation: kada-ring-spin 2.2s linear infinite;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 18%, transparent), 0 4px 14px color-mix(in srgb, var(--brand) 28%, transparent);
  }
  .kada-companion-host[data-companion-state="waiting"] .kada-avatar-ring {
    background: var(--amber-ink);
    animation: kada-ring-pulse-amber 1.9s ease-in-out infinite;
  }
  .kada-companion-host[data-companion-state="happy"] .kada-avatar-ring {
    background: linear-gradient(135deg, #34d399, #92edcc, var(--brand));
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--mint-ink) 20%, transparent), 0 4px 14px color-mix(in srgb, var(--mint-ink) 24%, transparent);
  }
  .kada-companion-host[data-companion-state="error"] .kada-avatar-ring {
    background: var(--error);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--error) 20%, transparent);
  }
  .kada-companion-host[data-companion-state="sleep"] .kada-avatar-ring {
    background: color-mix(in srgb, var(--brand) 36%, var(--line));
  }

  .kada-avatar-disc {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
    display: grid;
    place-items: center;
    padding: 3px;
    background: radial-gradient(circle at 35% 24%, color-mix(in srgb, var(--brand) 16%, var(--panel)), var(--surface));
  }
  .kada-avatar-disc.has-custom-photo,
  .kada-avatar-disc.has-companion-video { padding: 0; }
  .kada-avatar-disc.has-companion-video,
  .kada-hero-pod.has-companion-video { background: #ffffff; }
  .kada-companion-video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    pointer-events: none;
    opacity: 0;
    transition: opacity .22s ease;
  }
  .kada-companion-video.is-ready { opacity: 1; }
  .kada-avatar-disc .kada-companion-video { border-radius: 50%; transform: scale(1.14); }
  .kada-hero-pod .kada-companion-video { border-radius: inherit; transform: scale(1.06); }
  .kada-avatar-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    border-radius: 50%;
  }
  .kada-companion-host[data-companion-state="idle"] .kada-avatar-photo { animation: kada-photo-breathe 3.4s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="working"] .kada-avatar-photo { animation: kada-photo-work .85s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="waiting"] .kada-avatar-photo { animation: kada-wait-tilt 2.4s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="happy"] .kada-avatar-photo { animation: kada-happy-hop .9s cubic-bezier(.34,1.56,.64,1) infinite; }

  .kada-companion-pill {
    margin-top: -8px;
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 176px;
    padding: 2px 9px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--ink);
    font-size:var(--font-caption);
    font-weight: 600;
    line-height:var(--line-caption);
    white-space: nowrap;
    box-shadow: 0 2px 8px color-mix(in srgb, #000000 10%, transparent);
    transition: border-color .22s ease, background .22s ease;
  }
  .kada-companion-pill-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .kada-companion-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--mint-ink);
    flex: none;
  }
  .kada-companion-host[data-companion-state="working"] .kada-companion-dot { background: var(--brand); animation: kada-dot-blink 1.1s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="waiting"] .kada-companion-dot { background: var(--amber-ink); animation: kada-dot-blink 1.4s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="happy"] .kada-companion-dot { background: var(--mint-ink); }
  .kada-companion-host[data-companion-state="error"] .kada-companion-dot { background: var(--error); }
  .kada-companion-host[data-companion-state="sleep"] .kada-companion-dot { background: var(--muted); }

  /* Empty-state welcome hero companion pod */
  .kada-hero-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0 auto 20px;
  }
  .kada-hero-pod {
    position: relative;
    width: 108px;
    height: 108px;
    padding: 10px;
    border-radius: 28px;
    border: 1px solid var(--line);
    background: radial-gradient(circle at 35% 22%, color-mix(in srgb, var(--brand) 16%, var(--panel)), var(--surface));
    box-shadow: var(--card-shadow);
    display: grid;
    place-items: center;
    overflow: hidden;
    cursor: pointer;
    user-select: none;
    transition: transform .2s cubic-bezier(.22,1,.36,1), border-color .22s ease, box-shadow .22s ease;
  }
  .kada-hero-pod.has-companion-video { padding: 0; }
  .kada-hero-stage .kada-companion-pill {
    margin-top: -9px;
    font-size:var(--font-caption);line-height:var(--line-caption);
    padding: 2px 10px;
  }
  @media (hover: hover) {
    .kada-hero-pod:hover {
      transform: translateY(-2px);
      border-color: color-mix(in srgb, var(--brand) 42%, var(--line));
      box-shadow: 0 8px 22px color-mix(in srgb, var(--brand) 14%, transparent);
    }
  }
  .kada-hero-pod:active { transform: scale(.95); }
  .kada-hero-pod:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
  .kada-hero-pod .kada-avatar-photo { border-radius: 16px; }

  /* Animated SVG layers (explicitly reset global workbench svg stroke/size) */
  svg.kada-companion-svg { width: 100%; height: 100%; display: block; overflow: visible; fill: none; stroke: none; stroke-width: 0; }
  .kada-root { transform-origin: 80px 92px; }
  .kada-crest { transform-origin: 86px 40px; }
  .kada-tail { transform-origin: 35px 104px; }
  .kada-feet { transform-origin: 80px 132px; }
  .kada-eyes-wrap { transform-origin: 86px 86px; transition: transform .12s ease-out; }
  .kada-blink { transform-origin: 86px 86px; }
  .kada-prop { opacity: 0; transition: opacity .22s ease; }

  .kada-companion-host[data-companion-state="idle"] .kada-root { animation: kada-idle-bob 3.2s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="idle"] .kada-crest { animation: kada-crest-sway 3.2s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="idle"] .kada-blink { animation: kada-blink 4.6s ease-in-out infinite; }

  .kada-companion-host[data-companion-state="working"] .kada-root { animation: kada-work-nod .72s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="working"] .kada-feet { animation: kada-feet-tap .36s steps(2, end) infinite; }
  .kada-companion-host[data-companion-state="working"] .kada-eyes-wrap { animation: kada-eye-scan 1.6s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="working"] .prop-work { opacity: 1; animation: kada-prop-float 1.1s ease-in-out infinite; }

  .kada-companion-host[data-companion-state="waiting"] .kada-root { animation: kada-wait-tilt 2.4s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="waiting"] .kada-blink { animation: kada-blink 3.8s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="waiting"] .prop-wait { opacity: 1; animation: kada-prop-bob 1.5s ease-in-out infinite; }

  .kada-companion-host[data-companion-state="happy"] .kada-root { animation: kada-happy-hop .9s cubic-bezier(.34,1.56,.64,1) infinite; }
  .kada-companion-host[data-companion-state="happy"] .kada-tail { animation: kada-tail-wag .42s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="happy"] .prop-happy { opacity: 1; animation: kada-star-twinkle .9s ease-in-out infinite; }

  .kada-companion-host[data-companion-state="error"] .kada-root { animation: kada-error-shiver 2.2s ease-in-out infinite; }
  .kada-companion-host[data-companion-state="error"] .prop-error { opacity: 1; animation: kada-sweat-drop 1.4s ease-in-out infinite; }

  .kada-companion-host.is-poked .kada-root { animation: kada-poke-squish .58s cubic-bezier(.22,1.4,.36,1) !important; }
  .kada-companion-host.is-poked .kada-avatar-photo { animation: kada-poke-squish .58s cubic-bezier(.22,1.4,.36,1) !important; }
  .kada-companion-host.is-poked .prop-happy { opacity: 1 !important; animation: kada-star-twinkle .58s ease-out !important; }

  .kada-companion-host .eye-set { display: none; }
  .kada-companion-host[data-companion-state="idle"] .eye-idle,
  .kada-companion-host[data-companion-state="sleep"] .eye-idle,
  .kada-companion-host[data-companion-state="working"] .eye-work,
  .kada-companion-host[data-companion-state="waiting"] .eye-idle,
  .kada-companion-host[data-companion-state="happy"] .eye-happy,
  .kada-companion-host[data-companion-state="error"] .eye-error { display: inline; }
  .kada-companion-host.is-poked .eye-set { display: none !important; }
  .kada-companion-host.is-poked .eye-happy { display: inline !important; }
  .kada-companion-host.is-poked .kada-companion-video { animation: kada-poke-squish .58s cubic-bezier(.22,1.4,.36,1) !important; }

  @keyframes kada-ring-spin { to { --kada-spin: 360deg; } }
  @keyframes kada-ring-pulse-amber {
    0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--amber-ink) 34%, transparent); }
    50% { box-shadow: 0 0 0 6px transparent; }
  }
  @keyframes kada-dot-blink {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: .42; transform: scale(.75); }
  }
  @keyframes kada-photo-breathe {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.03); }
  }
  @keyframes kada-photo-work {
    0%, 100% { transform: translateY(0) rotate(-1.5deg); }
    50% { transform: translateY(1.5px) rotate(1.5deg); }
  }
  @keyframes kada-idle-bob {
    0%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
    50% { transform: translateY(-3.5px) rotate(-1.5deg) scale(1.015, .99); }
  }
  @keyframes kada-crest-sway {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(2.5deg); }
  }
  @keyframes kada-blink {
    0%, 44%, 48%, 92%, 96%, 100% { transform: scaleY(1); }
    46%, 94% { transform: scaleY(.12); }
  }
  @keyframes kada-work-nod {
    0%, 100% { transform: translateY(0) rotate(-2deg); }
    50% { transform: translateY(3px) rotate(2.5deg); }
  }
  @keyframes kada-feet-tap {
    0% { transform: translateY(0); }
    100% { transform: translateY(-2.5px); }
  }
  @keyframes kada-eye-scan {
    0%, 100% { transform: translate(-3px, 1px); }
    50% { transform: translate(4px, 1px); }
  }
  @keyframes kada-wait-tilt {
    0%, 100% { transform: translateY(0) rotate(-4deg); }
    50% { transform: translateY(-4px) rotate(5deg); }
  }
  @keyframes kada-happy-hop {
    0%, 100% { transform: translateY(0) scale(1, 1); }
    35% { transform: translateY(-8px) scale(.96, 1.05); }
    60% { transform: translateY(1px) scale(1.05, .94); }
  }
  @keyframes kada-tail-wag {
    0%, 100% { transform: rotate(-6deg); }
    50% { transform: rotate(10deg); }
  }
  @keyframes kada-error-shiver {
    0%, 24%, 100% { transform: translateX(0); }
    4%, 12%, 20% { transform: translateX(-3px); }
    8%, 16% { transform: translateX(3px); }
  }
  @keyframes kada-poke-squish {
    0% { transform: scale(1, 1); }
    25% { transform: scale(1.14, .84) translateY(5px); }
    55% { transform: scale(.93, 1.1) translateY(-9px) rotate(-4deg); }
    80% { transform: scale(1.03, .97) translateY(1px); }
    100% { transform: scale(1, 1); }
  }
  @keyframes kada-prop-float {
    0%, 100% { transform: translateY(0); opacity: .95; }
    50% { transform: translateY(-5px); opacity: .55; }
  }
  @keyframes kada-prop-bob {
    0%, 100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-4px) scale(1.08); }
  }
  @keyframes kada-star-twinkle {
    0%, 100% { transform: scale(.9) translateY(0); opacity: .85; }
    50% { transform: scale(1.16) translateY(-4px); opacity: 1; }
  }
  @keyframes kada-sweat-drop {
    0% { transform: translateY(-3px); opacity: 0; }
    30% { opacity: 1; }
    100% { transform: translateY(7px); opacity: 0; }
  }

  @media (max-width: 680px) {
    .toolbar.has-companion .assistant-select select { max-width: 96px; font-size:var(--font-caption);line-height:var(--line-caption); padding-inline: 6px 18px; }
    .kada-header-companion { top: max(4px, env(safe-area-inset-top)); }
    .kada-avatar-ring { width: 40px; height: 40px; }
    .kada-companion-pill { max-width: 124px; font-size:var(--font-caption);line-height:var(--line-caption); padding: 1px 7px; }
    .kada-hero-pod { width: 92px; height: 92px; border-radius: 24px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .kada-companion-host *,
    .kada-companion-host *::before,
    .kada-companion-host *::after {
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition: none !important;
    }
  }
`;

export const kadaCompanionHeaderMarkup = `<button type="button" id="header-companion" class="kada-header-companion kada-companion-host" data-companion-state="idle" aria-label="Kada 状态与互动" title="点击与 Kada 互动" hidden>
  <span class="kada-avatar-ring"><span class="kada-avatar-disc" id="header-companion-visual">${kadaCompanionSvg}</span></span>
  <span class="kada-companion-pill"><span class="kada-companion-dot" aria-hidden="true"></span><span class="kada-companion-pill-text" id="header-companion-label">Kada</span></span>
</button>`;

export const kadaCompanionScript = String.raw`
    const companionReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const companionMissingClips = new Set();
    let companionPokeTimer, companionPokeMoodTimer, companionHappyTimer, companionLastCompletedId = '', companionPokeHappy = false;
    function companionClipUrl(state) {
      if (companionReducedMotion.matches) return '';
      const mood = ['idle', 'working', 'waiting', 'happy', 'error', 'sleep'].includes(state) ? state : 'idle';
      const url = route + '/companion/' + mood + '.mp4';
      return companionMissingClips.has(url) ? '' : url;
    }
    function companionCustomAvatarUrl(role) {
      const avatar = role?.appearance?.avatar;
      if (!avatar || !['image/png', 'image/jpeg', 'image/webp'].includes(avatar.mime)) return '';
      if (typeof avatar.data !== 'string' || avatar.data.length > 87384 || !/^[A-Za-z0-9+/]+={0,2}$/.test(avatar.data)) return '';
      return 'data:' + avatar.mime + ';base64,' + avatar.data;
    }
    function resolveCompanionRole() {
      const roles = directory?.assistants || [];
      if (current?.assistant) {
        return roles.find(item => item.id === current.assistant.id && item.revision === current.assistant.revision)
          || roles.find(item => item.id === current.assistant.id)
          || current.assistant;
      }
      if (!selected && selectedAssistant) {
        const [id, rev] = selectedAssistant.split('@');
        return roles.find(item => item.id === id && String(item.revision) === rev)
          || roles.find(item => item.id === id)
          || null;
      }
      return null;
    }
    function renderCompanionVisual(container, role, state) {
      const photo = companionCustomAvatarUrl(role);
      const clip = photo ? '' : companionClipUrl(state);
      const nextKey = photo ? 'photo:' + photo.slice(0, 64) + ':' + photo.length : clip ? 'clip:' + clip : 'kada';
      if (container.dataset.visualKey === nextKey) return;
      container.dataset.visualKey = nextKey;
      container.classList.toggle('has-custom-photo', Boolean(photo));
      container.classList.toggle('has-companion-video', Boolean(clip));
      if (photo) {
        const img = document.createElement('img');
        img.className = 'kada-avatar-photo';
        img.src = photo;
        img.alt = '';
        img.draggable = false;
        container.replaceChildren(img);
        return;
      }
      const existingSvg = container.querySelector('svg.kada-companion-svg');
      if (!existingSvg) container.replaceChildren(byId('kada-companion-template').content.cloneNode(true));
      const existingVideo = container.querySelector('video.kada-companion-video');
      if (!clip) {
        existingVideo?.remove();
        return;
      }
      const video = existingVideo || document.createElement('video');
      if (!existingVideo) {
        video.className = 'kada-companion-video';
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('disablepictureinpicture', '');
        video.addEventListener('loadeddata', () => video.classList.add('is-ready'));
        video.addEventListener('playing', () => video.classList.add('is-ready'));
        video.addEventListener('error', () => {
          const failed = video.dataset.clipSrc;
          if (failed) companionMissingClips.add(failed);
          video.remove();
          container.classList.remove('has-companion-video');
          container.dataset.visualKey = 'kada';
        });
        container.append(video);
      }
      if (video.dataset.clipSrc !== clip) {
        video.classList.remove('is-ready');
        video.dataset.clipSrc = clip;
        video.src = clip;
        const playPromise = video.play?.();
        if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
      }
    }
    function computeCompanionSnapshot() {
      const role = resolveCompanionRole();
      const name = role?.name || 'Kada';
      if (!token) {
        return { state: connectionError ? 'error' : 'sleep', label: connectionError ? '连接已失效' : '未连接', role: null, name: 'Kada' };
      }
      if (companionPokeHappy) {
        return { state: 'happy', label: name, role, name };
      }
      if (sending || uploading || (current && live.has(current.status))) {
        const busyText = uploading ? '上传中…' : current?.progress?.tools?.length ? '执行中…' : '思考中…';
        return { state: 'working', label: name === 'Kada' ? busyText : name + ' · ' + busyText, role, name };
      }
      const pendingApproval = Boolean(current && !current.userQuestion && current.approvals?.some(action => action.status === 'pending' && !action.decision));
      const waitingUser = Boolean(current && (current.status === 'awaiting_confirmation' || ['waiting_user', 'clarifying'].includes(current.status) || current.userQuestion));
      if (pendingApproval || waitingUser) {
        const waitText = pendingApproval ? '待审批' : '等你确认';
        return { state: 'waiting', label: name === 'Kada' ? waitText : name + ' · ' + waitText, role, name };
      }
      if (current && current.status === 'paused') {
        return { state: 'sleep', label: name === 'Kada' ? '已暂停' : name + ' · 已暂停', role, name };
      }
      if (current && ['failed', 'blocked', 'interrupted', 'needs_attention', 'budget_limited'].includes(current.status)) {
        const errText = current.status === 'budget_limited' ? '已达额度' : '需要处理';
        return { state: 'error', label: name === 'Kada' ? errText : name + ' · ' + errText, role, name };
      }
      if (current && current.status === 'completed') {
        const completedKey = current.id + ':' + (current.delivery?.completedAt || current.updatedAt || 'done');
        if (companionLastCompletedId !== completedKey) {
          companionLastCompletedId = completedKey;
          clearTimeout(companionHappyTimer);
          companionHappyTimer = setTimeout(() => {
            companionHappyTimer = undefined;
            syncCompanion();
          }, 6000);
        }
        if (companionHappyTimer) return { state: 'happy', label: name === 'Kada' ? '已交付' : name + ' · 已交付', role, name };
      }
      return { state: 'idle', label: name, role, name };
    }
    function pokeCompanion() {
      clearTimeout(companionPokeTimer);
      clearTimeout(companionPokeMoodTimer);
      companionPokeHappy = true;
      syncCompanion();
      for (const host of document.querySelectorAll('.kada-companion-host')) {
        host.classList.remove('is-poked');
        void host.offsetWidth;
        host.classList.add('is-poked');
      }
      companionPokeTimer = setTimeout(() => {
        for (const host of document.querySelectorAll('.kada-companion-host')) host.classList.remove('is-poked');
      }, 620);
      companionPokeMoodTimer = setTimeout(() => {
        companionPokeHappy = false;
        syncCompanion();
      }, 3600);
    }
    function syncCompanion() {
      const header = byId('header-companion');
      if (!header) return;
      const inChat = view === 'chat';
      const showHeader = inChat && Boolean(selected || sending || uploading);
      const toolbar = header.closest('.toolbar');
      header.hidden = !showHeader;
      toolbar?.classList.toggle('has-companion', inChat);
      const snapshot = computeCompanionSnapshot();
      header.dataset.companionState = snapshot.state;
      header.setAttribute('aria-label', snapshot.name + ' · ' + snapshot.label + '（点击互动）');
      byId('header-companion-label').textContent = snapshot.label;
      renderCompanionVisual(byId('header-companion-visual'), snapshot.role, snapshot.state);
      const hero = byId('hero-companion');
      if (hero) {
        hero.dataset.companionState = snapshot.state;
        renderCompanionVisual(byId('hero-companion-visual') || hero, snapshot.role, snapshot.state);
        const heroLabel = byId('hero-companion-label');
        if (heroLabel) heroLabel.textContent = snapshot.label;
      }
    }
    function createHeroCompanion() {
      const wrap = element('div', '', 'kada-hero-stage kada-companion-host');
      wrap.id = 'hero-companion';
      wrap.dataset.companionState = 'idle';
      const pod = element('button', '', 'kada-hero-pod');
      pod.type = 'button';
      pod.id = 'hero-companion-visual';
      pod.setAttribute('aria-label', '与 Kada 互动');
      pod.title = '点击戳一下 Kada';
      pod.addEventListener('click', pokeCompanion);
      const pill = element('span', '', 'kada-companion-pill');
      const dot = element('span', '', 'kada-companion-dot');
      dot.setAttribute('aria-hidden', 'true');
      const label = element('span', '', 'kada-companion-pill-text');
      label.id = 'hero-companion-label';
      pill.append(dot, label);
      wrap.append(pod, pill);
      const snapshot = computeCompanionSnapshot();
      wrap.dataset.companionState = snapshot.state;
      label.textContent = snapshot.label;
      renderCompanionVisual(pod, snapshot.role, snapshot.state);
      return wrap;
    }
    byId('header-companion')?.addEventListener('click', pokeCompanion);
    let companionGazeFrame = 0;
    document.addEventListener('pointermove', event => {
      if (companionReducedMotion.matches || companionGazeFrame) return;
      const px = event.clientX, py = event.clientY;
      companionGazeFrame = requestAnimationFrame(() => {
        companionGazeFrame = 0;
        for (const host of document.querySelectorAll('.kada-companion-host')) {
          if (host.hidden) continue;
          const st = host.dataset.companionState;
          const eyes = host.querySelector('.kada-eyes-wrap');
          if (!eyes) continue;
          if (st !== 'idle' && st !== 'waiting') { eyes.style.transform = ''; continue; }
          const rect = host.getBoundingClientRect();
          if (!rect.width || !rect.height) continue;
          const dx = Math.max(-1, Math.min(1, (px - (rect.left + rect.width / 2)) / 240));
          const dy = Math.max(-1, Math.min(1, (py - (rect.top + rect.height / 2)) / 240));
          eyes.style.transform = 'translate(' + (dx * 4.5).toFixed(1) + 'px,' + (dy * 3).toFixed(1) + 'px)';
        }
      });
    }, { passive: true });
`;
