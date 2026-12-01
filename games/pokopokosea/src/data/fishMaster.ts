import type { Fish } from '../types';

export const FISH_MASTER: Fish[] = [
  {
    id: 'tai', name: 'たい', displayName: 'タイ', image: 'tai.png', emoji: '🐟',
    description: 'あかくて うつくしい おさかな。おめでたい ひに よく たべられるよ。',
  },
  {
    id: 'fugu', name: 'ふぐ', displayName: 'フグ', image: 'fugu.png', emoji: '🐡',
    description: 'きけんな どくを もっているよ。おこると まるく ふくらむよ。',
  },
  {
    id: 'iwashi', name: 'いわし', displayName: 'イワシ', image: 'iwashi.png', emoji: '🐟',
    description: 'たくさんの なかまと むれで およぐよ。にほんの うみで よく みられるよ。',
  },
  {
    id: 'hirame', name: 'ひらめ', displayName: 'ヒラメ', image: 'hirame.png', emoji: '🐠',
    description: 'たいらな からだで すなの なかに かくれるよ。めが からだの かたほうに ついているよ。',
  },
  {
    id: 'aji', name: 'あじ', displayName: 'アジ', image: 'aji.png', emoji: '🐟',
    description: 'あじが よくて にんきの おさかな。にほんの うみで たくさん つれるよ。',
  },
  {
    id: 'saba', name: 'さば', displayName: 'サバ', image: 'saba.png', emoji: '🐟',
    description: 'あおい もようが きれいな おさかな。とても はやく およぐことが できるよ。',
  },
  // ---- ここから レア深海魚（しんかいチャレンジで たまに でる） ----
  {
    id: 'demenigisu', name: 'でめにぎす', displayName: 'デメニギス', image: 'demenigisu.png', rare: true,
    description: 'あたまが すきとおって いる ふしぎな しんかいぎょ。なかの みどりの めで うえを みて、えさを さがすよ。',
  },
  {
    id: 'ryuguunotsukai', name: 'りゅうぐうのつかい', displayName: 'リュウグウノツカイ', image: 'ryuguunotsukai.png', rare: true, shape: 'long',
    description: 'ぎんいろの からだが とても ながい しんかいぎょ。5メートルより ながく なる ことも あるよ。',
  },
  {
    id: 'chouchinankou', name: 'ちょうちんあんこう', displayName: 'チョウチンアンコウ', image: 'chouchinankou.png', rare: true,
    description: 'あたまの ちょうちんを ひからせて、ちかよって きた えさを ぱくっと たべる しんかいぎょ。',
  },
];
