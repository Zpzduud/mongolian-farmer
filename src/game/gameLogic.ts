export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function createParticlePool(capacity = 96): Particle[] {
  return Array.from({ length: capacity }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    color: '#F5E6C8',
    size: 3,
  }));
}

export function spawnParticles(
  pool: Particle[],
  x: number,
  y: number,
  count: number,
  color: string,
  speed = 70
): void {
  let spawned = 0;
  for (let i = 0; i < pool.length && spawned < count; i++) {
    const p = pool[i];
    if (!p.active) {
      const angle = (Math.PI * 2 * spawned) / count + (Math.random() - 0.5) * 0.6;
      const spd = speed * (0.45 + Math.random() * 0.7);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * spd;
      p.vy = Math.sin(angle) * spd;
      p.maxLife = 0.28 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.color = color;
      p.size = 2 + Math.floor(Math.random() * 3);
      spawned++;
    }
  }
}

export function updateParticles(pool: Particle[], dt: number): void {
  for (let i = 0; i < pool.length; i++) {
    const p = pool[i];
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
  }
}

/* ============================================================================
 * GAME 1: Сүрэг хамгаалагч (Wolf Patrol & Herd Defender)
 * Top-down pixel art steppe arena (640 x 400)
 * ============================================================================ */

export const ARENA_W = 640;
export const ARENA_H = 400;
export const CORRAL_X = 320;
export const CORRAL_Y = 200;
export const CORRAL_R = 56;

export type WolfArchetype = 'stalker' | 'flanker' | 'charger';

export interface SheepEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  safe: boolean;
  scaredTimer: number;
  alive: boolean;
}

export interface WolfEntity {
  id: number;
  archetype: WolfArchetype;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  hitFlash: number;
  telegraphTimer: number;
  chargeTimer: number;
  chargeDirX: number;
  chargeDirY: number;
  koTimer: number;
}

export interface WolfPatrolState {
  phase: GamePhase;
  wave: number;
  maxWaves: number;
  score: number;
  sheepSavedCount: number;
  herdHp: number;
  maxHerdHp: number;
  waveTimer: number;
  spawnCooldown: number;
  hitstop: number;
  shakeTrauma: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    facingX: number;
    facingY: number;
    swingTimer: number;
    swingCooldown: number;
    stamina: number;
    strideDist: number;
  };
  sheep: SheepEntity[];
  wolves: WolfEntity[];
  nextId: number;
  lastEvent: 'none' | 'lasso' | 'wolf_ko' | 'wolf_hit' | 'sheep_safe' | 'herd_hurt' | 'wave_clear';
}

export function createWolfPatrolState(phase: GamePhase = 'title'): WolfPatrolState {
  const sheep: SheepEntity[] = [
    { id: 1, x: 295, y: 185, vx: 0, vy: 0, safe: true, scaredTimer: 0, alive: true },
    { id: 2, x: 345, y: 190, vx: 0, vy: 0, safe: true, scaredTimer: 0, alive: true },
    { id: 3, x: 318, y: 222, vx: 0, vy: 0, safe: true, scaredTimer: 0, alive: true },
    { id: 4, x: 165, y: 115, vx: 0, vy: 0, safe: false, scaredTimer: 0, alive: true },
    { id: 5, x: 485, y: 295, vx: 0, vy: 0, safe: false, scaredTimer: 0, alive: true },
    { id: 6, x: 470, y: 105, vx: 0, vy: 0, safe: false, scaredTimer: 0, alive: true },
  ];

  return {
    phase,
    wave: 1,
    maxWaves: 3,
    score: 0,
    sheepSavedCount: 0,
    herdHp: 5,
    maxHerdHp: 5,
    waveTimer: 22,
    spawnCooldown: 2.2,
    hitstop: 0,
    shakeTrauma: 0,
    player: {
      x: 320,
      y: 280,
      vx: 0,
      vy: 0,
      facingX: 0,
      facingY: -1,
      swingTimer: 0,
      swingCooldown: 0,
      stamina: 100,
      strideDist: 0,
    },
    sheep,
    wolves: [],
    nextId: 100,
    lastEvent: 'none',
  };
}

export function spawnWolfForWave(state: WolfPatrolState): WolfEntity {
  const edge = Math.floor(Math.random() * 4);
  let x = 20;
  let y = 20;
  if (edge === 0) {
    x = 24 + Math.random() * (ARENA_W - 48);
    y = 18;
  } else if (edge === 1) {
    x = ARENA_W - 18;
    y = 24 + Math.random() * (ARENA_H - 48);
  } else if (edge === 2) {
    x = 24 + Math.random() * (ARENA_W - 48);
    y = ARENA_H - 18;
  } else {
    x = 18;
    y = 24 + Math.random() * (ARENA_H - 48);
  }

  const roll = Math.random();
  let archetype: WolfArchetype = 'stalker';
  if (state.wave >= 2 && roll > 0.6) {
    archetype = 'flanker';
  }
  if (state.wave >= 2 && roll > 0.82) {
    archetype = 'charger';
  }
  if (state.wave === 3 && roll > 0.45) {
    archetype = roll > 0.72 ? 'charger' : 'flanker';
  }

  const baseSpeed = 48 + state.wave * 9;
  return {
    id: state.nextId++,
    archetype,
    x,
    y,
    vx: 0,
    vy: 0,
    hp: archetype === 'charger' ? 2 : 1,
    maxHp: archetype === 'charger' ? 2 : 1,
    speed: archetype === 'flanker' ? baseSpeed * 1.15 : baseSpeed,
    hitFlash: 0,
    telegraphTimer: 0,
    chargeTimer: 0,
    chargeDirX: 0,
    chargeDirY: 0,
    koTimer: 0,
  };
}

export interface WolfPatrolInput {
  moveX: number;
  moveY: number;
  swingPressed: boolean;
}

export function stepWolfPatrol(
  state: WolfPatrolState,
  input: WolfPatrolInput,
  rawDt: number
): void {
  state.lastEvent = 'none';
  if (state.phase !== 'playing') return;

  const dt = Math.min(rawDt, 0.05);
  state.shakeTrauma = Math.max(0, state.shakeTrauma - dt * 2.2);

  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    return;
  }

  // Player movement
  const p = state.player;
  const speed = 175;
  const len = Math.hypot(input.moveX, input.moveY);
  const nx = len > 0 ? input.moveX / len : 0;
  const ny = len > 0 ? input.moveY / len : 0;

  if (len > 0.05) {
    p.facingX = nx;
    p.facingY = ny;
  }

  p.vx = nx * speed;
  p.vy = ny * speed;
  p.x = Math.max(24, Math.min(ARENA_W - 24, p.x + p.vx * dt));
  p.y = Math.max(24, Math.min(ARENA_H - 24, p.y + p.vy * dt));
  p.strideDist += Math.hypot(p.vx * dt, p.vy * dt);

  p.swingCooldown = Math.max(0, p.swingCooldown - dt);
  p.swingTimer = Math.max(0, p.swingTimer - dt);

  if (input.swingPressed && p.swingCooldown <= 0) {
    p.swingTimer = 0.24;
    p.swingCooldown = 0.42;
    state.lastEvent = 'lasso';

    // Check hits against wolves inside Uurga arc (78px reach)
    const reach = 78;
    for (const w of state.wolves) {
      if (w.koTimer > 0) continue;
      const dx = w.x - p.x;
      const dy = w.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= reach) {
        w.hp -= 1;
        w.hitFlash = 0.14;
        const push = dist > 1 ? 140 / dist : 140;
        w.x = Math.max(16, Math.min(ARENA_W - 16, w.x + dx * push * 0.25));
        w.y = Math.max(16, Math.min(ARENA_H - 16, w.y + dy * push * 0.25));
        state.hitstop = 0.045;
        state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.42);
        if (w.hp <= 0) {
          w.koTimer = 0.35;
          state.score += w.archetype === 'charger' ? 40 : 25;
          state.lastEvent = 'wolf_ko';
        } else {
          state.score += 10;
          state.lastEvent = 'wolf_hit';
        }
      }
    }
  }

  // Sheep behavior: stray sheep move toward corral if player is nearby
  for (const s of state.sheep) {
    if (!s.alive) continue;
    const distToCorral = Math.hypot(s.x - CORRAL_X, s.y - CORRAL_Y);
    if (distToCorral <= CORRAL_R - 10) {
      if (!s.safe) {
        s.safe = true;
        state.sheepSavedCount += 1;
        state.score += 30;
        state.lastEvent = 'sheep_safe';
      }
      // Gentle idle inside corral
      s.x += (CORRAL_X - s.x) * 0.35 * dt;
      s.y += (CORRAL_Y - s.y) * 0.35 * dt;
      continue;
    }

    const dxP = s.x - p.x;
    const dyP = s.y - p.y;
    const distP = Math.hypot(dxP, dyP);
    if (distP < 95) {
      // Guide sheep smoothly toward corral
      const toCorralX = CORRAL_X - s.x;
      const toCorralY = CORRAL_Y - s.y;
      const cLen = Math.max(1, Math.hypot(toCorralX, toCorralY));
      s.vx = (toCorralX / cLen) * 95;
      s.vy = (toCorralY / cLen) * 95;
    } else {
      s.vx *= 0.92;
      s.vy *= 0.92;
    }
    s.x = Math.max(20, Math.min(ARENA_W - 20, s.x + s.vx * dt));
    s.y = Math.max(20, Math.min(ARENA_H - 20, s.y + s.vy * dt));
  }

  // Spawn wolves
  state.spawnCooldown -= dt;
  const maxActiveWolves = 2 + state.wave * 2;
  const activeCount = state.wolves.filter((w) => w.koTimer <= 0).length;
  if (state.spawnCooldown <= 0 && activeCount < maxActiveWolves) {
    state.wolves.push(spawnWolfForWave(state));
    state.spawnCooldown = Math.max(1.4, 3.2 - state.wave * 0.55);
  }

  // Update wolves with 3 distinct movement policies
  for (let i = state.wolves.length - 1; i >= 0; i--) {
    const w = state.wolves[i];
    if (w.koTimer > 0) {
      w.koTimer -= dt;
      if (w.koTimer <= 0) {
        state.wolves.splice(i, 1);
      }
      continue;
    }

    w.hitFlash = Math.max(0, w.hitFlash - dt);

    // Find target (nearest stray sheep, else corral)
    let targetX = CORRAL_X;
    let targetY = CORRAL_Y;
    let bestDist = Math.hypot(CORRAL_X - w.x, CORRAL_Y - w.y);
    for (const s of state.sheep) {
      if (!s.alive || s.safe) continue;
      const d = Math.hypot(s.x - w.x, s.y - w.y);
      if (d < bestDist) {
        bestDist = d;
        targetX = s.x;
        targetY = s.y;
      }
    }

    const dx = targetX - w.x;
    const dy = targetY - w.y;
    const dist = Math.max(1, Math.hypot(dx, dy));

    if (w.archetype === 'charger') {
      if (w.chargeTimer > 0) {
        w.chargeTimer -= dt;
        w.x += w.chargeDirX * w.speed * 2.5 * dt;
        w.y += w.chargeDirY * w.speed * 2.5 * dt;
      } else if (w.telegraphTimer > 0) {
        w.telegraphTimer -= dt;
        if (w.telegraphTimer <= 0) {
          w.chargeTimer = 0.55;
        }
      } else if (dist < 160) {
        w.telegraphTimer = 0.5;
        w.chargeDirX = dx / dist;
        w.chargeDirY = dy / dist;
      } else {
        w.x += (dx / dist) * w.speed * 0.85 * dt;
        w.y += (dy / dist) * w.speed * 0.85 * dt;
      }
    } else if (w.archetype === 'flanker') {
      // Moves with perpendicular weave to flank corral/sheep
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const weave = Math.sin(w.id + state.waveTimer * 2.5) * 0.65;
      const moveX = dx / dist + perpX * weave;
      const moveY = dy / dist + perpY * weave;
      const mLen = Math.max(1, Math.hypot(moveX, moveY));
      w.x += (moveX / mLen) * w.speed * dt;
      w.y += (moveY / mLen) * w.speed * dt;
    } else {
      // Stalker: direct approach
      w.x += (dx / dist) * w.speed * dt;
      w.y += (dy / dist) * w.speed * dt;
    }

    w.x = Math.max(12, Math.min(ARENA_W - 12, w.x));
    w.y = Math.max(12, Math.min(ARENA_H - 12, w.y));

    // Check if wolf reaches corral
    const distCorral = Math.hypot(w.x - CORRAL_X, w.y - CORRAL_Y);
    if (distCorral < CORRAL_R - 14) {
      state.herdHp = Math.max(0, state.herdHp - 1);
      state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.55);
      state.wolves.splice(i, 1);
      state.lastEvent = 'herd_hurt';
      if (state.herdHp <= 0) {
        state.phase = 'gameover';
        return;
      }
    }
  }

  // Wave timer & progression
  state.waveTimer -= dt;
  if (state.waveTimer <= 0) {
    if (state.wave >= state.maxWaves) {
      state.score += state.herdHp * 35;
      state.phase = 'victory';
    } else {
      state.wave += 1;
      state.waveTimer = 24;
      state.score += 50;
      state.lastEvent = 'wave_clear';
      // Respawn 2 stray sheep outside corral
      state.sheep.push(
        { id: state.nextId++, x: 90 + Math.random() * 100, y: 80 + Math.random() * 240, vx: 0, vy: 0, safe: false, scaredTimer: 0, alive: true },
        { id: state.nextId++, x: 460 + Math.random() * 100, y: 80 + Math.random() * 240, vx: 0, vy: 0, safe: false, scaredTimer: 0, alive: true }
      );
    }
  }
}

/* ============================================================================
 * GAME 2: Уурга шүүрэх (Steppe Gallop & Lasso)
 * Side-scrolling pixel art steppe gallop (640 x 360)
 * ============================================================================ */

export const GALLOP_W = 640;
export const GALLOP_H = 360;
export const GROUND_Y = 286;

export interface GallopObstacle {
  id: number;
  kind: 'hole' | 'rock';
  x: number;
  width: number;
  height: number;
  passed: boolean;
}

export interface WildSteed {
  id: number;
  x: number;
  y: number;
  speedOffset: number;
  caught: boolean;
  color: string;
}

export interface LassoGallopState {
  phase: GamePhase;
  score: number;
  horsesCaught: number;
  targetHorses: number;
  lives: number;
  distance: number;
  scrollSpeed: number;
  playerY: number;
  playerVy: number;
  isGrounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  lassoTimer: number;
  lassoCooldown: number;
  invulnTimer: number;
  hitstop: number;
  obstacles: GallopObstacle[];
  steeds: WildSteed[];
  spawnObsTimer: number;
  spawnSteedTimer: number;
  nextId: number;
  lastEvent: 'none' | 'jump' | 'lasso' | 'catch' | 'hurt';
}

export function createLassoGallopState(phase: GamePhase = 'title'): LassoGallopState {
  return {
    phase,
    score: 0,
    horsesCaught: 0,
    targetHorses: 10,
    lives: 3,
    distance: 0,
    scrollSpeed: 225,
    playerY: GROUND_Y,
    playerVy: 0,
    isGrounded: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    lassoTimer: 0,
    lassoCooldown: 0,
    invulnTimer: 0,
    hitstop: 0,
    obstacles: [],
    steeds: [{ id: 1, x: 430, y: GROUND_Y, speedOffset: -40, caught: false, color: '#9A4E24' }],
    spawnObsTimer: 1.8,
    spawnSteedTimer: 2.6,
    nextId: 10,
    lastEvent: 'none',
  };
}

export interface GallopInput {
  jumpPressed: boolean;
  jumpHeld: boolean;
  lassoPressed: boolean;
}

export function stepLassoGallop(
  state: LassoGallopState,
  input: GallopInput,
  rawDt: number
): void {
  state.lastEvent = 'none';
  if (state.phase !== 'playing') return;

  const dt = Math.min(rawDt, 0.05);
  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    return;
  }

  state.scrollSpeed = Math.min(350, 225 + state.horsesCaught * 11);
  state.distance += state.scrollSpeed * dt * 0.1;
  state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  state.lassoCooldown = Math.max(0, state.lassoCooldown - dt);
  state.lassoTimer = Math.max(0, state.lassoTimer - dt);

  // Jump buffering & coyote time
  if (input.jumpPressed) {
    state.jumpBufferTimer = 0.12;
  } else {
    state.jumpBufferTimer = Math.max(0, state.jumpBufferTimer - dt);
  }

  if (state.isGrounded) {
    state.coyoteTimer = 0.1;
  } else {
    state.coyoteTimer = Math.max(0, state.coyoteTimer - dt);
  }

  if (state.jumpBufferTimer > 0 && state.coyoteTimer > 0) {
    state.playerVy = -440;
    state.isGrounded = false;
    state.coyoteTimer = 0;
    state.jumpBufferTimer = 0;
    state.lastEvent = 'jump';
  }

  if (!input.jumpHeld && state.playerVy < -140) {
    state.playerVy *= 0.85;
  }

  // Gravity
  state.playerVy += 1280 * dt;
  state.playerY += state.playerVy * dt;
  if (state.playerY >= GROUND_Y) {
    state.playerY = GROUND_Y;
    state.playerVy = 0;
    state.isGrounded = true;
  }

  // Lasso throw (catches steeds in [playerX+55 .. playerX+220])
  const playerX = 115;
  if (input.lassoPressed && state.lassoCooldown <= 0) {
    state.lassoTimer = 0.25;
    state.lassoCooldown = 0.45;
    state.lastEvent = 'lasso';

    for (const st of state.steeds) {
      if (!st.caught && st.x >= playerX + 45 && st.x <= playerX + 235) {
        st.caught = true;
        state.horsesCaught += 1;
        state.score += 100;
        state.hitstop = 0.04;
        state.lastEvent = 'catch';
        if (state.horsesCaught >= state.targetHorses) {
          state.score += state.lives * 50;
          state.phase = 'victory';
          return;
        }
        break;
      }
    }
  }

  // Spawn obstacles
  state.spawnObsTimer -= dt;
  if (state.spawnObsTimer <= 0) {
    const kind = Math.random() > 0.45 ? 'rock' : 'hole';
    state.obstacles.push({
      id: state.nextId++,
      kind,
      x: GALLOP_W + 40,
      width: kind === 'rock' ? 28 : 38,
      height: kind === 'rock' ? 26 : 12,
      passed: false,
    });
    state.spawnObsTimer = Math.max(1.05, 2.2 - state.horsesCaught * 0.08 + Math.random() * 0.7);
  }

  // Spawn wild steeds
  state.spawnSteedTimer -= dt;
  if (state.spawnSteedTimer <= 0) {
    const colors = ['#9A4E24', '#3D2B1F', '#C7924C', '#EAE4D7'];
    state.steeds.push({
      id: state.nextId++,
      x: GALLOP_W + 50,
      y: GROUND_Y,
      speedOffset: -55 - Math.random() * 35,
      caught: false,
      color: colors[state.nextId % colors.length],
    });
    state.spawnSteedTimer = 2.0 + Math.random() * 1.3;
  }

  // Move obstacles & check collisions
  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    const ob = state.obstacles[i];
    ob.x -= state.scrollSpeed * dt;

    if (!ob.passed && ob.x + ob.width < playerX) {
      ob.passed = true;
      state.score += 10;
    }

    // Tight AABB collision box
    const pLeft = playerX - 16;
    const pRight = playerX + 16;
    const pBottom = state.playerY;
    const obLeft = ob.x + 4;
    const obRight = ob.x + ob.width - 4;
    const obTop = GROUND_Y - ob.height + 4;

    if (state.invulnTimer <= 0 && pRight > obLeft && pLeft < obRight && pBottom > obTop) {
      state.lives = Math.max(0, state.lives - 1);
      state.invulnTimer = 1.25;
      state.hitstop = 0.06;
      state.lastEvent = 'hurt';
      if (state.lives <= 0) {
        state.phase = 'gameover';
        return;
      }
    }

    if (ob.x < -80) {
      state.obstacles.splice(i, 1);
    }
  }

  // Move steeds
  for (let i = state.steeds.length - 1; i >= 0; i--) {
    const st = state.steeds[i];
    st.x += (st.caught ? -260 : st.speedOffset) * dt;
    if (st.x < -80) {
      state.steeds.splice(i, 1);
    }
  }
}

/* ============================================================================
 * GAME 3: Шагай наадах (Shagai Four-Fortune Toss)
 * ============================================================================ */

export type ShagaiFace = 'Морь' | 'Тэмээ' | 'Хонь' | 'Ямаа';

export interface ShagaiOutcome {
  faces: [ShagaiFace, ShagaiFace, ShagaiFace, ShagaiFace];
  isFourBerkh: boolean;
  title: string;
  fortuneText: string;
  points: number;
}

export const SHAGAI_FACES: ShagaiFace[] = ['Морь', 'Тэмээ', 'Хонь', 'Ямаа'];

export function evaluateShagaiThrow(
  faces: [ShagaiFace, ShagaiFace, ShagaiFace, ShagaiFace]
): ShagaiOutcome {
  const unique = new Set(faces);
  if (unique.size === 4) {
    return {
      faces,
      isFourBerkh: true,
      title: 'Дөрвөн бэрх!',
      fortuneText: 'Дөрвөн мал тэгш буулаа — Энэ өдрийн хамгийн өндөр хийморь, аз жаргал, бүтэмжийн дээд бэлгэдэл!',
      points: 100,
    };
  }

  const counts: Record<ShagaiFace, number> = {
    Морь: 0,
    Тэмээ: 0,
    Хонь: 0,
    Ямаа: 0,
  };
  for (const f of faces) counts[f]++;

  if (counts['Морь'] === 4) {
    return {
      faces,
      isFourBerkh: false,
      title: 'Дөрвөн морь!',
      fortuneText: 'Аян зам өлзийтэй, хурд хүч, урам зориг таныг ивээж байна.',
      points: 80,
    };
  }
  if (counts['Хонь'] === 4 || counts['Тэмээ'] === 4 || counts['Ямаа'] === 4) {
    return {
      faces,
      isFourBerkh: false,
      title: 'Ижил дөрвөн буулт!',
      fortuneText: 'Нэгдмэл эв эетэй, сэтгэл тэнүүн сайн өдөр.',
      points: 65,
    };
  }
  if (counts['Морь'] >= 2) {
    return {
      faces,
      isFourBerkh: false,
      title: 'Морь голлосон буулт',
      fortuneText: 'Ажил үйлс тань морь мэт хурдан, саадгүй бүтэх сайн зөн.',
      points: 35,
    };
  }
  return {
    faces,
    isFourBerkh: false,
    title: 'Талын ээлтэй буулт',
    fortuneText: 'Дахин орхиж "Дөрвөн бэрх" буулгаж үзээрэй!',
    points: 20,
  };
}
