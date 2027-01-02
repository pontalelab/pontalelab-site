import type { StageMaster } from '../../types'

export const stageMasters: StageMaster[] = [
  {
    id: 'grass_day',
    name: '草原（昼）',
    shortName: '草原',
    timeLabel: '昼',
    timeOfDay: 'day',
    background: 'grass_day',
    bgm: 'grass_day',
    ambientColor: '#87CEEB',
    ambientText: '草がそよぎ、虫の声が聞こえてくる',
    spawnTable: [
      { bugId: 'nanahoshi_tentou', weight: 70 },
      { bugId: 'monshirocho', weight: 70 },
      { bugId: 'syouryou_batta', weight: 70 },
      { bugId: 'ookamakiri', weight: 70 },
      { bugId: 'kiageha', weight: 70 },
      { bugId: 'oniyanma', weight: 8 },
    ],
    // 絵の中の位置：上半分が青空、下半分が草原。左のはしに木、右に岩
    zones: {
      grass: [{ xMin: 4, xMax: 96, yMin: 57, yMax: 70 }], // 空や山に浮かないよう、草の上だけ
    },
  },
  {
    id: 'pond_day',
    name: '池（昼）',
    shortName: '池',
    timeLabel: '昼',
    timeOfDay: 'day',
    background: 'pond_day',
    bgm: 'grass_day',
    ambientColor: '#87CEEB',
    ambientText: '水面がきらきら光り、小さな波の輪が広がっている',
    spawnTable: [
      { bugId: 'shiokara_tonbo', weight: 20 },
      { bugId: 'amenbo', weight: 20 },
      { bugId: 'gin_yanma', weight: 20 },
      { bugId: 'chou_tonbo', weight: 4 },
      { bugId: 'aosuji_ageha', weight: 20 },
      { bugId: 'tamamushi', weight: 1.8 },
    ],
    // 絵の中の位置：左右に木、中央に岸で囲まれた池、手前が草地。トンボは flight の高さで飛ぶ
    zones: {
      tree: [ // 木の葉のしげった所
        { xMin: 4, xMax: 17, yMin: 17, yMax: 34 },
        { xMin: 59.5, xMax: 63, yMin: 39, yMax: 47 },
        { xMin: 70, xMax: 77, yMin: 29, yMax: 42 },
        { xMin: 84, xMax: 96, yMin: 19, yMax: 38 },
      ],
      water: [ // 岸とスイレンの葉を避ける
        { xMin: 34, xMax: 70, yMin: 61.5, yMax: 65 },
        { xMin: 22, xMax: 80, yMin: 65.5, yMax: 70 },
      ],
    },
  },
  {
    id: 'forest_evening',
    name: '雑木林（夕方）',
    shortName: '雑木林',
    timeLabel: '夕方',
    timeOfDay: 'evening',
    background: 'forest_evening',
    bgm: 'forest_evening',
    ambientColor: '#FF7043',
    ambientText: '木々の間から、橙色の光が差し込んでいる',
    spawnTable: [
      { bugId: 'kabutomushi', weight: 20 },
      { bugId: 'nokogiri_kuwagata', weight: 20 },
      { bugId: 'higurashi', weight: 20 },
      { bugId: 'aburazemi', weight: 20 },
      { bugId: 'haguro_tonbo', weight: 20 },
      { bugId: 'oniyanma', weight: 4 },
      { bugId: 'oomurasaki', weight: 4 },
    ],
    // 絵の中の位置：上の中央が夕空、左右に太い木、下が草地
    zones: {
      tree: [
        { xMin: 3.5, xMax: 7, yMin: 22, yMax: 55 }, // 左の太い幹
        { xMin: 10, xMax: 25, yMin: 25, yMax: 44 }, // 左の葉
        { xMin: 45, xMax: 60, yMin: 28, yMax: 50 }, // まんなかの木
        { xMin: 61, xMax: 78, yMin: 15, yMax: 50 }, // 右寄りの木
        { xMin: 83, xMax: 87, yMin: 30, yMax: 57 }, // 右の太い幹
      ],
    },
  },
  {
    id: 'rice_evening',
    name: '田んぼ（夕方）',
    shortName: '田んぼ',
    timeLabel: '夕方',
    timeOfDay: 'evening',
    background: 'rice_evening',
    focusX: 0.66, // スマホでも、あぜ道と柿の木の両方が見えるように
    bgm: 'forest_evening',
    ambientColor: '#FF7043',
    ambientText: '夕焼けの中で、金色の稲がさらさらとゆれている',
    spawnTable: [
      { bugId: 'aki_akane', weight: 20 },
      { bugId: 'kobane_inago', weight: 20 },
      { bugId: 'tsukutsuku_boushi', weight: 20 },
      { bugId: 'usubaki_tonbo', weight: 20 },
    ],
    // 絵の中の位置：上半分が夕空、右寄りに柿の木、中央を通るあぜ道の両側が稲
    zones: {
      tree: [
        { xMin: 71.2, xMax: 72.6, yMin: 57, yMax: 64 }, // 幹
        { xMin: 68, xMax: 74, yMin: 40, yMax: 51 }, // 太い枝
      ],
      grass: [
        { xMin: 4, xMax: 40, yMin: 69, yMax: 71.5 }, // 手前の左の稲
        { xMin: 64.5, xMax: 96, yMin: 69.5, yMax: 72 }, // 手前の右の稲
        { xMin: 30, xMax: 51.5, yMin: 62.5, yMax: 65.5 }, // 奥の左の稲
        { xMin: 60, xMax: 69, yMin: 63, yMax: 65 }, // 奥の右の稲
      ],
    },
  },
  {
    id: 'night_field', // 既存の記録と合わせるため、内部の名前は変えない
    name: '水辺（夜）',
    shortName: '水辺',
    timeLabel: '夜',
    timeOfDay: 'night',
    background: 'waterside_night',
    bgm: 'night_field',
    ambientColor: '#1A237E',
    ambientText: '水の音と、かすかな光が揺れている',
    spawnTable: [
      { bugId: 'genji_botaru', weight: 20 },
      { bugId: 'enma_korogi', weight: 20 },
      { bugId: 'suzumushi', weight: 20 },
      { bugId: 'kutsuwamushi', weight: 20 },
    ],
    // 絵の中の位置：上半分が月夜の空、中央から右下へ小川が流れ、両側が草地
    zones: {
      sky: [{ xMin: 6, xMax: 94, yMin: 8, yMax: 44 }],
      grass: [ // 川の上を避ける
        { xMin: 20, xMax: 34, yMin: 62, yMax: 66 }, // 左の岸
        { xMin: 19, xMax: 44, yMin: 68.5, yMax: 71 }, // 手前の岸
        { xMin: 51, xMax: 64, yMin: 55, yMax: 58 }, // 向こう岸
        { xMin: 68, xMax: 94, yMin: 56, yMax: 61 }, // 右の向こう岸
      ],
    },
  },
  {
    id: 'forest_night',
    name: '雑木林（夜）',
    shortName: '雑木林',
    timeLabel: '夜',
    timeOfDay: 'night',
    background: 'night_field',
    bgm: 'night_field',
    ambientColor: '#1A237E',
    ambientText: '月明かりの林で、樹液のにおいがしてくる',
    spawnTable: [
      { bugId: 'kabutomushi', weight: 20 },
      { bugId: 'nokogiri_kuwagata', weight: 20 },
      { bugId: 'kokuwagata', weight: 20 },
      { bugId: 'miyama_kuwagata', weight: 20 },
      { bugId: 'oomizuao', weight: 20 },
      { bugId: 'ookuwagata', weight: 1.8 },
    ],
    // 絵の中の位置：上の中央が月の出た空、左右に太い木、中央下が林道
    zones: {
      tree: [
        { xMin: 7, xMax: 11, yMin: 20, yMax: 56 }, // 左の太い幹
        { xMin: 15, xMax: 27, yMin: 23, yMax: 42 }, // 左の葉
        { xMin: 45, xMax: 60, yMin: 20, yMax: 46 }, // まんなかの木
        { xMin: 61, xMax: 78, yMin: 15, yMax: 54 }, // 右寄りの木
        { xMin: 80, xMax: 84, yMin: 24, yMax: 58 }, // 右の太い幹
      ],
    },
  },
]

export const stageMap = new Map(stageMasters.map((s) => [s.id, s]))
