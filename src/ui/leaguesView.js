import { computeBotStats } from '../game/parts.js';
import { CAMPAIGN_BOTS, LEAGUES, buildEndlessBot } from '../game/bots.js';
import { getArenaById } from '../game/arenas.js';
import { renderBotPreviewCanvas } from '../game/renderer.js';
import { sfx } from '../game/audio.js';
import { findBotItem, findInventoryItem, getActivePreset, h, iconEl } from './helpers.js';

let selectedLeague = 0;

export function renderLeaguesView(container, app) {
  const { save } = app;
  const lang = save.settings.lang;
  const preset = getActivePreset(save);
  const playerStats = computeBotStats(preset, (uid) => findInventoryItem(save, uid));

  const tabs = h(
    'div',
    { className: 'league-tabs' },
    LEAGUES.map((lg) => {
      const botsInLeague = CAMPAIGN_BOTS.filter((b) => b.league === lg.id);
      const beaten = botsInLeague.filter((b) => save.beatenBots.includes(b.id)).length;
      return h(
        'button',
        {
          type: 'button',
          className: `league-tab ${selectedLeague === lg.id ? 'active' : ''}`,
          style: { '--league-color': lg.color },
          onClick: () => {
            sfx.click();
            selectedLeague = lg.id;
            app.rerender();
          },
        },
        [
          h('div', { className: 'lname', textContent: lang === 'hi' ? lg.nameHi : lg.name }),
          h('div', { className: 'lmeta mono', textContent: `${beaten}/${botsInLeague.length} · ${lg.subtitle}` }),
        ]
      );
    })
  );

  const activeBots = CAMPAIGN_BOTS.filter((b) => b.league === selectedLeague);
  const cards = activeBots.map((bot) => {
    const enemyStats = computeBotStats(bot.loadout, (uid) => findBotItem(bot, uid));
    const beaten = save.beatenBots.includes(bot.id);
    const canvas = h('canvas', { className: 'mini-bot-canvas', width: 180, height: 128 });
    renderBotPreviewCanvas(canvas, enemyStats);
    const harder = enemyStats.power > playerStats.power * 1.15;

    return h('div', { className: `bot-card ${bot.isBoss ? 'boss' : ''} ${beaten ? 'beaten' : ''}` }, [
      h('div', { className: 'bot-card-top' }, [
        canvas,
        h('div', { style: { minWidth: 0, flex: 1 } }, [
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', marginBottom: '3px' } }, [
            bot.isBoss ? h('span', { className: 'tag tag-epic', textContent: 'BOSS' }) : h('span', { className: 'muted mono', textContent: `#${bot.order}` }),
            beaten ? h('span', { className: 'tag tag-boss', textContent: lang === 'hi' ? 'जीता' : 'WON' }) : null,
          ]),
          h('div', { className: 'bot-card-title', textContent: bot.name }),
          h('div', {
            className: 'mono',
            style: { fontSize: '12px', marginTop: '3px', color: harder ? 'var(--danger)' : 'var(--mint)' },
            textContent: `PWR ${enemyStats.power} (You ${playerStats.power})`,
          }),
        ]),
      ]),
      h('div', { className: 'muted', style: { fontSize: '12px', flex: 1 }, textContent: bot.hint }),
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
        h('span', { className: 'mono', style: { fontSize: '12px', color: 'var(--accent-bright)' }, textContent: `+${bot.coins}c · ${bot.crateTier}` }),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${bot.isBoss ? 'btn-amber display' : 'btn-primary'}`,
            style: bot.isBoss ? { textTransform: 'uppercase' } : {},
            onClick: () => {
              sfx.click();
              app.startBattle({ bot, arena: getArenaById(bot.arenaId, save.customArenas) });
            },
          },
          [iconEl('play', 13), lang === 'hi' ? 'लड़ें' : 'Fight']
        ),
      ]),
    ]);
  });

  const endlessBanner = h('div', { className: 'endless-banner' }, [
    h('div', {}, [
      h('h3', { className: 'section-title', style: { color: 'var(--cyan)' }, textContent: lang === 'hi' ? 'एंडलेस क्विक फाइट मोड' : 'Endless Quick Fight Mode' }),
      h('div', { className: 'muted', textContent: lang === 'hi' ? 'अनगिनत रैंडम प्री-कोडेड बॉट्स से अपने चुने अरीना में लड़ें!' : 'Battle infinite procedural pre-coded bots inside your active arena.' }),
    ]),
    h(
      'button',
      {
        type: 'button',
        className: 'btn btn-primary',
        onClick: () => {
          sfx.click();
          const startWave = Math.max(1, save.streak + 1);
          app.startBattle({
            bot: buildEndlessBot(startWave),
            arena: getArenaById(save.activeArenaId, save.customArenas),
            isEndless: true,
            wave: startWave,
          });
        },
      },
      [iconEl('bolt', 16), lang === 'hi' ? 'वेव शुरू करें' : 'Start Wave Run']
    ),
  ]);

  container.appendChild(tabs);
  container.appendChild(h('div', { className: 'bots-grid' }, cards));
  container.appendChild(endlessBanner);
}
