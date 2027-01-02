import {
  DESPAWN_AFTER_MS, EMPTY_VIEW_MS, FIRST_SPAWN_MS, MAX_ACTIVE_BUGS, MAX_ACTIVE_BUGS_EMPTY, MIN_SEEN_MS, SPAWN_INTERVAL_MS,
} from '../constants/look.ts'

/** 虫を出す調子。見回せる広さ（画面何個ぶんか）に合わせて間隔を短くする */
export type Pace = { nextAt: number; lastSeenAt: number; first: boolean }

export const startPace = (now: number): Pace => ({ nextAt: now + FIRST_SPAWN_MS, lastSeenAt: now, first: true })

/** 今、虫を出すか。出すなら、見えている所に出すべきか */
export function checkPace(pace: Pace, now: number, alive: number, visible: number, screens: number): { pace: Pace; spawn: 'anywhere' | 'inView' | null } {
  const lastSeenAt = visible > 0 ? now : pace.lastSeenAt
  // 見回せる画面で、見えている所に虫がいなければ、次の順番を待たずに出す
  const empty = screens > 1.05 && visible === 0 && now - lastSeenAt >= EMPTY_VIEW_MS
  const limit = empty ? MAX_ACTIVE_BUGS_EMPTY : MAX_ACTIVE_BUGS
  if ((now < pace.nextAt && !empty) || alive >= limit) return { pace: { ...pace, lastSeenAt }, spawn: null }
  const inView = pace.first || empty
  return {
    // 見えている所に出したら、入ってくるのを待つ間に続けて出さない
    pace: { nextAt: now + SPAWN_INTERVAL_MS / screens, lastSeenAt: inView ? now : lastSeenAt, first: false },
    spawn: inView ? 'inView' : 'anywhere',
  }
}

/** とまっている虫などが、消える時か。見つけたばかりの虫は残す */
export function isTimeUp(now: number, spawnedAt: number, seenSince: number | null): boolean {
  return now - spawnedAt > DESPAWN_AFTER_MS && (seenSince === null || now - seenSince > MIN_SEEN_MS)
}
