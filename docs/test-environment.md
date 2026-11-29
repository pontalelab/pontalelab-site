# テスト環境（プレビューURL）

`main` にマージする前に、変更をスマホやPCの実ブラウザで確認するための仕組みです。
[Cloudflare Pages](https://pages.cloudflare.com/)（無料）がブランチ・Pull Requestごとに確認用URLを自動で発行します。

```
ブランチに push / PR を作成
   ↓ 自動（2〜3分）
https://<ブランチ名>.pontalelab-site.pages.dev   ← ここで確認
   ↓ 問題なければ PR をマージ
https://pontalelab.com/                         ← 本番（今まで通り GitHub Pages）
```

- 本番の公開方法（GitHub Pages）は**何も変わりません**。テスト環境は追加で動くだけです。
- Vite製ゲーム（むしたん・けんけんちず・おさかなひらがな）もソースからビルドして載せるので、`main` にマージする前の変更がそのまま確認できます。
- PR を作ると、Cloudflare のボットがプレビューURLをPRにコメントしてくれます。

## テスト環境だけの安全対策

| 項目 | テスト環境での動き |
|---|---|
| Googleアナリティクス | 無効（本番の数字に混ざらない） |
| お問い合わせフォーム | 送信したように見えるが、**実際には送られない**（メールは届かない） |
| 検索エンジン | `noindex` ＋ `robots.txt` で載らないようにしている |
| 見た目 | 画面左下に「テスト環境」バッジ（タップの邪魔はしない） |
| 「今日のなんで」 | 本番と同じSupabaseから読み取りのみ（書き込みはしない） |

これらは `scripts/build-preview.sh` がビルド時にだけ入れるもので、リポジトリのファイル（＝本番）には一切入りません。

## 初回セットアップ（1回だけ・5分くらい）

1. https://dash.cloudflare.com/sign-up で Cloudflare アカウントを作る（無料）
2. ダッシュボード左メニュー **Workers & Pages** →「作成」→ **Pages** タブ →「Git に接続」
3. GitHub を連携し、リポジトリ `pontalelab/pontalelab-site` を選ぶ
4. ビルド設定を次のように入力する

   | 項目 | 値 |
   |---|---|
   | プロジェクト名 | `pontalelab-site` |
   | 本番ブランチ | `main` |
   | フレームワーク プリセット | なし（None） |
   | ビルドコマンド | `bash scripts/build-preview.sh` |
   | ビルド出力ディレクトリ | `_site` |

   Node.js のバージョンはリポジトリ直下の `.node-version`（20）が自動で使われます。
5. 「保存してデプロイ」を押す → 数分で `https://pontalelab-site.pages.dev` が表示されれば完了

> `https://pontalelab-site.pages.dev`（ブランチ名なし）は「今の `main` と同じ内容のテスト環境」になります。
> **独自ドメイン（pontalelab.com）は Cloudflare 側に設定しないでください。** 本番は GitHub Pages のままにします。

### （任意）テスト環境に鍵をかける

URLを知っていれば誰でも見られる状態です。家族・関係者だけに限定したい場合は、
Cloudflare の **Zero Trust → Access** でプレビューURLにメール認証をかけられます（50人まで無料）。

## 手元で同じものを作って確認する

```bash
bash scripts/build-preview.sh   # _site/ にテスト環境一式ができる（10秒ほど）
npx serve _site                 # http://localhost:3000 で確認
```

`_site/` は `.gitignore` 済みなのでコミットされません。

## 新しい Vite 製ゲームを追加したとき

`scripts/build-preview.sh` の `VITE_GAMES=(...)` にフォルダ名を足してください。
（`index.dev.html` を持ち、`npm run build` で `dist/` を出す構成が前提です）
