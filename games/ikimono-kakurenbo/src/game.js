// ゲーム状態（DOMに依存しない純粋関数）
export const MAX_CARDS = 6;

/** @param {number} total 隠したカードの数（1〜6。範囲外・非数は6） */
export function createGame(total) {
  const n = Number.isInteger(total) && total >= 1 && total <= MAX_CARDS ? total : MAX_CARDS;
  return { total: n, found: [], cleared: false };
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
