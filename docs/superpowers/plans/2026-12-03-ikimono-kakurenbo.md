# いきもの かくれんぼ 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 印刷カードを部屋に隠し、子供がスマホの虫眼鏡でカードを見つけると 生き物が飛び出す、iPhone/Android共通のブラウザゲームを `games/ikimono-kakurenbo/` に作る。

**Architecture:** ビルド不要の静的サイト（素の ES Modules）。画像認識は MindAR（image tracking）＋ three.js を `lib/` に同梱して配信。ゲームの状態管理（`game.js`）は DOM に依存しない純粋関数にして node で単体テスト、画面と認識は Playwright＋偽カメラ映像（y4m）で E2E テストする。カード画像と認識データ（`.mind`）は `tools/ikimono-kakurenbo/` のスクリプトで生成してコミットする。

**Tech Stack:** mind-ar 1.2.5 (MIT) / three 0.160.0 (MIT、MindAR が `sRGBEncoding` を使うため r162 以降は不可) / node:test / Playwright（プリインストール済み Chromium）/ ffmpeg / Python3（カード SVG 生成）

**Spec:** `docs/superpowers/specs/2026-12-03-ikimono-kakurenbo-design.md`

## Global Constraints

- iPhone Safari と Android Chrome の両方で同じ遊び方で動くこと（WebXR・8th Wall は使わない）
- 外部 CDN を実行時に使わない。ライブラリ・フォント以外の全ファイルを同梱（Google Fonts は試作品同様 CDN 可。落ちてもフォールバックで表示が崩れないこと）
- 文言はひらがな中心（幼児〜小学校低学年）。まめちしきは事実に誤りがないこと
- 見た目は試作品 `games/ladybug-ar/index.html` のトーン（空・丘の背景、太いフチ文字、押し込める立体ボタン、M PLUS Rounded 1c）を引き継ぐ。手作り感を出さない
- `games/index.html` にはリンクしない
- カード 6 枚、隠す数は 1〜6 を選択（初期値 6）
- カメラ起動は必ずボタンタップから（iOS の制約）

## Review Focus

1. **カメラ許可を拒否／カメラが無い（PC）**：落ちずに案内画面（iPhone/Android 別の手順、「もういちど」ボタン）を出す → Task 6 のテストで固定
2. **同じカードを何度も映す・映したり外したりを繰り返す**：数が減るのは最初の 1 回だけ、2 回目以降は「もう みつけたよ」 → Task 2・Task 6 のテストで固定
3. **隠した数より多くカードを見つける**（家に前回のカードが残っている等）：選んだ数に達した時点でクリア、その後の検出は無視 → Task 2 のテストで固定
4. **途中でアプリ切替・画面ロック**（iOS はカメラが止まる）：戻ったら自動でカメラを再開し、見つけた数は保持 → Task 6 のテストで固定（`visibilitychange` を発火させて再開を確認）
5. **ライブラリ・モデルの読み込み失敗や遅い回線**：ローディング演出、20 秒で「つながりを たしかめてね」＋再試行 → Task 6 のテストで固定（`lib/` へのリクエストを中断させる）

---

## ファイル構成

```
games/ikimono-kakurenbo/
  index.html          画面のマークアップ（タイトル/準備/さがす/みつけた演出/クリア/エラー）
  style.css           全画面のスタイル
  print.html          A4 印刷用カードページ（自己完結の <style> を含む）
  src/main.js         画面遷移と各モジュールの配線
  src/game.js         ゲーム状態（純粋関数）
  src/creatures.js         6 匹のデータ（名前・色相・まめちしき）
  src/ar.js           MindAR＋three のラッパー（起動/停止/検出通知/生き物の飛び出し演出）
  src/sfx.js          WebAudio 効果音（試作品の sfx を移植）
  assets/ladybug.glb  試作品から複製
  assets/cards/card-1.png … card-6.png   カード画像（800×800）
  assets/targets.mind 6 枚分の認識データ
  lib/                同梱ライブラリ（下記 Task 1）
  lib/LICENSES.md     同梱物のライセンス表記
tools/ikimono-kakurenbo/
  gen-cards.py        カード SVG/PNG 生成
  compile-targets.mjs targets.mind 生成（Playwright で MindAR Compiler を実行）
  test/helpers.mjs    静的サーバー起動・偽カメラ y4m 生成・ブラウザ起動
  test/game.test.mjs  game.js / creatures.js 単体テスト
  test/cards.test.mjs 6 枚それぞれが正しい番号で認識される
  test/flow.test.mjs  画面フロー E2E
  README.md           生成・テスト手順
scripts/build-preview.sh  （変更なし想定。.mind は Cloudflare 既定の MIME で可）
```

`tools/` はテスト環境ビルドでも本番でも配信されない（`build-preview.sh` が除外済み・GitHub Pages では見えるが無害）。

テスト実行コマンド（全タスク共通）: `node --test tools/ikimono-kakurenbo/test/`

---

### Task 1: ライブラリ同梱と土台

**Files:**
- Create: `games/ikimono-kakurenbo/lib/`（`mindar-image-three.prod.js`, `mindar-image.prod.js`, `controller-mGt1s8dJ.js`, `ui-fBadYuor.js`, `three.module.js`, `addons/renderers/CSS3DRenderer.js`, `addons/loaders/GLTFLoader.js`, `addons/utils/BufferGeometryUtils.js`）
- Create: `games/ikimono-kakurenbo/lib/LICENSES.md`
- Create: `games/ikimono-kakurenbo/assets/ladybug.glb`（`games/ladybug-ar/ladybug.glb` を複製）
- Create: `tools/ikimono-kakurenbo/test/helpers.mjs`, `tools/ikimono-kakurenbo/README.md`

**Interfaces:**
- Produces（helpers.mjs）:
  - `startServer(root: string): Promise<{url: string, close(): Promise<void>}>` — `node:http` の静的サーバー。テストでは常にリポジトリ直下を root にし、ゲームは `/games/ikimono-kakurenbo/`、テスト用ページは `/tools/ikimono-kakurenbo/test/fixtures/` で開く（ポート 0、`.mind`→`application/octet-stream`、`.glb`→`model/gltf-binary`、`.js/.mjs`→`text/javascript`）
  - `makeCamVideo(frames: Array<{png: string|null, seconds: number}>, out: string): string` — ffmpeg で 640×480・15fps・yuv420p の y4m を作る。`png` を 340×340 に縮小し背景 `#8a7a66` 中央に置く。`null` は背景のみ
  - `launch({camVideo?: string, denyCamera?: boolean}): Promise<Browser>` — Chromium を `--use-fake-device-for-media-stream --use-file-for-fake-video-capture=<y4m> --use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` で起動。`denyCamera` 以外は `--use-fake-ui-for-media-stream` を付ける
- index.html の import map（以降の全タスクが前提）: `{"three":"./lib/three.module.js","three/addons/":"./lib/addons/"}`

- [ ] **Step 1:** `npm pack mind-ar@1.2.5 three@0.160.0` をスクラッチで展開し、上記ファイルを `lib/` に配置（mind-ar の `dist/` から 4 ファイル、three の `build/three.module.js` と `examples/jsm/` から 3 ファイル）。`GLTFLoader.js` の `../utils/BufferGeometryUtils.js` 参照が解決する配置であること
- [ ] **Step 2:** `LICENSES.md` に mind-ar（MIT, © HiuKim Yuen）と three.js（MIT, © three.js authors）の全文を記載
- [ ] **Step 3:** helpers.mjs を実装し、`test/smoke.test.mjs` で「`lib/mindar-image.prod.js` を読み込んだページで `window.MINDAR.IMAGE.Compiler` が関数」「`three.module.js` の `REVISION === '160'`」を確認
- [ ] **Step 4:** `node --test tools/ikimono-kakurenbo/test/` → PASS
- [ ] **Step 5:** Commit `いきものかくれんぼ: ライブラリ同梱とテスト土台`

---

### Task 2: ゲーム状態と生き物データ

**Files:**
- Create: `games/ikimono-kakurenbo/src/game.js`, `games/ikimono-kakurenbo/src/creatures.js`
- Test: `tools/ikimono-kakurenbo/test/game.test.mjs`

**Interfaces:**
- Produces（creatures.js）: `export const CREATURES: ReadonlyArray<{id: string, name: string, model: {type:'glb', src: string}|{type:'proc', build: string}, fact: string}>`（長さ 6。index = カード番号 0〜5）
- Produces（game.js）:
  - `createGame(total: number): GameState` — total は 1〜6 に丸める（範囲外・非数は 6）
  - `markFound(state: GameState, cardIndex: number): {state: GameState, event: 'new'|'dup'|'ignored', remaining: number, cleared: boolean}` — 元の state は変更しない
  - `GameState = {total: number, found: number[] /*見つけた順のカード番号*/, cleared: boolean}`

**生き物データ（ユーザー決定「生き物全般」＋Claude の判断）:** 6 種 = `ladybug てんとうむし / frog かえる / butterfly ちょうちょ / snail かたつむり / bird ことり / turtle かめ`。`model` は `{type:'glb', src:'assets/ladybug.glb'}` か `{type:'proc', build:'frog'}`（Task 5 の `src/models.js` の組み立て関数名）。まめちしきは各 1 つ、事実確認済みの内容にする。

- [ ] **Step 1: 失敗するテストを書く**

```js
test('total は 1〜6 に丸める', () => {
  assert.equal(createGame(0).total, 6); assert.equal(createGame(9).total, 6);
  assert.equal(createGame('x').total, 6); assert.equal(createGame(3).total, 3);
});
test('新しいカードで残りが減る', () => {
  const r = markFound(createGame(3), 4);
  assert.deepEqual([r.event, r.remaining, r.cleared, r.state.found], ['new', 2, false, [4]]);
});
test('同じカードは dup で数えない', () => {
  const s = markFound(createGame(3), 4).state;
  const r = markFound(s, 4);
  assert.deepEqual([r.event, r.remaining], ['dup', 2]);
});
test('total に達したらクリア、以降は ignored', () => {
  let s = createGame(2);
  s = markFound(s, 0).state; const r = markFound(s, 5);
  assert.equal(r.cleared, true);
  assert.equal(markFound(r.state, 3).event, 'ignored');
  assert.deepEqual(markFound(r.state, 3).state.found, [0, 5]);
});
test('範囲外のカード番号は ignored', () => {
  assert.equal(markFound(createGame(3), 6).event, 'ignored');
  assert.equal(markFound(createGame(3), -1).event, 'ignored');
});
test('元の state を変更しない', () => {
  const s = createGame(3); markFound(s, 1); assert.deepEqual(s.found, []);
});
test('CREATURES は 6 種、名前と fact はひらがな・カタカナ・記号のみ', () => {
  assert.equal(CREATURES.length, 6);
  for (const b of CREATURES) assert.match(b.name + b.fact, /^[ぁ-んァ-ヶー、。！？「」 　]+$/);
});
```

- [ ] **Step 2:** 実行 → FAIL（モジュールが無い）
- [ ] **Step 3:** `game.js` / `creatures.js` を実装
- [ ] **Step 4:** 実行 → PASS
- [ ] **Step 5:** Commit `いきものかくれんぼ: ゲーム状態と生き物データ`

---

### Task 3: カード画像と認識データ

**Files:**
- Create: `tools/ikimono-kakurenbo/gen-cards.py`, `tools/ikimono-kakurenbo/compile-targets.mjs`
- Create: `games/ikimono-kakurenbo/assets/cards/card-1.png` … `card-6.png`, `games/ikimono-kakurenbo/assets/targets.mind`
- Test: `tools/ikimono-kakurenbo/test/cards.test.mjs`

**Interfaces:**
- Consumes: helpers.mjs（Task 1）
- Produces: `assets/cards/card-{1..6}.png`（800×800、card-N が `CREATURES[N-1]` に対応）、`assets/targets.mind`（target index = カード番号 0〜5）
- `gen-cards.py <outdir>` — SVG を出力し、`compile-targets.mjs` が Playwright で PNG 化してから `Compiler.compileImageTargets(images)` → `exportData()` を書き出す（スパイクで動作確認済みの手順）

**カードの絵柄（認識しやすさが最優先）:** テーマ別に 1 枚ずつ（はっぱ・おはな・きのこ・くさむら・いし・みずたま）。各カードは乱数シード固定で、太い黒フチの図形を 120 個以上、角度・大きさをばらして重ね、コントラストを強くする。中央に丸窓（白地・直径 30%）を置き、そこに対応する生き物のシルエットと番号（1〜6）を描く。左右対称・繰り返し模様は禁止（特徴点が似て誤認識する）。外枠 24px の色帯でカードの縁を分かりやすくする。

- [ ] **Step 1: 失敗するテストを書く** — テスト用ページ `tools/ikimono-kakurenbo/test/fixtures/track.html`（import map は `/games/ikimono-kakurenbo/lib/` を指す。`targets.mind` を `maxTrack: 1` で読み、最初に `onTargetFound` が来た anchor 番号を `window.FOUND` に入れる）を作る。各カード N について `makeCamVideo([{png: card-N, seconds: 3}])` で偽カメラを作り、`window.FOUND === N-1` を 30 秒以内に確認
- [ ] **Step 2:** 実行 → FAIL（カードが無い）
- [ ] **Step 3:** `gen-cards.py` と `compile-targets.mjs` を実装し、生成物をコミット対象に置く
- [ ] **Step 4:** 実行 → 6 枚すべて PASS。1 枚でも別番号で認識されたら絵柄の乱数シード・テーマ要素を変えて再生成
- [ ] **Step 5:** Commit `いきものかくれんぼ: カード6枚と認識データ`

---

### Task 4: 印刷ページ

**Files:**
- Create: `games/ikimono-kakurenbo/print.html`
- Test: `tools/ikimono-kakurenbo/test/flow.test.mjs`（このタスクで作成、印刷部分のみ）

**Interfaces:**
- Consumes: `assets/cards/card-{1..6}.png`
- Produces: `print.html`（`index.html` の準備画面からリンクされる）

内容: 画面表示時は「いんさつする」ボタン（`window.print()`）と、印刷のコツ（A4・拡大縮小なし・ふちなし不要・テカらない紙がよい）。`@page { size: A4; margin: 10mm }`、カードは 2 列 × 3 行・各 80mm 角、点線の切り取り線、カード下に小さく番号。印刷時はボタンと説明を隠す。

- [ ] **Step 1: 失敗するテスト** — `page.emulateMedia({media:'print'})` で `.card` が 6 個、各要素の幅が 80mm±1mm（`getBoundingClientRect().width` を 96dpi 換算で 302px±4px）、`.no-print` が `display:none`
- [ ] **Step 2:** 実行 → FAIL
- [ ] **Step 3:** 実装
- [ ] **Step 4:** 実行 → PASS。`page.pdf({format:'A4'})` を 1 回出力して 1 ページに収まることを目視確認（ページ数 1 をテストでも assert）
- [ ] **Step 5:** Commit `いきものかくれんぼ: 印刷ページ`

---

### Task 5: AR モジュール（認識と飛び出し演出）

**Files:**
- Create: `games/ikimono-kakurenbo/src/ar.js`, `games/ikimono-kakurenbo/src/models.js`
- Test: `tools/ikimono-kakurenbo/test/flow.test.mjs`（追記）

**Interfaces:**
- Consumes: `CREATURES`（Task 2）、`assets/targets.mind`・`assets/ladybug.glb`、import map（Task 1）
- Produces:
  - `createAR(container: HTMLElement, opts: {onFound(cardIndex: number): void, onError(kind: 'camera-denied'|'no-camera'|'load-failed'): void}): {start(): Promise<void>, stop(): Promise<void>, celebrate(cardIndex: number, variant: 'new'|'dup'): void, readonly running: boolean}`
  - `start()` は MindAR を `maxTrack: 1, uiLoading:'no', uiScanning:'no', uiError:'no', filterMinCF: 0.0001, filterBeta: 0.001` で起動。`NotAllowedError` → `camera-denied`、`navigator.mediaDevices` 無し・`NotFoundError` → `no-camera`、それ以外の例外・20 秒タイムアウト → `load-failed`
  - 検出は anchor ごとに `onTargetFound` → `onFound(i)`（ar.js 自身は重複判定しない。判定は game.js の責務）

**モデル:** `src/models.js` に `export function buildModel(model, gltfCache): Promise<THREE.Object3D>` を置く。`glb` は GLTFLoader で読み込み（同じ src はキャッシュ）、`proc` は `BUILDERS[build]()` で基本図形を組み立てる（MeshToonMaterial＋輪郭用の裏面拡大メッシュ、目にハイライト、待機中は種ごとの小さな動き：かえる＝のど膨らみ、ちょうちょ＝羽ばたき、かたつむり＝つの伸縮、ことり＝首かしげ、かめ＝首の出し入れ）。全モデルは高さ 1 に正規化して返す。`celebrate(i,'new')`：カード中心から 0.6 秒で弾むように飛び出し（scale 0→1.2→1、y 0→0.15、1 回転）、その後その場でゆっくり回転し続ける。`'dup'`：小さくぴょんと 1 回跳ねるだけ。生き物の大きさはカード幅の 50%。

- [ ] **Step 1: 失敗するテスト** — 偽カメラに card-3 を映し、テスト用ページ `fixtures/ar.html`（`createAR` を import して `#startBtn` で起動、結果を `window.FOUND`/`window.ERR` に入れる）で起動 → `onFound` が `2` で呼ばれる。`denyCamera: true` で起動すると `onError('camera-denied')`
- [ ] **Step 2:** 実行 → FAIL
- [ ] **Step 3:** 実装
- [ ] **Step 4:** 実行 → PASS。card-3 検出後 1 秒のスクリーンショットを撮り、生き物がカード上に表示されていることを目視確認
- [ ] **Step 5:** Commit `いきものかくれんぼ: AR認識と飛び出し演出`

---

### Task 6: 画面と遊びの流れ

**Files:**
- Create: `games/ikimono-kakurenbo/index.html`, `games/ikimono-kakurenbo/style.css`, `games/ikimono-kakurenbo/src/main.js`, `games/ikimono-kakurenbo/src/sfx.js`
- Test: `tools/ikimono-kakurenbo/test/flow.test.mjs`（追記）

**Interfaces:**
- Consumes: `createGame`/`markFound`（Task 2）、`CREATURES`（Task 2）、`createAR`（Task 5）
- Produces（テストが使う DOM 契約）:
  - 画面: `section[data-screen="title|setup|seek|clear|error"]`、表示中のものだけ `.active`
  - ボタン: `#playBtn`（タイトル）、`#countPicker button[data-n="1".."6"]`、`#startBtn`（準備）、`#quitBtn`（さがす）、`#againBtn`（クリア）、`#retryBtn`（エラー）、準備画面の印刷リンク `a[href="print.html"]`
  - さがす画面: `#remaining`（数字のみのテキスト）、`#foundIcons > .icon` が見つけた数だけ、`#toast`（「〇〇 みつけた！」「もう みつけたよ」）
  - エラー画面: `#errorKind` の `data-kind` が `camera-denied|no-camera|load-failed`
  - `sfx.js`: `export function sfx(type: 'pop'|'found'|'dup'|'clear'|'tap'): void`

**画面（設計書 6.4 の流れどおり）:**
- タイトル：試作品の空・丘・雲の背景、ロゴ「いきもの かくれんぼ」、虫眼鏡と生き物たちのイラスト（CSS/絵文字ではなく SVG で描く）、大きな「あそぶ」
- 準備：「おとなの ひとへ」見出し、①印刷リンク ②1〜6 の大きな丸ボタン（初期 6 が選択状態）③「こどもに わたして スタート」
- さがす：全画面カメラ。虫眼鏡の見た目＝中央に画面幅 88% の円レンズ（縁にハイライトとゆるい揺れ）、円の外側は木目調フレームで覆う。カメラ映像と three のキャンバスは同じ親要素ごと `scale(1.15)` して円で切り抜く（位置ずれ防止）。上部に「あと N ひき」と生き物アイコン列、右上に「おわる」。15 秒何も見つからなければ「あかるい ところで かざしてね」
- みつけた：トースト＋紙吹雪＋`navigator.vibrate(40)`＋sfx('found')。まめちしきを 1 行
- クリア：見つけた生き物が「ずかん」風のカードで並ぶ（見つけた順）、拍手 sfx・紙吹雪、「もういっかい」→準備画面
- エラー：kind ごとの絵と文言。camera-denied は iPhone（設定→Safari→カメラ）と Android（アドレスバーの鍵マーク→カメラ）の手順。no-camera は「スマホで ひらいてね」
- `visibilitychange`：hidden で `ar.stop()`、visible かつさがす画面なら `ar.start()`（game state は保持）

- [ ] **Step 1: 失敗するテスト**
  - `フロー: 3 匹えらんで 3 まい みつけたらクリア` — 偽カメラ `[card-1 3s, null 1s, card-1 2s, null 1s, card-4 3s, null 1s, card-6 3s]`。#playBtn → data-n=3 → #startBtn → `#remaining` が `3→2`、card-1 再表示で `#toast` に「もう みつけたよ」かつ `#remaining` は 2 のまま → 最終的に clear 画面が active、`.clear .icon` が 3 個
  - `カメラ拒否でエラー画面` — `denyCamera: true` → `#errorKind[data-kind="camera-denied"]`、#retryBtn が表示
  - `ライブラリ読込失敗でエラー画面` — `page.route('**/lib/controller-*.js', r => r.abort())` → 20 秒以内に `data-kind="load-failed"`
  - `画面を離れて戻るとカメラ再開・数は保持` — 1 匹見つけた後 `document.visibilityState` を hidden→visible に偽装して `visibilitychange` を発火 → `#remaining` 不変、その後 card-4 で減る
  - `PC で mediaDevices 無し` — `addInitScript` で `navigator.mediaDevices` を undefined → `data-kind="no-camera"`
- [ ] **Step 2:** 実行 → FAIL
- [ ] **Step 3:** 実装（sfx は試作品の WebAudio 合成を移植し found/dup/clear を追加）
- [ ] **Step 4:** 実行 → 全 PASS。390×844（deviceScaleFactor 1）でタイトル・準備・さがす・クリア・エラーのスクリーンショットを撮り、手作り感が無いか・文字のはみ出しが無いかを目視確認
- [ ] **Step 5:** Commit `いきものかくれんぼ: 画面と遊びの流れ`

---

### Task 7: テスト環境へ公開と確認

**Files:**
- Modify（必要な場合のみ）: `scripts/build-preview.sh`
- Modify: `tools/ikimono-kakurenbo/README.md`（テスト手順・カード再生成手順を追記）

- [ ] **Step 1:** `bash scripts/build-preview.sh` → `_site/games/ikimono-kakurenbo/` に lib・assets・print.html が揃っていることを確認。テストを `_site/games/ikimono-kakurenbo/` に向けて 1 回実行（preview.js 差し込み後も動くこと）
- [ ] **Step 2:** `node --test tools/ikimono-kakurenbo/test/` → 全 PASS
- [ ] **Step 3:** Commit & `git push -u origin claude/hopeful-hawking-hrev5c`
- [ ] **Step 4:** GitHub の check-run「Cloudflare Pages」が success になるまで待ち、summary のプレビュー URL を取得
- [ ] **Step 5:** ユーザーへ報告：URL（`/games/ikimono-kakurenbo/` と `/games/ikimono-kakurenbo/print.html`）、実機で確認してほしい点（iPhone/Android それぞれで認識の速さ・暗い部屋・離れた距離）、生き物を後から足す方法（creatures.js に glb を追加）
