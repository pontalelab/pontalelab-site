import { FISH_MASTER } from '../data/fishMaster';

// ひらがな図鑑の表。'' はあき（や行・わ行の空きマス）
export const GOJUON: string[][] = [
  ['あ', 'い', 'う', 'え', 'お'],
  ['か', 'き', 'く', 'け', 'こ'],
  ['さ', 'し', 'す', 'せ', 'そ'],
  ['た', 'ち', 'つ', 'て', 'と'],
  ['な', 'に', 'ぬ', 'ね', 'の'],
  ['は', 'ひ', 'ふ', 'へ', 'ほ'],
  ['ま', 'み', 'む', 'め', 'も'],
  ['や', '', 'ゆ', '', 'よ'],
  ['ら', 'り', 'る', 'れ', 'ろ'],
  ['わ', '', '', '', 'を'],
  ['ん', '', '', '', ''],
];

export const DAKUTEN_TABLE: string[][] = [
  ['が', 'ぎ', 'ぐ', 'げ', 'ご'],
  ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'],
  ['だ', 'ぢ', 'づ', 'で', 'ど'],
  ['ば', 'び', 'ぶ', 'べ', 'ぼ'],
  ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'],
];

export const SMALL_TABLE: string[][] = [
  ['ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ'],
  ['ゃ', '', 'ゅ', '', 'ょ'],
  ['っ', '', '', '', ''],
];

// 表にある文字だけを数える（「ー」のような記号は ひらがな図鑑には入れない）
const TABLE_LETTERS = new Set([...GOJUON, ...DAKUTEN_TABLE, ...SMALL_TABLE].flat().filter(Boolean));

/** 魚の名前に出てくる文字の集合 */
export function lettersOf(fishIds: string[]): Set<string> {
  const set = new Set<string>();
  for (const f of FISH_MASTER) {
    if (fishIds.includes(f.id)) f.name.split('').forEach(c => { if (TABLE_LETTERS.has(c)) set.add(c); });
  }
  return set;
}

/** いまの魚で集められる文字（どの魚の名前にも出てこない文字は、まだ集められない） */
export const OBTAINABLE_LETTERS: Set<string> = lettersOf(FISH_MASTER.map(f => f.id));

/** before の状態から fishId を見つけたとき、新しく集まる文字 */
export function newLettersFor(fishId: string, before: string[]): string[] {
  const had = lettersOf(before);
  const fish = FISH_MASTER.find(f => f.id === fishId);
  if (!fish) return [];
  return [...new Set(fish.name.split(''))].filter(c => TABLE_LETTERS.has(c) && !had.has(c));
}
