# いきもの かくれんぼ 開発ツール

ゲーム本体は `games/ikimono-kakurenbo/`（ビルド不要の静的ファイル）。ここにはカード生成とテストを置く。

## テスト
```bash
node --test --test-concurrency=1 'tools/ikimono-kakurenbo/test/*.test.mjs'   # 画像認識が重いので1本ずつ
```
Playwright（Chromium）と ffmpeg が必要。カメラは偽の映像（y4m）を流して確認する。

## カードと認識データを作り直す
```bash
python3 -I tools/ikimono-kakurenbo/gen-cards.py /tmp/cards
node tools/ikimono-kakurenbo/compile-targets.mjs /tmp/cards
node --test 'tools/ikimono-kakurenbo/test/cards.test.mjs'   # 6まい とも正しく見分けられるか
```
- `assets/cards/card-N.png`（印刷用）と `assets/targets.mind`（認識データ）ができる
- カードの真ん中は「？」。どの生き物が出るかはゲームごとにランダム（`game.js` の `cast`）
- カードの絵柄を変えたら必ず `targets.mind` も作り直し、上のテストで確認する（真ん中を全カード同じ絵にすると取り違えが起きた）

## 生き物を増やす・入れかえる
1. glb を軽くして置く: `python3 -I tools/ikimono-kakurenbo/optimize-glb.py 元.glb games/ikimono-kakurenbo/assets/models/<id>.glb`
   （テクスチャを 1024px・JPEG に縮小。モデルは y が上・+z が正面であること）
2. `games/ikimono-kakurenbo/src/creatures.js` に足す（`model: { type: 'glb', src: 'assets/models/<id>.glb' }`）
   - three.js で組み立てるなら `src/models.js` の `BUILDERS` に関数を足して `{ type: 'proc', build: '関数名' }`
3. アイコンを作る: `node tools/ikimono-kakurenbo/render-icons.mjs`（`assets/icons/<id>.png`）
4. `node --test 'tools/ikimono-kakurenbo/test/*.test.mjs'`（`game.test.mjs` の種類数も直す）

## 確認用ページ
- `tools/ikimono-kakurenbo/test/fixtures/models.html` … 生き物を斜め上から並べて見る

## 3Dモデルの出どころ
- てんとうむし: 試作品（games/ladybug-ar）から
- かえる・ちょうちょ・かたつむり・ことり・かめ: `src/models.js` で three.js の図形から作成
- あり・らいおん・ペンギン・ティラノサウルス・パンダ: mint.gg の無料3Dモデル（https://mint.gg/free-3d-models）。
  **利用条件・クレジット表記の要否は未確認。本番公開前に確認すること**
