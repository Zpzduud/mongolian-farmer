import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMasteryProgress,
  evaluateQuizRank,
  filterEncyclopedia,
  INITIAL_PROGRESS,
} from './learning';
import { ENCYCLOPEDIA_ENTRIES } from '../data/encyclopedia';

test('calculateMasteryProgress computes accurate percentage and rank title', () => {
  const totals = {
    livestockTotal: 5,
    seasonsTotal: 4,
    gerZonesTotal: 8,
    encyclopediaTotal: 16,
    quizTotal: 10,
  };

  const emptyResult = calculateMasteryProgress(INITIAL_PROGRESS, totals);
  assert.equal(emptyResult.percentage, 0);
  assert.equal(emptyResult.rankTitle, 'Шинэ аялагч');

  const highProgress = {
    ...INITIAL_PROGRESS,
    learnedLivestock: ['aduu', 'temee', 'ukher', 'khoni', 'yamaa'],
    exploredSeasons: ['spring', 'summer', 'autumn', 'winter'],
    exploredGerZones: ['toono', 'bagana', 'uni', 'khana', 'khoimor', 'baruun', 'zuun', 'khaalga'],
    learnedEncyclopedia: ENCYCLOPEDIA_ENTRIES.slice(0, 12).map((e) => e.id),
    bestQuizScore: 9,
  };
  const masterResult = calculateMasteryProgress(highProgress, totals);
  assert.equal(masterResult.percentage, 88);
  assert.equal(masterResult.rankTitle, 'Талын их мэргэн малчин');
});

test('filterEncyclopedia searches Cyrillic titles, facts, and categories', () => {
  const all = filterEncyclopedia(ENCYCLOPEDIA_ENTRIES, '', 'Бүгд');
  assert.equal(all.length, ENCYCLOPEDIA_ENTRIES.length);

  const uurgaResults = filterEncyclopedia(ENCYCLOPEDIA_ENTRIES, 'уурга', 'Бүгд');
  assert.ok(uurgaResults.some((e) => e.id === 'enc-uurga'));

  const gerFiltered = filterEncyclopedia(ENCYCLOPEDIA_ENTRIES, '', 'Монгол гэр');
  assert.ok(gerFiltered.length >= 3);
  assert.ok(gerFiltered.every((e) => e.category === 'Монгол гэр'));

  const noMatch = filterEncyclopedia(ENCYCLOPEDIA_ENTRIES, 'огт байхгүй үг 123', 'Бүгд');
  assert.equal(noMatch.length, 0);
});

test('evaluateQuizRank assigns accurate rank by score ratio', () => {
  assert.equal(evaluateQuizRank(10, 10).title, 'Түмэн сүргийн эзэн');
  assert.equal(evaluateQuizRank(7, 10).title, 'Туршлагатай сайн малчин');
  assert.equal(evaluateQuizRank(4, 10).title, 'Талын залуу судлаач');
  assert.equal(evaluateQuizRank(1, 10).title, 'Анхлан суралцагч');
});
