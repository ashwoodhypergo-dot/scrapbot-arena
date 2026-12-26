export const RARITIES = {
  common: { id: 'common', label: 'Common', labelHi: 'साधारण', color: '#94A3B8', mult: 1.0, sellCoins: 25 },
  rare: { id: 'rare', label: 'Rare', labelHi: 'दुर्लभ', color: '#38BDF8', mult: 1.24, sellCoins: 60 },
  epic: { id: 'epic', label: 'Epic', labelHi: 'एपिक', color: '#F59E0B', mult: 1.52, sellCoins: 140 },
  legendary: { id: 'legendary', label: 'Legendary', labelHi: 'लेजेंडरी', color: '#FB7185', mult: 1.88, sellCoins: 300 },
  boss: { id: 'boss', label: 'Boss-Tech', labelHi: 'बॉस-टेक', color: '#22C55E', mult: 2.25, sellCoins: 500 },
};

export const PAINTS = [
  { id: 'amber', name: 'Safety Amber', body: '#E86A17', accent: '#FDE047', trim: '#7C2D12' },
  { id: 'olive', name: 'Military Olive', body: '#5F7137', accent: '#D9F99D', trim: '#2E3818' },
  { id: 'oxide', name: 'Oxide Red', body: '#C83E2B', accent: '#FECACA', trim: '#691E14' },
  { id: 'cobalt', name: 'Cobalt Steel', body: '#2563EB', accent: '#BAE6FD', trim: '#172554' },
  { id: 'arctic', name: 'Arctic Plate', body: '#CBD5E1', accent: '#0EA5E9', trim: '#334155' },
  { id: 'hazard', name: 'Hazard Yellow', body: '#EAB308', accent: '#18181B', trim: '#713F12' },
  { id: 'carbon', name: 'Carbon Matte', body: '#333842', accent: '#F59E0B', trim: '#111318' },
  { id: 'gold', name: 'Champion Gold', body: '#D4A843', accent: '#FFFBEB', trim: '#78350F' },
];

export const BEHAVIORS = {
  brawler: {
    id: 'brawler',
    name: 'Brawler',
    nameHi: 'टक्करबाज़',
    desc: 'Charges directly to ram, wedge & shred at close range.',
    descHi: 'सीधे आगे बढ़कर टक्कर और आरी से हमला करता है।',
    preferredDist: 38,
    aggression: 0.92,
    jumpFreq: 0.25,
    retreatHp: 0.0,
  },
  sniper: {
    id: 'sniper',
    name: 'Sniper',
    nameHi: 'दूर से वार',
    desc: 'Keeps spacing to fire rockets/laser cleanly without getting flipped.',
    descHi: 'दूरी बनाकर रॉकेट और लेज़र से सुरक्षित हमला करता है।',
    preferredDist: 230,
    aggression: 0.48,
    jumpFreq: 0.15,
    retreatHp: 0.65,
  },
  flanker: {
    id: 'flanker',
    name: 'Jumper',
    nameHi: 'जम्पर',
    desc: 'Uses booster hops to dive over shields and slam from above.',
    descHi: 'बूस्टर से कूदकर ढाल के ऊपर से हमला करता है।',
    preferredDist: 105,
    aggression: 0.8,
    jumpFreq: 0.82,
    retreatHp: 0.2,
  },
  balanced: {
    id: 'balanced',
    name: 'Tactical',
    nameHi: 'रणनीतिक',
    desc: 'Adapts distance dynamically to your weapon & HP.',
    descHi: 'हथियार और HP देखकर दूरी अपने-आप बदलता है।',
    preferredDist: 120,
    aggression: 0.72,
    jumpFreq: 0.42,
    retreatHp: 0.32,
  },
};

export const PART_CATALOG = {
  // CHASSIS
  wedge: {
    id: 'wedge', category: 'chassis', name: 'Wedge Frame', hp: 380, mass: 1.0, width: 92, height: 42,
    desc: 'Low ramp profile that slides under foes and flips them!',
    slots: { front: { x: 46, y: -4 }, top: { x: -4, y: -22 }, back: { x: -44, y: -8 }, wheelL: { x: -28, y: 18 }, wheelR: { x: 26, y: 18 } },
    shape: 'wedge', unlockLeague: 0,
  },
  crawler: {
    id: 'crawler', category: 'chassis', name: 'Crawler Box', hp: 490, mass: 1.25, width: 96, height: 50,
    desc: 'Balanced armored box with sturdy center of gravity.',
    slots: { front: { x: 48, y: -2 }, top: { x: 0, y: -26 }, back: { x: -46, y: -4 }, wheelL: { x: -30, y: 22 }, wheelR: { x: 30, y: 22 } },
    shape: 'box', unlockLeague: 0,
  },
  tank: {
    id: 'tank', category: 'chassis', name: 'Foundry Tank', hp: 660, mass: 1.65, width: 108, height: 56,
    desc: 'Heavy steel hull built to absorb hammers & rockets.',
    slots: { front: { x: 54, y: -2 }, top: { x: -2, y: -28 }, back: { x: -52, y: -6 }, wheelL: { x: -35, y: 24 }, wheelR: { x: 35, y: 24 } },
    shape: 'tank', unlockLeague: 1,
  },
  titan: {
    id: 'titan', category: 'chassis', name: 'Titan Rig', hp: 880, mass: 2.0, width: 118, height: 62,
    desc: 'Colossal apex frame with brutal mass & armor.',
    slots: { front: { x: 58, y: 0 }, top: { x: -2, y: -32 }, back: { x: -56, y: -6 }, wheelL: { x: -38, y: 26 }, wheelR: { x: 38, y: 26 } },
    shape: 'titan', unlockLeague: 2,
  },

  // WHEELS
  roller: {
    id: 'roller', category: 'wheel', name: 'Scrap Roller', radius: 16, speed: 290, grip: 1.0, hp: 35, bounce: 0.15,
    desc: 'Small nimble rollers for low-wedge ground hug.',
  },
  monster: {
    id: 'monster', category: 'wheel', name: 'Monster Grip', radius: 22, speed: 255, grip: 1.45, hp: 70, bounce: 0.2,
    desc: 'High torque treads that climb right over enemies.',
  },
  spiked: {
    id: 'spiked', category: 'wheel', name: 'Spiked Tire', radius: 19, speed: 270, grip: 1.3, hp: 60, contactDmg: 10, bounce: 0.18,
    desc: 'Jagged metal rims that shred anyone underneath.',
  },
  gyro: {
    id: 'gyro', category: 'wheel', name: 'Gyro Wheel', radius: 18, speed: 285, grip: 1.25, hp: 80, antiFlip: 1.0, bounce: 0.12,
    desc: 'Internal gyroscope keeps your bot upright when flipped!',
  },

  // WEAPONS (front or top slot)
  saw: {
    id: 'saw', category: 'weapon', name: 'Circular Saw', dmg: 14, cooldown: 0.24, range: 54, knockback: 90, kind: 'melee',
    desc: 'Fast spinning blade that shreds steel with sparks.',
  },
  hammer: {
    id: 'hammer', category: 'weapon', name: 'Piston Hammer', dmg: 48, cooldown: 1.3, range: 84, knockback: 260, kind: 'smash',
    desc: 'Overhead slam with massive damage & shockwave stun.',
  },
  flipper: {
    id: 'flipper', category: 'weapon', name: 'Harpoon Flipper', dmg: 24, cooldown: 1.1, range: 72, knockback: 220, flipForce: 480, kind: 'flip',
    desc: 'Launches enemy bots high and flips them upside-down.',
  },
  rocket: {
    id: 'rocket', category: 'weapon', name: 'Scrap Rocket', dmg: 32, cooldown: 1.45, range: 520, knockback: 180, kind: 'ranged', projSpeed: 470,
    desc: 'Fires explosive whistling rockets from across the arena.',
  },
  laser: {
    id: 'laser', category: 'weapon', name: 'Laser Torch', dmg: 28, cooldown: 0.55, range: 175, knockback: 45, kind: 'beam',
    desc: 'Focused plasma heat beam slicing straight through armor.',
  },
  tesla: {
    id: 'tesla', category: 'weapon', name: 'Tesla Coil', dmg: 32, cooldown: 0.95, range: 155, knockback: 130, kind: 'zap', shieldBreak: true,
    desc: 'Chain lightning arc that ignores Steel Shields!',
  },

  // GADGETS (back/aux slot)
  booster: {
    id: 'booster', category: 'gadget', name: 'Nitro Booster', hp: 20, boostForce: 540, cooldown: 2.2,
    desc: 'Explosive jet burst forward or upward jump-slam.',
  },
  shield: {
    id: 'shield', category: 'gadget', name: 'Steel Shield', hp: 45, armorPct: 0.28,
    desc: 'Front armor plating reduces incoming hit damage by 28%.',
  },
  repulsor: {
    id: 'repulsor', category: 'gadget', name: 'Repulsor Pulse', hp: 30, pulseDmg: 22, cooldown: 3.0,
    desc: 'Shockwave ring pushes attackers away when hit!',
  },
  welder: {
    id: 'welder', category: 'gadget', name: 'Auto-Welder', hp: 25, regenPerSec: 12,
    desc: 'Repairs hull damage automatically during battle.',
  },
  magnet: {
    id: 'magnet', category: 'gadget', name: 'Magnet Anchor', hp: 35, pullForce: 150,
    desc: 'Pulls distant enemies straight into your Saw or Hammer!',
  },
};

export function getPartDef(partId) {
  return PART_CATALOG[partId] || null;
}

export function getPaint(paintId) {
  return PAINTS.find((p) => p.id === paintId) || PAINTS[0];
}

export function levelMult(level = 1) {
  return 1 + (Math.max(1, level) - 1) * 0.2;
}

export function getScaledStat(partItem, baseVal) {
  if (!partItem || !baseVal) return 0;
  const r = RARITIES[partItem.rarity] || RARITIES.common;
  return Math.round(baseVal * r.mult * levelMult(partItem.level));
}

export function getUpgradeCost(partItem) {
  const rMult = { common: 1, rare: 1.5, epic: 2.2, legendary: 3.1, boss: 4.0 }[partItem.rarity] || 1;
  return Math.round((45 + (partItem.level || 1) * 55) * rMult);
}

export const MAX_PART_LEVEL = 5;

export function getPartsByCategory(cat) {
  return Object.values(PART_CATALOG).filter((p) => p.category === cat);
}

/**
 * Compute consolidated live combat stats for a bot loadout from inventory items.
 */
export function computeBotStats(loadout, findItem) {
  const chassisItem = findItem(loadout.chassis);
  const wheelLItem = findItem(loadout.wheelL);
  const wheelRItem = findItem(loadout.wheelR);
  const frontItem = findItem(loadout.frontWeapon);
  const topItem = findItem(loadout.topWeapon);
  const gadgetItem = findItem(loadout.gadget);

  const chDef = getPartDef(chassisItem?.partId || 'wedge');
  const wLDef = getPartDef(wheelLItem?.partId || 'roller');
  const wRDef = getPartDef(wheelRItem?.partId || 'roller');
  const fDef = frontItem ? getPartDef(frontItem.partId) : null;
  const tDef = topItem ? getPartDef(topItem.partId) : null;
  const gDef = gadgetItem ? getPartDef(gadgetItem.partId) : null;

  const hp =
    getScaledStat(chassisItem || { rarity: 'common', level: 1 }, chDef.hp) +
    getScaledStat(wheelLItem, wLDef?.hp || 0) +
    getScaledStat(wheelRItem, wRDef?.hp || 0) +
    getScaledStat(gadgetItem, gDef?.hp || 0);

  const frontDps = fDef ? getScaledStat(frontItem, fDef.dmg) / fDef.cooldown : 0;
  const topDps = tDef ? getScaledStat(topItem, tDef.dmg) / tDef.cooldown : 0;
  const dps = Math.round(frontDps + topDps);

  const speed = Math.round(((wLDef?.speed || 240) + (wRDef?.speed || 240)) / 2 / Math.sqrt(chDef.mass));
  const armorPct = gDef?.armorPct || 0;
  const power = Math.round(hp * (1 + armorPct) * 0.45 + dps * 3.8 + speed * 0.25);

  return {
    hp,
    dps,
    speed,
    armorPct,
    power,
    mass: chDef.mass,
    chassis: { item: chassisItem, def: chDef },
    wheelL: { item: wheelLItem, def: wLDef },
    wheelR: { item: wheelRItem, def: wRDef },
    frontWeapon: fDef ? { item: frontItem, def: fDef, dmg: getScaledStat(frontItem, fDef.dmg) } : null,
    topWeapon: tDef ? { item: topItem, def: tDef, dmg: getScaledStat(topItem, tDef.dmg) } : null,
    gadget: gDef ? { item: gadgetItem, def: gDef, value: getScaledStat(gadgetItem, gDef.pulseDmg || gDef.regenPerSec || gDef.boostForce || 10) } : null,
    paint: getPaint(loadout.paint),
    behavior: BEHAVIORS[loadout.behavior] || BEHAVIORS.balanced,
    name: loadout.name || 'My Bot',
  };
}

let partUidSeq = 500;
export function createInventoryPart(partId, rarity = 'common', level = 1) {
  partUidSeq += 1;
  return {
    uid: `p-${Date.now().toString(36)}-${partUidSeq}-${Math.floor(Math.random() * 999)}`,
    partId,
    rarity,
    level,
  };
}

export function rollCrateLoot(tier = 'bronze') {
  const table = {
    bronze: { coins: [60, 110], gems: [1, 3], count: 2, weights: { common: 66, rare: 26, epic: 7, legendary: 1 } },
    silver: { coins: [120, 210], gems: [2, 5], count: 3, weights: { common: 40, rare: 42, epic: 15, legendary: 3 } },
    gold: { coins: [240, 390], gems: [4, 9], count: 3, weights: { common: 18, rare: 42, epic: 30, legendary: 10 } },
    boss: { coins: [400, 650], gems: [8, 15], count: 4, weights: { common: 0, rare: 35, epic: 42, legendary: 23 } },
  }[tier] || { coins: [60, 110], gems: [1, 3], count: 2, weights: { common: 66, rare: 26, epic: 7, legendary: 1 } };

  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pickRarity = () => {
    const entries = Object.entries(table.weights);
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let r = Math.random() * total;
    for (const [k, w] of entries) {
      r -= w;
      if (r <= 0) return k;
    }
    return 'common';
  };

  const allPartIds = Object.keys(PART_CATALOG);
  const parts = Array.from({ length: table.count }, () => {
    const pid = allPartIds[Math.floor(Math.random() * allPartIds.length)];
    return createInventoryPart(pid, pickRarity(), tier === 'gold' || tier === 'boss' ? 2 : 1);
  });

  return {
    coins: randInt(table.coins[0], table.coins[1]),
    gems: randInt(table.gems[0], table.gems[1]),
    parts,
  };
}
