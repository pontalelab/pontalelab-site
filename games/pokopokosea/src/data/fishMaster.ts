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
  {
    id: 'maguro', name: 'まぐろ', displayName: 'マグロ', image: 'maguro.png',
    description: 'からだが おおきくて、とても はやく およぐ さかな。ねている ときも およぎ つづけるよ。',
  },
  {
    id: 'sake', name: 'さけ', displayName: 'サケ', image: 'sake.png',
    description: 'かわで うまれて うみで おおきく なり、また うまれた かわに かえって くるよ。',
  },
  {
    id: 'buri', name: 'ぶり', displayName: 'ブリ', image: 'buri.png',
    description: 'おおきく なるに つれて なまえが かわる「しゅっせうお」だよ。',
  },
  {
    id: 'katsuo', name: 'かつお', displayName: 'カツオ', image: 'katsuo.png',
    description: 'おなかに しまもようが ある さかな。かつおぶしの もとに なるよ。',
  },
  {
    id: 'sanma', name: 'さんま', displayName: 'サンマ', image: 'sanma.png', shape: 'long',
    description: 'ほそながくて ぎんいろの さかな。あきに おいしく なるよ。',
  },
  {
    id: 'tachiuo', name: 'たちうお', displayName: 'タチウオ', image: 'tachiuo.png', shape: 'long',
    description: 'かたなの ように ほそながくて ぎんいろ。あたまを うえに して、たって およぐよ。',
  },
  {
    id: 'kawahagi', name: 'かわはぎ', displayName: 'カワハギ', image: 'kawahagi.png',
    description: 'かわを はいで たべる ことから、この なまえに なったよ。あたまに つのが あるよ。',
  },
  {
    id: 'houbou', name: 'ほうぼう', displayName: 'ホウボウ', image: 'houbou.png',
    description: 'あおい むなびれを ひろげて、あしの ような ゆびで うみの そこを あるくよ。',
  },
  {
    id: 'tobiuo', name: 'とびうお', displayName: 'トビウオ', image: 'tobiuo.png',
    description: 'おおきな むなびれを つばさの ように ひろげて、うみの うえを とぶよ。',
  },
  {
    id: 'karei', name: 'かれい', displayName: 'カレイ', image: 'karei.png',
    description: 'ひらめに にて いるけれど、めが からだの みぎがわに ついて いるよ。',
  },
  {
    id: 'manbou', name: 'まんぼう', displayName: 'マンボウ', image: 'manbou.png',
    description: 'まるくて ひらたい おおきな さかな。うみの うえで よこに なって、ひなたぼっこ するよ。',
  },
  {
    id: 'jinbeezame', name: 'じんべえざめ', displayName: 'ジンベエザメ', image: 'jinbeezame.png', shape: 'long',
    description: 'せかいで いちばん おおきな さかな。ちいさな プランクトンを たべる、やさしい サメだよ。',
  },
  {
    id: 'shiirakansu', name: 'しーらかんす', displayName: 'シーラカンス', image: 'shiirakansu.png',
    description: 'おおむかしから すがたが ほとんど かわらない「いきた かせき」と よばれる さかな。',
  },
  {
    id: 'naporeon', name: 'なぽれおんふぃっしゅ', displayName: 'ナポレオンフィッシュ', image: 'naporeon.png',
    description: 'おでこが こぶの ように もりあがった、おおきくて のんびりした さかな。',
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
