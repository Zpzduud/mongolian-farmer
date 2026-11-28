import {
  ARENA_H,
  ARENA_W,
  CORRAL_R,
  CORRAL_X,
  CORRAL_Y,
  GALLOP_H,
  GALLOP_W,
  GROUND_Y,
  type LassoGallopState,
  type Particle,
  type ShagaiFace,
  type WolfPatrolState,
} from './gameLogic';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawParticles(ctx: CanvasRenderingContext2D, pool: Particle[]) {
  for (let i = 0; i < pool.length; i++) {
    const p = pool[i];
    if (!p.active) continue;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    px(ctx, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;
}

function drawPixelGerMini(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  // Shadow
  px(ctx, cx - 18, cy + 12, 36, 6, 'rgba(31,26,23,0.22)');
  // Felt wall
  px(ctx, cx - 16, cy - 2, 32, 16, '#F4EFE4');
  px(ctx, cx - 16, cy + 4, 32, 2, '#1D4E89');
  // Cone roof
  px(ctx, cx - 18, cy - 6, 36, 4, '#EAE2D3');
  px(ctx, cx - 14, cy - 10, 28, 4, '#EFE9DC');
  px(ctx, cx - 8, cy - 14, 16, 4, '#F8F4EC');
  // Toono
  px(ctx, cx - 4, cy - 16, 8, 3, '#A65E2E');
  // Door
  px(ctx, cx - 4, cy + 4, 8, 10, '#9A3412');
}

function drawPixelSheep(ctx: CanvasRenderingContext2D, x: number, y: number, safe: boolean) {
  // Shadow
  px(ctx, x - 7, y + 6, 14, 3, 'rgba(0,0,0,0.2)');
  // Legs
  px(ctx, x - 5, y + 4, 2, 4, '#2B2118');
  px(ctx, x + 3, y + 4, 2, 4, '#2B2118');
  // Wool body
  px(ctx, x - 7, y - 4, 14, 9, safe ? '#FFFDF8' : '#E8E0D2');
  px(ctx, x - 5, y - 6, 10, 2, '#FFFDF8');
  // Head
  px(ctx, x + 5, y - 3, 5, 5, '#2B2118');
  px(ctx, x + 6, y - 2, 1, 1, '#FFFFFF');
}

function drawPixelHerderMounted(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facingX: number,
  facingY: number,
  strideDist: number,
  swingTimer: number
) {
  const dir = facingX < -0.15 ? -1 : 1;
  const bob = Math.sin(strideDist * 0.18) * 1.5;

  // Shadow
  px(ctx, x - 12, y + 10, 24, 5, 'rgba(0,0,0,0.28)');

  // Horse legs animated
  const legOffset = Math.sin(strideDist * 0.25) * 3;
  px(ctx, x - 8, y + 4 + legOffset * 0.4, 3, 7, '#4E2A14');
  px(ctx, x + 5, y + 4 - legOffset * 0.4, 3, 7, '#4E2A14');

  // Horse body
  px(ctx, x - 10, y - 4 + bob, 20, 9, '#8B4513');
  px(ctx, x - 12 * dir, y - 2 + bob, 4, 5, '#2B180C'); // tail
  // Horse neck & head
  px(ctx, x + (dir > 0 ? 7 : -12), y - 10 + bob, 5, 8, '#8B4513');
  px(ctx, x + (dir > 0 ? 10 : -15), y - 11 + bob, 5, 4, '#6E350E');

  // Herder torso (Blue Mongol Deel + Ochre sash)
  px(ctx, x - 4, y - 14 + bob, 8, 10, '#1D4E89');
  px(ctx, x - 4, y - 8 + bob, 8, 2, '#D97706'); // sash
  // Head + Pointed Hat
  px(ctx, x - 3, y - 19 + bob, 6, 5, '#E8B892');
  px(ctx, x - 4, y - 22 + bob, 8, 3, '#A65E2E');
  px(ctx, x - 2, y - 25 + bob, 4, 3, '#A65E2E');

  // Uurga Lasso Pole
  if (swingTimer > 0) {
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const baseAngle = Math.atan2(facingY, facingX);
    const sweep = (0.24 - swingTimer) * 14 - 1.4;
    ctx.arc(x, y - 6, 46, baseAngle - 1.3, baseAngle + sweep * 0.5);
    ctx.stroke();

    // Pole line
    const tipX = x + Math.cos(baseAngle + sweep * 0.4) * 52;
    const tipY = y - 6 + Math.sin(baseAngle + sweep * 0.4) * 52;
    ctx.strokeStyle = '#C7924C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
  } else {
    // Resting Uurga pole angled behind
    ctx.strokeStyle = '#C7924C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 8 + bob);
    ctx.lineTo(x - dir * 18, y - 26 + bob);
    ctx.stroke();
  }
}

export function renderWolfPatrolCanvas(
  ctx: CanvasRenderingContext2D,
  state: WolfPatrolState,
  particles: Particle[],
  timeSec: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.save();

  if (state.shakeTrauma > 0) {
    const mag = state.shakeTrauma * state.shakeTrauma * 7;
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  // Steppe Background
  px(ctx, 0, 0, ARENA_W, ARENA_H, '#6C8C4E');

  // Subtle pixel grass patches (deterministic pattern)
  for (let gx = 16; gx < ARENA_W; gx += 44) {
    for (let gy = 18; gy < ARENA_H; gy += 42) {
      const offset = ((gx * 13 + gy * 7) % 19) - 9;
      px(ctx, gx + offset, gy, 4, 2, '#59773E');
      px(ctx, gx + offset + 4, gy - 2, 2, 4, '#7FA25E');
      if ((gx + gy) % 7 === 0) {
        px(ctx, gx + offset + 8, gy + 2, 2, 2, '#E9C46A'); // steppe wildflower
      }
    }
  }

  // Corral / Khotoo (Хотоо) wooden fence circle
  ctx.fillStyle = '#8A7B56';
  ctx.beginPath();
  ctx.arc(CORRAL_X, CORRAL_Y, CORRAL_R, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#5C4024';
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 4]);
  ctx.beginPath();
  ctx.arc(CORRAL_X, CORRAL_Y, CORRAL_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Mini Ger inside corral
  drawPixelGerMini(ctx, CORRAL_X, CORRAL_Y - 12);

  // Draw Sheep
  for (const s of state.sheep) {
    if (!s.alive) continue;
    drawPixelSheep(ctx, s.x, s.y, s.safe);
  }

  // Draw Wolves with distinct archetype silhouettes & telegraphs
  for (const w of state.wolves) {
    const isKO = w.koTimer > 0;
    if (isKO) {
      ctx.globalAlpha = Math.max(0.2, w.koTimer / 0.35);
    }

    // Telegraph ring for Charger
    if (w.telegraphTimer > 0 && !isKO) {
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, 18 + Math.sin(timeSec * 24) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(220,38,38,0.5)';
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.chargeDirX * 70, w.y + w.chargeDirY * 70);
      ctx.stroke();
    }

    let bodyColor = '#6B5344'; // Stalker (brown)
    if (w.archetype === 'flanker') bodyColor = '#4B5563'; // Flanker (slate)
    if (w.archetype === 'charger') bodyColor = '#D1D5DB'; // Charger (frost grey)
    if (w.hitFlash > 0) bodyColor = '#FFFFFF';

    px(ctx, w.x - 9, w.y + 6, 18, 4, 'rgba(0,0,0,0.25)');
    px(ctx, w.x - 9, w.y - 4, 18, 9, bodyColor);
    px(ctx, w.x - 13, w.y - 3, 4, 3, bodyColor); // tail
    px(ctx, w.x + 7, w.y - 6, 7, 6, bodyColor); // head
    // Ears + glowing eye
    px(ctx, w.x + 8, w.y - 9, 2, 3, bodyColor);
    px(ctx, w.x + 11, w.y - 9, 2, 3, bodyColor);
    px(ctx, w.x + 11, w.y - 4, 2, 2, w.archetype === 'charger' ? '#DC2626' : '#F59E0B');

    // HP pip for 2-HP Charger
    if (w.maxHp > 1 && !isKO) {
      px(ctx, w.x - 6, w.y - 13, 12, 3, '#1F1A17');
      px(ctx, w.x - 5, w.y - 12, (w.hp / w.maxHp) * 10, 1.5, '#DC2626');
    }

    ctx.globalAlpha = 1;
  }

  // Draw Mounted Herder
  drawPixelHerderMounted(
    ctx,
    state.player.x,
    state.player.y,
    state.player.facingX,
    state.player.facingY,
    state.player.strideDist,
    state.player.swingTimer
  );

  drawParticles(ctx, particles);
  ctx.restore();
}

/* ============================================================================
 * GAME 2 RENDERER: Уурга шүүрэх (Steppe Gallop & Lasso)
 * ============================================================================ */

export function renderLassoGallopCanvas(
  ctx: CanvasRenderingContext2D,
  state: LassoGallopState,
  particles: Particle[]
) {
  ctx.imageSmoothingEnabled = false;

  // Sky gradient bands (pixel art style)
  px(ctx, 0, 0, GALLOP_W, 75, '#1D4E89');
  px(ctx, 0, 75, GALLOP_W, 65, '#3A74B4');
  px(ctx, 0, 140, GALLOP_W, 65, '#86B6DC');
  px(ctx, 0, 205, GALLOP_W, 40, '#E8CFA6');

  // Sun
  px(ctx, 520, 44, 24, 24, '#FDE68A');
  px(ctx, 524, 48, 16, 16, '#FBBF24');

  // Distant Mountain Silhouette (slow parallax)
  const mShift = (state.distance * 1.5) % GALLOP_W;
  ctx.fillStyle = '#536A84';
  for (let rep = 0; rep < 2; rep++) {
    const base = rep * GALLOP_W - mShift;
    ctx.beginPath();
    ctx.moveTo(base, 245);
    ctx.lineTo(base + 110, 165);
    ctx.lineTo(base + 220, 215);
    ctx.lineTo(base + 360, 148);
    ctx.lineTo(base + 510, 212);
    ctx.lineTo(base + 640, 175);
    ctx.lineTo(base + 640, 245);
    ctx.closePath();
    ctx.fill();
  }

  // Midground Steppe Hills + Ger
  const hShift = (state.distance * 4) % GALLOP_W;
  for (let rep = 0; rep < 2; rep++) {
    const bx = rep * GALLOP_W - hShift;
    px(ctx, bx, 232, GALLOP_W, 54, '#729352');
    drawPixelGerMini(ctx, bx + 240, 240);
    drawPixelGerMini(ctx, bx + 530, 244);
  }

  // Foreground Grassland
  px(ctx, 0, GROUND_Y, GALLOP_W, GALLOP_H - GROUND_Y, '#59773E');
  px(ctx, 0, GROUND_Y, GALLOP_W, 6, '#87A963');

  // Scrolling ground tufts
  const gShift = (state.distance * 10) % 64;
  for (let gx = -gShift; gx < GALLOP_W; gx += 64) {
    px(ctx, gx + 12, GROUND_Y + 14, 6, 3, '#455F2E');
    px(ctx, gx + 40, GROUND_Y + 28, 8, 3, '#455F2E');
  }

  // Draw Obstacles (Marmot Holes & Steppe Rocks)
  for (const ob of state.obstacles) {
    if (ob.kind === 'hole') {
      px(ctx, ob.x, GROUND_Y - 4, ob.width, 12, '#4A3621');
      px(ctx, ob.x + 6, GROUND_Y - 2, ob.width - 12, 8, '#1F140B');
    } else {
      px(ctx, ob.x + 4, GROUND_Y - ob.height, ob.width - 8, ob.height, '#6B6661');
      px(ctx, ob.x, GROUND_Y - ob.height + 6, ob.width, ob.height - 6, '#57534E');
      px(ctx, ob.x + 6, GROUND_Y - ob.height + 3, 8, 4, '#9CA3AF');
    }
  }

  // Draw Wild Steeds
  for (const st of state.steeds) {
    const gallopBob = Math.sin(state.distance * 0.5 + st.id) * 2;
    px(ctx, st.x - 14, st.y - 2 + gallopBob, 28, 4, 'rgba(0,0,0,0.2)');
    // Horse body
    px(ctx, st.x - 12, st.y - 18 + gallopBob, 24, 11, st.color);
    px(ctx, st.x + 8, st.y - 26 + gallopBob, 7, 10, st.color);
    px(ctx, st.x + 12, st.y - 27 + gallopBob, 7, 5, st.color);
    px(ctx, st.x - 17, st.y - 16 + gallopBob, 5, 7, '#1F1A17'); // tail
    px(ctx, st.x - 10, st.y - 7 + gallopBob, 3, 7, st.color);
    px(ctx, st.x + 7, st.y - 7 + gallopBob, 3, 7, st.color);

    if (st.caught) {
      // Golden lasso ring around caught steed
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(st.x + 5, st.y - 28 + gallopBob, 14, 14);
    }
  }

  // Draw Player Mounted Herder
  const playerX = 115;
  if (state.invulnTimer <= 0 || Math.floor(state.invulnTimer * 16) % 2 === 0) {
    drawPixelHerderMounted(
      ctx,
      playerX,
      state.playerY - 12,
      1,
      0,
      state.distance * 3,
      0
    );
  }

  // Draw Extending Lasso Pole + Loop when throwing
  if (state.lassoTimer > 0) {
    const progress = 1 - state.lassoTimer / 0.25;
    const reachX = playerX + 45 + Math.sin(progress * Math.PI) * 165;
    const reachY = state.playerY - 22;
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(playerX + 8, state.playerY - 24);
    ctx.lineTo(reachX, reachY);
    ctx.stroke();

    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(reachX + 8, reachY, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawParticles(ctx, particles);
}

/* ============================================================================
 * GAME 3 RENDERER: Шагай наадах (Shagai Pixel Felt Rug)
 * ============================================================================ */

export function renderShagaiCanvas(
  ctx: CanvasRenderingContext2D,
  faces: ShagaiFace[],
  rolling: boolean,
  rollProgress: number
) {
  ctx.imageSmoothingEnabled = false;
  const W = 560;
  const H = 260;

  // Felt Shirdeg Rug Background
  px(ctx, 0, 0, W, H, '#EFE5D0');
  // Traditional dark brown/indigo inner border
  ctx.strokeStyle = '#8A5A32';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.strokeStyle = '#1D4E89';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // 4 Shagai Bones spaced evenly
  const slotX = [105, 222, 338, 455];
  faces.forEach((face, idx) => {
    const cx = slotX[idx];
    const bounce = rolling ? Math.abs(Math.sin(rollProgress * 14 + idx * 1.4)) * 28 : 0;
    const cy = 128 - bounce;

    // Shadow
    px(ctx, cx - 22, 152, 44, 8, 'rgba(31,26,23,0.18)');

    // Bone base silhouette
    px(ctx, cx - 24, cy - 22, 48, 44, '#FAF5E8');
    ctx.strokeStyle = '#C7B89E';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 24, cy - 22, 48, 44);

    // Distinct pixel motif per Shagai face
    if (face === 'Морь') {
      // Horse (arched back ridge)
      px(ctx, cx - 14, cy - 10, 28, 6, '#1D4E89');
      px(ctx, cx - 10, cy - 16, 20, 6, '#1D4E89');
      px(ctx, cx - 14, cy + 2, 10, 8, '#3A74B4');
      px(ctx, cx + 4, cy + 2, 10, 8, '#3A74B4');
    } else if (face === 'Тэмээ') {
      // Camel (double hump groove)
      px(ctx, cx - 16, cy - 12, 12, 10, '#A65E2E');
      px(ctx, cx + 4, cy - 12, 12, 10, '#A65E2E');
      px(ctx, cx - 12, cy + 2, 24, 8, '#8A5A32');
    } else if (face === 'Хонь') {
      // Sheep (rounded broad wool dome)
      px(ctx, cx - 14, cy - 8, 28, 16, '#3A6B4C');
      px(ctx, cx - 8, cy - 14, 16, 6, '#3A6B4C');
    } else {
      // Goat (concave curved horn ridge)
      px(ctx, cx - 14, cy - 6, 28, 12, '#7C2D12');
      px(ctx, cx - 6, cy - 12, 12, 6, '#EFE5D0');
    }

    // Label below
    ctx.fillStyle = '#1F1A17';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(face, cx, 186);
  });
}
