import { createInventoryPart } from './parts.js';

export const LEAGUES = [
  { id: 0, name: 'Bronze League', nameHi: 'ब्रॉन्ज़ लीग', arenaId: 'flat', color: '#CD7F32', subtitle: 'Scrapyard Rookies' },
  { id: 1, name: 'Silver League', nameHi: 'सिल्वर लीग', arenaId: 'ramps', color: '#94A3B8', subtitle: 'Foundry Fighters' },
  { id: 2, name: 'Gold League', nameHi: 'गोल्ड लीग', arenaId: 'spikes', color: '#F59E0B', subtitle: 'Circuit Champions' },
  { id: 3, name: 'Legend League', nameHi: 'लेजेंड लीग', arenaId: 'dome', color: '#FB7185', subtitle: 'Apex Titans' },
];

function mkBot(id, league, order, cfg) {
  return {
    id,
    league,
    order,
    isBoss: Boolean(cfg.isBoss),
    name: cfg.name,
    hint: cfg.hint,
    coins: cfg.coins,
    crateTier: cfg.crateTier || (cfg.isBoss ? 'boss' : league === 0 ? 'bronze' : league === 1 ? 'silver' : 'gold'),
    arenaId: cfg.arenaId || LEAGUES[league].arenaId,
    loadout: {
      name: cfg.name,
      chassis: cfg.ch,
      wheelL: cfg.w,
      wheelR: cfg.w,
      frontWeapon: cfg.fw,
      topWeapon: cfg.tw || null,
      gadget: cfg.g || null,
      paint: cfg.paint,
      behavior: cfg.ai,
    },
    items: {
      [cfg.ch]: createInventoryPart(cfg.ch, cfg.r, cfg.lvl),
      [cfg.w]: createInventoryPart(cfg.w, cfg.r, cfg.lvl),
      ...(cfg.fw ? { [cfg.fw]: createInventoryPart(cfg.fw, cfg.r, cfg.lvl) } : {}),
      ...(cfg.tw ? { [cfg.tw]: createInventoryPart(cfg.tw, cfg.r, cfg.lvl) } : {}),
      ...(cfg.g ? { [cfg.g]: createInventoryPart(cfg.g, cfg.r, cfg.lvl) } : {}),
    },
  };
}

export const CAMPAIGN_BOTS = [
  // BRONZE (0)
  mkBot('b1', 0, 1, { name: 'Rusty Wedgy', ch: 'wedge', w: 'roller', fw: 'saw', paint: 'amber', ai: 'brawler', r: 'common', lvl: 1, coins: 45, hint: 'Charges straight ahead. Easy target for a ranged Rocket or Saw.' }),
  mkBot('b2', 0, 2, { name: 'Tin Crusher', ch: 'crawler', w: 'roller', fw: 'hammer', paint: 'olive', ai: 'brawler', r: 'common', lvl: 1, coins: 55, hint: 'Slow heavy hammer hits. Flip it or keep moving!' }),
  mkBot('b3', 0, 3, { name: 'Pop-Rocket', ch: 'wedge', w: 'roller', tw: 'rocket', paint: 'cobalt', ai: 'sniper', r: 'common', lvl: 1, coins: 65, hint: 'Backs away to shoot rockets. Equip a Booster to close the gap!' }),
  mkBot('b4', 0, 4, { name: 'Spiky Roll', ch: 'wedge', w: 'spiked', fw: 'saw', paint: 'hazard', ai: 'brawler', r: 'common', lvl: 2, coins: 75, hint: 'Spiked tires hurt underneath. Raise your ride with Monster Grip.' }),
  mkBot('b5', 0, 5, { name: 'Hop Bot', ch: 'crawler', w: 'monster', fw: 'flipper', g: 'booster', paint: 'arctic', ai: 'flanker', r: 'rare', lvl: 1, coins: 85, hint: 'Boost-jumps forward trying to launch you upside-down!' }),
  mkBot('b6', 0, 6, { name: 'Welder Joe', ch: 'crawler', w: 'roller', fw: 'saw', g: 'welder', paint: 'olive', ai: 'balanced', r: 'rare', lvl: 1, coins: 95, hint: 'Slowly heals HP. Out-damage it with dual weapons!' }),
  mkBot('b7', 0, 7, { name: 'Volt Scout', ch: 'wedge', w: 'gyro', tw: 'tesla', paint: 'cobalt', ai: 'balanced', r: 'rare', lvl: 2, coins: 110, hint: 'Tesla arcs ignore Steel Shields. Bring high raw HP!' }),
  mkBot('b8', 0, 8, { isBoss: true, name: 'BOSS: IRON JAW', ch: 'tank', w: 'monster', fw: 'hammer', tw: 'saw', g: 'shield', paint: 'oxide', ai: 'brawler', r: 'epic', lvl: 2, coins: 220, hint: 'Bronze Champion! Heavy shield + Hammer. Use Flipper, Tesla, or Rockets!' }),

  // SILVER (1)
  mkBot('s1', 1, 1, { name: 'Twin Saw', ch: 'crawler', w: 'spiked', fw: 'saw', tw: 'saw', paint: 'hazard', ai: 'brawler', r: 'rare', lvl: 2, coins: 130, hint: 'Relentless double saw shredder.' }),
  mkBot('s2', 1, 2, { name: 'Boom Cart', ch: 'wedge', w: 'roller', tw: 'rocket', g: 'booster', paint: 'amber', ai: 'sniper', r: 'rare', lvl: 2, coins: 140, hint: 'Rocket kiter that dodges close rushes.' }),
  mkBot('s3', 1, 3, { name: 'Flipper Jack', ch: 'wedge', w: 'gyro', fw: 'flipper', g: 'repulsor', paint: 'arctic', ai: 'brawler', r: 'rare', lvl: 3, coins: 155, hint: 'Stays upright with Gyro wheels and flips carelessly.' }),
  mkBot('s4', 1, 4, { name: 'Tesla Bug', ch: 'crawler', w: 'gyro', tw: 'tesla', g: 'welder', paint: 'cobalt', ai: 'balanced', r: 'epic', lvl: 2, coins: 165, hint: 'Zap + self-repair attrition fighter.' }),
  mkBot('s5', 1, 5, { name: 'Shield Wall', ch: 'tank', w: 'monster', fw: 'saw', g: 'shield', paint: 'carbon', ai: 'brawler', r: 'epic', lvl: 2, coins: 180, hint: 'Tough front armor. Bypass with Tesla or overhead Hammer.' }),
  mkBot('s6', 1, 6, { name: 'Rammer X', ch: 'wedge', w: 'spiked', fw: 'hammer', g: 'booster', paint: 'oxide', ai: 'flanker', r: 'epic', lvl: 2, coins: 195, hint: 'Explosive ram + smash combos!' }),
  mkBot('s7', 1, 7, { name: 'Sky Dropper', ch: 'crawler', w: 'monster', tw: 'hammer', g: 'booster', paint: 'hazard', ai: 'flanker', r: 'epic', lvl: 3, coins: 210, hint: 'Loves flying overhead slams.' }),
  mkBot('s8', 1, 8, { isBoss: true, name: 'BOSS: FURNACE KING', ch: 'tank', w: 'spiked', fw: 'laser', tw: 'rocket', g: 'welder', paint: 'amber', ai: 'balanced', r: 'epic', lvl: 4, coins: 340, hint: 'Silver Champion! Laser Torch + Rockets + Regen!' }),

  // GOLD (2)
  mkBot('g1', 2, 1, { name: 'Plasma Twin', ch: 'tank', w: 'gyro', fw: 'laser', tw: 'laser', paint: 'cobalt', ai: 'balanced', r: 'epic', lvl: 3, coins: 230, hint: 'Melts weak frames fast with dual Laser Torches.' }),
  mkBot('g2', 2, 2, { name: 'Harpoon Pro', ch: 'wedge', w: 'gyro', fw: 'flipper', tw: 'rocket', g: 'booster', paint: 'arctic', ai: 'flanker', r: 'epic', lvl: 3, coins: 245, hint: 'Juggles you into spikes and finishes with rockets.' }),
  mkBot('g3', 2, 3, { name: 'Gyro Tank', ch: 'tank', w: 'gyro', fw: 'hammer', tw: 'tesla', g: 'shield', paint: 'olive', ai: 'brawler', r: 'epic', lvl: 4, coins: 260, hint: 'Nearly unflippable heavy fortress.' }),
  mkBot('g4', 2, 4, { name: 'Volt Sniper', ch: 'crawler', w: 'gyro', tw: 'rocket', fw: 'tesla', g: 'repulsor', paint: 'cobalt', ai: 'sniper', r: 'legendary', lvl: 2, coins: 280, hint: 'Pushes you back whenever you close in.' }),
  mkBot('g5', 2, 5, { name: 'Juggernaut', ch: 'titan', w: 'monster', fw: 'saw', g: 'shield', paint: 'carbon', ai: 'brawler', r: 'legendary', lvl: 2, coins: 295, hint: 'Massive HP tank — bring armor-piercing DPS!' }),
  mkBot('g6', 2, 6, { name: 'Viper Jump', ch: 'wedge', w: 'spiked', fw: 'flipper', tw: 'saw', g: 'booster', paint: 'oxide', ai: 'flanker', r: 'legendary', lvl: 3, coins: 315, hint: 'Hyper-aggressive airborne flipper.' }),
  mkBot('g7', 2, 7, { name: 'Double Hammer', ch: 'tank', w: 'monster', fw: 'hammer', tw: 'hammer', g: 'magnet', paint: 'hazard', ai: 'brawler', r: 'legendary', lvl: 3, coins: 335, hint: 'Magnet drags you in for twin hammer smashes!' }),
  mkBot('g8', 2, 8, { isBoss: true, name: 'BOSS: OVERDRIVE', ch: 'titan', w: 'gyro', fw: 'laser', tw: 'hammer', g: 'booster', paint: 'gold', ai: 'balanced', r: 'legendary', lvl: 4, coins: 520, hint: 'Gold Champion! Titan hull with Nitro Laser & Hammer.' }),

  // LEGEND (3)
  mkBot('l1', 3, 1, { name: 'Magnet Shredder', ch: 'titan', w: 'spiked', fw: 'saw', tw: 'saw', g: 'magnet', paint: 'oxide', ai: 'brawler', r: 'legendary', lvl: 4, coins: 360, hint: 'Never lets you escape its spinning blades.' }),
  mkBot('l2', 3, 2, { name: 'Omega Wedge', ch: 'wedge', w: 'gyro', fw: 'flipper', tw: 'laser', g: 'booster', paint: 'gold', ai: 'flanker', r: 'legendary', lvl: 4, coins: 380, hint: 'Low-riding flip assassin with Laser follow-up.' }),
  mkBot('l3', 3, 3, { name: 'Rail Baron', ch: 'tank', w: 'gyro', fw: 'rocket', tw: 'rocket', g: 'repulsor', paint: 'arctic', ai: 'sniper', r: 'legendary', lvl: 4, coins: 400, hint: 'Dual Rocket barrage with defensive Repulsor.' }),
  mkBot('l4', 3, 4, { name: 'Storm Core', ch: 'titan', w: 'gyro', fw: 'tesla', tw: 'tesla', g: 'welder', paint: 'cobalt', ai: 'balanced', r: 'boss', lvl: 3, coins: 430, hint: 'Relentless shield-piercing lightning storm.' }),
  mkBot('l5', 3, 5, { name: 'Leviathan', ch: 'titan', w: 'monster', fw: 'hammer', tw: 'laser', g: 'shield', paint: 'carbon', ai: 'brawler', r: 'boss', lvl: 3, coins: 460, hint: 'Colossal HP + armor + devastating reach.' }),
  mkBot('l6', 3, 6, { name: 'Phantom Dash', ch: 'wedge', w: 'spiked', fw: 'laser', tw: 'rocket', g: 'booster', paint: 'oxide', ai: 'flanker', r: 'boss', lvl: 4, coins: 490, hint: 'Fastest bot in the arena!' }),
  mkBot('l7', 3, 7, { name: 'Siege Tower', ch: 'titan', w: 'gyro', fw: 'flipper', tw: 'hammer', g: 'magnet', paint: 'amber', ai: 'balanced', r: 'boss', lvl: 4, coins: 520, hint: 'Magnet pull + Flipper + Hammer execution.' }),
  mkBot('l8', 3, 8, { isBoss: true, name: 'BOSS: KRONOS MK-IV', ch: 'titan', w: 'gyro', fw: 'laser', tw: 'rocket', g: 'welder', paint: 'gold', ai: 'balanced', r: 'boss', lvl: 5, coins: 900, hint: 'Grand Legend Boss! Every system maxed out. Good luck!' }),
];

export function buildEndlessBot(wave = 1) {
  const names = ['Scrap Drone', 'Saw Hound', 'Volt Rat', 'Iron Fang', 'Blaze Rig', 'Arc Reaper', 'Turbo Fang', 'Apex Maul'];
  const chassisList = wave < 3 ? ['wedge', 'crawler'] : wave < 6 ? ['crawler', 'tank'] : ['tank', 'titan'];
  const weapons = ['saw', 'hammer', 'flipper', 'rocket', 'laser', 'tesla'];
  const wheels = ['roller', 'monster', 'spiked', 'gyro'];
  const gadgets = ['booster', 'shield', 'repulsor', 'welder', 'magnet'];
  const paints = ['oxide', 'cobalt', 'olive', 'hazard', 'carbon', 'amber', 'arctic', 'gold'];
  const ais = ['brawler', 'sniper', 'flanker', 'balanced'];
  const rarity = wave < 3 ? 'common' : wave < 6 ? 'rare' : wave < 10 ? 'epic' : wave < 15 ? 'legendary' : 'boss';
  const lvl = Math.min(5, 1 + Math.floor(wave / 3));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const ch = pick(chassisList);
  const w = pick(wheels);
  const fw = pick(weapons);
  const tw = wave >= 2 ? pick(weapons) : null;
  const g = wave >= 3 ? pick(gadgets) : null;

  return mkBot(`endless-${wave}`, Math.min(3, Math.floor((wave - 1) / 4)), wave, {
    isBoss: wave % 5 === 0,
    name: `${wave % 5 === 0 ? 'WAVE BOSS: ' : ''}${pick(names)} #${wave}`,
    ch, w, fw, tw, g,
    paint: pick(paints),
    ai: pick(ais),
    r: rarity,
    lvl,
    coins: 60 + wave * 32,
    crateTier: wave % 5 === 0 ? 'boss' : wave >= 6 ? 'gold' : 'silver',
    hint: `Endless Wave ${wave} — keep your streak alive!`,
  });
}

export function getBotById(id) {
  return CAMPAIGN_BOTS.find((b) => b.id === id) || CAMPAIGN_BOTS[0];
}
