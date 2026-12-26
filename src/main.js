// Bundled local Latin & Devanagari subsets (zero CDN requests, works 100% offline!)
import '@fontsource/chakra-petch/latin-600.css';
import '@fontsource/chakra-petch/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-600.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';

import './styles/tokens.css';
import './styles/app.css';

import { loadSave, persistSave } from './game/storage.js';
import { sfx } from './game/audio.js';
import { tx } from './i18n.js';
import { h, iconEl } from './ui/helpers.js';
import { renderHangarView } from './ui/hangarView.js';
import { renderWorkshopView } from './ui/workshopView.js';
import { renderArenaMakerView } from './ui/arenaMakerView.js';
import { renderLeaguesView } from './ui/leaguesView.js';
import { renderBattleView } from './ui/battleView.js';
import { renderSettingsView } from './ui/settingsView.js';
import { openAdminFlow } from './ui/adminPanel.js';

const save = loadSave();
if (save.adminUnlimited) {
  save.coins = Math.max(save.coins, 999999);
  save.gems = Math.max(save.gems, 999999);
}
sfx.setMuted(save.settings.muted);

// Unlock Web Audio on first user gesture
const unlockAudio = () => {
  sfx.unlock();
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
};
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio, { passive: true });

// Register offline Service Worker in production builds
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  });
}

const NAV_ITEMS = [
  { id: 'hangar', key: 'tabHangar', icon: 'hangar' },
  { id: 'workshop', key: 'tabWorkshop', icon: 'wrench' },
  { id: 'arena', key: 'tabArena', icon: 'arena' },
  { id: 'leagues', key: 'tabLeagues', icon: 'trophy' },
  { id: 'settings', key: 'tabSettings', icon: 'settings' },
];

let currentRoute = 'hangar';
let currentMatch = null;
let unmountView = null;

const root = document.getElementById('app');
const shell = h('div', { className: 'app-shell' });
const topbarInner = h('div', { className: 'topbar-inner' });
const navTabsInner = h('div', { className: 'nav-tabs-inner' });
const bottomNav = h('nav', { className: 'bottom-nav', 'aria-label': 'Navigation' });
const mainEl = h('main', { className: 'main-content' });

shell.appendChild(h('header', { className: 'topbar' }, topbarInner));
shell.appendChild(h('nav', { className: 'nav-tabs', 'aria-label': 'Primary' }, navTabsInner));
shell.appendChild(mainEl);
shell.appendChild(bottomNav);
root.appendChild(shell);

const app = {
  save,
  persist: () => {
    if (save.adminUnlimited) {
      save.coins = Math.max(save.coins, 999999);
      save.gems = Math.max(save.gems, 999999);
    }
    persistSave(save);
  },
  refreshHeader: () => renderChrome(),
  rerender: () => renderCurrentRoute(),
  navigate: (tab) => {
    currentRoute = tab;
    currentMatch = null;
    renderChrome();
    renderCurrentRoute();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },
  startBattle: (match) => {
    currentRoute = 'battle';
    currentMatch = match;
    renderChrome();
    renderCurrentRoute();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },
};

function renderChrome() {
  const lang = save.settings.lang;
  const online = navigator.onLine;

  topbarInner.innerHTML = '';
  topbarInner.appendChild(
    h('button', { type: 'button', className: 'brand', onClick: () => app.navigate('hangar') }, [
      h('div', { className: 'brand-mark' }, iconEl('bot', 20)),
      h('div', { className: 'brand-text' }, [
        h('span', { className: 'brand-title', textContent: 'ScrapBot Arena' }),
        h('span', { className: 'brand-sub' }, [
          h('span', { className: `status-dot ${online ? '' : 'offline'}` }),
          tx(lang, 'offlineBadge'),
        ]),
      ]),
    ])
  );

  topbarInner.appendChild(
    h('div', { className: 'topbar-stats' }, [
      h('div', { className: 'res-chip res-coin', title: 'Coins' }, [
        iconEl('coin', 14),
        h('span', { textContent: save.adminUnlimited ? '∞' : String(save.coins) }),
      ]),
      h('div', { className: 'res-chip res-gem', title: 'Gems' }, [
        iconEl('gem', 14),
        h('span', { textContent: save.adminUnlimited ? '∞' : String(save.gems) }),
      ]),
      h(
        'button',
        {
          type: 'button',
          className: 'icon-btn',
          'aria-label': save.settings.muted ? 'Unmute sound' : 'Mute sound',
          onClick: () => {
            save.settings.muted = !save.settings.muted;
            sfx.setMuted(save.settings.muted);
            if (!save.settings.muted) {
              sfx.unlock();
              sfx.click();
            }
            app.persist();
            renderChrome();
          },
        },
        iconEl(save.settings.muted ? 'soundOff' : 'soundOn', 16)
      ),
      h('button', {
        type: 'button',
        className: 'lang-btn',
        textContent: lang === 'hi' ? 'EN' : 'हिं',
        onClick: () => {
          save.settings.lang = lang === 'hi' ? 'en' : 'hi';
          localStorage.setItem('scrapbot_lang', save.settings.lang);
          sfx.click();
          app.persist();
          renderChrome();
          if (currentRoute !== 'battle') renderCurrentRoute();
        },
      }),
      h(
        'button',
        {
          type: 'button',
          className: `admin-corner-btn ${save.adminUnlimited ? 'active' : ''}`,
          'aria-label': 'Admin Panel',
          title: 'Admin',
          onClick: () => openAdminFlow(app),
        },
        iconEl('lock', 15)
      ),
    ])
  );

  navTabsInner.innerHTML = '';
  bottomNav.innerHTML = '';
  for (const item of NAV_ITEMS) {
    const active = currentRoute === item.id;
    navTabsInner.appendChild(
      h(
        'button',
        {
          type: 'button',
          className: `nav-tab ${active ? 'active' : ''}`,
          onClick: () => {
            sfx.click();
            app.navigate(item.id);
          },
        },
        [iconEl(item.icon, 16), tx(lang, item.key)]
      )
    );
    bottomNav.appendChild(
      h(
        'button',
        {
          type: 'button',
          className: `bottom-nav-btn ${active ? 'active' : ''}`,
          onClick: () => {
            sfx.click();
            app.navigate(item.id);
          },
        },
        [iconEl(item.icon, 18), tx(lang, item.key)]
      )
    );
  }
}

function renderCurrentRoute() {
  if (typeof unmountView === 'function') {
    unmountView();
    unmountView = null;
  }
  mainEl.innerHTML = '';
  mainEl.classList.toggle('battle-mode', currentRoute === 'battle');

  if (currentRoute === 'hangar') unmountView = renderHangarView(mainEl, app) || null;
  else if (currentRoute === 'workshop') unmountView = renderWorkshopView(mainEl, app) || null;
  else if (currentRoute === 'arena') unmountView = renderArenaMakerView(mainEl, app) || null;
  else if (currentRoute === 'leagues') unmountView = renderLeaguesView(mainEl, app) || null;
  else if (currentRoute === 'settings') unmountView = renderSettingsView(mainEl, app) || null;
  else if (currentRoute === 'battle' && currentMatch) unmountView = renderBattleView(mainEl, app, currentMatch) || null;
  else unmountView = renderHangarView(mainEl, app) || null;
}

window.addEventListener('online', renderChrome);
window.addEventListener('offline', renderChrome);

renderChrome();
renderCurrentRoute();
