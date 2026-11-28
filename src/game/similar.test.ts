import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type ItemsFile, parseItems } from '../common/assets';
import { SIMILAR_GROUPS, checkGroups } from './similar';
import { ITEMS_21 } from './test-helpers';

const REAL_PATH = 'public/chiiku/items.json';
const FILE: ItemsFile = existsSync(REAL_PATH)
  ? parseItems(JSON.parse(readFileSync(REAL_PATH, 'utf-8')))
  : ITEMS_21;

describe('SIMILAR_GROUPS', () => {
  it('uses only ids that are in items.json', () => {
    const ids = new Set(FILE.items.map((item) => item.id));
    for (const id of SIMILAR_GROUPS.flat()) expect(ids, id).toContain(id);
    expect(() => checkGroups(FILE)).not.toThrow();
  });

  it('puts no id in two groups', () => {
    const all = SIMILAR_GROUPS.flat();
    expect(new Set(all).size).toBe(all.length);
  });

  it('has at least 2 pictures in every group', () => {
    for (const group of SIMILAR_GROUPS) expect(group.length).toBeGreaterThanOrEqual(2);
  });
});

describe('checkGroups', () => {
  it('throws a message naming the missing id', () => {
    expect(() => checkGroups(FILE, [['dog', 'unicorn']])).toThrow(/unicorn/);
  });

  it('throws a message naming an id that is in two places', () => {
    expect(() => checkGroups(FILE, [['dog', 'dog']])).toThrow(/2 か所.*dog/);
    expect(() =>
      checkGroups(FILE, [
        ['dog', 'cat'],
        ['cat', 'cow'],
      ]),
    ).toThrow(/2 か所.*cat/);
  });
});
