import { ARENA_HEIGHT, ARENA_WIDTH, GROUND_Y, HAZARD_TYPES, PRESET_ARENAS, getArenaById } from '../game/arenas.js';
import { buildEndlessBot } from '../game/bots.js';
import { sfx } from '../game/audio.js';
import { h, iconEl, showToast } from './helpers.js';

let activeTool = 'rampL';

function drawArenaEditor(canvas, arena, hoveredPos = null) {
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  grad.addColorStop(0, arena.bgTop || '#24272D');
  grad.addColorStop(1, arena.bgBot || '#15171B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Subtle placement ticks along floor
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = 80; gx < ARENA_WIDTH; gx += 80) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, GROUND_Y);
    ctx.stroke();
  }

  // Spawn zone indicators
  ctx.fillStyle = 'rgba(34,197,94,0.12)';
  ctx.fillRect(140, GROUND_Y - 76, 140, 76);
  ctx.fillStyle = 'rgba(220,76,62,0.12)';
  ctx.fillRect(ARENA_WIDTH - 280, GROUND_Y - 76, 140, 76);
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#86EFAC';
  ctx.fillText('PLAYER SPAWN', 210, GROUND_Y - 82);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillText('BOT SPAWN', ARENA_WIDTH - 210, GROUND_Y - 82);

  // Concrete floor
  ctx.fillStyle = '#2B2F36';
  ctx.fillRect(0, GROUND_Y, ARENA_WIDTH, ARENA_HEIGHT - GROUND_Y);
  ctx.fillStyle = arena.accent || '#F59E0B';
  ctx.fillRect(0, GROUND_Y, ARENA_WIDTH, 5);
  ctx.fillStyle = '#181A1F';
  for (let sx = 0; sx < ARENA_WIDTH; sx += 36) ctx.fillRect(sx, GROUND_Y, 18, 5);

  // Hazards
  for (const hz of arena.hazards || []) {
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
    }
    ctx.restore();
  }

  // Hover ghost preview
  if (hoveredPos && activeTool !== 'erase') {
    const def = HAZARD_TYPES[activeTool];
    if (def) {
      const hx = Math.max(90, Math.min(ARENA_WIDTH - 90, hoveredPos.x));
      const hy = activeTool === 'bumper' ? Math.max(90, Math.min(GROUND_Y - 40, hoveredPos.y)) : GROUND_Y;
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = def.color;
      if (activeTool === 'bumper') {
        ctx.beginPath();
        ctx.arc(hx, hy, def.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(hx - def.w / 2, hy - def.h, def.w, def.h);
      }
      ctx.restore();
    }
  }
}

export function renderArenaMakerView(container, app) {
  const { save } = app;
  const lang = save.settings.lang;
  const selectedArena = getArenaById(save.activeArenaId, save.customArenas);
  const isCustom = save.customArenas.some((a) => a.id === selectedArena.id);

  const canvas = h('canvas', { className: 'arena-editor-canvas', width: ARENA_WIDTH, height: ARENA_HEIGHT });
  drawArenaEditor(canvas, selectedArena);

  const ensureEditableArena = () => {
    if (isCustom) return selectedArena;
    const copy = {
      id: `custom-${Date.now().toString(36)}`,
      name: `${selectedArena.name} Copy`,
      bgTop: selectedArena.bgTop,
      bgBot: selectedArena.bgBot,
      accent: selectedArena.accent,
      hazards: JSON.parse(JSON.stringify(selectedArena.hazards || [])),
    };
    save.customArenas.push(copy);
    save.activeArenaId = copy.id;
    app.persist();
    showToast(lang === 'hi' ? 'कस्टम कॉपी बन गई!' : 'Created editable custom arena copy', 'ok');
    return copy;
  };

  const getCanvasPoint = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = ARENA_WIDTH / rect.width;
    const scaleY = ARENA_HEIGHT / rect.height;
    return {
      x: Math.round((e.clientX - rect.left) * scaleX),
      y: Math.round((e.clientY - rect.top) * scaleY),
    };
  };

  canvas.addEventListener('pointermove', (e) => {
    drawArenaEditor(canvas, selectedArena, getCanvasPoint(e));
  });
  canvas.addEventListener('pointerleave', () => drawArenaEditor(canvas, selectedArena, null));
  const trapCountEl = h('span', { className: 'mono muted', textContent: `${(selectedArena.hazards || []).length}/10 traps` });
  const syncTrapCount = (arena) => {
    trapCountEl.textContent = `${(arena.hazards || []).length}/10 traps`;
  };

  canvas.addEventListener('pointerdown', (e) => {
    const pt = getCanvasPoint(e);
    const targetArena = ensureEditableArena();
    if (activeTool === 'erase') {
      const before = targetArena.hazards.length;
      targetArena.hazards = targetArena.hazards.filter((hz) => Math.hypot(hz.x - pt.x, hz.y - 16 - pt.y) > 48);
      if (targetArena.hazards.length !== before) {
        sfx.click();
        app.persist();
      }
    } else {
      if ((targetArena.hazards || []).length >= 10) {
        showToast(lang === 'hi' ? 'ज़्यादा से ज़्यादा 10 ट्रैप्स!' : 'Max 10 hazards per arena', 'err');
        return;
      }
      const hx = Math.max(90, Math.min(ARENA_WIDTH - 90, pt.x));
      const hy = activeTool === 'bumper' ? Math.max(90, Math.min(GROUND_Y - 40, pt.y)) : GROUND_Y;
      targetArena.hazards.push({
        id: `hz-${Date.now().toString(36)}-${Math.floor(Math.random() * 99)}`,
        type: activeTool,
        x: Math.round(hx / 10) * 10,
        y: Math.round(hy),
      });
      sfx.bounce();
      app.persist();
    }
    syncTrapCount(targetArena);
    if (!isCustom) {
      app.rerender();
    } else {
      drawArenaEditor(canvas, targetArena, pt);
    }
  });

  const arenaSelector = h('div', { className: 'arena-selector-row' }, [
    ...PRESET_ARENAS.map((a) =>
      h('button', {
        type: 'button',
        className: `preset-pill ${a.id === selectedArena.id ? 'active' : ''}`,
        textContent: a.name,
        onClick: () => {
          sfx.click();
          save.activeArenaId = a.id;
          app.persist();
          app.rerender();
        },
      })
    ),
    ...save.customArenas.map((a) =>
      h('button', {
        type: 'button',
        className: `preset-pill ${a.id === selectedArena.id ? 'active' : ''}`,
        textContent: `★ ${a.name}`,
        onClick: () => {
          sfx.click();
          save.activeArenaId = a.id;
          app.persist();
          app.rerender();
        },
      })
    ),
    save.customArenas.length < 4
      ? h(
          'button',
          {
            type: 'button',
            className: 'btn btn-sm btn-ghost',
            onClick: () => {
              sfx.click();
              const fresh = {
                id: `custom-${Date.now().toString(36)}`,
                name: `Arena ${save.customArenas.length + 1}`,
                bgTop: '#24272D',
                bgBot: '#15171B',
                accent: '#F59E0B',
                hazards: [],
              };
              save.customArenas.push(fresh);
              save.activeArenaId = fresh.id;
              app.persist();
              app.rerender();
            },
          },
          [iconEl('plus', 14), lang === 'hi' ? 'नया अरीना' : 'New Arena']
        )
      : null,
  ]);

  const tools = [
    ...Object.values(HAZARD_TYPES).map((t) => ({ id: t.id, name: t.name, color: t.color })),
    { id: 'erase', name: lang === 'hi' ? 'हटाएँ' : 'Eraser', color: '#94A3B8' },
  ];

  const toolbar = h(
    'div',
    { className: 'arena-toolbar' },
    tools.map((t) =>
      h(
        'button',
        {
          type: 'button',
          className: `tool-btn ${activeTool === t.id ? 'active' : ''}`,
          onClick: () => {
            sfx.click();
            activeTool = t.id;
            app.rerender();
          },
        },
        [h('span', { className: 'tool-dot', style: { background: t.color } }), t.name]
      )
    )
  );

  const controlsRow = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginTop: '12px' } }, [
    isCustom
      ? h('input', {
          type: 'text',
          className: 'text-input',
          style: { maxWidth: '220px' },
          value: selectedArena.name,
          onChange: (e) => {
            selectedArena.name = e.target.value.trim() || 'Custom Arena';
            app.persist();
            app.rerender();
          },
        })
      : h('span', {
          className: 'muted',
          textContent:
            lang === 'hi'
              ? 'प्रीसेट पर क्लिक करके आप इसकी कस्टम कॉपी बना सकते हैं!'
              : 'Clicking a preset arena creates an editable custom copy automatically.',
        }),
    h('div', { style: { marginLeft: 'auto', display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
      isCustom
        ? h('button', {
            type: 'button',
            className: 'btn btn-sm btn-ghost',
            textContent: lang === 'hi' ? 'सब साफ़ करें' : 'Clear Hazards',
            onClick: () => {
              selectedArena.hazards = [];
              app.persist();
              syncTrapCount(selectedArena);
              drawArenaEditor(canvas, selectedArena);
            },
          })
        : null,
      isCustom && save.customArenas.length > 1
        ? h(
            'button',
            {
              type: 'button',
              className: 'btn btn-sm btn-danger',
              onClick: () => {
                save.customArenas = save.customArenas.filter((a) => a.id !== selectedArena.id);
                save.activeArenaId = 'flat';
                app.persist();
                app.rerender();
              },
            },
            [iconEl('trash', 14), lang === 'hi' ? 'डिलीट' : 'Delete']
          )
        : null,
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => {
            sfx.click();
            app.startBattle({ bot: buildEndlessBot(Math.max(1, Math.floor(save.wins / 2) + 1)), arena: selectedArena, practice: false, isEndless: true, wave: 1 });
          },
        },
        [iconEl('play', 15), lang === 'hi' ? 'इस अरीना में लड़ें!' : 'Fight On This Arena']
      ),
    ]),
  ]);

  container.appendChild(
    h('div', { className: 'panel' }, [
      h('div', { className: 'panel-head' }, [
        h('h2', { className: 'section-title', textContent: lang === 'hi' ? 'कस्टम अरीना मेकर' : 'Custom Arena Maker' }),
        trapCountEl,
      ]),
      arenaSelector,
      toolbar,
      h('div', { className: 'canvas-frame' }, canvas),
      controlsRow,
    ])
  );
}
