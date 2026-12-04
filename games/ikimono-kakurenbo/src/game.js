// ゲーム状態（DOMに依存しない純粋関数）
import { CREATURES } from './creatures.js';

export const MAX_CARDS = 6;

/**
 * @param {number} total 隠したカードの数（1〜6。範囲外・非数は6）
 * @param {() => number} rng 0〜1 の乱数（テスト用に差し替え可）
 * @returns {{total:number, found:number[], cleared:boolean, cast:number[]}}
 *   cast[カード番号] = そのカードから出てくる生き物（CREATURES の番号）。ゲームごとにランダム
 */
export function createGame(total, rng = Math.random) {
  const n = Number.isInteger(total) && total >= 1 && total <= MAX_CARDS ? total : MAX_CARDS;
  const pool = CREATURES.map((_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return { total: n, found: [], cleared: false, cast: pool.slice(0, MAX_CARDS) };
}

/**
 * カードを見つけたときの状態遷移。元の state は変更しない。
 * @returns {{state, event: 'new'|'dup'|'ignored', remaining: number, cleared: boolean}}
 */
export function markFound(state, cardIndex) {
  const result = (s, event) => ({ state: s, event, remaining: s.total - s.found.length, cleared: s.cleared });
  if (state.cleared || !Number.isInteger(cardIndex) || cardIndex < 0 || cardIndex >= MAX_CARDS) {
    return result(state, 'ignored');
  }
  if (state.found.includes(cardIndex)) return result(state, 'dup');
  const found = [...state.found, cardIndex];
  return result({ ...state, found, cleared: found.length >= state.total }, 'new');
}
