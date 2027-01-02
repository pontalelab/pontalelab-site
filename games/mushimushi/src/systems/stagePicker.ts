import { DAY_STAGES, EVENING_STAGES, NIGHT_STAGES } from '../constants/run'
import { bugMap } from '../data/bugs'
import { stageMap } from '../data/stages'
import { useEncyclopediaStore } from '../stores/encyclopediaStore'
import { useGameStore } from '../stores/gameStore'
import { saveGame } from './saveSystem'
import { chooseStage } from './stageRoute'

/** めったに出ない虫は、行き先を選ぶときの「まだ見つけていない虫」に数えない（同じ場所ばかり続くのを防ぐ） */
const isHardToFind = (bugId: string) => ['epic', 'legendary'].includes(bugMap.get(bugId)?.rarity ?? '')

function pick(ids: readonly string[], recentStages: readonly string[]): string {
  const options = ids.map((id) => ({
    id,
    bugIds: stageMap.get(id)?.spawnTable.map((e) => e.bugId).filter((bugId) => !isHardToFind(bugId)) ?? [],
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
  const game = useGameStore.getState()
  if (DAY_STAGES.includes(currentStageId)) {
    const next = pick(EVENING_STAGES, game.recentEveningStages)
    game.addEveningStage(next)
    saveGame()
    return next
  }
  if (!EVENING_STAGES.includes(currentStageId)) return null

  const next = pick(NIGHT_STAGES, game.recentNightStages)
  game.addNightStage(next)
  saveGame()
  return next
}
