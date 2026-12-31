type StageOption = { id: string; bugIds: string[] }

/** ランダムで選ぶとき、同じ場所が続いてよい回数 */
export const MAX_SAME_STAGE_IN_A_ROW = 2

/**
 * 候補の中から次のステージを選ぶ（昼と夜で共通）。
 * 1. まだ見つけていない虫が一部の場所にだけいれば、そこから選ぶ
 * 2. 差がなければランダム。ただし同じ場所が上限まで続いていたら外す
 */
export function chooseStage(
  stages: StageOption[],
  discoveredBugs: readonly string[],
  recentStages: readonly string[],
  random: () => number = Math.random,
): string {
  const withUnfound = stages.filter((s) => s.bugIds.some((id) => !discoveredBugs.includes(id)))
  const hasPriority = withUnfound.length > 0 && withUnfound.length < stages.length

  let candidates = hasPriority ? withUnfound : stages
  if (!hasPriority) {
    const recent = recentStages.slice(-MAX_SAME_STAGE_IN_A_ROW)
    const repeated = recent.length === MAX_SAME_STAGE_IN_A_ROW && recent.every((id) => id === recent[0])
    if (repeated) candidates = stages.filter((s) => s.id !== recent[0])
  }
  return candidates[Math.floor(random() * candidates.length)].id
}
