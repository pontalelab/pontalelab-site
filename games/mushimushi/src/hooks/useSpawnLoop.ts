import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';
import { bugMap } from '../data/bugs';
import { stageMap } from '../data/stages';
import { createActiveBug } from '../systems/spawnSystem';
import { checkPace, isTimeUp, startPace } from '../systems/spawnPace';
import { lookView } from '../systems/lookView';

const TICK_MS = 250;
/** 見えている所に出すときの、画面のはしからの余裕（px） */
const EDGE_PX = 40;

/** isVisible は、その虫が今の画面に見えているか */
export function useSpawnLoop(isVisible: (instanceId: string) => boolean) {
  const currentStageId = useGameStore((s) => s.currentStageId);
  const activeBugs = useGameStore((s) => s.activeBugs);
  const isVisibleRef = useRef(isVisible);

  useEffect(() => { isVisibleRef.current = isVisible; });

  useEffect(() => {
    const stage = stageMap.get(currentStageId);
    if (!stage) return;
    const { addActiveBug, despawnBug } = useGameStore.getState();
    let pace = startPace(Date.now());
    /** 画面に入ってからの時間を数えるため */
    const seenSince = new Map<string, number>();

    const timer = setInterval(() => {
      const now = Date.now();
      const idle = useGameStore.getState().activeBugs.filter((b) => b.state === 'idle');
      const visible = idle.filter((b) => isVisibleRef.current(b.instanceId));
      const ids = new Set(visible.map((b) => b.instanceId));
      for (const id of seenSince.keys()) if (!ids.has(id)) seenSince.delete(id);
      for (const id of ids) if (!seenSince.has(id)) seenSince.set(id, now);

      for (const bug of idle) {
        // 飛ぶ虫は、飛び終わったときに自分で消える（BugSprite）
        if (bugMap.get(bug.bugId)?.movement === 'fly') continue;
        if (isTimeUp(now, bug.spawnedAt, seenSince.get(bug.instanceId) ?? null)) despawnBug(bug.instanceId);
      }

      const { x, viewW, worldW } = lookView.get();
      const next = checkPace(pace, now, idle.length, visible.length, worldW / viewW);
      pace = next.pace;
      if (!next.spawn) return;
      const seen = next.spawn === 'inView'
        ? { from: ((x + EDGE_PX) / worldW) * 100, to: ((x + viewW - EDGE_PX) / worldW) * 100 }
        : null;
      addActiveBug(createActiveBug(stage, idle, seen));
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [currentStageId]);

  return activeBugs;
}
