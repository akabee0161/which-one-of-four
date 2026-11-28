import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type ItemsFile, parseItems } from '../common/assets';
import { ROUND_SIZE } from '../common/progress';
import { CHOICES, SIMILAR_QUESTIONS, buildQuestions } from './questions';
import { SIMILAR_GROUPS } from './similar';
import { ITEMS_21, only, seeded } from './test-helpers';

// 素材が入っていれば実物の一覧で、無ければ同じ ID・偏りの 21 種類で確かめる
const REAL_PATH = 'public/chiiku/items.json';
const FILE: ItemsFile = existsSync(REAL_PATH)
  ? parseItems(JSON.parse(readFileSync(REAL_PATH, 'utf-8')))
  : ITEMS_21;

const SEEDS = Array.from({ length: 200 }, (_, i) => i);

function groupOf(id: string): number {
  return SIMILAR_GROUPS.findIndex((group) => group.includes(id));
}

describe('buildQuestions', () => {
  it('makes 5 questions of 4 different pictures each, and the 5 answers are all different', () => {
    for (const seed of SEEDS) {
      const questions = buildQuestions(FILE, seeded(seed));
      expect(questions).toHaveLength(ROUND_SIZE);
      for (const q of questions) {
        expect(q.choices).toHaveLength(CHOICES);
        expect(new Set(q.choices.map((c) => c.id)).size).toBe(CHOICES);
        expect(q.choices).toContain(q.answer);
      }
      expect(new Set(questions.map((q) => q.answer.id)).size).toBe(ROUND_SIZE);
    }
  });

  it('makes exactly 2 similar questions, from 2 different groups', () => {
    for (const seed of SEEDS) {
      const similar = buildQuestions(FILE, seeded(seed)).filter((q) => q.similar);
      expect(similar).toHaveLength(SIMILAR_QUESTIONS);
      for (const q of similar) {
        const group = groupOf(q.answer.id);
        expect(group).toBeGreaterThanOrEqual(0);
        expect(q.choices.filter((c) => groupOf(c.id) === group).length).toBeGreaterThanOrEqual(2);
      }
      expect(new Set(similar.map((q) => groupOf(q.answer.id))).size).toBe(SIMILAR_QUESTIONS);
    }
  });

  it('never puts two pictures of the same group in a plain question', () => {
    for (const seed of SEEDS) {
      for (const q of buildQuestions(FILE, seeded(seed)).filter((q) => !q.similar)) {
        const groups = q.choices.map((c) => groupOf(c.id)).filter((g) => g >= 0);
        expect(new Set(groups).size, q.choices.map((c) => c.id).join(',')).toBe(groups.length);
      }
    }
  });

  it('never puts two pictures of the same group in the filler of a similar question', () => {
    for (const seed of SEEDS) {
      for (const q of buildQuestions(FILE, seeded(seed)).filter((q) => q.similar)) {
        const group = groupOf(q.answer.id);
        const others = q.choices.map((c) => groupOf(c.id)).filter((g) => g >= 0 && g !== group);
        expect(others).toHaveLength(0);
      }
    }
  });

  it('puts the answer in every position over many rounds', () => {
    const positions = new Set<number>();
    for (const seed of SEEDS) {
      for (const q of buildQuestions(FILE, seeded(seed)))
        positions.add(q.choices.indexOf(q.answer));
    }
    expect([...positions].sort()).toEqual([0, 1, 2, 3]);
  });

  it('does not always put the similar questions first', () => {
    const firsts = new Set<boolean>();
    for (const seed of SEEDS) firsts.add(buildQuestions(FILE, seeded(seed))[0]?.similar ?? false);
    expect(firsts).toEqual(new Set([true, false]));
  });

  it('also succeeds when random always returns 0 or almost 1', () => {
    expect(buildQuestions(FILE, () => 0)).toHaveLength(ROUND_SIZE);
    expect(buildQuestions(FILE, () => 0.999999)).toHaveLength(ROUND_SIZE);
  });

  it('throws a message naming the missing id when a group has an id not in items.json', () => {
    expect(() => buildQuestions(FILE, seeded(1), [...SIMILAR_GROUPS, ['dog', 'unicorn']])).toThrow(
      /unicorn/,
    );
  });

  it('throws a message saying what is missing when there are fewer than 4 categories', () => {
    const file = only({ a: 4, b: 4, c: 4 });
    expect(() =>
      buildQuestions(file, seeded(1), [
        ['a0', 'a1'],
        ['b0', 'b1'],
      ]),
    ).toThrow(/種類が 4 つ未満（3 つ）/);
  });

  it('throws when there are fewer than 5 questions worth of pictures', () => {
    const file = only({ a: 1, b: 1, c: 1, d: 1 });
    expect(() => buildQuestions(file, seeded(1), [])).toThrow(/5 個未満（4 個）/);
  });

  it('says the filler is missing when no picture outside the groups can fill a similar question', () => {
    // どの絵も組に入っていて、似たもの問題の 4 枚目に足す絵が無い
    const file = only({ a: 2, b: 2, c: 1, d: 1 });
    const groups = [
      ['a0', 'a1', 'c0'],
      ['b0', 'b1', 'd0'],
    ];
    expect(() => buildQuestions(file, seeded(1), groups)).toThrow(/似たもの問題に足す絵/);
  });

  it('says the 4 categories cannot be gathered when a plain question cannot be made', () => {
    // 似たもの問題は作れるが、c・d の絵は c0・d0 だけで同じ組なので、似ていない問題の 4 種類がそろわない
    const file = only({ a: 3, b: 3, c: 1, d: 1 });
    const groups = [
      ['c0', 'd0'],
      ['a0', 'a1', 'b0', 'b1'],
    ];
    expect(() => buildQuestions(file, seeded(1), groups)).toThrow(/似ていない問題/);
  });

  it('throws when there are fewer than 2 similar groups', () => {
    const file = only({ a: 3, b: 3, c: 3, d: 3 });
    expect(() => buildQuestions(file, seeded(1), [['a0', 'a1']])).toThrow(/2 組未満（1 組）/);
  });
});
