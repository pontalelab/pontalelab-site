# いきもの かくれんぼ 開発ツール

ゲーム本体は `games/ikimono-kakurenbo/`（ビルド不要の静的ファイル）。ここにはカード生成とテストを置く。

## テスト
```bash
node --test 'tools/ikimono-kakurenbo/test/*.test.mjs'
```
Playwright（Chromium）と ffmpeg が必要。カメラは偽の映像（y4m）を流して確認する。
