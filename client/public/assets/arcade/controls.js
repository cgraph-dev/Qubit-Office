// One reusable upstream visual per interaction. Native fields own values, focus,
// keyboard behavior and submission. No entered text is sent to the FX layer.
import { AuraClash } from './aura.js?v=2';
import './button/button.js';
import './select/select.js';

// The app owns sound preferences and playback.
AuraClash.muted = true;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const topLayer = 'dialog[open],:popover-open';
const ignored = '.xterm,.ui-toast button,[data-place],.town-terrain,[data-arcade-fx]';
const primary =
  '.q5t-primary,sakuga-button:not([variant=secondary]),.ui-btn-town,.ui-spawn__go,.ui-btn--primary,.ui-perm__btn--allow,button[type=submit],[data-variant=primary],[data-variant=default],button.bg-primary,button.primary,[data-primary=true]';
const fields =
  'textarea,input:not([type]),input:is([type=text],[type=search],[type=email],[type=url],[type=tel],[type=number]),[contenteditable=true]';
const cache = new Map();
const timers = new Map();
const common = `
 :host{pointer-events:none!important;display:block!important;position:fixed!important;z-index:2147483645!important;transform-origin:top left;margin:0!important;padding:0!important}
 .ac-body,.cell,.stage{width:100%!important;height:100%!important;min-height:0!important;min-width:0!important;margin:0!important;padding:0!important;background:none!important;border:none!important;box-shadow:none!important;overflow:visible!important}
 .line,.sr,.chip,.meter-chips,.tp-chips,.nm-send,.tp-cap,.nm .dim,.ki-combo,.all-clear-pill,.parry-row:not(:first-child),.parry-row .word{display:none!important}
 .unleash,.btn.alt,.ki input{opacity:0!important;min-width:0!important;width:100%!important;height:100%!important;padding:0!important}
 .ki,.tp-wrap,.tp-row,.parry-wrap,.parry-list,.parry-row,.nm-outer,.nm{min-width:0!important;width:100%!important;height:100%!important;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important}
 .tp-row,.parry-row{display:flex!important;align-items:center!important;justify-content:center!important}
 .parry-row .box{flex:none!important}
 .toast-slot{top:50%!important;left:50%!important;transform:translate(-50%,-50%)!important;width:100%!important}
 .nm .toast{visibility:hidden!important}
 :host([data-map-hit]) .sfx-pop{top:50%!important;left:50%!important}
 #s-button .unleash{width:var(--trigger-w)!important;height:var(--trigger-h)!important;min-height:0!important}
`;
function canPlay(el) {
  return (
    !motion.matches &&
    el?.isConnected &&
    !el.closest(ignored) &&
    !el.closest('.town')?.querySelector('.town-reduce:checked')
  );
}
function release(tag) {
  clearTimeout(timers.get(tag));
  const node = cache.get(tag);
  if (!node?.isConnected) return;
  if (tag === 'aura-input') node.shadowRoot?.querySelector('input')?.dispatchEvent(new Event('blur'));
  node._trigger = undefined;
  node.remove();
}
function mount(tag, target, w, h, scale = 1, dy = 0, life = 720, box = target.getBoundingClientRect()) {
  if (!box.width || !box.height) return;
  let node = cache.get(tag);
  if (!node) {
    node = document.createElement(tag);
    node.inert = true;
    node.dataset.arcadeFx = '';
    node.setAttribute('aria-hidden', 'true');
    if (tag === 'sakuga-button') node.setAttribute('variant', 'secondary');
    cache.set(tag, node);
  }
  const host = target.closest(topLayer) || document.body;
  const mapHit = tag === 'aura-button' && target.matches('.ui-btn-town');
  node.toggleAttribute('data-map-hit', mapHit);
  let x = box.left + (box.width - w * scale) / 2,
    y = box.top + (box.height - h * scale) / 2 + dy;
  if (tag === 'aura-button' && !mapHit) {
    // The impact has a fixed radius in stage coordinates. Move the entire
    // stage in at screen edges, including the lettering above the hit.
    const pad = 40 * scale; // Canvas bleed plus the upstream shake.
    x = Math.max(pad, Math.min(x, innerWidth - w * scale - pad));
    y = Math.max(pad, Math.min(y, innerHeight - h * scale - pad));
  }
  const layout =
    'width:' + w + 'px;height:' + h + 'px;left:' + x + 'px;top:' + y + 'px;transform:scale(' + scale + ')';
  const moved = node.parentNode !== host || node._arcadeLayout !== layout || host !== document.body;
  if (moved) {
    node.style.cssText = layout;
    node._arcadeLayout = layout;
    if (node.parentNode !== host) host.append(node);
  }
  if (tag === 'aura-button') {
    node.style.setProperty('--trigger-w', Math.min(228, box.width / scale) + 'px');
    node.style.setProperty('--trigger-h', Math.min(72, box.height / scale) + 'px');
    node._trigger = target;
  }
  if (!node.shadowRoot) return;
  if (!node.shadowRoot.querySelector('[data-fit]')) {
    const style = document.createElement('style');
    style.dataset.fit = '';
    style.textContent = common;
    node.shadowRoot.append(style);
  }
  if (host !== document.body) {
    const b = node.getBoundingClientRect();
    node.style.left = 2 * x - b.left + 'px';
    node.style.top = 2 * y - b.top + 'px';
  }
  if (moved) node._layout?.();
  clearTimeout(timers.get(tag));
  if (life)
    timers.set(
      tag,
      setTimeout(() => release(tag), life),
    );
  return node;
}
function control(e) {
  const target = e.target;
  if (!(target instanceof Element) || !canPlay(target)) return;
  const el = target.closest(
    'sakuga-button,sakuga-checkbox,sakuga-toggle,button,[role=button],[role=switch],[role=checkbox],input[type=checkbox]',
  );
  if (!el || el.matches(':disabled,[disabled],[aria-disabled=true],sakuga-button[variant=secondary]')) return;
  if (el.matches('.ui-btn-town') && e.type === 'click' && !document.querySelector('dialog.town[open]')) return;
  const bounds = el.getBoundingClientRect();
  const { width: w, height: h } = bounds;
  if (
    el.matches('sakuga-checkbox,sakuga-toggle,[role=switch],.ui-switch,[role=checkbox],input[type=checkbox]')
  ) {
    const checked =
      el instanceof HTMLInputElement
        ? el.checked
        : el.localName.startsWith('sakuga-')
          ? !el.checked
          : el.getAttribute('aria-checked') !== 'true';
    const sw = el.matches('sakuga-toggle,[role=switch],.ui-switch');
    const node = sw
      ? mount('aura-toggle', el, 148, 68, Math.min(0.6, h / 68, w / 148), 0, 1000, bounds)
      : mount('aura-checkbox', el, 54, 54, 0.44, 0, 800, bounds);
    if (!node) return;
    if (sw) {
      node.checked = checked;
    } else {
      node.setRow(0, checked);
    }
  } else if (el.matches(primary)) {
    const scale = Math.min(0.58, Math.max(0.34, w / 210, el.matches('.ui-btn-town') ? h / 72 : 0), innerWidth / 440, innerHeight / 440);
    mount('aura-button', el, 360, 360, scale, 0, 950, bounds)?.fire(1);
  } else {
    mount('sakuga-button', el, w, h, 1, 0, 720, bounds)?.shadowRoot.querySelector('button')?.click();
  }
}
document.addEventListener('click', control, true);
document.addEventListener('city-map-ready', control, true);
// A control may move inside a scrolling drawer while its effect is running.
// Never leave the old impact floating over a different control.
function clearTransientEffects(event) {
  for (const [tag, node] of cache) {
    // Opening the map can scroll an unrelated panel during the first hit.
    if (tag === 'aura-button' && event.type === 'scroll' && !event.target.contains(node._trigger)) continue;
    release(tag);
  }
}
window.addEventListener('resize', clearTransientEffects);
window.addEventListener('resize', alignMeter);
document.addEventListener('scroll', clearTransientEffects, { capture: true, passive: true });
let followFrame;
function fitSearch(node, frame, last) {
  cancelAnimationFrame(followFrame);
  function align() {
    if (!node.isConnected) return;
    const rect = frame.getBoundingClientRect();
    if (!canPlay(frame) || !rect.width || !rect.height) return release('aura-input');
    if (rect.left !== last.left || rect.top !== last.top || rect.width !== last.width || rect.height !== last.height) {
      const current = node.getBoundingClientRect();
      node.style.left = parseFloat(node.style.left) + rect.left - current.left + 'px';
      node.style.top = parseFloat(node.style.top) + rect.top - current.top + 'px';
      node.style.width = rect.width + 'px';
      node.style.height = rect.height + 'px';
      node._arcadeLayout = null;
      if (rect.width !== last.width || rect.height !== last.height) node._layout?.();
      last = rect;
    }
    followFrame = requestAnimationFrame(align);
  }
  followFrame = requestAnimationFrame(align);
}
function typing(e) {
  const field = e.target?.matches?.('sakuga-input') ? e.composedPath()[0] : e.target;
  if (
    !(field instanceof HTMLElement) ||
    !canPlay(field) ||
    field.closest('.studio-color') ||
    !field.matches(fields) ||
    field.matches(':read-only:not([contenteditable=true])')
  )
    return;
  const frame = field.closest('.ui-search,.ui-term__search') || field;
  const box = frame.getBoundingClientRect();
  const node = mount('aura-input', frame, box.width, box.height, 1, 0, 1100, box);
  if (!node) return;
  if (frame !== field) fitSearch(node, frame, box);
  const input = node.shadowRoot.querySelector('input');
  if (e.type === 'focusin' || !input.value) input.dispatchEvent(new Event('focus'));
  if (e.type === 'input') {
    // An anonymized caret proxy keeps private text out of gallery elements.
    input.value = 'x'.repeat(Math.min(96, Math.max(1, field.selectionStart ?? 1)));
    input.dispatchEvent(new Event('input'));
  }
}
document.addEventListener('focusin', typing, true);
document.addEventListener('input', typing, true);
document.addEventListener(
  'focusout',
  (e) => {
    if (e.target instanceof Element && (e.target.matches(fields) || e.target.matches('sakuga-input')))
      release('aura-input');
  },
  true,
);
// Keep the full gallery stage in flow. The native status stays accessible.
// Reuse the element because the upstream canvas runtime has its own frame loop.
const loaders =
  '.qsk-loading,[data-arcade-loading],.city-busy,.ui-lapse.is-loading .ui-lapse__track';
let loading;
let replayTimer;
const watchLoader = new MutationObserver(checkLoader);
const fitLoader = new ResizeObserver(alignMeter);
const slot = document.createElement('span');
slot.inert = true;
slot.dataset.arcadeFx = '';
slot.setAttribute('aria-hidden', 'true');
slot.style.cssText = 'display:block;position:relative;flex:none;pointer-events:none;overflow:visible;margin-inline:auto';
const meter = document.createElement('aura-meter');
slot.append(meter);
function stopLoading() {
  if (!loading) return;
  clearInterval(replayTimer);
  watchLoader.disconnect();
  fitLoader.disconnect();
  loading.classList.remove('arcade-charging');
  meter.set(0);
  slot.remove();
  loading = undefined;
}
function checkLoader() {
  if (loading && (!loading.matches(loaders) || !slot.isConnected || !loading.offsetWidth)) stopLoading();
}
function alignMeter() {
  if (!loading) return;
  const inline = loading.closest('.qchat__manga-loader-inline');
  const width = Math.min(inline ? 96 : 440, loading.clientWidth, innerWidth * 0.8);
  const scale = Math.min(width / 440, innerHeight / 480);
  slot.style.width = 440 * scale + 'px';
  slot.style.height = 245 * scale + 'px';
  meter.style.cssText = 'display:block;position:absolute;left:0;top:0;width:440px;transform-origin:top left;transform:scale(' + scale + ')';
  meter._layout?.();
}
function charge(target) {
  if (!canPlay(target) || !target.offsetWidth || !customElements.get('aura-meter')) return;
  stopLoading();
  loading = target;
  target.append(slot);
  alignMeter();
  target.classList.add('arcade-charging');
  fitLoader.observe(target);
  for (const owner of [target, target.parentElement, target.closest('.ui-splash,.ui-lapse')]) {
    if (owner) watchLoader.observe(owner, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  }
  // The upstream replay starts with several seconds of unlit LV.0.
  // Show its charged state on the first frame, even on a warm cache.
  meter.setLevel(2);
  let peak = false;
  replayTimer = setInterval(() => {
    checkLoader();
    if (loading) meter.setLevel((peak = !peak) ? 3 : 2);
  }, 1750);
}
const notices = '.ui-toast,[data-sonner-toast],[data-radix-toast-root],[role=alert].toast';
// The gallery owns the cut-in, lightning and idle sparks. Its animation
// callbacks survive disconnection, so reuse stages across notifications.
const freeCutIns = [];
let stageCount = 0;
const activeNotices = new Map();
// A permission card can predate the map and stay open indefinitely.
// Retire its stage too, leaving the original card and actions intact.
document.addEventListener('city-overview', () => {
  for (const card of activeNotices.keys()) if (card.matches('.ui-toast')) finishNotice(card);
});
function finishNotice(card) {
  const active = activeNotices.get(card);
  if (!active) return;
  active.band.remove();
  const recycle = () => {
    active.node.remove();
    freeCutIns.push(active.node);
  };
  if (active.node.open) recycle();
  else setTimeout(recycle, 700);
  card.style.position = active.position;
  activeNotices.delete(card);
}
function announce(card) {
  // The map uses a compositor-driven alert glint. Avoid starting another
  // canvas loop and reading card geometry on every city notification.
  if (card.matches('.ui-toast') && document.querySelector('dialog.town.overview[open]')) return;
  if (!canPlay(card) || !card.offsetWidth || !customElements.get('aura-toast')) return;
  const current = activeNotices.get(card);
  if (current) {
    if (current.node.open) current.node.arrive('');
    return;
  }
  // The upstream frame loop retains created instances even after removal.
  // Never accumulate stages during a flood of short-lived notifications.
  if (!freeCutIns.length && stageCount >= 8) return;
  if (!freeCutIns.length) stageCount++;
  const position = card.style.position;
  if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
  const band = document.createElement('span');
  band.dataset.arcadeFx = '';
  band.setAttribute('aria-hidden', 'true');
  band.inert = true;
  band.style.cssText = 'position:absolute;inset:0;display:block;border-radius:inherit;overflow:clip;overflow-clip-margin:4px;pointer-events:none;z-index:0';
  const node = freeCutIns.pop() ?? document.createElement('aura-toast');
  node.dataset.arcadeFx = '';
  band.append(node);
  card.append(band);
  activeNotices.set(card, { band, node, position });
  if (!node.shadowRoot.querySelector('[data-fit]')) {
    // Leave room inside the FX canvas for bolts above the top edge.
    // The accessible card and its buttons retain their original bounds.
    const style = document.createElement('style');
    style.dataset.fit = '';
    style.textContent = common + `
      :host(aura-toast){position:absolute!important;inset:0!important;width:100%!important;height:100%!important}
      .nm{top:-10px;height:calc(100% + 10px)!important}
      /* The gallery flame bar paints a solid white seam on a compact card.
         Hide only its own layer. The separate bolt canvas stays live. */
      .nm > canvas:first-of-type{display:none!important}
      .nm .cutin{top:calc(50% - 33px)!important;border:0!important}
      /* The bolt anchors are 6px from opposite corners of the gallery slot.
         A 12px slot makes them meet along the card's upper edge. */
      .nm .toast-slot{top:12px!important;left:0!important;height:12px!important;transform:none!important}
      .nm .toast{box-sizing:border-box;width:100%;height:100%;min-height:0!important;padding:0!important;border:0!important}
    `;
    node.shadowRoot.append(style);
  }
  node._layout?.();
  node.arrive('');
}
function scan(el) {
  if (!(el instanceof HTMLElement) || !el.isConnected || el.hasAttribute('data-arcade-fx')) return;
  // Text runs, icons and typing updates normally have no child elements.
  if (!el.firstElementChild && !el.matches(notices + ',' + loaders)) return;
  if (el.matches(notices)) announce(el);
  else el.querySelectorAll(notices).forEach(announce);
  const target = el.matches(loaders) ? el : el.querySelector(loaders);
  if (target && loading !== target) charge(target);
}
new MutationObserver((records) => {
  if (loading && !slot.isConnected) stopLoading();
  if (activeNotices.size && records.some((item) => item.removedNodes.length)) {
    for (const [card, { band }] of activeNotices) {
      if (!band.isConnected) finishNotice(card);
    }
  }
  for (const item of records) {
    const nodes = item.addedNodes;
    for (let i = 0; i < nodes.length; i++) scan(nodes[i]);
  }
}).observe(document.body, { subtree: true, childList: true });
document.addEventListener(
  'animationstart',
  (e) => {
    if (e.animationName === 'hud-busy') scan(e.target);
  },
  true,
);
document.addEventListener(
  'qubit-notice',
  (e) => {
    if (e.target instanceof HTMLElement) announce(e.target);
  },
  true,
);
motion.addEventListener('change', () => {
  if (motion.matches) {
    for (const card of activeNotices.keys()) finishNotice(card);
    stopLoading();
    for (const key of cache.keys()) release(key);
  } else scan(document.body);
});
scan(document.body);

// Use the gallery listbox on single-choice desktop menus. Retain the
// platform picker for touch, complex lists, disabled choices and keyboard entry.
let dismiss;
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.composedPath().some((n) => n.localName === 'sakuga-select')) return;
    dismiss?.();
    const field = e.target;
    if (
      !(field instanceof HTMLSelectElement) ||
      !canPlay(field) ||
      e.button !== 0 ||
      e.pointerType !== 'mouse' ||
      field.multiple ||
      field.disabled ||
      field.size > 1 ||
      (field.options.length > 12 && !field.matches('.town-follow,.town-destinations')) ||
      !field.options.length ||
      field.querySelector('optgroup:disabled,option:disabled')
    )
      return;
    const rect = field.getBoundingClientRect();
    const menu = document.createElement('sakuga-select');
    menu.dataset.arcadeFx = '';
    if (typeof menu.openMenu !== 'function') return;
    const choices = Array.from(field.options);
    for (const option of choices) menu.append(new Option(option.text, String(option.index)));
    menu.setAttribute('value', String(field.selectedIndex));
    const up = rect.top > innerHeight - rect.bottom;
    const width = Math.min(innerWidth - 16, Math.max(rect.width, field.querySelector('optgroup') ? 248 : 190));
    menu.style.cssText =
      'display:block;position:fixed;z-index:2147483646;min-width:0;width:' +
      rect.width +
      'px;left:' +
      rect.left +
      'px;top:' +
      rect.top +
      'px;--sk-ink:#fff5da;--sk-card:#30233f;--sk-soft:#813357';
    const host = field.closest('dialog:modal,:popover-open') || document.body;
    host.append(menu);
    if (!menu.trig) {
      menu.remove();
      return;
    }
    const style = document.createElement('style');
    style.textContent =
      '.trig{height:' +
      rect.height +
      'px;box-sizing:border-box;gap:3px;padding:1px 5px;border-radius:4px;font-size:12px}.menu{position:absolute;width:100%;margin:0;' +
      (up ? 'bottom' : 'top') +
      ':100%;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain;max-height:' +
      Math.max(60, (up ? rect.top : innerHeight - rect.bottom) - 12) +
      'px}.menu::-webkit-scrollbar{display:none}.lbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.opt{padding:9px;font-size:13px;overflow-wrap:anywhere;white-space:normal}';
    style.textContent += `
      .menu{width:${width}px;left:${Math.max(8,Math.min(innerWidth-width-8,rect.left))-rect.left}px;box-sizing:border-box;border:2px solid #ee75aa;border-radius:6px;box-shadow:0 4px 0 #170f22,0 12px 30px #12081a88;scrollbar-width:thin;scrollbar-color:#ea6ca6 #251833}
      .menu::-webkit-scrollbar{display:block;width:6px}
      .menu::-webkit-scrollbar-thumb{background:#ea6ca6}
      .trig{background:#ffcb60;color:#24152f;border:2px solid #361933;box-shadow:inset 0 2px #fff3a7}
      .opt{border-top:1px solid #594064;background:linear-gradient(110deg,#352044,#211a33);padding:10px 14px}
      .opt:hover,.opt:focus-visible{background:#863455;color:white;box-shadow:inset 4px 0 #ffce6b}
      .district{background:#581d42;color:#ffdd85;font:800 11px/1.5 system-ui;letter-spacing:.08em;text-transform:uppercase;padding:6px 12px;border-block:1px solid #b64275}
    `;
    menu.shadowRoot.append(style);
    choices.forEach((option, i) => {
      const group = option.parentElement;
      if (!(group instanceof HTMLOptGroupElement) || group.firstElementChild !== option) return;
      const heading = document.createElement('div');
      heading.className = 'district';
      heading.textContent = group.label;
      menu.opts[i].before(heading);
    });
    menu.trig.setAttribute(
      'aria-label',
      field.getAttribute('aria-label') || field.title || field.options[field.selectedIndex]?.text || '',
    );
    const clean = () => {
      menu.close(false);
      menu.remove();
      dismiss = undefined;
      window.removeEventListener('resize', clean);
      document.removeEventListener('keydown', key, true);
      if (field.isConnected) field.focus({ preventScroll: true });
    };
    const key = (e) => {
      if (e.key === 'Escape' || e.key === 'Tab') {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
        }
        clean();
      }
    };
    menu.addEventListener('change', () => {
      // Agent membership can change while the menu is open.
      const option = choices[Number(menu.value)];
      if (!field.isConnected || option?.closest('select') !== field || option.disabled || option.matches(':disabled')) return clean();
      field.selectedIndex = option.index;
      clean();
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    menu.trig.addEventListener('click', clean);
    document.addEventListener('keydown', key, true);
    window.addEventListener('resize', clean);
    e.preventDefault();
    dismiss = clean;
    menu.trig.focus();
    menu.openMenu();
  },
  true,
);

// One transient across the entire rail. Dwell avoids a trail across dense lists.
const hoverTargets = 'button,a[href],[role=button],[role=tab],sakuga-button,sakuga-select,select';
let hoverTimer;
let hoverFx;
function endHover() {
  clearTimeout(hoverTimer);
  hoverFx?.clear();
  hoverFx?.host.remove();
}
function lightControl(el) {
  if (!canPlay(el) || document.documentElement.dataset.qmMotion === 'paused' ||
      el.closest(':disabled,[aria-disabled=true],[inert]') || !el.matches(':hover,:focus-visible')) return;
  const { left, top, width, height } = el.getBoundingClientRect();
  if (width < 16 || height < 14 || height > 100) return;
  const layer = el.closest(topLayer) || document.body;
  if (!hoverFx) {
    const host = document.createElement('span');
    host.inert = true;
    host.dataset.arcadeFx = 'hover';
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;display:block;box-sizing:border-box;pointer-events:none;z-index:2147483644;overflow:clip;padding:3px;mask:linear-gradient(white 0 0) content-box,linear-gradient(white 0 0);mask-composite:exclude';
    hoverFx = new AuraClash.VfxCanvas(host, { bleed: 12 });
  }
  const { host } = hoverFx;
  Object.assign(host.style, { left:left+'px', top:top+'px', width:width+'px', height:height+'px', borderRadius:getComputedStyle(el).borderRadius });
  layer.append(host);
  if (layer !== document.body) {
    const b = host.getBoundingClientRect();
    host.style.left = 2*left-b.left+'px';
    host.style.top = 2*top-b.top+'px';
  }
  const palette = AuraClash.ELEMENTS[el.matches(primary) ? 'solar' : 'arcane'].hex;
  const bolt = { dur: 230, width: 1.3, jag: Math.min(.13, 4 / width), anchorFlare:false,
    midColor:palette.boltMid, outerColor:palette.boltOut, outerColorDark:palette.boltDark };
  hoverFx.bolt(2, 1, width-2, 1, bolt);
  hoverFx.bolt(width-2, height-1, 2, height-1, { ...bolt, delay:55 });
  if (layer === document.body) window.SakugaFX?.kira?.(left+width-5, top+3, {
    r: Math.min(10, height*.28), life:.29, col:'#fff9da', edge:'#ffc153',
  });
  hoverTimer = setTimeout(endHover, 350);
}
function cueHover(event) {
  if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
  const el = event.target.closest(hoverTargets);
  // Dragging a map across an agent, or across the adjacent activity rail,
  // must not start a new hover canvas or measure the moving hit target.
  if (!el || event.buttons || el.closest('.town-map') || el.contains(event.relatedTarget) || !canPlay(el)) return;
  endHover();
  if (event.type === 'pointerover' || event.type === 'focusin')
    hoverTimer = setTimeout(() => lightControl(el), 95);
}
for (const name of ['pointerover','pointerout','focusin','focusout']) document.addEventListener(name, cueHover, true);
document.addEventListener('pointerdown', endHover, true);
document.addEventListener('scroll', endHover, { capture:true, passive:true });
window.addEventListener('resize', endHover);

// Keep native titles at rest. Only suppress the browser balloon while its
// themed equivalent is visible. Dialogs own their own top-layer children.
let hideHint;
function hintFor(event) {
  const field = event.target.closest?.('[title]');
  if (!field || field.closest('.xterm,[data-arcade-fx],.ui-usage,[data-place]') ||
      field.contains(event.relatedTarget) || (event.type === 'focusin' && !field.matches(':focus-visible'))) return;
  if (hideHint?.field === field) return;
  hideHint?.();
  const tip = document.createElement('div');
  tip.className = 'city-hint';
  tip.setAttribute('role','tooltip');
  let saved = field.getAttribute('title');
  if (!saved) return;
  field.setAttribute('title', '');
  // Live session labels are rewritten while hovered. Suppress the native
  // balloon until the pointer leaves, including after a click or scroll.
  const watcher = new MutationObserver(() => {
    const title = field.getAttribute('title');
    if (!title) return;
    tip.textContent = saved = title;
    field.setAttribute('title', '');
  });
  watcher.observe(field, { attributes:true, attributeFilter:['title'] });
  const timer = setTimeout(() => {
    if (!field.isConnected) return close();
    tip.textContent = saved;
    (field.closest('dialog:modal,:popover-open') || document.body).append(tip);
    const r = field.getBoundingClientRect();
    const host = tip.offsetParent?.getBoundingClientRect();
    const left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, (r.left + r.right - tip.offsetWidth)/2));
    const top = r.top > tip.offsetHeight + 16 ? r.top - tip.offsetHeight - 8 : r.bottom + 8;
    tip.style.left = left - (host?.left || 0) + 'px';
    tip.style.top = Math.max(8, Math.min(innerHeight - tip.offsetHeight - 8, top)) - (host?.top || 0) + 'px';
  }, 290);
  const close = () => {
    clearTimeout(timer);
    tip.remove();
    watcher.disconnect();
    if (saved && field.getAttribute('title') === '') field.setAttribute('title', saved);
    field.removeEventListener('pointerleave', close);
    field.removeEventListener('focusout', close);
    if (hideHint?.field === field) hideHint = undefined;
  };
  hideHint = () => { clearTimeout(timer); tip.remove(); };
  hideHint.field = field;
  field.addEventListener('pointerleave', close);
  field.addEventListener('focusout', close);
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hintFor(e); });
document.addEventListener('focusin', hintFor);
for (const type of ['pointerdown','keydown','scroll','resize','blur'])
  window.addEventListener(type, () => hideHint?.(), true);
