import { DAY_STAGES, EVENING_STAGE, NIGHT_STAGES } from '../constants/run'
import { stageMap } from '../data/stages'
import { useEncyclopediaStore } from '../stores/encyclopediaStore'
import { useGameStore } from '../stores/gameStore'
import { saveGame } from './saveSystem'
import { chooseStage } from './stageRoute'

function pick(ids: readonly string[], recentStages: readonly string[]): string {
  const options = ids.map((id) => ({
    id,
    bugIds: stageMap.get(id)?.spawnTable.map((e) => e.bugId) ?? [],
  }))
  return chooseStage(options, useEncyclopediaStore.getState().discoveredBugs, recentStages)
}

/** 最初のステージ（昼）を選び、選んだ場所を記録する */
export function pickFirstStage(): string {
  const game = useGameStore.getState()
  const next = pick(DAY_STAGES, game.recentDayStages)
  game.addDayStage(next)
  saveGame()
  return next
}

/** 次のステージ。昼 → 夕方 → 夜の順で、夜のあとは無い（null） */
export function pickNextStage(currentStageId: string): string | null {
  if (DAY_STAGES.includes(currentStageId)) return EVENING_STAGE
  if (currentStageId !== EVENING_STAGE) return null

  const game = useGameStore.getState()
  const next = pick(NIGHT_STAGES, game.recentNightStages)
  game.addNightStage(next)
  saveGame()
  return next
}
