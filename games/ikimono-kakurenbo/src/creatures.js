// 出てくる生き物の一覧。index = カード番号（card-1 → 0）。
// 生き物を差し替えるときは model に {type:'glb', src:'assets/xxx.glb'} を書く。
export const CREATURES = Object.freeze([
  { id: 'ladybug', name: 'てんとうむし', color: '#ff3d4f', model: { type: 'glb', src: 'assets/ladybug.glb' },
    fact: 'てんとうむしは アブラムシを たべてくれる はたけの みかた だよ' },
  { id: 'frog', name: 'かえる', color: '#5fd068', model: { type: 'proc', build: 'frog' },
    fact: 'かえるは ひふからも いきを しているんだって' },
  { id: 'butterfly', name: 'ちょうちょ', color: '#ffb02e', model: { type: 'proc', build: 'butterfly' },
    fact: 'ちょうちょは あしで あじを かんじるんだよ' },
  { id: 'snail', name: 'かたつむり', color: '#b68a5c', model: { type: 'proc', build: 'snail' },
    fact: 'かたつむりの めは ながい つのの さきに あるよ' },
  { id: 'bird', name: 'ことり', color: '#4fb3ff', model: { type: 'proc', build: 'bird' },
    fact: 'ことりの ほねは なかが からっぽで とても かるいんだよ' },
  { id: 'turtle', name: 'かめ', color: '#3fae8a', model: { type: 'proc', build: 'turtle' },
    fact: 'かめの こうらは せなかの ほねと くっついていて ぬげないんだよ' },
]);
