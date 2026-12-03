# いきもの かくれんぼ 開発ツール

ゲーム本体は `games/ikimono-kakurenbo/`（ビルド不要の静的ファイル）。ここにはカード生成とテストを置く。

## テスト
```bash
node --test 'tools/ikimono-kakurenbo/test/*.test.mjs'
```
Playwright（Chromium）と ffmpeg が必要。カメラは偽の映像（y4m）を流して確認する。

## カードと認識データを作り直す
```bash
python3 -I tools/ikimono-kakurenbo/gen-cards.py /tmp/cards games/ikimono-kakurenbo/assets/icons
node tools/ikimono-kakurenbo/compile-targets.mjs /tmp/cards
node --test 'tools/ikimono-kakurenbo/test/cards.test.mjs'   # 6まい とも正しく見分けられるか
```
- `assets/cards/card-N.png`（印刷用）と `assets/targets.mind`（認識データ）、`assets/icons/<id>.svg`（画面用アイコン）ができる
- カードの絵柄を変えたら必ず `targets.mind` も作り直し、上のテストで確認する

## 生き物を増やす・入れかえる
1. `games/ikimono-kakurenbo/src/creatures.js` の一覧を書きかえる（index = カード番号）
   - 3Dモデルを使うなら `model: { type: 'glb', src: 'assets/xxx.glb' }`（glb は `assets/` に置く）
   - three.js で組み立てるなら `src/models.js` の `BUILDERS` に関数を足して `{ type: 'proc', build: '関数名' }`
2. カードを増やす場合は `gen-cards.py` の `CARDS` と `ICONS` に足して、上の手順で作り直す
   （`game.js` の `MAX_CARDS`、`print.html`、`index.html` の 1〜6 ボタンもあわせて直す）

## 確認用ページ
- `tools/ikimono-kakurenbo/test/fixtures/models.html` … 6体を斜め上から並べて見る
