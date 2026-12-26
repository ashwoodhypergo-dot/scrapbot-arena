/**
 * Compact DOM & UI helpers (zero external dependencies).
 */
export function h(tag, props = {}, children = []) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset' && typeof v === 'object') Object.assign(el.dataset, v);
    else if (k === 'textContent') el.textContent = v;
    else if (k === 'innerHTML') el.innerHTML = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    el.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return el;
}

const ICONS = {
  hangar: '<path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.4-2.4z"/>',
  arena: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 14h18M8 14v-3l3 3M16 14v-4l3 4"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM6 5H4v2a3 3 0 0 0 3 3M18 5h2v2a3 3 0 0 1-3 3M12 13v4M8 20h8M10 17h4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1-1.9 1.9-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V20h-2.7v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1-1.9-1.9.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H4v-2.7h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1 1.9-1.9.1.1a1.6 1.6 0 0 0 1.8.3 1.6 1.6 0 0 0 1-1.5V4h2.7v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1 1.9 1.9-.1.1a1.6 1.6 0 0 0-.3 1.8 1.6 1.6 0 0 0 1.5 1H20v2.7h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  soundOn: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  soundOff: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5h5"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-2 5 5 11 5-11-2-5"/>',
  crate: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 11h18M12 6v13M9 11h6v4H9z"/>',
  play: '<polygon points="6,4 20,12 6,20"/>',
  bot: '<rect x="5" y="8" width="14" height="10" rx="2"/><path d="M12 4v4M9 13h1M14 13h1M3 12h2M19 12h2"/>',
  crown: '<path d="m3 17 2-10 4 4 3-6 3 6 4-4 2 10zM3 19h18"/>',
  bolt: '<polygon points="13,2 4,14 11,14 10,22 20,10 13,10"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};

export function iconEl(name, size = 18) {
  const wrap = document.createElement('span');
  wrap.style.display = 'inline-flex';
  wrap.style.alignItems = 'center';
  wrap.style.justifyContent = 'center';
  wrap.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
  return wrap.firstChild;
}

export function showToast(msg, kind = 'info') {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = h('div', { className: `toast ${kind}`, textContent: msg });
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s';
    setTimeout(() => el.remove(), 220);
  }, 2400);
}

export function openModal({ title, body, actions = [], onClose = null, dismissible = true }) {
  const backdrop = h('div', { className: 'modal-backdrop' });
  const close = () => {
    backdrop.remove();
    if (onClose) onClose();
  };
  if (dismissible) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
  }
  const card = h('div', { className: 'modal-card' }, [
    h('h3', { className: 'modal-title', textContent: title }),
    body,
    actions.length
      ? h(
          'div',
          { className: 'modal-actions' },
          actions.map((a) =>
            h(
              'button',
              {
                type: 'button',
                className: `btn ${a.className || ''}`,
                disabled: Boolean(a.disabled),
                onClick: () => a.onClick?.(close),
              },
              a.content || a.label
            )
          )
        )
      : null,
  ]);
  backdrop.appendChild(card);
  document.body.appendChild(backdrop);
  return close;
}

export function formatTimeLeft(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  if (sec <= 0) return 'READY';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export function rarityTag(rarity, lang = 'en') {
  const map = {
    common: { en: 'Common', hi: 'साधारण' },
    rare: { en: 'Rare', hi: 'दुर्लभ' },
    epic: { en: 'Epic', hi: 'एपिक' },
    legendary: { en: 'Legendary', hi: 'लेजेंडरी' },
    boss: { en: 'Boss-Tech', hi: 'बॉस-टेक' },
  };
  const label = map[rarity]?.[lang] || rarity;
  return h('span', { className: `tag tag-${rarity}`, textContent: label });
}

export function getActivePreset(save) {
  return save.presets.find((p) => p.id === save.activePresetId) || save.presets[0];
}

export function findInventoryItem(save, uid) {
  if (!uid) return null;
  return save.inventory.find((i) => i.uid === uid) || null;
}

export function findBotItem(bot, uid) {
  if (!uid) return null;
  return bot.items?.[uid] || null;
}
