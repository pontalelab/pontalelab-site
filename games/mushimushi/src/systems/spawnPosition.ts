import type { ZoneArea } from '../types';

type Point = { x: number; y: number };

/** 候補の数。多いほど、ほかの虫から離れた所に出やすい */
const CANDIDATES = 8;
/** 横は背景全体、縦は下の表示を除いた高さの％。同じ％なら、縦は横の半分ほどの長さになる */
const Y_WEIGHT = 0.5;

/** 出る範囲から候補をいくつか選び、今いる虫から一番離れた所を返す（虫どうしの重なりを減らす） */
export function pickPosition(
  areas: ZoneArea[],
  others: Point[] = [],
  random: () => number = Math.random,
): Point {
  let best: Point | null = null;
  let bestGap = -1;
  for (let i = 0; i < (others.length ? CANDIDATES : 1); i++) {
    const area = areas[Math.floor(random() * areas.length)];
    const p = {
      x: area.xMin + random() * (area.xMax - area.xMin),
      y: area.yMin + random() * (area.yMax - area.yMin),
    };
    const gap = Math.min(...others.map((o) => Math.hypot(p.x - o.x, (p.y - o.y) * Y_WEIGHT)));
    if (!best || gap > bestGap) {
      best = p;
      bestGap = gap;
    }
  }
  return best!;
}
