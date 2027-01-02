import type { SpawnEntry, ActiveBug, ZoneArea, BugZone, StageMaster } from '../types';
import { bugMap } from '../data/bugs';
import { toFieldArea } from './pictureZone';
import { pickPosition } from './spawnPosition';
import { clipToView } from './lookAround';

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
const FALLBACK_AREA: ZoneArea = { xMin: 20, xMax: 80, yMin: 30, yMax: 52 };

/** その虫が出てよい範囲（横は背景全体の%、縦は下の表示を除いた高さの%） */
export function bugAreas(bugId: string, { zones }: Pick<StageMaster, 'zones'>): ZoneArea[] {
  const zone: BugZone = bugMap.get(bugId)?.zone ?? 'grass';
  return (zones[zone] ?? [FALLBACK_AREA]).map((a) => toFieldArea(a, window.innerWidth, window.innerHeight));
}

const isFlyer = (bugId: string) => bugMap.get(bugId)?.movement === 'fly';

/** seen を渡すと、その範囲（背景全体の%）の中に出す。飛ぶ虫は、いつも見ている画面のすぐ外から入ってくる */
export function createActiveBug(
  stage: Pick<StageMaster, 'spawnTable' | 'zones'>,
  others: ActiveBug[] = [],
  seen: { from: number; to: number } | null = null,
): ActiveBug {
  const areasOf = (bugId: string) => {
    const all = bugAreas(bugId, stage);
    return seen && !isFlyer(bugId) ? clipToView(all, seen.from, seen.to) : all;
  };
  const table = stage.spawnTable.filter((e) => areasOf(e.bugId).length > 0);
  const bugId = weightedRandom(table.length ? table : stage.spawnTable);
  const areas = areasOf(bugId);
  const { x, y } = pickPosition(areas.length ? areas : bugAreas(bugId, stage), others);
  return {
    instanceId: `${Date.now()}-${Math.random()}`,
    bugId,
    x,
    y,
    spawnedAt: Date.now(),
    state: 'idle',
  };
}
