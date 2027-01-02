import type { SpawnEntry, ActiveBug, ZoneArea, BugZone, StageMaster } from '../types';
import { bugMap } from '../data/bugs';
import { toScreenArea } from './pictureZone';
import { pickPosition } from './spawnPosition';

function weightedRandom(table: SpawnEntry[]): string {
  const total = table.reduce((sum, e) => sum + e.weight, 0);
  let r = Math.random() * total;
  for (const entry of table) {
    r -= entry.weight;
    if (r <= 0) return entry.bugId;
  }
  return table[table.length - 1].bugId;
}

/** 出る範囲の書き忘れがあっても、画面の中ほどに出して止まらないようにする */
const FALLBACK_AREA: ZoneArea = { xMin: 20, xMax: 80, yMin: 40, yMax: 70 };

/** その虫が出てよい範囲（画面の%） */
export function bugAreas(bugId: string, { zones, focusX }: Pick<StageMaster, 'zones' | 'focusX'>): ZoneArea[] {
  const zone: BugZone = bugMap.get(bugId)?.zone ?? 'grass';
  return (zones[zone] ?? [FALLBACK_AREA]).map((a) => toScreenArea(a, window.innerWidth, window.innerHeight, focusX));
}

export function createActiveBug(
  stage: Pick<StageMaster, 'spawnTable' | 'zones' | 'focusX'>,
  others: ActiveBug[] = [],
): ActiveBug {
  const bugId = weightedRandom(stage.spawnTable);
  const { x, y } = pickPosition(bugAreas(bugId, stage), others);
  return {
    instanceId: `${Date.now()}-${Math.random()}`,
    bugId,
    x,
    y,
    spawnedAt: Date.now(),
    state: 'idle',
  };
}

export const SPAWN_INTERVAL_MS = 9000;
export const DESPAWN_AFTER_MS = 12000;
export const MAX_ACTIVE_BUGS = 6;
