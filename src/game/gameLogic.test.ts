import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORRAL_X,
  CORRAL_Y,
  createLassoGallopState,
  createWolfPatrolState,
  evaluateShagaiThrow,
  stepLassoGallop,
  stepWolfPatrol,
} from './gameLogic';

test('Wolf Patrol survives initial seconds without input and responds to player movement and lasso', () => {
  const state = createWolfPatrolState('playing');
  const startY = state.player.y;

  // Simulate 3 seconds with no input
  for (let i = 0; i < 60; i++) {
    stepWolfPatrol(state, { moveX: 0, moveY: 0, swingPressed: false }, 0.05);
  }
  assert.equal(state.phase, 'playing');
  assert.equal(state.herdHp, 5);
  assert.equal(state.player.y, startY);

  // Move player and swing lasso near a wolf
  state.wolves.push({
    id: 999,
    archetype: 'stalker',
    x: state.player.x + 25,
    y: state.player.y,
    vx: 0,
    vy: 0,
    hp: 1,
    maxHp: 1,
    speed: 40,
    hitFlash: 0,
    telegraphTimer: 0,
    chargeTimer: 0,
    chargeDirX: 0,
    chargeDirY: 0,
    koTimer: 0,
  });

  stepWolfPatrol(state, { moveX: 1, moveY: 0, swingPressed: true }, 0.016);
  assert.equal(state.lastEvent, 'wolf_ko');
  assert.ok(state.score >= 25);
});

test('Wolf Patrol triggers gameover when corral herdHp hits zero', () => {
  const state = createWolfPatrolState('playing');
  state.herdHp = 1;
  state.wolves.push({
    id: 500,
    archetype: 'stalker',
    x: CORRAL_X + 2,
    y: CORRAL_Y + 2,
    vx: 0,
    vy: 0,
    hp: 1,
    maxHp: 1,
    speed: 50,
    hitFlash: 0,
    telegraphTimer: 0,
    chargeTimer: 0,
    chargeDirX: 0,
    chargeDirY: 0,
    koTimer: 0,
  });

  stepWolfPatrol(state, { moveX: 0, moveY: 0, swingPressed: false }, 0.016);
  assert.equal(state.herdHp, 0);
  assert.equal(state.phase, 'gameover');
});

test('Lasso Gallop jumps, catches wild steeds, and detects victory at target', () => {
  const state = createLassoGallopState('playing');
  state.steeds = [{ id: 1, x: 200, y: state.playerY, speedOffset: 0, caught: false, color: '#9A4E24' }];

  stepLassoGallop(state, { jumpPressed: true, jumpHeld: true, lassoPressed: true }, 0.016);
  assert.equal(state.horsesCaught, 1);
  assert.equal(state.score, 100);
  assert.ok(state.playerVy < 0);

  // Reach targetHorses after hitstop clears
  state.horsesCaught = state.targetHorses - 1;
  state.lassoCooldown = 0;
  state.hitstop = 0;
  state.steeds = [{ id: 2, x: 200, y: state.playerY, speedOffset: 0, caught: false, color: '#9A4E24' }];
  stepLassoGallop(state, { jumpPressed: false, jumpHeld: false, lassoPressed: true }, 0.016);
  assert.equal(state.phase, 'victory');
});

test('Shagai evaluator recognizes Дөрвөн бэрх and four horses', () => {
  const fourBerkh = evaluateShagaiThrow(['Морь', 'Тэмээ', 'Хонь', 'Ямаа']);
  assert.equal(fourBerkh.isFourBerkh, true);
  assert.equal(fourBerkh.points, 100);

  const fourHorses = evaluateShagaiThrow(['Морь', 'Морь', 'Морь', 'Морь']);
  assert.equal(fourHorses.isFourBerkh, false);
  assert.equal(fourHorses.points, 80);
});
