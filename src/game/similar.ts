// 似たものの組。4 枚の中に一緒に出すと、子どもが見比べて選ぶ問題になる。
// 絵の一覧は items.json が正なので、ここには ID だけを持つ。

import type { ItemsFile } from '../common/assets';

export const SIMILAR_GROUPS: readonly (readonly string[])[] = [
  ['dog', 'cat'],
  ['cow', 'pig'],
  ['tomato', 'apple', 'strawberry'],
  ['banana', 'corn'],
  ['goldfish', 'pufferfish'],
  ['butterfly', 'dragonfly'],
];

/** items.json に無い ID が組にあれば、その ID を示す Error を投げる */
export function checkGroups(
  file: ItemsFile,
  groups: readonly (readonly string[])[] = SIMILAR_GROUPS,
): void {
  const ids = new Set(file.items.map((item) => item.id));
  const missing = groups.flat().filter((id) => !ids.has(id));
  if (missing.length > 0) {
    throw new Error(`似たものの組に、items.json に無い ID がある: ${missing.join(', ')}`);
  }
}
