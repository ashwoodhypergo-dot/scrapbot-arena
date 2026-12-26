import { createInventoryPart } from './parts.js';

const SAVE_KEY = 'scrapbot_arena_save_v1';

export function createInitialSave() {
  const starterParts = [
    createInventoryPart('wedge', 'common', 1),
    createInventoryPart('crawler', 'common', 1),
    createInventoryPart('roller', 'common', 1),
    createInventoryPart('roller', 'common', 1),
    createInventoryPart('monster', 'rare', 1),
    createInventoryPart('saw', 'common', 1),
    createInventoryPart('hammer', 'common', 1),
    createInventoryPart('rocket', 'rare', 1),
    createInventoryPart('booster', 'common', 1),
    createInventoryPart('shield', 'common', 1),
  ];

  const mainBot = {
    id: 'preset-1',
    name: 'Scrap Fang',
    chassis: starterParts[0].uid,
    wheelL: starterParts[2].uid,
    wheelR: starterParts[3].uid,
    frontWeapon: starterParts[5].uid,
    topWeapon: starterParts[7].uid,
    gadget: starterParts[8].uid,
    paint: 'amber',
    behavior: 'balanced',
  };

  return {
    coins: 280,
    gems: 8,
    adminUnlimited: false,
    streak: 0,
    bestStreak: 0,
    wins: 0,
    losses: 0,
    flips: 0,
    kos: 0,
    beatenBots: [], // array of bot ids
    inventory: starterParts,
    presets: [
      mainBot,
      { ...mainBot, id: 'preset-2', name: 'Heavy Hammer', chassis: starterParts[1].uid, wheelL: starterParts[4].uid, frontWeapon: starterParts[6].uid, topWeapon: null, gadget: starterParts[9].uid, paint: 'olive', behavior: 'brawler' },
      { ...mainBot, id: 'preset-3', name: 'Build Slot 3', paint: 'cobalt' },
    ],
    activePresetId: 'preset-1',
    crates: [
      { id: 'c1', tier: 'bronze', unlockAt: Date.now() - 1000, waitSec: 0 }, // 1 ready crate right away!
      null,
      null,
      null,
    ],
    freeAdCrateCooldownAt: 0,
    customArenas: [
      {
        id: 'custom-1',
        name: 'My Trap Arena',
        bgTop: '#24272D',
        bgBot: '#15171B',
        accent: '#F59E0B',
        hazards: [
          { id: 'ch1', type: 'rampL', x: 300, y: 408 },
          { id: 'ch2', type: 'bounce', x: 480, y: 408 },
          { id: 'ch3', type: 'spikes', x: 660, y: 408 },
        ],
      },
    ],
    activeArenaId: 'flat',
    settings: {
      lang: localStorage.getItem('scrapbot_lang') === 'hi' ? 'hi' : 'en',
      muted: false,
      controlMode: 'auto', // 'auto' | 'manual'
      adMode: 'demo', // 'demo' | 'live'
    },
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw);
    const base = createInitialSave();
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createInitialSave();
  }
}

export function persistSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (err) {
    console.warn('Save failed:', err);
  }
}

export function addCrateToSlot(save, tier = 'bronze') {
  const idx = save.crates.findIndex((c) => c === null);
  if (idx < 0) return false;
  const waitSec = { bronze: 25, silver: 60, gold: 120, boss: 45 }[tier] || 30;
  save.crates[idx] = {
    id: `c-${Date.now().toString(36)}-${idx}`,
    tier,
    waitSec,
    unlockAt: Date.now() + waitSec * 1000,
  };
  return true;
}

export function exportSaveJson(save) {
  const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'scrapbot-arena-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}
