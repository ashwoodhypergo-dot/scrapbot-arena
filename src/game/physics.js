import { ARENA_WIDTH, GROUND_Y, HAZARD_TYPES } from './arenas.js';
import { sfx } from './audio.js';

const GRAVITY = 880;
const WALL_PAD = 42;
const SUDDEN_DEATH_TIME = 28;
const MAX_MATCH_TIME = 60;

export function createBattleState(playerStats, enemyStats, arena, { manual = false, practice = false } = {}) {
  const makeFighter = (stats, side) => {
    const isPlayer = side === 'left';
    const wRadius = Math.max(stats.wheelL.def?.radius || 16, stats.wheelR.def?.radius || 16);
    const chH = stats.chassis.def.height || 44;
    const chW = stats.chassis.def.width || 96;
    return {
      side,
      isPlayer,
      stats,
      x: isPlayer ? 210 : ARENA_WIDTH - 210,
      y: GROUND_Y - chH / 2 - wRadius + 6,
      vx: 0,
      vy: 0,
      angle: 0,
      va: 0,
      dir: isPlayer ? 1 : -1,
      width: chW,
      height: chH,
      wheelR: wRadius,
      hp: stats.hp,
      maxHp: stats.hp,
      grounded: true,
      flippedTime: 0,
      frontCd: 0.25,
      topCd: 0.45,
      gadgetCd: 0.6,
      hammerAnim: 0, // >0 while smashing
      flipAnim: 0,
      laserAnim: 0,
      zapAnim: 0,
      hitFlash: 0,
      sawSpin: 0,
      wheelSpin: 0,
      boostFlame: 0,
      stunTimer: 0,
      reviveUsed: false,
      totalDmgDealt: 0,
      hitsLanded: 0,
      flipsCaused: 0,
      hasAntiFlip: Boolean(stats.wheelL.def?.antiFlip || stats.wheelR.def?.antiFlip),
      spikeDmg: (stats.wheelL.def?.contactDmg || 0) + (stats.wheelR.def?.contactDmg || 0),
    };
  };

  return {
    player: makeFighter(playerStats, 'left'),
    enemy: makeFighter(enemyStats, 'right'),
    arena: arena || { id: 'flat', name: 'Scrapyard Flat', bgTop: '#23262C', bgBot: '#181A1F', accent: '#F59E0B', hazards: [] },
    manual,
    practice,
    time: 0,
    wallOffset: 0, // sudden death crusher walls
    projectiles: [],
    particles: [],
    floats: [],
    beams: [],
    rings: [],
    hitstop: 0,
    shake: 0,
    koSlowmo: 0,
    status: 'intro', // 'intro' | 'fighting' | 'paused_revive' | 'victory' | 'defeat' | 'draw'
    introTimer: 1.05,
    winner: null,
    input: { left: false, right: false, boost: false, jump: false },
    aiFlipMemory: 0,
  };
}

function addSpark(state, x, y, count = 8, color = '#FDE047', speed = 220) {
  for (let i = 0; i < count; i += 1) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (0.35 + Math.random() * 0.75) * speed;
    state.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 60,
      life: 0.25 + Math.random() * 0.3,
      maxLife: 0.55,
      size: 2 + Math.random() * 3,
      color,
      kind: 'spark',
    });
  }
}

function addSmoke(state, x, y, count = 1, color = 'rgba(120,125,135,0.6)') {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 32,
      vy: -35 - Math.random() * 45,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 6 + Math.random() * 9,
      color,
      kind: 'smoke',
    });
  }
}

function addFloat(state, x, y, text, color = '#FDE047', size = 16) {
  state.floats.push({ x, y, vy: -68, text, color, size, life: 0.75, maxLife: 0.75 });
}

function dealDamage(state, attacker, target, rawDmg, { pierceShield = false, knockX = 0, knockY = 0, color = '#FDE047', big = false } = {}) {
  if (target.hp <= 0) return 0;
  let dmg = rawDmg;
  if (!pierceShield && target.stats.armorPct > 0) {
    const blocked = Math.round(dmg * target.stats.armorPct);
    dmg = Math.max(1, dmg - blocked);
    sfx.shieldBlock();
  }
  dmg = Math.round(dmg);
  target.hp = Math.max(0, target.hp - dmg);
  target.hitFlash = 0.14;
  if (attacker) {
    attacker.totalDmgDealt += dmg;
    attacker.hitsLanded += 1;
  }

  target.vx += knockX / target.stats.mass;
  target.vy += knockY / target.stats.mass;

  // Repulsor Bumper gadget reactive pulse!
  const g = target.stats.gadget;
  if (g?.def.id === 'repulsor' && target.gadgetCd <= 0 && attacker) {
    target.gadgetCd = g.def.cooldown;
    const pushDir = attacker.x < target.x ? -1 : 1;
    attacker.vx += pushDir * 360;
    attacker.vy -= 140;
    state.rings.push({ x: target.x, y: target.y, r: 16, maxR: 130, life: 0.32, maxLife: 0.32, color: '#38BDF8' });
    addFloat(state, target.x, target.y - 44, 'REPULSE!', '#38BDF8', 13);
    dealDamage(state, target, attacker, g.value, { pierceShield: true, color: '#38BDF8' });
  }

  addFloat(state, target.x + (Math.random() - 0.5) * 24, target.y - target.height * 0.65, `-${dmg}`, color, big ? 20 : 15);
  addSpark(state, target.x, target.y - 6, big ? 16 : 7, color, big ? 300 : 200);
  if (big) {
    state.shake = Math.max(state.shake, 9);
    state.hitstop = Math.max(state.hitstop, 0.045);
  }
  return dmg;
}

export function triggerPlayerRevive(state) {
  const p = state.player;
  p.reviveUsed = true;
  p.hp = Math.round(p.maxHp * 0.45);
  p.angle = 0;
  p.va = 0;
  p.vx = 0;
  p.vy = -220;
  p.flippedTime = 0;
  p.stunTimer = 0;
  state.status = 'fighting';
  state.koSlowmo = 0;
  state.winner = null;
  state.rings.push({ x: p.x, y: p.y, r: 18, maxR: 260, life: 0.55, maxLife: 0.55, color: '#22C55E' });
  addFloat(state, p.x, p.y - 50, 'REVIVED!', '#22C55E', 22);
  addSpark(state, p.x, p.y, 26, '#86EFAC', 320);
  const pushDir = state.enemy.x >= p.x ? 1 : -1;
  state.enemy.vx = pushDir * 380;
  state.enemy.vy = -220;
  sfx.win();
}

function getWorldWeaponTip(bot, slot) {
  const local = bot.stats.chassis.def.slots[slot] || { x: 40, y: 0 };
  const lx = local.x * bot.dir;
  const ly = local.y;
  const cos = Math.cos(bot.angle);
  const sin = Math.sin(bot.angle);
  return {
    x: bot.x + lx * cos - ly * sin,
    y: bot.y + lx * sin + ly * cos,
  };
}

function fireWeapon(state, bot, other, slotKey) {
  const wObj = slotKey === 'front' ? bot.stats.frontWeapon : bot.stats.topWeapon;
  if (!wObj) return;
  const def = wObj.def;
  const cdProp = slotKey === 'front' ? 'frontCd' : 'topCd';
  if (bot[cdProp] > 0 || bot.stunTimer > 0) return;

  const dx = other.x - bot.x;
  const dy = other.y - bot.y;
  const dist = Math.hypot(dx, dy);
  const tip = getWorldWeaponTip(bot, slotKey);
  const pushDir = dx >= 0 ? 1 : -1;

  if (def.kind === 'melee') {
    if (dist <= (bot.width + other.width) * 0.52 + def.range * 0.5) {
      bot[cdProp] = def.cooldown;
      dealDamage(state, bot, other, wObj.dmg, { knockX: pushDir * def.knockback, knockY: -45, color: '#FDE047' });
      sfx.saw();
    }
  } else if (def.kind === 'smash') {
    if (dist <= (bot.width + other.width) * 0.55 + def.range * 0.72) {
      bot[cdProp] = def.cooldown;
      bot.hammerAnim = 0.28;
      dealDamage(state, bot, other, wObj.dmg, { knockX: pushDir * def.knockback, knockY: -195, color: '#FB923C', big: true });
      other.va += pushDir * 3.4;
      other.stunTimer = Math.max(other.stunTimer, 0.28);
      state.rings.push({ x: other.x, y: other.y + 12, r: 10, maxR: 78, life: 0.26, maxLife: 0.26, color: '#FB923C' });
      sfx.hammer();
    }
  } else if (def.kind === 'flip') {
    if (dist <= (bot.width + other.width) * 0.54 + def.range * 0.65) {
      bot[cdProp] = def.cooldown;
      bot.flipAnim = 0.3;
      dealDamage(state, bot, other, wObj.dmg, { knockX: pushDir * 140, knockY: -def.flipForce, color: '#38BDF8', big: true });
      other.va += -pushDir * 7.8;
      bot.flipsCaused += 1;
      addFloat(state, other.x, other.y - 54, 'FLIP!', '#38BDF8', 17);
      sfx.flip();
    }
  } else if (def.kind === 'ranged') {
    if (dist <= def.range) {
      bot[cdProp] = def.cooldown;
      const aimAngle = Math.atan2(dy - 12, dx);
      state.projectiles.push({
        owner: bot.side,
        x: tip.x,
        y: tip.y - 6,
        vx: Math.cos(aimAngle) * def.projSpeed,
        vy: Math.sin(aimAngle) * def.projSpeed - 25,
        dmg: wObj.dmg,
        knock: def.knockback,
        life: 2.2,
        color: bot.stats.paint.accent,
      });
      bot.vx -= Math.cos(aimAngle) * 75;
      sfx.rocket();
    }
  } else if (def.kind === 'beam') {
    if (dist <= def.range + 40) {
      bot[cdProp] = def.cooldown;
      bot.laserAnim = 0.16;
      state.beams.push({ x1: tip.x, y1: tip.y, x2: other.x, y2: other.y - 6, life: 0.14, maxLife: 0.14, kind: 'laser', color: '#38BDF8' });
      dealDamage(state, bot, other, wObj.dmg, { knockX: pushDir * def.knockback, color: '#7DD3FC' });
      sfx.laser();
    }
  } else if (def.kind === 'zap') {
    if (dist <= def.range + 35) {
      bot[cdProp] = def.cooldown;
      bot.zapAnim = 0.18;
      state.beams.push({ x1: tip.x, y1: tip.y, x2: other.x, y2: other.y - 8, life: 0.18, maxLife: 0.18, kind: 'zap', color: '#A5F3FC' });
      dealDamage(state, bot, other, wObj.dmg, { pierceShield: true, knockX: pushDir * def.knockback, knockY: -95, color: '#A5F3FC', big: true });
      addFloat(state, other.x, other.y - 44, 'ZAP!', '#67E8F9', 13);
      sfx.zap();
    }
  }
}

function getGroundYAt(arena, x) {
  let gy = GROUND_Y;
  for (const hz of arena.hazards || []) {
    const def = HAZARD_TYPES[hz.type];
    if (!def) continue;
    if (hz.type === 'rampL' && Math.abs(x - hz.x) <= def.w / 2) {
      const t = (x - (hz.x - def.w / 2)) / def.w;
      gy = Math.min(gy, GROUND_Y - t * def.h);
    } else if (hz.type === 'rampR' && Math.abs(x - hz.x) <= def.w / 2) {
      const t = 1 - (x - (hz.x - def.w / 2)) / def.w;
      gy = Math.min(gy, GROUND_Y - t * def.h);
    }
  }
  return gy;
}

function stepFighterControl(state, bot, other, dt, isManualPlayer) {
  const bh = bot.stats.behavior;
  const maxSpeed = bot.stats.speed;
  const dx = other.x - bot.x;
  const dist = Math.abs(dx);
  const toEnemy = dx >= 0 ? 1 : -1;
  bot.dir = toEnemy;

  let moveDir = 0;
  let wantJump = false;

  if (isManualPlayer) {
    if (state.input.left) moveDir -= 1;
    if (state.input.right) moveDir += 1;
    if (state.input.jump && bot.grounded) wantJump = true;
    if (state.input.boost && bot.gadgetCd <= 0 && bot.stats.gadget?.def.id === 'booster') {
      bot.gadgetCd = bot.stats.gadget.def.cooldown;
      bot.vx += (moveDir || toEnemy) * bot.stats.gadget.def.boostForce;
      bot.vy -= 170;
      bot.boostFlame = 0.32;
      sfx.boost();
    }
  } else {
    // Smart pre-coded Bot AI
    const hpRatio = bot.hp / Math.max(1, bot.maxHp);
    const hasOnlyRanged =
      (!bot.stats.frontWeapon || bot.stats.frontWeapon.def.kind === 'ranged') &&
      (!bot.stats.topWeapon || bot.stats.topWeapon.def.kind === 'ranged');

    const desired = hasOnlyRanged ? Math.max(220, bh.preferredDist) : bh.preferredDist;
    if (hpRatio < bh.retreatHp && bot.stats.topWeapon?.def.kind === 'ranged' && dist < 170) {
      moveDir = -toEnemy;
    } else if (dist > desired + 24) {
      moveDir = toEnemy;
    } else if (dist < desired - 48 && hasOnlyRanged) {
      moveDir = -toEnemy;
    } else if (Math.sin(state.time * 2.4 + (bot.isPlayer ? 0 : 2)) > 0.25) {
      moveDir = toEnemy;
    }

    // Avoid sudden-death walls
    if (bot.x < WALL_PAD + state.wallOffset + 85) moveDir = 1;
    if (bot.x > ARENA_WIDTH - WALL_PAD - state.wallOffset - 85) moveDir = -1;

    // Booster / jump AI
    const g = bot.stats.gadget;
    if (g?.def.id === 'booster' && bot.gadgetCd <= 0 && bot.grounded) {
      if (Math.random() < bh.jumpFreq * dt * 1.4 || (dist > 140 && dist < 340 && Math.random() < 0.02)) {
        bot.gadgetCd = g.def.cooldown;
        bot.vx += toEnemy * (g.def.boostForce * 0.85);
        bot.vy -= 210 + Math.random() * 80;
        bot.boostFlame = 0.35;
        sfx.boost();
      }
    } else if (wantJump) {
      bot.vy = -340;
    }
  }

  if (wantJump && bot.grounded) {
    bot.vy = -360;
    bot.grounded = false;
  }

  if (bot.stunTimer <= 0) {
    const accel = bot.grounded ? 980 * (bot.stats.wheelL.def?.grip || 1) : 260;
    const targetVx = moveDir * maxSpeed;
    if (bot.vx < targetVx) bot.vx = Math.min(targetVx, bot.vx + accel * dt);
    else if (bot.vx > targetVx) bot.vx = Math.max(targetVx, bot.vx - accel * dt);
  }

  // Auto-Welder regen
  if (bot.stats.gadget?.def.id === 'welder' && bot.hp > 0 && bot.hp < bot.maxHp) {
    bot.hp = Math.min(bot.maxHp, bot.hp + bot.stats.gadget.value * dt);
  }

  // Magnet Anchor pull
  if (bot.stats.gadget?.def.id === 'magnet' && dist > 95 && dist < 360) {
    other.vx -= toEnemy * (bot.stats.gadget.def.pullForce / other.stats.mass) * dt;
  }
}

export function stepBattle(state, realDt) {
  if (state.status === 'paused_revive' || state.status === 'victory' || state.status === 'defeat' || state.status === 'draw') {
    // Still animate celebration/explosion particles gently
    state.particles.forEach((pt) => {
      pt.x += pt.vx * realDt;
      pt.y += pt.vy * realDt;
      if (pt.kind === 'spark') pt.vy += 450 * realDt;
      pt.life -= realDt;
    });
    state.particles = state.particles.filter((p) => p.life > 0);
    state.floats.forEach((f) => {
      f.y += f.vy * realDt;
      f.life -= realDt;
    });
    state.floats = state.floats.filter((f) => f.life > 0);
    state.rings.forEach((r) => {
      r.life -= realDt;
      r.r += ((r.maxR - r.r) * 10) * realDt;
    });
    state.rings = state.rings.filter((r) => r.life > 0);
    return;
  }

  if (state.status === 'intro') {
    state.introTimer -= realDt;
    if (state.introTimer <= 0) state.status = 'fighting';
    return;
  }

  if (state.hitstop > 0) {
    state.hitstop -= realDt;
    return;
  }

  const dt = state.koSlowmo > 0 ? realDt * 0.25 : realDt;
  if (state.koSlowmo > 0) state.koSlowmo -= realDt;

  state.time += dt;
  state.shake = Math.max(0, state.shake - realDt * 28);

  // Sudden death electric wall crushers
  if (state.time > SUDDEN_DEATH_TIME) {
    state.wallOffset = Math.min(310, (state.time - SUDDEN_DEATH_TIME) * 16);
  }

  const fighters = [state.player, state.enemy];
  for (const bot of fighters) {
    bot.frontCd = Math.max(0, bot.frontCd - dt);
    bot.topCd = Math.max(0, bot.topCd - dt);
    bot.gadgetCd = Math.max(0, bot.gadgetCd - dt);
    bot.hitFlash = Math.max(0, bot.hitFlash - dt);
    bot.hammerAnim = Math.max(0, bot.hammerAnim - dt);
    bot.flipAnim = Math.max(0, bot.flipAnim - dt);
    bot.laserAnim = Math.max(0, bot.laserAnim - dt);
    bot.zapAnim = Math.max(0, bot.zapAnim - dt);
    bot.boostFlame = Math.max(0, bot.boostFlame - dt);
    bot.stunTimer = Math.max(0, bot.stunTimer - dt);
    bot.sawSpin += dt * 18;
    bot.wheelSpin += (bot.vx / Math.max(12, bot.wheelR)) * dt;

    if (bot.hp < bot.maxHp * 0.35 && Math.random() < dt * 10) {
      addSmoke(state, bot.x, bot.y - bot.height * 0.3, 1);
    }
  }

  stepFighterControl(state, state.player, state.enemy, dt, state.manual);
  stepFighterControl(state, state.enemy, state.player, dt, false);

  // Integrate motion & collisions
  for (const bot of fighters) {
    bot.vy += GRAVITY * dt;
    bot.x += bot.vx * dt;
    bot.y += bot.vy * dt;
    bot.angle += bot.va * dt;

    // Self-righting torque (much stronger with Gyro Wheels!)
    const rightStrength = bot.hasAntiFlip ? 22 : 4.2;
    bot.va *= Math.pow(0.08, dt);
    if (Math.abs(bot.angle) < Math.PI * 0.48 || bot.hasAntiFlip) {
      bot.va += -bot.angle * rightStrength * dt;
    }

    const groundAtX = getGroundYAt(state.arena, bot.x);
    const botBottom = bot.y + bot.height * 0.48 + bot.wheelR * 0.45;
    if (botBottom >= groundAtX) {
      bot.y = groundAtX - bot.height * 0.48 - bot.wheelR * 0.45;
      if (bot.vy > 180) {
        addSmoke(state, bot.x, groundAtX, 2, 'rgba(180,175,160,0.45)');
      }
      bot.vy = Math.abs(bot.vy) > 120 ? -bot.vy * (bot.stats.wheelL.def?.bounce || 0.14) : 0;
      bot.grounded = true;
      // Gentle upright snap on ground unless heavily flipped
      if (Math.abs(bot.angle) < 1.15) bot.angle *= Math.pow(0.04, dt);
    } else {
      bot.grounded = false;
    }

    // Check arena walls + sudden death crushers
    const leftBound = WALL_PAD + state.wallOffset + bot.width * 0.48;
    const rightBound = ARENA_WIDTH - WALL_PAD - state.wallOffset - bot.width * 0.48;
    if (bot.x < leftBound) {
      bot.x = leftBound;
      bot.vx = Math.abs(bot.vx) * 0.45 + 60;
      if (state.wallOffset > 0 && Math.random() < dt * 5) {
        dealDamage(state, null, bot, 12, { pierceShield: true, color: '#38BDF8' });
        sfx.zap();
      }
    }
    if (bot.x > rightBound) {
      bot.x = rightBound;
      bot.vx = -Math.abs(bot.vx) * 0.45 - 60;
      if (state.wallOffset > 0 && Math.random() < dt * 5) {
        dealDamage(state, null, bot, 12, { pierceShield: true, color: '#38BDF8' });
        sfx.zap();
      }
    }

    // Check arena hazards
    for (const hz of state.arena.hazards || []) {
      const hDef = HAZARD_TYPES[hz.type];
      if (!hDef) continue;
      if (hz.type === 'bounce' && Math.abs(bot.x - hz.x) < hDef.w * 0.55 && Math.abs(botBottom - hz.y) < 18 && bot.vy >= -50) {
        bot.vy = -510;
        bot.grounded = false;
        addSpark(state, hz.x, hz.y - 6, 8, '#38BDF8', 180);
        sfx.bounce();
      } else if (hz.type === 'spikes' && Math.abs(bot.x - hz.x) < hDef.w * 0.48 && botBottom >= hz.y - 10) {
        if (Math.random() < dt * 5.2) {
          dealDamage(state, null, bot, 14, { pierceShield: true, knockY: -120, color: '#EF4444' });
          sfx.saw();
        }
      } else if (hz.type === 'bumper') {
        const bdx = bot.x - hz.x;
        const bdy = bot.y - hz.y;
        const bDist = Math.hypot(bdx, bdy);
        const minD = hDef.w * 0.5 + bot.width * 0.38;
        if (bDist < minD && bDist > 0.1) {
          const nx = bdx / bDist;
          const ny = bdy / bDist;
          bot.x = hz.x + nx * minD;
          bot.y = hz.y + ny * minD;
          bot.vx = nx * 360;
          bot.vy = ny * 360;
          addSpark(state, hz.x + nx * 18, hz.y + ny * 18, 8, '#FDE047', 200);
          sfx.bounce();
        }
      }
    }

    // Track if flipped upside down (no anti-flip gyro!)
    if (Math.abs(bot.angle) > Math.PI * 0.62 && !bot.hasAntiFlip) {
      bot.flippedTime += dt;
      if (bot.flippedTime > 2.2) {
        dealDamage(state, bot === state.player ? state.enemy : state.player, bot, 22 * dt, { pierceShield: true, color: '#F87171' });
      }
    } else {
      bot.flippedTime = Math.max(0, bot.flippedTime - dt * 2);
    }
  }

  // Bot vs Bot collision & wedge flipping!
  const p = state.player;
  const e = state.enemy;
  const dxb = e.x - p.x;
  const dyb = e.y - p.y;
  const minSepX = (p.width + e.width) * 0.44;
  const minSepY = (p.height + e.height) * 0.52;
  if (Math.abs(dxb) < minSepX && Math.abs(dyb) < minSepY) {
    const overlap = minSepX - Math.abs(dxb);
    const nx = dxb >= 0 ? 1 : -1;
    const totalMass = p.stats.mass + e.stats.mass;
    p.x -= nx * overlap * (e.stats.mass / totalMass);
    e.x += nx * overlap * (p.stats.mass / totalMass);

    const relVx = p.vx - e.vx;
    const impact = Math.abs(relVx);
    if (impact > 90) {
      const avg = (p.vx * p.stats.mass + e.vx * e.stats.mass) / totalMass;
      p.vx = avg - nx * 70 * (e.stats.mass / totalMass);
      e.vx = avg + nx * 70 * (p.stats.mass / totalMass);
      addSpark(state, (p.x + e.x) / 2, (p.y + e.y) / 2, 5, '#FDE68A', 170);

      // Wedge lift mechanic!
      if (p.stats.chassis.def.shape === 'wedge' && e.stats.chassis.def.shape !== 'wedge' && relVx * nx > 150) {
        e.vy -= 140;
        e.va -= nx * 2.5;
      }
      if (e.stats.chassis.def.shape === 'wedge' && p.stats.chassis.def.shape !== 'wedge' && -relVx * nx > 150) {
        p.vy -= 140;
        p.va += nx * 2.5;
      }
      // Spiked wheel contact dmg
      if (p.spikeDmg > 0 && p.y < e.y + 8 && Math.random() < 0.35) {
        dealDamage(state, p, e, p.spikeDmg * 0.4, { color: '#F59E0B' });
      }
      if (e.spikeDmg > 0 && e.y < p.y + 8 && Math.random() < 0.35) {
        dealDamage(state, e, p, e.spikeDmg * 0.4, { color: '#F59E0B' });
      }
    }
  }

  // Trigger weapons
  fireWeapon(state, p, e, 'front');
  fireWeapon(state, p, e, 'top');
  fireWeapon(state, e, p, 'front');
  fireWeapon(state, e, p, 'top');

  // Update projectiles (rockets)
  for (const proj of state.projectiles) {
    proj.vy += 120 * dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    proj.life -= dt;
    if (Math.random() < 0.65) addSmoke(state, proj.x, proj.y, 1, 'rgba(200,200,200,0.45)');

    const target = proj.owner === 'left' ? e : p;
    const ownerBot = proj.owner === 'left' ? p : e;
    const hitDist = Math.hypot(proj.x - target.x, proj.y - target.y);
    if (hitDist < target.width * 0.48) {
      const kDir = proj.vx >= 0 ? 1 : -1;
      dealDamage(state, ownerBot, target, proj.dmg, { knockX: kDir * proj.knock, knockY: -120, color: '#FB923C', big: true });
      addSpark(state, proj.x, proj.y, 18, '#F97316', 290);
      state.rings.push({ x: proj.x, y: proj.y, r: 8, maxR: 56, life: 0.25, maxLife: 0.25, color: '#F97316' });
      proj.life = 0;
      sfx.explosion();
    } else if (proj.y >= GROUND_Y || proj.x < 20 || proj.x > ARENA_WIDTH - 20) {
      addSpark(state, proj.x, Math.min(proj.y, GROUND_Y), 10, '#FB923C', 180);
      proj.life = 0;
      sfx.explosion();
    }
  }
  state.projectiles = state.projectiles.filter((pr) => pr.life > 0);

  // Update FX
  state.particles.forEach((pt) => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.kind === 'spark') pt.vy += 450 * dt;
    pt.life -= dt;
  });
  state.particles = state.particles.filter((pt) => pt.life > 0);
  state.floats.forEach((f) => {
    f.y += f.vy * dt;
    f.life -= dt;
  });
  state.floats = state.floats.filter((f) => f.life > 0);
  state.beams.forEach((b) => (b.life -= dt));
  state.beams = state.beams.filter((b) => b.life > 0);
  state.rings.forEach((r) => {
    r.life -= dt;
    r.r += (r.maxR - r.r) * 10 * dt;
  });
  state.rings = state.rings.filter((r) => r.life > 0);

  // Victory / Defeat / Revive check
  if (p.hp <= 0 || e.hp <= 0 || state.time >= MAX_MATCH_TIME) {
    if (p.hp <= 0 && !p.reviveUsed && !state.practice && e.hp > 0) {
      addSpark(state, p.x, p.y, 24, '#F87171', 280);
      state.status = 'paused_revive';
      sfx.lose();
      return;
    }

    if (p.hp <= 0 && e.hp <= 0) {
      state.status = 'draw';
      state.winner = 'draw';
    } else if (e.hp <= 0 || (state.time >= MAX_MATCH_TIME && p.hp >= e.hp)) {
      state.status = 'victory';
      state.winner = 'player';
      addSpark(state, e.x, e.y, 40, '#FDE047', 380);
      addSmoke(state, e.x, e.y, 12, 'rgba(60,60,65,0.75)');
      sfx.explosion();
      sfx.win();
    } else {
      state.status = 'defeat';
      state.winner = 'enemy';
      addSpark(state, p.x, p.y, 32, '#EF4444', 320);
      sfx.explosion();
      sfx.lose();
    }
  }
}
