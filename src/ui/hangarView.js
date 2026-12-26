import { computeBotStats, getPartDef, rollCrateLoot } from '../game/parts.js';
import { CAMPAIGN_BOTS, LEAGUES, buildEndlessBot } from '../game/bots.js';
import { getArenaById } from '../game/arenas.js';
import { renderBotPreviewCanvas } from '../game/renderer.js';
import { isAdAvailable, showRewardedAd } from '../game/ads.js';
import { sfx } from '../game/audio.js';
import { tx } from '../i18n.js';
import {
  findBotItem,
  findInventoryItem,
  formatTimeLeft,
  getActivePreset,
  h,
  iconEl,
  openModal,
  rarityTag,
  showToast,
} from './helpers.js';

function getNextOpponent(save) {
  return CAMPAIGN_BOTS.find((b) => !save.beatenBots.includes(b.id)) || CAMPAIGN_BOTS[CAMPAIGN_BOTS.length - 1];
}

export function openCrateLootModal(save, tier, onDone, lang = 'en') {
  const loot = rollCrateLoot(tier);
  save.coins += loot.coins;
  save.gems += loot.gems;
  save.inventory.push(...loot.parts);
  sfx.crate();

  const body = h('div', {}, [
    h('p', {
      className: 'muted',
      textContent:
        lang === 'hi'
          ? `${tier.toUpperCase()} क्रेट से मिले कॉइन्स, जेम्स और नए बॉट पार्ट्स:`
          : `Opened ${tier.toUpperCase()} Crate! Added directly to your Hangar inventory:`,
    }),
    h('div', { className: 'modal-stats' }, [
      h('div', { className: 'stat-tile' }, [
        h('div', { className: 'k', textContent: lang === 'hi' ? 'कॉइन्स' : 'Coins' }),
        h('div', { className: 'v mono', style: { color: 'var(--accent-bright)' }, textContent: `+${loot.coins}` }),
      ]),
      h('div', { className: 'stat-tile' }, [
        h('div', { className: 'k', textContent: lang === 'hi' ? 'जेम्स' : 'Gems' }),
        h('div', { className: 'v mono', style: { color: 'var(--cyan)' }, textContent: `+${loot.gems}` }),
      ]),
      h('div', { className: 'stat-tile' }, [
        h('div', { className: 'k', textContent: lang === 'hi' ? 'पार्ट्स' : 'Parts' }),
        h('div', { className: 'v mono', style: { color: 'var(--mint)' }, textContent: `+${loot.parts.length}` }),
      ]),
    ]),
    h(
      'div',
      { className: 'loot-list' },
      loot.parts.map((part) => {
        const def = getPartDef(part.partId);
        return h('div', { className: 'loot-item' }, [
          h('div', { className: 'part-head' }, [
            h('span', { className: 'part-name', textContent: def?.name || part.partId }),
            rarityTag(part.rarity, lang),
          ]),
          h('div', { className: 'muted mono', style: { marginTop: '4px' }, textContent: `Lv.${part.level} · ${def?.category || ''}` }),
        ]);
      })
    ),
  ]);

  openModal({
    title: lang === 'hi' ? `${tier.toUpperCase()} क्रेट लुट!` : `${tier.toUpperCase()} Crate Opened`,
    body,
    actions: [
      {
        label: lang === 'hi' ? 'बढ़िया!' : 'Awesome',
        className: 'btn-amber',
        onClick: (close) => {
          close();
          if (onDone) onDone();
        },
      },
    ],
    onClose: onDone,
  });
}

export function renderHangarView(container, app) {
  const { save } = app;
  const lang = save.settings.lang;
  const preset = getActivePreset(save);
  const playerStats = computeBotStats(preset, (uid) => findInventoryItem(save, uid));
  const nextBot = getNextOpponent(save);
  const enemyStats = computeBotStats(nextBot.loadout, (uid) => findBotItem(nextBot, uid));
  const league = LEAGUES[nextBot.league] || LEAGUES[0];
  const activeArena = getArenaById(save.activeArenaId, save.customArenas);
  const beatenCount = save.beatenBots.length;

  const showcaseCanvas = h('canvas', { className: 'showcase-canvas', width: 640, height: 320 });
  const nextBotCanvas = h('canvas', { className: 'mini-bot-canvas', width: 180, height: 128 });
  renderBotPreviewCanvas(nextBotCanvas, enemyStats);

  let rafId = 0;
  let dead = false;
  const animateShowcase = () => {
    if (dead) return;
    renderBotPreviewCanvas(showcaseCanvas, playerStats);
    rafId = requestAnimationFrame(animateShowcase);
  };
  rafId = requestAnimationFrame(animateShowcase);

  const crateRefs = [];
  const crateNodes = save.crates.map((crate, idx) => {
    if (!crate) {
      return h('div', { className: 'crate-slot empty' }, [
        iconEl('crate', 20),
        h('span', { textContent: lang === 'hi' ? 'खाली स्लॉट — जीतकर पाएं' : 'Empty Slot — Win to fill' }),
      ]);
    }
    const timerEl = h('span', { className: 'crate-timer' });
    const actionsEl = h('div', { style: { display: 'flex', gap: '6px', marginTop: 'auto', flexWrap: 'wrap' } });
    const slotEl = h('div', { className: 'crate-slot' }, [
      h('div', { className: 'crate-top' }, [
        h('span', { className: 'crate-name', textContent: `${crate.tier} crate` }),
        timerEl,
      ]),
      h('div', { className: 'muted', textContent: lang === 'hi' ? 'कॉइन्स + जेम्स + पार्ट्स' : 'Coins + Gems + Parts' }),
      actionsEl,
    ]);
    crateRefs.push({ idx, crate, slotEl, timerEl, actionsEl });
    return slotEl;
  });

  const freeAdBtn = h('button', {
    type: 'button',
    className: 'btn btn-sm btn-ghost',
    onClick: async () => {
      const now = Date.now();
      if (save.freeAdCrateCooldownAt > now) {
        showToast(lang === 'hi' ? 'थोड़ा इंतज़ार करें' : 'Free crate cooling down', 'err');
        return;
      }
      if (!isAdAvailable(save.settings.adMode)) {
        showToast(lang === 'hi' ? 'अभी कोई एड उपलब्ध नहीं' : 'No ad available right now', 'err');
        return;
      }
      sfx.click();
      const ok = await showRewardedAd({
        placementId: 'free_crate',
        rewardLabel: '1 Silver Crate',
        adMode: save.settings.adMode,
      });
      if (!ok) return;
      save.freeAdCrateCooldownAt = Date.now() + 90 * 1000;
      app.persist();
      openCrateLootModal(
        save,
        'silver',
        () => {
          app.persist();
          app.refreshHeader();
          app.rerender();
        },
        lang
      );
    },
  });

  const updateTimers = () => {
    const now = Date.now();
    for (const ref of crateRefs) {
      const left = (ref.crate.unlockAt || 0) - now;
      const ready = left <= 0;
      ref.slotEl.classList.toggle('ready', ready);
      ref.timerEl.textContent = formatTimeLeft(left);
      const stateKey = ready ? 'ready' : 'wait';
      if (ref.actionsEl.dataset.state !== stateKey) {
        ref.actionsEl.dataset.state = stateKey;
        ref.actionsEl.innerHTML = '';
        if (ready) {
          ref.actionsEl.appendChild(
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-sm btn-mint',
                style: { flex: 1 },
                onClick: () => {
                  const tier = ref.crate.tier;
                  save.crates[ref.idx] = null;
                  app.persist();
                  openCrateLootModal(
                    save,
                    tier,
                    () => {
                      app.persist();
                      app.refreshHeader();
                      app.rerender();
                    },
                    lang
                  );
                },
              },
              tx(lang, 'openCrate')
            )
          );
        } else {
          ref.actionsEl.appendChild(
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-sm btn-amber',
                style: { flex: 1 },
                onClick: async () => {
                  if (!isAdAvailable(save.settings.adMode)) {
                    showToast(lang === 'hi' ? 'एड लोड नहीं हुआ' : 'No ad loaded (offline)', 'err');
                    return;
                  }
                  const ok = await showRewardedAd({
                    placementId: 'skip_timer',
                    rewardLabel: `Unlock ${ref.crate.tier.toUpperCase()} Crate`,
                    adMode: save.settings.adMode,
                  });
                  if (!ok) return;
                  const tier = ref.crate.tier;
                  save.crates[ref.idx] = null;
                  app.persist();
                  openCrateLootModal(
                    save,
                    tier,
                    () => {
                      app.persist();
                      app.refreshHeader();
                      app.rerender();
                    },
                    lang
                  );
                },
              },
              tx(lang, 'skipAd')
            )
          );
        }
      }
    }

    const freeLeft = (save.freeAdCrateCooldownAt || 0) - now;
    if (freeLeft > 0) {
      freeAdBtn.disabled = true;
      freeAdBtn.textContent = `${tx(lang, 'freeAdCrate')} · ${formatTimeLeft(freeLeft)}`;
    } else {
      freeAdBtn.disabled = false;
      freeAdBtn.textContent = tx(lang, 'freeAdCrate');
    }
  };

  updateTimers();
  const timerHandle = setInterval(updateTimers, 1000);

  const leftCol = h('div', { className: 'showcase-card' }, [
    h('div', { className: 'showcase-head' }, [
      h('div', {}, [
        h('div', { className: 'muted', style: { fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em' }, textContent: lang === 'hi' ? 'आपका एक्टिव बॉट' : 'Active Rig' }),
        h('h2', { className: 'bot-name-lg', textContent: preset.name }),
        h('div', { className: 'muted', style: { marginTop: '3px' }, textContent: `${playerStats.chassis.def.name} · ${playerStats.behavior[lang === 'hi' ? 'nameHi' : 'name']} · ${activeArena.name}` }),
      ]),
      h('div', { className: 'power-readout' }, [
        h('div', { className: 'label', textContent: lang === 'hi' ? 'पावर' : 'Power' }),
        h('div', { className: 'val', textContent: String(playerStats.power) }),
      ]),
    ]),
    h('div', { className: 'canvas-frame' }, showcaseCanvas),
    h('div', { className: 'stat-strip' }, [
      h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: 'HP' }), h('div', { className: 'v', textContent: String(playerStats.hp) })]),
      h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: 'DPS' }), h('div', { className: 'v', style: { color: 'var(--accent-bright)' }, textContent: String(playerStats.dps) })]),
      h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: 'SPD' }), h('div', { className: 'v', style: { color: 'var(--cyan)' }, textContent: String(playerStats.speed) })]),
      h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: 'ARM' }), h('div', { className: 'v', style: { color: 'var(--mint)' }, textContent: `${Math.round(playerStats.armorPct * 100)}%` })]),
    ]),
    h('div', { className: 'hangar-cta-row' }, [
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => {
            sfx.click();
            app.startBattle({ bot: nextBot, arena: getArenaById(nextBot.arenaId, save.customArenas) });
          },
        },
        [iconEl('play', 17), tx(lang, 'fight')]
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-lg',
          onClick: () => {
            sfx.click();
            const wave = Math.max(1, Math.floor(save.wins / 2) + 1);
            app.startBattle({ bot: buildEndlessBot(wave), arena: activeArena, isEndless: true, wave });
          },
        },
        [iconEl('bolt', 16), tx(lang, 'quickFight')]
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-ghost btn-lg',
          onClick: () => {
            sfx.click();
            app.navigate('workshop');
          },
        },
        [iconEl('wrench', 16), tx(lang, 'tabWorkshop')]
      ),
    ]),
  ]);

  const rightCol = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } }, [
    h('div', { className: 'panel' }, [
      h('div', { className: 'panel-head' }, [
        h('h3', { className: 'section-title', textContent: lang === 'hi' ? 'अगला प्रतिद्वंद्वी' : 'Next Opponent' }),
        h('span', { className: 'mono muted', textContent: `${beatenCount}/${CAMPAIGN_BOTS.length}` }),
      ]),
      h('div', { className: 'next-foe-box' }, [
        nextBotCanvas,
        h('div', { className: 'next-foe-info' }, [
          h('div', { className: 'next-foe-name', textContent: nextBot.name }),
          h('div', { className: 'muted', textContent: `${lang === 'hi' ? league.nameHi : league.name} · PWR ${enemyStats.power}` }),
          h('div', { className: 'muted', style: { marginTop: '4px', fontSize: '11.5px' }, textContent: `+${nextBot.coins} coins · ${nextBot.crateTier} crate` }),
        ]),
      ]),
      h('div', { style: { marginTop: '10px' } }, [
        h('div', { className: 'progress-track' }, [
          h('div', { className: 'progress-fill', style: { width: `${Math.round((beatenCount / CAMPAIGN_BOTS.length) * 100)}%` } }),
        ]),
      ]),
      h('div', { className: 'record-row' }, [
        h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: lang === 'hi' ? 'जीत' : 'Wins' }), h('div', { className: 'v', style: { color: 'var(--mint)' }, textContent: String(save.wins) })]),
        h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: lang === 'hi' ? 'स्ट्रीक' : 'Streak' }), h('div', { className: 'v', style: { color: 'var(--accent-bright)' }, textContent: String(save.streak) })]),
        h('div', { className: 'stat-tile' }, [h('div', { className: 'k', textContent: lang === 'hi' ? 'बेस्ट' : 'Best' }), h('div', { className: 'v', textContent: String(save.bestStreak) })]),
      ]),
    ]),
    h('div', { className: 'panel' }, [
      h('div', { className: 'panel-head' }, [
        h('h3', { className: 'section-title', textContent: lang === 'hi' ? 'लुट क्रेट्स' : 'Supply Crates' }),
        freeAdBtn,
      ]),
      h('div', { className: 'crate-grid' }, crateNodes),
    ]),
  ]);

  container.appendChild(h('div', { className: 'hangar-grid' }, [leftCol, rightCol]));

  return () => {
    dead = true;
    cancelAnimationFrame(rafId);
    clearInterval(timerHandle);
  };
}
