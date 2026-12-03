import { useRef, useState } from 'react';
import type { Screen, Fish, DifficultyLevel } from '../types';
import { FISH_MASTER } from '../data/fishMaster';
import { SEA_DEVELOPMENT_MASTER } from '../data/seaDevelopmentMaster';
import { DIFFICULTY_MASTER } from '../data/difficultyMaster';
import { storageService } from '../services/storageService';
import { newLettersFor } from '../utils/hiragana';

function pickPreferUndiscovered(candidates: Fish[], discoveredIds: string[]): Fish {
  const undiscovered = candidates.filter(f => !discoveredIds.includes(f.id));
  const pool = undiscovered.length > 0 ? undiscovered : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

// この回数つづけてレアが出なかったら、次は必ずレアにする（運が悪くても出会えるように）
const RARE_PITY_ROUNDS = 3;

/**
 * ふつうの魚から出題。難易度に rareChance があれば、その確率でレア深海魚を出す。
 * missStreak は「レアが出せる難易度で、つづけてレアが出なかった回数」。
 */
function selectTargetFish(discoveredIds: string[], difficulty: DifficultyLevel, missStreak: number): Fish {
  const rareFish = FISH_MASTER.filter(f => f.rare);
  const canRare = rareFish.length > 0 && difficulty.rareChance > 0;
  if (canRare && (missStreak >= RARE_PITY_ROUNDS || Math.random() < difficulty.rareChance)) {
    return pickPreferUndiscovered(rareFish, discoveredIds);
  }
  return pickPreferUndiscovered(FISH_MASTER.filter(f => !f.rare), discoveredIds);
}

export function getCurrentSeaLevel(speciesCount: number) {
  const sorted = [...SEA_DEVELOPMENT_MASTER].sort((a, b) => b.requiredSpecies - a.requiredSpecies);
  return sorted.find(level => speciesCount >= level.requiredSpecies) ?? SEA_DEVELOPMENT_MASTER[0];
}

export function useGameState() {
  const [screen, setScreen] = useState<Screen>('HOME');
  const [discoveredFishIds, setDiscoveredFishIds] = useState<string[]>(
    () => storageService.load().discoveredFishIds,
  );
  const [currentFish, setCurrentFish] = useState<Fish | null>(null);
  const [currentDifficulty, setCurrentDifficulty] = useState<DifficultyLevel>(() => {
    const saved = storageService.load();
    return DIFFICULTY_MASTER.find(d => d.id === saved.lastDifficultyId) ?? DIFFICULTY_MASTER[0];
  });
  const [isNewDiscovery, setIsNewDiscovery] = useState(false);
  const [selectedFish, setSelectedFish] = useState<Fish | null>(null);
  // 図鑑の詳細をどこから開いたか（もどるボタンで元の画面に帰るため）
  const [detailReturn, setDetailReturn] = useState<'HOME' | 'ZUKAN'>('HOME');
  const rareMissStreak = useRef(0);
  // 今回の探検（ホームを出てから戻るまで）で深海魚を捕まえたか。
  // ふつうの魚と一緒に捕まえていても、1匹でも深海魚がいれば true
  const caughtRareThisTrip = useRef(false);
  // ホームの背景を深海にするか（深海魚を捕まえて戻った直後のホームだけ）
  const [homeDeepSea, setHomeDeepSea] = useState(false);
  // いま見つけた魚で、ひらがな図鑑に新しく増えた文字
  const [newLetters, setNewLetters] = useState<string[]>([]);

  const pickFish = (difficulty: DifficultyLevel) => {
    const fish = selectTargetFish(discoveredFishIds, difficulty, rareMissStreak.current);
    if (difficulty.rareChance > 0) {
      rareMissStreak.current = fish.rare ? 0 : rareMissStreak.current + 1;
    }
    return fish;
  };

  const openDifficultySelect = () => {
    setScreen('DIFFICULTY_SELECT');
  };

  const startPlay = (difficulty: DifficultyLevel) => {
    setCurrentDifficulty(difficulty);
    storageService.save({ lastDifficultyId: difficulty.id });
    caughtRareThisTrip.current = false;
    const fish = pickFish(difficulty);
    setCurrentFish(fish);
    setScreen('PLAY');
  };

  const playAgain = () => {
    const fish = pickFish(currentDifficulty);
    setCurrentFish(fish);
    setScreen('PLAY');
  };

  const closeDifficultySelect = () => {
    setScreen('HOME');
  };

  const onFishFound = (fishId: string) => {
    if (FISH_MASTER.find(f => f.id === fishId)?.rare) caughtRareThisTrip.current = true;
    const isNew = !discoveredFishIds.includes(fishId);
    setNewLetters(isNew ? newLettersFor(fishId, discoveredFishIds) : []);
    setIsNewDiscovery(isNew);
    if (isNew) {
      const updated = [...discoveredFishIds, fishId];
      setDiscoveredFishIds(updated);
      storageService.save({ discoveredFishIds: updated });
    }
    setScreen('FOUND');
  };

  /** 探検からホームに戻る。深海魚を捕まえていたら、このときだけ背景を深海にする */
  const returnHomeFromTrip = () => {
    setHomeDeepSea(caughtRareThisTrip.current);
    caughtRareThisTrip.current = false;
    setCurrentFish(null);
    setScreen('HOME');
  };

  const goHome = () => {
    setCurrentFish(null);
    setScreen('HOME');
  };

  const openDetail = (fish: Fish) => {
    setSelectedFish(fish);
    setDetailReturn(screen === 'ZUKAN' ? 'ZUKAN' : 'HOME');
    setScreen('DETAIL');
  };

  const closeDetail = () => {
    setSelectedFish(null);
    setScreen(detailReturn);
  };

  const openZukan = () => {
    setScreen('ZUKAN');
  };

  /** プレイを途中でやめてホームにもどる（その問題は記録しない） */
  const quitPlay = () => {
    returnHomeFromTrip();
  };

  const resetGame = () => {
    storageService.clear();
    setDiscoveredFishIds([]);
    setCurrentDifficulty(DIFFICULTY_MASTER[0]);
    setCurrentFish(null);
    setSelectedFish(null);
    setHomeDeepSea(false);
    setScreen('HOME');
  };

  return {
    screen,
    discoveredFishIds,
    currentFish,
    currentDifficulty,
    isNewDiscovery,
    selectedFish,
    openDifficultySelect,
    startPlay,
    playAgain,
    closeDifficultySelect,
    onFishFound,
    goHome,
    openDetail,
    closeDetail,
    returnHomeFromTrip,
    homeDeepSea,
    newLetters,
    openZukan,
    quitPlay,
    resetGame,
  };
}
