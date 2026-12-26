import {
  BEHAVIORS,
  MAX_PART_LEVEL,
  PAINTS,
  RARITIES,
  computeBotStats,
  getPartDef,
  getScaledStat,
  getUpgradeCost,
} from '../game/parts.js';
import { buildEndlessBot } from '../game/bots.js';
import { getArenaById } from '../game/arenas.js';
import { renderBotPreviewCanvas } from '../game/renderer.js';
import { sfx } from '../game/audio.js';
import { tx } from '../i18n.js';
import { findInventoryItem, getActivePreset, h, iconEl, rarityTag, showToast } from './helpers.js';

const SLOTS = [
  { id: 'chassis', category: 'chassis', label: 'Chassis', labelHi: 'चेसिस', required: true },
  { id: 'wheelL', category: 'wheel', label: 'Rear Wheel', labelHi: 'पिछला पहिया', required: true },
  { id: 'wheelR', category: 'wheel', label: 'Front Wheel', labelHi: 'अगला पहिया', required: true },
  { id: 'frontWeapon', category: 'weapon', label: 'Front Weapon', labelHi: 'आगे का हथियार', required: false },
  { id: 'topWeapon', category: 'weapon', label: 'Top Weapon', labelHi: 'ऊपरी हथियार', required: false },
  { id: 'gadget', category: 'gadget', label: 'Gadget', labelHi: 'गैजेट', required: false },
];

let selectedSlotId = 'frontWeapon';

export function renderWorkshopView(container, app) {
  const { save } = app;
  const lang = save.settings.lang;
  const preset = getActivePreset(save);
  const stats = computeBotStats(preset, (uid) => findInventoryItem(save, uid));
  const activeSlot = SLOTS.find((s) => s.id === selectedSlotId) || SLOTS[0];

  const previewCanvas = h('canvas', { className: 'showcase-canvas', width: 560, height: 280 });
  let rafId = 0;
  let dead = false;
  const tick = () => {
    if (dead) return;
    renderBotPreviewCanvas(previewCanvas, stats);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  // Preset selector (up to 5 custom builds)
  const presetBar = h('div', { className: 'preset-bar' }, [
    ...save.presets.map((p) =>
      h('button', {
        type: 'button',
        className: `preset-pill ${p.id === preset.id ? 'active' : ''}`,
        textContent: p.name,
        onClick: () => {
          sfx.click();
          save.activePresetId = p.id;
          app.persist();
          app.rerender();
        },
      })
    ),
    save.presets.length < 5
      ? h(
          'button',
          {
            type: 'button',
            className: 'btn btn-sm btn-ghost',
            onClick: () => {
              sfx.click();
              const newId = `preset-${Date.now().toString(36)}`;
              save.presets.push({ ...preset, id: newId, name: `Build Slot ${save.presets.length + 1}` });
              save.activePresetId = newId;
              app.persist();
              app.rerender();
            },
          },
          [iconEl('plus', 14), lang === 'hi' ? 'नया स्लॉट' : 'New Slot']
        )
      : null,
  ]);

  const nameInput = h('input', {
    type: 'text',
    className: 'text-input',
    value: preset.name,
    maxLength: 20,
    placeholder: lang === 'hi' ? 'बॉट का नाम' : 'Bot Name',
    onChange: (e) => {
      preset.name = e.target.value.trim() || 'My Bot';
      app.persist();
      app.rerender();
    },
  });

  const statBar = (label, value, maxVal, color) =>
    h('div', { className: 'bar-row' }, [
      h('span', { className: 'muted', textContent: label }),
      h('div', { className: 'bar-track' }, [
        h('div', { className: 'bar-fill', style: { width: `${Math.min(100, Math.round((value / maxVal) * 100))}%`, background: color } }),
      ]),
      h('span', { className: 'mono', textContent: String(value) }),
    ]);

  const leftPanel = h('div', { className: 'showcase-card' }, [
    h('div', { className: 'showcase-head' }, [
      h('div', { style: { flex: 1, minWidth: '160px' } }, [
        h('div', { className: 'muted', style: { fontSize: '11px', marginBottom: '4px', textTransform: 'uppercase' }, textContent: lang === 'hi' ? 'बॉट का नाम' : 'Rig Name' }),
        nameInput,
      ]),
      h('div', { className: 'power-readout' }, [
        h('div', { className: 'label', textContent: lang === 'hi' ? 'पावर' : 'Power' }),
        h('div', { className: 'val', textContent: String(stats.power) }),
      ]),
    ]),
    h('div', { className: 'canvas-frame' }, previewCanvas),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px' } }, [
      statBar('HP', stats.hp, 2400, 'var(--mint)'),
      statBar('DPS', stats.dps, 180, 'var(--accent-bright)'),
      statBar('SPD', stats.speed, 320, 'var(--cyan)'),
      h('div', { className: 'bar-row' }, [
        h('span', { className: 'muted', textContent: 'ARM' }),
        h('div', { className: 'bar-track' }, [
          h('div', { className: 'bar-fill', style: { width: `${Math.min(100, Math.round(stats.armorPct * 100))}%`, background: '#94A3B8' } }),
        ]),
        h('span', { className: 'mono', textContent: `${Math.round(stats.armorPct * 100)}%` }),
      ]),
    ]),
    h('div', {}, [
      h('div', { className: 'muted', style: { fontSize: '11px', textTransform: 'uppercase', marginBottom: '6px' }, textContent: lang === 'hi' ? 'पेंट कलर' : 'Hull Paint' }),
      h(
        'div',
        { className: 'swatch-row' },
        PAINTS.map((p) =>
          h('button', {
            type: 'button',
            title: p.name,
            className: `paint-swatch ${preset.paint === p.id ? 'active' : ''}`,
            style: { background: `linear-gradient(135deg, ${p.body} 65%, ${p.accent} 65%)` },
            onClick: () => {
              sfx.click();
              preset.paint = p.id;
              app.persist();
              app.rerender();
            },
          })
        )
      ),
    ]),
    h('div', {}, [
      h('div', { className: 'muted', style: { fontSize: '11px', textTransform: 'uppercase', marginBottom: '6px' }, textContent: lang === 'hi' ? 'AI स्टाइल (ऑटो-फाइट)' : 'Auto-Pilot AI Style' }),
      h(
        'div',
        { className: 'ai-grid' },
        Object.values(BEHAVIORS).map((b) =>
          h(
            'button',
            {
              type: 'button',
              className: `ai-card ${preset.behavior === b.id ? 'active' : ''}`,
              onClick: () => {
                sfx.click();
                preset.behavior = b.id;
                app.persist();
                app.rerender();
              },
            },
            [
              h('div', { className: 'title', textContent: lang === 'hi' ? b.nameHi : b.name }),
              h('div', { className: 'desc', textContent: lang === 'hi' ? b.descHi : b.desc }),
            ]
          )
        )
      ),
    ]),
    h(
      'button',
      {
        type: 'button',
        className: 'btn btn-primary btn-lg',
        style: { width: '100%' },
        onClick: () => {
          sfx.click();
          app.startBattle({
            bot: buildEndlessBot(1),
            arena: getArenaById(save.activeArenaId, save.customArenas),
            practice: true,
          });
        },
      },
      [iconEl('play', 16), tx(lang, 'testBot')]
    ),
  ]);

  // Equipped item map so selling/fusing checks safely
  const isEquippedAnywhere = (uid) =>
    save.presets.some((p) =>
      [p.chassis, p.wheelL, p.wheelR, p.frontWeapon, p.topWeapon, p.gadget].includes(uid)
    );

  // Slot tabs
  const slotTabs = h(
    'div',
    { className: 'slot-tabs' },
    SLOTS.map((slot) => {
      const item = findInventoryItem(save, preset[slot.id]);
      const def = item ? getPartDef(item.partId) : null;
      return h(
        'button',
        {
          type: 'button',
          className: `slot-btn ${slot.id === activeSlot.id ? 'active' : ''}`,
          onClick: () => {
            sfx.click();
            selectedSlotId = slot.id;
            app.rerender();
          },
        },
        [
          h('div', { className: 'slot-label', textContent: lang === 'hi' ? slot.labelHi : slot.label }),
          h('div', { className: 'slot-item', textContent: def ? `${def.name} Lv.${item.level}` : lang === 'hi' ? 'खाली' : 'Empty' }),
        ]
      );
    })
  );

  // Inventory items matching active slot category
  const matchingItems = save.inventory
    .filter((item) => getPartDef(item.partId)?.category === activeSlot.category)
    .sort((a, b) => {
      const rOrder = { boss: 5, legendary: 4, epic: 3, rare: 2, common: 1 };
      return (rOrder[b.rarity] || 0) - (rOrder[a.rarity] || 0) || b.level - a.level;
    });

  const renderPartMeta = (item, def) => {
    const chips = [];
    if (def.hp) chips.push(`HP ${getScaledStat(item, def.hp)}`);
    if (def.dmg) chips.push(`DMG ${getScaledStat(item, def.dmg)}`);
    if (def.cooldown) chips.push(`${def.cooldown}s`);
    if (def.speed) chips.push(`SPD ${def.speed}`);
    if (def.armorPct) chips.push(`ARM ${Math.round(def.armorPct * 100)}%`);
    if (def.regenPerSec) chips.push(`+${getScaledStat(item, def.regenPerSec)}/s`);
    if (def.pulseDmg) chips.push(`PULSE ${getScaledStat(item, def.pulseDmg)}`);
    if (def.antiFlip) chips.push('ANTI-FLIP');
    if (def.contactDmg) chips.push(`SPIKE ${def.contactDmg}`);
    return h('div', { className: 'part-meta' }, chips.map((c) => h('span', { textContent: c })));
  };

  const invCards = matchingItems.map((item) => {
    const def = getPartDef(item.partId);
    const equipped = preset[activeSlot.id] === item.uid;
    const upCost = getUpgradeCost(item);
    const duplicate = save.inventory.find(
      (other) =>
        other.uid !== item.uid &&
        other.partId === item.partId &&
        other.rarity === item.rarity &&
        other.level === item.level
    );
    const canFuse = Boolean(duplicate) && item.level < MAX_PART_LEVEL;
    const sellCoins = RARITIES[item.rarity]?.sellCoins || 25;
    const lockedByPreset = isEquippedAnywhere(item.uid);

    return h('div', { className: `part-card ${equipped ? 'equipped' : ''}` }, [
      h('div', { className: 'part-head' }, [
        h('span', { className: 'part-name', textContent: def.name }),
        rarityTag(item.rarity, lang),
      ]),
      h('div', { className: 'muted mono', textContent: `Level ${item.level}/${MAX_PART_LEVEL}` }),
      h('div', { className: 'part-desc', textContent: def.desc }),
      renderPartMeta(item, def),
      h('div', { className: 'part-actions' }, [
        equipped
          ? h('button', {
              type: 'button',
              className: 'btn btn-sm btn-ghost',
              disabled: activeSlot.required,
              textContent: activeSlot.required
                ? lang === 'hi'
                  ? 'लगा हुआ'
                  : 'Equipped'
                : lang === 'hi'
                  ? 'हटाएँ'
                  : 'Unequip',
              onClick: () => {
                if (activeSlot.required) return;
                preset[activeSlot.id] = null;
                app.persist();
                app.rerender();
              },
            })
          : h('button', {
              type: 'button',
              className: 'btn btn-sm btn-mint',
              textContent: lang === 'hi' ? 'लगाएँ' : 'Equip',
              onClick: () => {
                sfx.click();
                preset[activeSlot.id] = item.uid;
                app.persist();
                app.rerender();
              },
            }),
        item.level < MAX_PART_LEVEL
          ? h('button', {
              type: 'button',
              className: 'btn btn-sm btn-amber',
              disabled: save.coins < upCost,
              textContent: `Up (${upCost})`,
              onClick: () => {
                if (save.coins < upCost) return;
                save.coins -= upCost;
                item.level += 1;
                sfx.coin();
                app.persist();
                app.refreshHeader();
                app.rerender();
                showToast(`${def.name} upgraded to Lv.${item.level}!`, 'ok');
              },
            })
          : h('span', { className: 'tag tag-boss', textContent: 'MAX' }),
        canFuse
          ? h('button', {
              type: 'button',
              className: 'btn btn-sm',
              textContent: lang === 'hi' ? 'फ्यूज़ +1' : 'Fuse +1',
              onClick: () => {
                if (!duplicate) return;
                if (isEquippedAnywhere(duplicate.uid)) {
                  // Replace references to duplicate with kept item
                  for (const p of save.presets) {
                    for (const s of SLOTS) {
                      if (p[s.id] === duplicate.uid) p[s.id] = item.uid;
                    }
                  }
                }
                save.inventory = save.inventory.filter((x) => x.uid !== duplicate.uid);
                item.level = Math.min(MAX_PART_LEVEL, item.level + 1);
                sfx.crate();
                app.persist();
                app.rerender();
                showToast(`Fused into ${def.name} Lv.${item.level}!`, 'ok');
              },
            })
          : null,
        !lockedByPreset
          ? h('button', {
              type: 'button',
              className: 'btn btn-sm btn-ghost',
              title: `Sell for ${sellCoins} coins`,
              textContent: `+${sellCoins}`,
              onClick: () => {
                save.inventory = save.inventory.filter((x) => x.uid !== item.uid);
                save.coins += sellCoins;
                sfx.coin();
                app.persist();
                app.refreshHeader();
                app.rerender();
              },
            })
          : null,
      ]),
    ]);
  });

  const rightPanel = h('div', { className: 'panel' }, [
    h('div', { className: 'panel-head' }, [
      h('h3', { className: 'section-title', textContent: lang === 'hi' ? 'पार्ट्स और अपग्रेड' : 'Parts & Upgrades' }),
      h('span', { className: 'muted mono', textContent: `${save.inventory.length} items` }),
    ]),
    slotTabs,
    invCards.length
      ? h('div', { className: 'inv-grid' }, invCards)
      : h('p', { className: 'muted', textContent: lang === 'hi' ? 'इस कैटेगरी के और पार्ट्स क्रेट्स खोलकर पाएँ!' : 'Open crates to unlock parts for this category.' }),
  ]);

  container.appendChild(presetBar);
  container.appendChild(h('div', { className: 'workshop-grid' }, [leftPanel, rightPanel]));

  return () => {
    dead = true;
    cancelAnimationFrame(rafId);
  };
}
