import { create } from 'zustand'
import type { ActiveBug, GamePhase } from '../types'

const INITIAL_UNLOCKED = ['grass_day', 'pond_day', 'forest_evening', 'rice_evening', 'night_field', 'forest_night']

type GameState = {
  phase: GamePhase
  currentStageId: string
  activeBugs: ActiveBug[]
  unlockedStages: string[]
  setPhase: (phase: GamePhase) => void
  setStage: (stageId: string) => void
  addActiveBug: (bug: ActiveBug) => void
  removeBug: (instanceId: string) => void
  despawnBug: (instanceId: string) => void
  captureBug: (instanceId: string) => void
  /** よけた虫の印をつけ、消えるまでの時間を数え直す */
  escapeBug: (instanceId: string) => void
  /** よけた先へ、虫のいる場所（%）を移す */
  moveBug: (instanceId: string, x: number, y: number) => void
  unlockStage: (stageId: string) => void
  loadFromSave: (unlockedStages: string[], recentNightStages?: string[], recentDayStages?: string[], recentEveningStages?: string[], hasLookedAround?: boolean) => void
  /** 見回したことがあるか */
  hasLookedAround: boolean
  markLookedAround: () => void
  /** 直近の昼ステージ（新しいものが後ろ、最大2件） */
  recentDayStages: string[]
  addDayStage: (stageId: string) => void
  /** 直近の夕方ステージ（新しいものが後ろ、最大2件） */
  recentEveningStages: string[]
  addEveningStage: (stageId: string) => void
  /** 直近の夜ステージ（新しいものが後ろ、最大2件） */
  recentNightStages: string[]
  addNightStage: (stageId: string) => void
  lastRunCaptures: string[]
  setLastRunCaptures: (captures: string[]) => void
}

export const useGameStore = create<GameState>((set) => ({
  phase: 'idle',
  currentStageId: 'grass_day',
  activeBugs: [],
  unlockedStages: INITIAL_UNLOCKED,
  lastRunCaptures: [],
  recentDayStages: [],
  recentEveningStages: [],
  recentNightStages: [],
  hasLookedAround: false,

  markLookedAround: () => set({ hasLookedAround: true }),

  setPhase: (phase) => set({ phase }),

  setStage: (stageId) =>
    set({ currentStageId: stageId, activeBugs: [] }),

  addActiveBug: (bug) =>
    set((s) => ({ activeBugs: [...s.activeBugs, bug] })),

  removeBug: (instanceId) =>
    set((s) => ({ activeBugs: s.activeBugs.filter((b) => b.instanceId !== instanceId) })),

  despawnBug: (instanceId) =>
    set((s) => ({
      activeBugs: s.activeBugs.map((b) =>
        b.instanceId === instanceId ? { ...b, state: 'despawning' as const } : b
      ),
    })),

  captureBug: (instanceId) =>
    set((s) => ({
      activeBugs: s.activeBugs.map((b) =>
        b.instanceId === instanceId ? { ...b, state: 'captured' as const } : b,
      ),
    })),

  escapeBug: (instanceId) =>
    set((s) => ({
      activeBugs: s.activeBugs.map((b) =>
        b.instanceId === instanceId ? { ...b, escaped: true, spawnedAt: Date.now() } : b,
      ),
    })),

  moveBug: (instanceId, x, y) =>
    set((s) => ({
      activeBugs: s.activeBugs.map((b) => (b.instanceId === instanceId ? { ...b, x, y } : b)),
    })),

  unlockStage: (stageId) =>
    set((s) => ({
      unlockedStages: s.unlockedStages.includes(stageId)
        ? s.unlockedStages
        : [...s.unlockedStages, stageId],
    })),

  loadFromSave: (unlockedStages, recentNightStages = [], recentDayStages = [], recentEveningStages = [], hasLookedAround = false) =>
    set({ unlockedStages, recentNightStages, recentDayStages, recentEveningStages, hasLookedAround }),

  addDayStage: (stageId) =>
    set((s) => ({ recentDayStages: [...s.recentDayStages, stageId].slice(-2) })),

  addEveningStage: (stageId) =>
    set((s) => ({ recentEveningStages: [...s.recentEveningStages, stageId].slice(-2) })),

  addNightStage: (stageId) =>
    set((s) => ({ recentNightStages: [...s.recentNightStages, stageId].slice(-2) })),

  setLastRunCaptures: (captures) =>
    set({ lastRunCaptures: captures }),
}))
