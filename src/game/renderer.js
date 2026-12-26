import { ARENA_WIDTH, ARENA_HEIGHT, GROUND_Y, HAZARD_TYPES } from './arenas.js';

function drawWheel(ctx, x, y, radius, spin, defId, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);

  // Tire outer
  ctx.fillStyle = defId === 'gyro' ? '#1E293B' : '#23262C';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = defId === 'monster' ? '#64748B' : '#475569';
  ctx.stroke();

  // Spikes if spiked tire
  if (defId === 'spiked') {
    ctx.fillStyle = '#CBD5E1';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-3, -radius + 1);
      ctx.lineTo(0, -radius - 6);
      ctx.lineTo(3, -radius + 1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Tread spokes
  ctx.strokeStyle = defId === 'gyro' ? '#38BDF8' : accent;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
    ctx.lineTo(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72);
    ctx.stroke();
  }

  // Center hub
  ctx.fillStyle = defId === 'gyro' ? '#38BDF8' : '#E2E8F0';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, radius * 0.3), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawWeapon(ctx, wObj, x, y, animState = {}) {
  if (!wObj) return;
  const id = wObj.def.id;
  ctx.save();
  ctx.translate(x, y);

  if (id === 'saw') {
    ctx.rotate(animState.sawSpin || 0);
    const r = 20;
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    const teeth = 10;
    for (let i = 0; i < teeth * 2; i += 1) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? r + 4 : r - 3;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#334155';
    ctx.stroke();
    ctx.fillStyle = '#DC4C3E';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'hammer') {
    const swing = animState.hammerAnim > 0 ? Math.sin((animState.hammerAnim / 0.28) * Math.PI) * 1.45 : -0.85;
    ctx.rotate(swing);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(-3, -44, 6, 46);
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 2;
    ctx.fillRect(-12, -56, 30, 16);
    ctx.strokeRect(-12, -56, 30, 16);
  } else if (id === 'flipper') {
    const lift = animState.flipAnim > 0 ? -0.95 : -0.1;
    ctx.rotate(lift);
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(38, -2);
    ctx.lineTo(34, -10);
    ctx.lineTo(-4, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'rocket') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.fillRect(-10, -12, 30, 18);
    ctx.strokeRect(-10, -12, 30, 18);
    // Warhead tip peeking out
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(20, -10);
    ctx.lineTo(29, -3);
    ctx.lineTo(20, 4);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'laser') {
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.fillRect(-8, -8, 28, 14);
    ctx.strokeRect(-8, -8, 28, 14);
    ctx.fillStyle = animState.laserAnim > 0 ? '#E0F2FE' : '#0EA5E9';
    ctx.beginPath();
    ctx.arc(20, -1, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'tesla') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(-4, -22, 8, 24);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(0, -24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(-2, -26, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawBotSprite(ctx, stats, {
  x = 0, y = 0, angle = 0, dir = 1, scale = 1,
  sawSpin = 0, wheelSpin = 0, hammerAnim = 0, flipAnim = 0, laserAnim = 0,
  boostFlame = 0, hitFlash = 0,
} = {}) {
  const ch = stats.chassis.def;
  const paint = stats.paint;
  const w = ch.width;
  const h = ch.height;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(dir * scale, scale);

  // Back gadget (booster flame / welder / magnet / repulsor)
  const g = stats.gadget?.def;
  if (g) {
    const bp = ch.slots.back;
    if (g.id === 'booster') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(bp.x - 14, bp.y - 8, 18, 16);
      if (boostFlame > 0) {
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.moveTo(bp.x - 14, bp.y - 7);
        ctx.lineTo(bp.x - 42 - Math.random() * 14, bp.y);
        ctx.lineTo(bp.x - 14, bp.y + 7);
        ctx.closePath();
        ctx.fill();
      }
    } else if (g.id === 'welder') {
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(bp.x - 4, bp.y - 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(bp.x - 6, bp.y - 9, 4, 10);
      ctx.fillRect(bp.x - 9, bp.y - 6, 10, 4);
    } else if (g.id === 'magnet') {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bp.x - 4, bp.y - 2, 9, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
    } else if (g.id === 'repulsor') {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(bp.x - 4, bp.y - 2, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Chassis polygon
  ctx.fillStyle = hitFlash > 0 ? '#FFFFFF' : paint.body;
  ctx.strokeStyle = paint.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (ch.shape === 'wedge') {
    ctx.moveTo(-w / 2, h / 2 - 4);
    ctx.lineTo(-w / 2 + 8, -h / 2 + 2);
    ctx.lineTo(w * 0.16, -h / 2 + 2);
    ctx.lineTo(w / 2 + 4, h / 2 - 4);
  } else if (ch.shape === 'tank') {
    ctx.moveTo(-w / 2, h / 2 - 2);
    ctx.lineTo(-w / 2 + 10, -h / 2 + 6);
    ctx.lineTo(w / 2 - 12, -h / 2 + 6);
    ctx.lineTo(w / 2 + 2, 4);
    ctx.lineTo(w / 2 - 4, h / 2 - 2);
  } else if (ch.shape === 'titan') {
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(-w / 2 + 6, -h / 2 + 8);
    ctx.lineTo(-8, -h / 2);
    ctx.lineTo(w / 2 - 14, -h / 2 + 4);
    ctx.lineTo(w / 2 + 4, 0);
    ctx.lineTo(w / 2, h / 2);
  } else {
    ctx.roundRect(-w / 2, -h / 2 + 2, w, h - 4, 7);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Visor & rivets
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-10, -8, 28, 11);
  ctx.fillStyle = paint.accent;
  ctx.fillRect(-6, -5, 8, 5);
  ctx.fillRect(6, -5, 8, 5);

  // Subtle metallic highlight stripe
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(-w * 0.34, -h * 0.34, w * 0.56, 5);

  // Front steel shield arc
  if (g?.id === 'shield') {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w * 0.25, 0, h * 0.62, -Math.PI * 0.36, Math.PI * 0.36);
    ctx.stroke();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Weapons
  const animState = { sawSpin, hammerAnim, flipAnim, laserAnim };
  drawWeapon(ctx, stats.topWeapon, ch.slots.top.x, ch.slots.top.y, animState);
  drawWeapon(ctx, stats.frontWeapon, ch.slots.front.x, ch.slots.front.y, animState);

  // Wheels
  drawWheel(ctx, ch.slots.wheelL.x, ch.slots.wheelL.y, stats.wheelL.def.radius, wheelSpin, stats.wheelL.def.id, paint.accent);
  drawWheel(ctx, ch.slots.wheelR.x, ch.slots.wheelR.y, stats.wheelR.def.radius, wheelSpin, stats.wheelR.def.id, paint.accent);

  ctx.restore();
}

export function renderBotPreviewCanvas(canvas, stats) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Workshop grid floor
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Pedestal floor shadow
  const floorY = h * 0.78;
  ctx.strokeStyle = 'rgba(245,158,11,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, floorY);
  ctx.lineTo(w * 0.86, floorY);
  ctx.stroke();

  const scale = Math.min(w / 220, h / 150) * 1.1;
  drawBotSprite(ctx, stats, {
    x: w * 0.5,
    y: floorY - (stats.chassis.def.height * 0.52 + stats.wheelL.def.radius * 0.45) * scale,
    scale,
    sawSpin: performance.now() / 160,
  });
}

export function renderArenaFrame(ctx, state) {
  ctx.save();
  if (state.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }

  // 1. Industrial hangar sky/wall gradient
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  grad.addColorStop(0, state.arena.bgTop || '#23262C');
  grad.addColorStop(1, state.arena.bgBot || '#15171B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Subtle architectural steel beams
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 6;
  for (let bx = 80; bx < ARENA_WIDTH; bx += 160) {
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx, GROUND_Y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 160, 120);
    ctx.stroke();
  }

  // Warm overhead floodlight cones
  const coneGrad = ctx.createRadialGradient(ARENA_WIDTH / 2, 40, 20, ARENA_WIDTH / 2, 220, 460);
  coneGrad.addColorStop(0, 'rgba(253, 224, 71, 0.11)');
  coneGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = coneGrad;
  ctx.fillRect(0, 0, ARENA_WIDTH, GROUND_Y);

  // 2. Concrete arena floor + hazard stripe trim
  ctx.fillStyle = '#2B2F36';
  ctx.fillRect(0, GROUND_Y, ARENA_WIDTH, ARENA_HEIGHT - GROUND_Y);
  ctx.fillStyle = state.arena.accent || '#F59E0B';
  ctx.fillRect(0, GROUND_Y, ARENA_WIDTH, 5);
  ctx.fillStyle = '#181A1F';
  for (let sx = 0; sx < ARENA_WIDTH; sx += 36) {
    ctx.fillRect(sx, GROUND_Y, 18, 5);
  }

  // 3. Draw Arena Hazards (ramps, bounce pads, spikes, bumpers)
  for (const hz of state.arena.hazards || []) {
    const def = HAZARD_TYPES[hz.type];
    if (!def) continue;
    ctx.save();
    if (hz.type === 'rampL') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(hz.x - def.w / 2, hz.y);
      ctx.lineTo(hz.x + def.w / 2, hz.y);
      ctx.lineTo(hz.x + def.w / 2, hz.y - def.h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (hz.type === 'rampR') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(hz.x - def.w / 2, hz.y);
      ctx.lineTo(hz.x - def.w / 2, hz.y - def.h);
      ctx.lineTo(hz.x + def.w / 2, hz.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (hz.type === 'bounce') {
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(hz.x - def.w / 2, hz.y - def.h, def.w, def.h);
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(hz.x - def.w / 2 + 4, hz.y - def.h, def.w - 8, 5);
    } else if (hz.type === 'spikes') {
      ctx.fillStyle = '#CBD5E1';
      const n = 6;
      const sw = def.w / n;
      for (let i = 0; i < n; i += 1) {
        const sx = hz.x - def.w / 2 + i * sw;
        ctx.beginPath();
        ctx.moveTo(sx, hz.y);
        ctx.lineTo(sx + sw / 2, hz.y - def.h);
        ctx.lineTo(sx + sw, hz.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#DC4C3E';
      ctx.fillRect(hz.x - def.w / 2, hz.y - 4, def.w, 4);
    } else if (hz.type === 'bumper') {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, def.w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Side Walls & Sudden Death Electric Crushers
  const wallLeft = 42 + state.wallOffset;
  const wallRight = ARENA_WIDTH - 42 - state.wallOffset;
  ctx.fillStyle = '#1F2329';
  ctx.fillRect(0, 0, wallLeft, ARENA_HEIGHT);
  ctx.fillRect(wallRight, 0, ARENA_WIDTH - wallRight, ARENA_HEIGHT);
  if (state.wallOffset > 0) {
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wallLeft, 0);
    ctx.lineTo(wallLeft, GROUND_Y);
    ctx.moveTo(wallRight, 0);
    ctx.lineTo(wallRight, GROUND_Y);
    ctx.stroke();
  }

  // 5. Shockwave rings
  for (const r of state.rings) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Fighters
  drawBotSprite(ctx, state.player.stats, state.player);
  drawBotSprite(ctx, state.enemy.stats, state.enemy);

  // 7. Beams (Laser & Tesla Lightning)
  for (const b of state.beams) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = b.kind === 'laser' ? 6 : 3;
    ctx.beginPath();
    if (b.kind === 'zap') {
      const segs = 6;
      ctx.moveTo(b.x1, b.y1);
      for (let s = 1; s < segs; s += 1) {
        const t = s / segs;
        ctx.lineTo(b.x1 + (b.x2 - b.x1) * t + (Math.random() - 0.5) * 18, b.y1 + (b.y2 - b.y1) * t + (Math.random() - 0.5) * 18);
      }
      ctx.lineTo(b.x2, b.y2);
    } else {
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 8. Projectiles (rockets)
  for (const pr of state.projectiles) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(Math.atan2(pr.vy, pr.vx));
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-10, -4, 18, 8);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(8, -5);
    ctx.lineTo(15, 0);
    ctx.lineTo(8, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-20 - Math.random() * 8, 0);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 9. Particles (sparks & smoke)
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 10. Floating damage & callout numbers
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = `800 ${f.size}px "Chakra Petch", sans-serif`;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }

  // 11. Intro countdown text
  if (state.status === 'intro') {
    ctx.save();
    ctx.font = '800 62px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const label = state.introTimer > 0.35 ? 'READY…' : 'FIGHT!';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 10;
    ctx.strokeText(label, ARENA_WIDTH / 2, ARENA_HEIGHT * 0.42);
    ctx.fillStyle = label === 'FIGHT!' ? '#FDE047' : '#FFFFFF';
    ctx.fillText(label, ARENA_WIDTH / 2, ARENA_HEIGHT * 0.42);
    ctx.restore();
  }

  ctx.restore();
}
