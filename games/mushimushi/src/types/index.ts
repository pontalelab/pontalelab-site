export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export type TimeOfDay = 'day' | 'evening' | 'night'

export type GamePhase =
  | 'idle'
  | 'stage-loading'
  | 'exploring'
  | 'capture-result'
  | 'stage-clear'
  | 'next-stage'
  | 'run-finished'

export type BugZone = 'sky' | 'tree' | 'grass' | 'ground'

export type ZoneArea = { xMin: number; xMax: number; yMin: number; yMax: number }

export type BugMovement = 'stationary' | 'sway' | 'wander'

export type BugMaster = {
  id: string
  name: string
  rarity: Rarity
  sprite: string
  description: string
  stages: string[]
  zone: BugZone
  movement: BugMovement
  /** フィールドでの表示倍率（省略時は1） */
  fieldScale?: number
}

export type SpawnEntry = {
  bugId: string
  weight: number
}

export type StageMaster = {
  id: string
  name: string
  shortName: string
  timeLabel: string
  timeOfDay: TimeOfDay
  background: string
  bgm: string
  ambientColor: string
  ambientText: string
  spawnTable: SpawnEntry[]
  zones: Record<BugZone, ZoneArea[]>
}

export type SaveData = {
  version: number
  discoveredBugs: string[]
  capturedCounts: Record<string, number>
  unlockedStages: string[]
  /** 直近の夜ステージ（新しいものが後ろ、最大2件）。古い記録には無い */
  recentNightStages?: string[]
  settings: SettingsData
}

export type SettingsData = {
  soundEnabled: boolean
  volume: number
}

export type ActiveBug = {
  instanceId: string
  bugId: string
  x: number
  y: number
  spawnedAt: number
  state: 'idle' | 'captured' | 'despawning'
}
