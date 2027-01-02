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
    // 画像構成: 上半分が青空、下半分が草原
    zones: {
      sky:    [{ xMin: 5,  xMax: 92, yMin: 3,  yMax: 40 }],
      tree:   [{ xMin: 5,  xMax: 92, yMin: 35, yMax: 55 }], // 地平線付近（未使用）
      grass:  [{ xMin: 8,  xMax: 92, yMin: 74, yMax: 93 }], // 空や山に浮かないよう、草の上だけ
      ground: [{ xMin: 5,  xMax: 92, yMin: 78, yMax: 90 }], // 未使用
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
    // 画像構成: 上半分が青空、左右に木、中央下が岸に囲まれた池、手前が草地
    zones: {
      sky:   [{ xMin: 8, xMax: 92, yMin: 58, yMax: 82 }], // トンボは flight の高さで飛ぶので、使うのはほかの虫を足したときだけ
      tree:  [{ xMin: 59.5, xMax: 63, yMin: 39, yMax: 47, inPicture: true }], // 右奥の木の葉（スマホでも見える所だけ）
      water: [ // 岸とスイレンの葉を避ける
        { xMin: 36, xMax: 58, yMin: 82, yMax: 88 },
        { xMin: 30, xMax: 66, yMin: 88, yMax: 95 },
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
    // 画像構成: 上部がオレンジ空、左右に木、中央下が草地
    zones: {
      sky:    [{ xMin: 18, xMax: 82, yMin: 3,  yMax: 22 }],
      tree:   [
        { xMin: 6,  xMax: 28, yMin: 60, yMax: 80 }, // 左の木（スマホでは上半分が空になるため、下だけ）
        { xMin: 70, xMax: 94, yMin: 22, yMax: 76 }, // 右の木
      ],
      grass:  [{ xMin: 18, xMax: 78, yMin: 65, yMax: 87 }],
      ground: [{ xMin: 10, xMax: 85, yMin: 80, yMax: 90 }], // 未使用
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
    // 画像構成: 上半分が夕空、右寄りに柿の木、中央を通るあぜ道の両側が稲
    zones: {
      tree: [
        { xMin: 71.2, xMax: 72.6, yMin: 57, yMax: 64, inPicture: true }, // 幹
        { xMin: 68, xMax: 74, yMin: 40, yMax: 51, inPicture: true }, // 太い枝
      ],
      grass: [
        { xMin: 64.5, xMax: 76, yMin: 69.5, yMax: 72, inPicture: true }, // 手前の右の稲
        { xMin: 48.5, xMax: 51.5, yMin: 63, yMax: 65.5, inPicture: true }, // 左の稲
        { xMin: 60, xMax: 69, yMin: 63, yMax: 65, inPicture: true }, // 奥の右の稲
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
    // 画像構成: 上半分が月夜の空、中央を小川が流れ、手前左と向こう岸の右が草地
    zones: {
      sky:    [{ xMin: 8,  xMax: 90, yMin: 3,  yMax: 45 }],
      tree:   [{ xMin: 72, xMax: 96, yMin: 50, yMax: 65 }], // 未使用
      grass:  [ // 川の上を避ける（％は、画面下の表示を除いた範囲に対する値）
        { xMin: 12, xMax: 32, yMin: 94, yMax: 96 }, // 手前の岸
        { xMin: 58, xMax: 86, yMin: 73, yMax: 77 }, // 向こう岸
      ],
      ground: [{ xMin: 5,  xMax: 92, yMin: 82, yMax: 90 }], // 未使用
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
    // 画像構成: 上部が月明かりの空、左右に木、中央下が林道
    zones: {
      sky:    [{ xMin: 8,  xMax: 90, yMin: 3,  yMax: 45 }],
      tree:   [
        { xMin: 4,  xMax: 25, yMin: 50, yMax: 80 }, // 左の木（スマホでは上半分が空になるため、下だけ）
        { xMin: 72, xMax: 96, yMin: 15, yMax: 80 }, // 右の木
      ],
      grass:  [{ xMin: 8,  xMax: 88, yMin: 70, yMax: 88 }],
      ground: [{ xMin: 5,  xMax: 92, yMin: 82, yMax: 90 }], // 未使用
    },
  },
]

export const stageMap = new Map(stageMasters.map((s) => [s.id, s]))
