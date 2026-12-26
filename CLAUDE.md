# CLAUDE.md（Claude 用の手順書）

## 最初に読むもの
1. `docs/README.md`（文書管理規程）— 文書の置き場所と扱い方
2. `docs/charter.md`（憲章）— 必ず守る基本の決まり
3. `docs/policies/`（方針）と、作業対象の `docs/specs/`（仕様書）
4. `README.md` — サイトとゲームの構成
5. 共有ノート（Notion のページ「PontaleLab | Claude Code共有領域」）と、その中の「今の開発状況」「テーマ」「相談と決定」のうち作業に関係するもの
   — ChatGPT との相談内容と、今の状況。扱い方は `docs/README.md` の「6. 共有ノート」
   - 読み書きするのは、このページとその配下だけ。Notion のほかのページ（個人のものなど）は開かない。
   - Notion につながらず読めないときは、読めなかったことをオーナーに伝えてから作業を進める。

依頼が憲章・方針・仕様書とぶつかるときは、作業の前にオーナーに伝える。

## オーナーへの報告
- 報告は日本語。専門用語はかみくだく。
- 終わったら「終わった」とはっきり書く。時間がかかるときは「処理中」と伝える。
- 確かめていないことは、確かめていないと書く。

## 作業の流れ（憲章 第7条）
1. 作業ブランチで変更し、push する（`main` に直接 push しない）。
2. プルリクエストを作る（`.github/pull_request_template.md` の見出しに沿う）。
   Cloudflare Pages のテスト環境 URL は、PR の「Cloudflare Pages」チェックの結果に出る（`docs/test-environment.md`）。
3. オーナーが「マージして」と言ってからマージする。
4. マージ後、`git fetch` して変更が `main` に入ったことを確かめる（`git merge-base --is-ancestor <commit> origin/main`）。
   マージ済みの PR のブランチに後から push しても `main` には入らないので注意。
5. 開発状況や決定が変わったら、共有ノートの「今の開発状況」「相談と決定」と、関係する「テーマ」を更新する。

## このリポジトリの注意点
- このリポジトリは公開されている。共有ノートの URL や、相談の途中の内容を、ファイル・コミット・プルリクエストに書かない。
- GitHub は `gh api`（REST）で操作する。
- 画面を変えたら、Playwright でスマホ幅（390px）と PC 幅（1280px）のスクリーンショットを撮って確認し、オーナーに見せる。
- 図鑑（`zukan/`）は `tools/zukan-build/generate.js` で生成する。図鑑の HTML を直すときは生成スクリプトも直し、再生成して差分が出ないことを確かめる。
- Vite 製ゲーム（むしたん・けんけんちず・おさかなひらがな）は `index.dev.html` が元。`main` にマージすると GitHub Actions が自動でビルドしてコミットする。
- 文言は `js/main.js` の `i18n` に日本語・英語の両方を足す。
- Supabase の一時停止対策として `supabase-keepalive.yml` が3日おきに動いている。
