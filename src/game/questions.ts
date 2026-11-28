// 1 回分（5 問）の問題を作る。どの問も 4 枚で、答えは 5 問とも別の絵。
// 5 問のうち 2 問は、答えと同じ組の絵（いぬとねこ など）を一緒に出す「似たもの問題」。
// 残りの 3 問は 4 つの別の種類から 1 枚ずつ取り、同じ組の絵を 2 枚入れない。
// 続けて遊ぶときの重複は避けない（記録を残さないため）。

import type { Item, ItemsFile } from '../common/assets';
import { ROUND_SIZE } from '../common/progress';
import { SIMILAR_GROUPS, checkGroups } from './similar';

export const CHOICES = 4;
export const SIMILAR_QUESTIONS = 2;

export type Question = {
  answer: Item;
  /** answer を含む CHOICES 枚。並びは混ぜてある */
  choices: Item[];
  /** 似たもの問題か */
  similar: boolean;
};

/** 取り直しの上限。21 種類では 1 回で必ずそろうが、偏った一覧で止まらないようにする */
const MAX_TRIES = 100;

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * candidates から、used の種類・組と重ならない絵を 1 つずつ足して、picked を CHOICES 枚にする。
 * 足りなければ undefined。
 */
function fill(
  picked: Item[],
  candidates: readonly Item[],
  groupOf: (item: Item) => number,
): Item[] | undefined {
  const out = [...picked];
  const categories = new Set(out.map((item) => item.category));
  const groups = new Set(out.map(groupOf).filter((g) => g >= 0));
  for (const item of candidates) {
    if (out.length === CHOICES) break;
    if (categories.has(item.category)) continue;
    const group = groupOf(item);
    if (group >= 0 && groups.has(group)) continue;
    out.push(item);
    categories.add(item.category);
    if (group >= 0) groups.add(group);
  }
  return out.length === CHOICES ? out : undefined;
}

/** 足りないときは、何が足りないかを示す Error を投げる */
export function buildQuestions(
  file: ItemsFile,
  random: () => number = Math.random,
  groups: readonly (readonly string[])[] = SIMILAR_GROUPS,
): Question[] {
  checkGroups(file, groups);
  const categoryCount = new Set(file.items.map((item) => item.category)).size;
  if (categoryCount < CHOICES) {
    throw new Error(`問題を作れない: 絵のある種類が ${CHOICES} つ未満（${categoryCount} つ）`);
  }
  if (file.items.length < ROUND_SIZE) {
    throw new Error(
      `問題を作れない: 答えを ${ROUND_SIZE} 問とも別にするには、絵が ${ROUND_SIZE} 個未満（${file.items.length} 個）`,
    );
  }
  const usableGroups = groups.filter((group) => group.length >= 2);
  if (usableGroups.length < SIMILAR_QUESTIONS) {
    throw new Error(
      `問題を作れない: 似たものの組（2 枚以上）が ${SIMILAR_QUESTIONS} 組未満（${usableGroups.length} 組）`,
    );
  }

  const groupIndex = new Map<string, number>();
  groups.forEach((group, i) => {
    for (const id of group) groupIndex.set(id, i);
  });
  const groupOf = (item: Item) => groupIndex.get(item.id) ?? -1;
  const byId = new Map(file.items.map((item) => [item.id, item]));

  let reason = '';
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const result = tryBuild(file, random, usableGroups, groupOf, byId);
    if (typeof result !== 'string') return result;
    reason = result;
  }
  throw new Error(`問題を作れない（${MAX_TRIES} 回試した）: ${reason}`);
}

/** そろえば問題の並び、そろわなければ何が足りないかの文を返す */
function tryBuild(
  file: ItemsFile,
  random: () => number,
  groups: readonly (readonly string[])[],
  groupOf: (item: Item) => number,
  byId: Map<string, Item>,
): Question[] | string {
  const usedAnswers = new Set<string>();
  const questions: Question[] = [];
  // 似たもの問題の詰め物は、どの組にも入らない絵から取る（ほかの組の似たものを混ぜない）
  const plainItems = file.items.filter((item) => groupOf(item) < 0);

  for (const group of shuffle(groups, random).slice(0, SIMILAR_QUESTIONS)) {
    const members = shuffle(
      group.map((id) => byId.get(id) as Item),
      random,
    );
    const answer = members[0] as Item;
    const mates = members.slice(1, CHOICES);
    // 答えの種類と、詰め物どうしの種類を別にする
    const filler = plainItems.filter((item) => item.category !== answer.category);
    const picked = fill([answer, ...mates], shuffle(filler, random), () => -1);
    if (!picked) {
      return `似たもの問題に足す絵（どの組にも入らず、${answer.id} の組と別の種類の絵）が、${CHOICES} 枚にするには足りない`;
    }
    usedAnswers.add(answer.id);
    questions.push({ answer, choices: shuffle(picked, random), similar: true });
  }

  const answers = shuffle(
    file.items.filter((item) => !usedAnswers.has(item.id)),
    random,
  );
  for (const answer of answers) {
    if (questions.length === ROUND_SIZE) break;
    const picked = fill([answer], shuffle(file.items, random), groupOf);
    if (!picked) continue;
    questions.push({ answer, choices: shuffle(picked, random), similar: false });
  }
  if (questions.length < ROUND_SIZE) {
    return `似ていない問題（${CHOICES} つの別の種類から 1 枚ずつ、同じ組の絵を入れない）を、答えを変えて ${ROUND_SIZE - SIMILAR_QUESTIONS} 問そろえられない`;
  }
  return shuffle(questions, random);
}
