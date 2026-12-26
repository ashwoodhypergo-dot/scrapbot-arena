import { ARENA_HEIGHT, ARENA_WIDTH } from '../game/arenas.js';
import { computeBotStats } from '../game/parts.js';
import { CAMPAIGN_BOTS, buildEndlessBot } from '../game/bots.js';
import { createBattleState, stepBattle, triggerPlayerRevive } from '../game/physics.js';
import { renderArenaFrame } from '../game/renderer.js';
import { addCrateToSlot } from '../game/storage.js';
import { isAdAvailable, showRewardedAd } from '../game/ads.js';
import { sfx } from '../game/audio.js';
import { findBotItem, findInventoryItem, getActivePreset, h, iconEl, openModal, showToast } from './helpers.js';

export function renderBattleView(container, app, match) {
  const { save } = app;
  const lang = save.settings.lang;
  const preset = getActivePreset(save);
  const playerStats = computeBotStats(preset, (uid) => findInventoryItem(save, uid));
  const enemyStats = computeBotStats(match.bot.loadout, (uid) => findBotItem(match.bot, uid));

  const state = createBattleState(playerStats, enemyStats, match.arena, {
    manual: save.settings.controlMode === 'manual',
    practice: Boolean(match.practice),
  });

  // HUD nodes
  const pHpFill = h('div', { className: 'hp-fill player', style: { width: '100%' } });
  const eHpFill = h('div', { className: 'hp-fill enemy', style: { width: '100%' } });
  const pHpText = h('span', { className: 'mono', textContent: `${Math.round(playerStats.hp)}/${playerStats.hp}` });
  const eHpText = h('span', { className: 'mono', textContent: `${Math.round(enemyStats.hp)}/${enemyStats.hp}` });
  const timerEl = h('div', { className: 'battle-timer', textContent: '60' });
  const suddenEl = h('div', { className: 'sudden-label', textContent: '' });

  const hud = h('div', { className: 'battle-hud' }, [
    h('div', { className: 'hp-block' }, [
      h('div', { className: 'hp-label' }, [
        h('span', { className: 'hp-name', style: { color: 'var(--mint)' }, textContent: preset.name }),
        pHpText,
      ]),
      h('div', { className: 'hp-bar' }, pHpFill),
    ]),
    h('div', { className: 'hud-center' }, [timerEl, suddenEl]),
    h('div', { className: 'hp-block right' }, [
      h('div', { className: 'hp-label' }, [
        h('span', { className: 'hp-name', style: { color: 'var(--danger)' }, textContent: match.bot.name }),
        eHpText,
      ]),
      h('div', { className: 'hp-bar' }, eHpFill),
    ]),
  ]);

  const canvas = h('canvas', { className: 'battle-canvas', width: ARENA_WIDTH, height: ARENA_HEIGHT });
  const ctx2d = canvas.getContext('2d');

  // Manual toggle & touch buttons
  const modeBtn = h('button', {
    type: 'button',
    className: 'btn btn-sm',
    onClick: () => {
      state.manual = !state.manual;
      save.settings.controlMode = state.manual ? 'manual' : 'auto';
      app.persist();
      updateModeUi();
    },
  });

  const makeHoldBtn = (label, keyName) => {
    const btn = h('button', { type: 'button', className: 'touch-btn', textContent: label });
    const down = (e) => {
      e.preventDefault();
      if (!state.manual) {
        state.manual = true;
        updateModeUi();
      }
      state.input[keyName] = true;
      btn.classList.add('pressed');
    };
    const up = (e) => {
      e.preventDefault();
      state.input[keyName] = false;
      btn.classList.remove('pressed');
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    return btn;
  };

  const touchPad = h('div', { className: 'touch-pad' }, [
    makeHoldBtn('◀', 'left'),
    makeHoldBtn('▶', 'right'),
    makeHoldBtn(lang === 'hi' ? 'कूदें' : 'JUMP', 'jump'),
    makeHoldBtn(lang === 'hi' ? 'बूस्ट' : 'BOOST', 'boost'),
  ]);

  const updateModeUi = () => {
    modeBtn.textContent = state.manual
      ? lang === 'hi'
        ? 'मोड: मैनुअल (A/D/W/Space)'
        : 'Mode: Manual (A/D/W/Space)'
      : lang === 'hi'
        ? 'मोड: ऑटो-पायलट AI'
        : 'Mode: Auto-Pilot AI';
    modeBtn.classList.toggle('btn-amber', state.manual);
  };
  updateModeUi();

  const controlsBar = h('div', { className: 'battle-controls-bar' }, [
    touchPad,
    h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
      modeBtn,
      h('button', {
        type: 'button',
        className: 'btn btn-sm btn-ghost',
        textContent: lang === 'hi' ? 'बाहर जाएँ' : 'Exit',
        onClick: () => {
          sfx.click();
          app.navigate(match.practice ? 'workshop' : 'hangar');
        },
      }),
    ]),
  ]);

  container.appendChild(
    h('div', { className: 'battle-shell' }, [
      hud,
      h('div', { className: 'battle-canvas-wrap' }, canvas),
      controlsBar,
    ])
  );

  // Keyboard support
  const onKeyDown = (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.input.left = true;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') state.input.right = true;
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') state.input.jump = true;
    else if (e.code === 'Space') {
      e.preventDefault();
      state.input.boost = true;
    } else return;
    if (!state.manual) {
      state.manual = true;
      updateModeUi();
    }
  };
  const onKeyUp = (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.input.left = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') state.input.right = false;
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') state.input.jump = false;
    else if (e.code === 'Space') state.input.boost = false;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let reviveModalOpen = false;
  let resultModalOpen = false;
  let activeModalClose = null;
  let rafId = 0;
  let dead = false;
  let lastTs = performance.now();

  const finishMatch = () => {
    if (resultModalOpen || dead) return;
    resultModalOpen = true;
    const isWin = state.status === 'victory';
    const isDraw = state.status === 'draw';

    let coinsEarned = 0;
    let crateDropped = false;
    if (!match.practice) {
      if (isWin) {
        save.wins += 1;
        save.streak += 1;
        save.bestStreak = Math.max(save.bestStreak, save.streak);
        save.kos += 1;
        coinsEarned = match.bot.coins + Math.min(80, save.streak * 6);
        save.coins += coinsEarned;
        if (!match.isEndless && !save.beatenBots.includes(match.bot.id)) {
          save.beatenBots.push(match.bot.id);
        }
        crateDropped = addCrateToSlot(save, match.bot.crateTier || 'bronze');
      } else if (isDraw) {
        coinsEarned = Math.round(match.bot.coins * 0.4);
        save.coins += coinsEarned;
      } else {
        save.losses += 1;
        save.streak = 0;
        coinsEarned = Math.round(match.bot.coins * 0.25);
        save.coins += coinsEarned;
      }
      save.flips += state.player.flipsCaused || 0;
      app.persist();
      app.refreshHeader();
    }

    const coinValEl = h('div', { className: 'v mono', style: { color: 'var(--accent-bright)' }, textContent: `+${coinsEarned}` });
    const doubleBtn =
      !match.practice && coinsEarned > 0
        ? h(
            'button',
            {
              type: 'button',
              className: 'btn btn-amber',
              onClick: async () => {
                if (!isAdAvailable(save.settings.adMode)) {
                  showToast(lang === 'hi' ? 'एड लोड नहीं हुआ' : 'No ad available right now', 'err');
                  return;
                }
                const ok = await showRewardedAd({
                  placementId: 'double_coins',
                  rewardLabel: `+${coinsEarned} Bonus Coins`,
                  adMode: save.settings.adMode,
                });
                if (!ok) return;
                save.coins += coinsEarned;
                coinValEl.textContent = `+${coinsEarned * 2} (2×)`;
                doubleBtn.disabled = true;
                doubleBtn.textContent = lang === 'hi' ? '2× मिल गया!' : '2× Claimed!';
                sfx.coin();
                app.persist();
                app.refreshHeader();
              },
            },
            [iconEl('bolt', 15), lang === 'hi' ? 'एड देखें → 2× कॉइन्स' : 'Watch Ad → 2× Coins']
          )
        : null;

    const nextIdx = !match.isEndless ? CAMPAIGN_BOTS.findIndex((b) => b.id === match.bot.id) + 1 : -1;
    const nextCampaignBot = nextIdx > 0 && nextIdx < CAMPAIGN_BOTS.length ? CAMPAIGN_BOTS[nextIdx] : null;

    const body = h('div', {}, [
      h('p', {
        className: 'muted',
        textContent: match.practice
          ? lang === 'hi'
            ? 'टेस्ट फाइट खत्म — कोई कॉइन्स कटे नहीं।'
            : 'Practice test complete — adjust your build anytime.'
          : isWin
            ? crateDropped
              ? lang === 'hi'
                ? `शानदार जीत! ${match.bot.crateTier.toUpperCase()} क्रेट आपके हैंगर में आ गया।`
                : `Victory! A ${match.bot.crateTier.toUpperCase()} crate was added to your Hangar.`
              : lang === 'hi'
                ? 'जीत! (क्रेट स्लॉट भरे हुए हैं, हैंगर में खोलें)'
                : 'Victory! (Crate slots are full — open one in Hangar.)'
            : lang === 'hi'
              ? 'पार्ट्स अपग्रेड करें या नया हथियार आज़माएँ!'
              : 'Upgrade a part, switch wheels, or try a different weapon!',
      }),
      h('div', { className: 'modal-stats' }, [
        h('div', { className: 'stat-tile' }, [
          h('div', { className: 'k', textContent: lang === 'hi' ? 'कॉइन्स' : 'Coins' }),
          coinValEl,
        ]),
        h('div', { className: 'stat-tile' }, [
          h('div', { className: 'k', textContent: lang === 'hi' ? 'डैमेज' : 'Damage' }),
          h('div', { className: 'v mono', textContent: String(Math.round(state.player.totalDmgDealt)) }),
        ]),
        h('div', { className: 'stat-tile' }, [
          h('div', { className: 'k', textContent: lang === 'hi' ? 'समय' : 'Time' }),
          h('div', { className: 'v mono', textContent: `${state.time.toFixed(1)}s` }),
        ]),
      ]),
      doubleBtn ? h('div', { style: { marginTop: '10px', display: 'flex' } }, doubleBtn) : null,
    ]);

    const actions = [
      {
        label: lang === 'hi' ? 'बॉट सुधारें' : 'Edit Bot',
        className: 'btn-ghost',
        onClick: (close) => {
          close();
          app.navigate('workshop');
        },
      },
      {
        label: lang === 'hi' ? 'दोबारा लड़ें' : 'Rematch',
        onClick: (close) => {
          close();
          app.startBattle(match);
        },
      },
    ];

    if (isWin && match.isEndless) {
      actions.push({
        label: lang === 'hi' ? `अगली वेव #${(match.wave || 1) + 1}` : `Next Wave #${(match.wave || 1) + 1}`,
        className: 'btn-primary',
        onClick: (close) => {
          close();
          const nw = (match.wave || 1) + 1;
          app.startBattle({ bot: buildEndlessBot(nw), arena: match.arena, isEndless: true, wave: nw });
        },
      });
    } else if (isWin && nextCampaignBot) {
      actions.push({
        label: lang === 'hi' ? 'अगला बॉट' : 'Next Bot',
        className: 'btn-primary',
        onClick: (close) => {
          close();
          app.startBattle({ bot: nextCampaignBot, arena: match.arena });
        },
      });
    } else if (match.practice) {
      actions.push({
        label: lang === 'hi' ? 'हैंगर' : 'Hangar',
        className: 'btn-primary',
        onClick: (close) => {
          close();
          app.navigate('hangar');
        },
      });
    }

    activeModalClose = openModal({
      title: isWin ? (lang === 'hi' ? 'जीत!' : 'VICTORY!') : isDraw ? (lang === 'hi' ? 'ड्रा!' : 'DRAW') : lang === 'hi' ? 'हार' : 'DEFEAT',
      body,
      actions,
      dismissible: false,
    });
  };

  const openRevivePrompt = () => {
    if (reviveModalOpen || dead) return;
    reviveModalOpen = true;
    activeModalClose = openModal({
      title: lang === 'hi' ? 'सेकंड चांस!' : 'Second Chance!',
      body: h('div', {}, [
        h('p', {
          className: 'muted',
          textContent:
            lang === 'hi'
              ? 'आपका बॉट हारने वाला है! एक छोटा एड देखकर 45% HP के साथ वापस लड़ें।'
              : 'Your bot is down! Watch a quick rewarded ad to revive with 45% HP and shockwave nearby threats.',
        }),
      ]),
      actions: [
        {
          label: lang === 'hi' ? 'हार मानें' : 'Give Up',
          className: 'btn-ghost',
          onClick: (close) => {
            close();
            state.status = 'defeat';
            state.winner = 'enemy';
            finishMatch();
          },
        },
        {
          label: lang === 'hi' ? 'एड देखें → रिवाइव 45% HP' : 'Watch Ad → Revive 45% HP',
          className: 'btn-mint',
          onClick: async (close) => {
            if (!isAdAvailable(save.settings.adMode)) {
              showToast(lang === 'hi' ? 'एड लोड नहीं हुआ' : 'No ad loaded right now', 'err');
              return;
            }
            const ok = await showRewardedAd({
              placementId: 'revive_bot',
              rewardLabel: 'Revive Bot at 45% HP',
              adMode: save.settings.adMode,
            });
            close();
            if (ok) {
              reviveModalOpen = false;
              triggerPlayerRevive(state);
            } else {
              state.status = 'defeat';
              state.winner = 'enemy';
              finishMatch();
            }
          },
        },
      ],
      dismissible: false,
    });
  };

  const frame = (ts) => {
    if (dead) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (state.status === 'intro' || state.status === 'fighting') {
      stepBattle(state, dt);
    }
    renderArenaFrame(ctx2d, state);

    // Sync HUD
    const pPct = Math.max(0, Math.min(100, (state.player.hp / Math.max(1, state.player.maxHp)) * 100));
    const ePct = Math.max(0, Math.min(100, (state.enemy.hp / Math.max(1, state.enemy.maxHp)) * 100));
    pHpFill.style.width = `${pPct}%`;
    eHpFill.style.width = `${ePct}%`;
    pHpText.textContent = `${Math.max(0, Math.round(state.player.hp))}/${state.player.maxHp}`;
    eHpText.textContent = `${Math.max(0, Math.round(state.enemy.hp))}/${state.enemy.maxHp}`;

    const timeLeft = Math.max(0, Math.ceil(60 - state.time));
    timerEl.textContent = String(timeLeft);
    timerEl.classList.toggle('danger', timeLeft <= 15 || state.wallOffset > 0);
    suddenEl.textContent = state.wallOffset > 0 ? (lang === 'hi' ? 'सडन डेथ!' : 'SUDDEN DEATH') : '';

    if (state.status === 'paused_revive' && !reviveModalOpen) {
      openRevivePrompt();
    } else if (['victory', 'defeat', 'draw'].includes(state.status) && !resultModalOpen) {
      finishMatch();
    }

    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);

  return () => {
    dead = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (activeModalClose) activeModalClose();
  };
}
