export type Screen = 'HOME' | 'PLAY' | 'FOUND' | 'DETAIL' | 'DIFFICULTY_SELECT' | 'ZUKAN';

export interface Fish {
  id: string;
  name: string;          // ひらがな（問題生成・表示用）
  displayName: string;   // カタカナ（図鑑表示用）
  image: string;         // 画像ファイル名
  emoji?: string;        // MVPプレースホルダー
  description?: string;  // 図鑑説明文
  rare?: boolean;
  shape?: 'long';        // からだが細長い魚。丸いまどの中では大きめ・ななめに表示する        // レア深海魚（しんかいチャレンジで一定確率でだけ出る）
}

export interface SeaDevelopmentLevel {
  level: number;
  requiredSpecies: number;
  background: 'sand' | 'seaweed' | 'coral';
}

export type HintMode = 'all' | 'first' | 'none';
export type SeaTheme = 'shallow' | 'reef' | 'deep';

export interface DifficultyLevel {
  id: number;
  name: string;
  targetAge: string;
  emoji: string;
  dummyMin: number;
  dummyMax: number;
  /** 名前スロットに出す薄い文字ヒント。all=全部 / first=最初の1文字 / none=なし */
  hint: HintMode;
  /** プレイ画面の海の見た目 */
  theme: SeaTheme;
  /** 1問ごとにレア深海魚が出る確率（0〜1）。0なら出ない */
  rareChance: number;
  /** ダミーのうち、名前の文字と形が似ている文字（め／ぬ など）を入れる数 */
  similarDummies: number;
  rareThreshold: number;
  rarityWeights: Record<string, number>;
}

export interface SaveData {
  discoveredFishIds: string[];
  lastDifficultyId?: number;
}

export interface BubbleLetter {
  id: string;
  letter: string;
  index: number;   // 魚名内の位置（0始まり）。正しいタップ順の判定に使用
  selected: boolean;
}
