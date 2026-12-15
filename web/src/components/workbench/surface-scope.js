// A surface owns its listeners, requests and timers; leaving it releases all of them.
export function surfaceScope(host) {
  const lifetime = new AbortController(), timers = new Set(), intervals = new Set(), frames = new Set(), observers = new Set();
  const bound = (target, property) => typeof target[property] === 'function' ? target[property].bind(target) : target[property];
  const listen = target => new Proxy(target, { get(object, property) {
    if (property === 'addEventListener') return (type, callback, options) => object.addEventListener(type, callback, { ...(typeof options === 'boolean' ? { capture: options } : options), signal: lifetime.signal });
    return bound(object, property);
  } });
  const scopedDocument = new Proxy(document, { get(target, property) {
    if (property === 'getElementById') return id => host.querySelector('#' + CSS.escape(id));
    if (property === 'querySelector' || property === 'querySelectorAll') return host[property].bind(host);
    return listen(target)[property];
  }, set(target, property, value) { if (!lifetime.signal.aborted) target[property] = value; return true; } });
  const scopedWindow = new Proxy(window, { get(target, property) {
    if (property === 'document') return scopedDocument;
    if (property === 'visualViewport') return target.visualViewport ? listen(target.visualViewport) : null;
    return listen(target)[property];
  } });
  function timeout(callback, ms, ...args) { const id = window.setTimeout(() => { timers.delete(id); if (!lifetime.signal.aborted) callback(...args); }, ms); timers.add(id); return id; }
  return {
    document: scopedDocument, window: scopedWindow,
    matchMedia: query => listen(window.matchMedia(query)),
    setTimeout: timeout, clearTimeout(id) { timers.delete(id); window.clearTimeout(id); },
    setInterval(callback, ms) { const id = window.setInterval(() => { if (!lifetime.signal.aborted) void callback(); }, ms); intervals.add(id); return id; },
    requestAnimationFrame(callback) { const id = window.requestAnimationFrame(time => { frames.delete(id); if (!lifetime.signal.aborted) callback(time); }); frames.add(id); return id; },
    ResizeObserver: class extends ResizeObserver { constructor(callback) { super(callback); observers.add(this); } },
    fetch(input, options) { return window.fetch(input, { ...options, credentials: 'omit', redirect: 'error', signal: options?.signal ? AbortSignal.any([options.signal, lifetime.signal]) : lifetime.signal }); },
    destroy() { lifetime.abort(); for (const id of timers) window.clearTimeout(id); for (const id of intervals) window.clearInterval(id); for (const id of frames) window.cancelAnimationFrame(id); for (const observer of observers) observer.disconnect(); for (const video of host.querySelectorAll('video')) { video.pause(); video.removeAttribute('src'); video.load(); } for (const dialog of host.querySelectorAll('dialog[open]')) dialog.close(); for (const popover of host.querySelectorAll('[popover]:popover-open')) popover.hidePopover(); },
  };
}
