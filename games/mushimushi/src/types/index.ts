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

export type BugZone = 'sky' | 'tree' | 'grass' | 'ground' | 'water'

/** 範囲（%）。背景の絵に対する値なので、画面の形が変わっても、見回しても、同じ物の上に出る */
export type ZoneArea = { xMin: number; xMax: number; yMin: number; yMax: number }

export type BugMovement = 'stationary' | 'sway' | 'wander' | 'fly'

export type BugMaster = {
  id: string
  name: string
  rarity: Rarity
  sprite: string
  description: string
  stages: string[]
  zone: BugZone
  movement: BugMovement
  /** movement が fly の虫の飛び方。高さは 0＝画面の上、1＝下の表示のすぐ上。noseUp は絵の中で頭が上を向いている角度（度） */
  flight?: { yMin: number; yMax: number; noseUp: number; style?: 'glide' | 'flutter'; fast?: boolean }
  /** 羽ばたきで絵をちぢめる向き。side＝上から見た絵の左右の羽、up＝横から見た絵の立てた羽 */
  flap?: 'side' | 'up'
  /** フィールドでの表示倍率（省略時は1） */
  fieldScale?: number
  /** 背景にまぎれやすい虫に、細く濃いふちどりを足す（草の虫には自動で付く） */
  outline?: boolean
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
  /** 絵の左右が切れるとき、最初にどこを見せるか（0＝左端、1＝右端。省略時はまんなか） */
  focusX?: number
  bgm: string
  ambientColor: string
  ambientText: string
  spawnTable: SpawnEntry[]
  /** 虫が出る範囲。そのステージの虫が使う場所だけ書く */
  zones: Partial<Record<BugZone, ZoneArea[]>>
}

export type SaveData = {
  version: number
  discoveredBugs: string[]
  capturedCounts: Record<string, number>
  unlockedStages: string[]
  /** 直近の夜ステージ（新しいものが後ろ、最大2件）。古い記録には無い */
  recentNightStages?: string[]
  /** 直近の昼ステージ（同上） */
  recentDayStages?: string[]
  recentEveningStages?: string[]
  /** 見回したことがあるか（あれば、なぞる合図を出さない） */
  hasLookedAround?: boolean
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
  /** 一度よけた虫。次は必ずつかまる */
  escaped?: boolean
}
