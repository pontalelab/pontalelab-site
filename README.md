# pontalelab-site

[Pontalelab（ぽんたーれらぼ）](https://pontalelab.com/) のWebサイトとゲーム一式のリポジトリです。

## Pontalelab について

**親子で楽しむ、発見の研究所**です。子どもが遊びながら、生き物・自然・科学の「なんだろう？」に出会い、親子で一緒に楽しめる場所をつくっています。

- 対象：小さな子ども（ゲームごとの対象年齢の目安は2〜8歳）と、その保護者
- ゲームは会員登録なし・無料で遊べます。ゲームの画面には、広告・課金・外部サイトへのリンクを置きません
- 開発で必ず守る決まりは [憲章（docs/charter.md）](docs/charter.md) にまとめています

## 公開サイト

| | URL |
|---|---|
| 本番 | https://pontalelab.com/ （独自ドメイン。`CNAME` で設定） |
| テスト環境 | ブランチごとに `https://<ブランチ名>.pontalelab-site.pages.dev` が自動で作られる（[テスト環境](#テスト環境)） |

## ゲーム一覧と開発状況

### 公開中（ゲーム一覧 `/games/` からリンク）

| 表示名 | フォルダ | 作り | ビルド |
|---|---|---|---|
| むしたん | [`games/mushimushi/`](games/mushimushi/) | Vite + React + TypeScript | 必要（自動） |
| アゲハのそら | [`games/agehanosora/`](games/agehanosora/) | 1つの HTML ファイル | 不要 |
| けんけんちず | [`games/kenkenchizu/`](games/kenkenchizu/) | Vite + React | 必要（自動） |
| おさかなひらがな | [`games/pokopokosea/`](games/pokopokosea/) | Vite + React + TypeScript | 必要（自動） |
| にょろにょろチンアナゴ | [`games/chinanago/`](games/chinanago/) | 1つの HTML ファイル（MVP。仕様書：[docs/specs/games/chinanago.md](docs/specs/games/chinanago.md)） | 不要 |
| アメンボレース | [`games/amenbo/`](games/amenbo/) | 1つの HTML ファイル＋ BGM（`bgm.dat`。`tools/amenbo-build/make-bgm.py` で作成。仕様書：[docs/specs/games/amenbo.md](docs/specs/games/amenbo.md)） | 不要 |
| あみあみうみ | [`games/fishinggame/`](games/fishinggame/) | HTML / CSS / JavaScript | 不要 |
| おとのえほん | [`games/otonoehon/`](games/otonoehon/) | 1つの HTML ファイル（Tone.js を CDN から読み込み） | 不要 |
| おさるのたいこ | [`games/osarunotaiko/`](games/osarunotaiko/) | 1つの HTML ファイル | 不要 |

### 開発中（ゲーム一覧に「開発中」として表示。遊べるリンクはなし）

| 表示名 | フォルダ | 状態 |
|---|---|---|
| まぜまぜ研究室 | [`games/mazemaze/`](games/mazemaze/) | 実装あり（HTML / CSS / JavaScript、ビルド不要）。ゲーム一覧からは未リンク |
| ポコポコ楽団 | なし | ゲーム一覧に「もうすぐ」と表示しているだけで、実装はまだない |

### 保管中（サイトには公開していない）

試作したゲームを [`_archive/`](_archive/) に保管しています。一覧と、公開するときの手順は [`_archive/README.md`](_archive/README.md) を見てください。

> **フォルダ名と表示名が一致しないゲームがあります**（例：`games/pokopokosea/` ＝「おさかなひらがな」、`games/fishinggame/` ＝「あみあみうみ」）。実際のリンク先は `games/index.html` の `href` で確認してください。

### ゲーム以外のページ

| パス | 内容 |
|---|---|
| `/` | トップページ |
| `/games/` | ゲーム一覧（サムネイルは `games/thumbs/`） |
| `/zukan/mushi/` | 昆虫図鑑（7種類。生成方法は下記） |
| `/parents/` | おうちの人へ（保護者向け） |
| `/support/` | 応援する（保護者向け。応援の受け付けは準備中） |
| `/about/` | Pontalelab について |
| `/contact/` | お問い合わせフォーム（Supabase 経由で運営者にメールを送る仕組みを実装済み。現在の稼働確認の状況は[外部サービス](#バックエンド外部サービス)） |
| `/privacy/`・`/terms/` | プライバシーポリシー・利用規約（使用素材のクレジットを含む） |

サイトのページは日本語・英語の切り替えに対応しています（文言は `js/main.js` の `i18n`）。

## システム構成

```
            作業ブランチ ──push──▶ Cloudflare Pages（テスト環境・プルリクエストごと）
                 │
          プルリクエスト → オーナーの承認 → マージ
                 ▼
  main ブランチ ──▶ GitHub Actions（Vite 製ゲームを自動ビルドして main にコミット）
                 ▼
            GitHub Pages ──▶ https://pontalelab.com/（本番）

  ブラウザ ──▶ Google Analytics 4（アクセス解析）
  お問い合わせ ──▶ Supabase Edge Function ──▶ Resend ──▶ 運営者のメール
```

- 画面は静的なファイル（HTML / CSS / JavaScript）が基本です。サーバーは持たず、必要な機能だけ外部サービスを使います。
- `main` ブランチの内容が、そのまま本番に公開されます。

## 技術スタック

| 分類 | 使っているもの |
|---|---|
| サイト共通 | HTML / CSS（`css/style.css`）/ JavaScript（`js/`） |
| ゲーム | Vite + React（+ TypeScript）、または素の HTML / JavaScript。音は Web Audio API、Tone.js |
| 図鑑の生成 | Node.js のスクリプト（外部ライブラリなし） |
| Node.js | バージョン 20（`.node-version`） |
| 公開 | GitHub Pages（本番）、Cloudflare Pages（テスト環境） |
| 自動処理 | GitHub Actions |

## ディレクトリ構成

```
/                     トップページ（index.html）、manifest.json、sitemap.xml、robots.txt、CNAME
about/ contact/ parents/ privacy/ support/ terms/   各ページ
games/                ゲーム一覧（index.html）と各ゲーム、サムネイル（thumbs/）
_archive/             保管中のゲーム（サイトには公開しない。名前の先頭の `_` を変えない）
zukan/                昆虫図鑑（tools/zukan-build で生成したファイル）
css/  js/             サイト共通のスタイルとスクリプト（main.js / analytics.js / why.js）
icons/  ogp/          アイコン（ホーム画面用を含む）、SNS 共有用の画像
supabase/             お問い合わせ用 Edge Function（functions/contact-form）とデータベースの定義（migrations/）
tools/                図鑑の生成スクリプト（zukan-build）と、ゲームごとの作業メモ・素材作成スクリプト
scripts/              テスト環境用のビルドスクリプト（build-preview.sh）
docs/                 開発文書（憲章・方針・仕様書など）
.github/              GitHub Actions、プルリクエストと Issue のテンプレート
CLAUDE.md             Claude（AI）用の作業手順書
```

## ゲームの開発・ビルド方式

### Vite 製のゲーム（むしたん・けんけんちず・おさかなひらがな）

```bash
cd games/mushimushi   # または games/kenkenchizu / games/pokopokosea
npm ci
npm run dev           # 開発用サーバー
```

- **元のファイル（ソース）は `src/`・`public/`・`index.dev.html`** です。`index.dev.html` が、ビルドの元になる HTML です。
- `main` にマージすると GitHub Actions がビルドし、できたファイルを**同じフォルダの直下**（`games/<name>/index.html`・`assets/` など）にコピーして、`main` に自動でコミットします。
- そのため、フォルダ直下の `index.html`・`assets/` などは**自動で作られるファイル**です。手で直さないでください。詳しくは各ゲームの README（[むしたん](games/mushimushi/README.md)・[けんけんちず](games/kenkenchizu/README.md)）を見てください。

### ビルド不要のゲーム（アゲハのそら・あみあみうみ・おとのえほん・おさるのたいこ・まぜまぜ研究室・にょろにょろチンアナゴ）

ファイルを直接直します。確認は静的サーバーで開きます。

```bash
npx serve .           # リポジトリのルートで実行し、/games/<name>/ を開く
```

### 昆虫図鑑

`tools/zukan-build/data/` の JSON から `zukan/` を生成します。図鑑の HTML を直すときは、生成スクリプトも直してください。

```bash
node tools/zukan-build/generate.js
```

手順は [tools/zukan-build/README.md](tools/zukan-build/README.md) を見てください。

## GitHub Actions

| ワークフロー | 動くとき | すること |
|---|---|---|
| `build-mushimushi.yml`・`build-kenkenchizu.yml`・`build-pokopokosea.yml` | 各ゲームのソースを変えたプルリクエスト、`main` へのマージ | プルリクエストではビルドの確認だけ。`main` ではビルドして成果物を自動コミット |
| `supabase-keepalive.yml` | 6時間ごと、または手動 | Supabase（無料プラン）が使われずに一時停止しないよう、データを1件読み取る |
| `pages build and deployment` | `main` の更新 | GitHub Pages への公開（GitHub が自動で用意するもの） |

`main` への自動コミットは、オーナーが承認したマージをきっかけに行われるもので、[憲章 第7条](docs/charter.md) で認めている例外です。

## バックエンド・外部サービス

秘密の鍵やパスワードは、このリポジトリには置いていません（Supabase 側の設定などにだけあります）。

| サービス | 状態 | 使い方 |
|---|---|---|
| GitHub Pages | 使用中 | 本番の公開 |
| Cloudflare Pages | 使用中 | テスト環境（プルリクエストごと） |
| Google Analytics 4 | 使用中 | アクセス解析（`js/analytics.js`）。テスト環境では動かない。Google シグナルと広告のパーソナライズは、**コード側では止めている**（`allow_google_signals: false` など）。**GA4 管理画面側の設定は未確認**（オーナー確認待ち） |
| Supabase | 稼働を確認（2026-12-10。Edge Function の応答を Claude が、テスト送信のメール到達をオーナーが確認） | お問い合わせの中継（Edge Function `contact-form`）。`js/main.js` の `CONTACT_FUNCTION_URL` に設定済み。応答の確認は、中身が空の送信で行った（メールは送らない確認）。トップページの「今日のなんで」用のデータもあるが、表示は現在止めている |
| Resend | 稼働を確認（2026-12-10。テスト送信のメール到達をオーナーが確認） | お問い合わせを運営者にメールで送る（Supabase から呼び出す） |
| Google Fonts・cdnjs | 使用中 | 一部のゲームの文字と、おとのえほんの音のライブラリの読み込み |

送るデータと保存先の一覧は [方針「子どもの安全・プライバシー」](docs/policies/safety-privacy.md) にあります。お問い合わせ機能の設定方法は [supabase/README.md](supabase/README.md) を見てください（同ファイルの「`CONTACT_FUNCTION_URL` は現在プレースホルダー」という記述は古く、現在は設定済みです）。

## 開発ワークフロー

人も AI（Claude）も、**`main` に直接変更を入れません**（[憲章 第7条](docs/charter.md)）。

1. 作業ブランチを作って変更し、push する
2. `main` 向けのプルリクエストを作る（[テンプレート](.github/pull_request_template.md) の見出しに沿う）
3. テスト環境で確認する（画面を変えたときは、スマホ幅と PC 幅で確認する）
4. **オーナーが確認・承認**する
5. マージする
6. 変更が `main` に入ったこと、自動ビルドと公開が成功したことを確かめる

不具合の報告や要望は [Issues](https://github.com/pontalelab/pontalelab-site/issues) のテンプレートから登録できます。

## テスト環境

ブランチに push したりプルリクエストを作ったりすると、Cloudflare Pages が確認用の URL を自動で作ります。URL はプルリクエストの「Cloudflare Pages」チェックの結果に表示されます。

- ブランチごとの URL：`https://<ブランチ名>.pontalelab-site.pages.dev`（ブランチ名の記号は `-` に変わり、長い名前は途中で切られます）
- push ごとの URL：`https://<ランダムな英数字>.pontalelab-site.pages.dev`
- `https://pontalelab-site.pages.dev`：今の `main` と同じ内容

- アクセス解析は止まり、お問い合わせは実際には送られません
- 検索エンジンには載らない設定です
- URL を知っていれば誰でも見られるので、本物の個人情報は使いません

仕組みと初回の設定方法は [docs/test-environment.md](docs/test-environment.md) を見てください。

## 開発ドキュメント

| 文書 | 内容 |
|---|---|
| [docs/README.md](docs/README.md) | 文書管理規程（どこに何があるか、文書の作り方・変え方） |
| [docs/charter.md](docs/charter.md) | 憲章（必ず守る基本の決まり） |
| [docs/policies/](docs/policies/) | 方針（安全・プライバシー、収益化、デザイン、技術・素材） |
| [docs/specs/](docs/specs/) | 仕様書（ゲーム・ページごと。ひな形あり、必要になったものから作成） |
| [docs/assets-ledger.md](docs/assets-ledger.md) | 素材台帳（画像・音などの出どころと利用条件） |
| [docs/reviews/](docs/reviews/) | Claude と ChatGPT のレビュー記録 |
| [docs/plans/](docs/plans/) | 検討中・保留中の計画 |
| [CLAUDE.md](CLAUDE.md) | Claude 用の作業手順書 |

## 今後の開発方針

- 収益は保護者向けの形でつくり、応援を中心に検討しています。買い物リンクと広告は当面置きません（[方針「収益化」](docs/policies/monetization.md)）
- 検討中・保留中の計画は [docs/plans/](docs/plans/) にあります（例：[いいねボタン](docs/plans/like-button.md)）

## お問い合わせ

サイトの [お問い合わせフォーム](https://pontalelab.com/contact/) からどうぞ。
