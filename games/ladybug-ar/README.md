# てんとうむし AR（プロトタイプ）

## ファイル
- index.html … 本体（model-viewer 3.5.0 をCDNから読み込み）
- ladybug.glb … 約6.6cm・床接地に調整済みのモデル
- _headers … Netlify / Cloudflare Pages 用のMIME設定

## 置き方
このフォルダをそのまま HTTPS のサーバーに置くだけ。
- Netlify: app.netlify.com/drop にフォルダをドラッグ
- GitHub Pages: リポジトリに push → Settings > Pages

## AR動作
- Android (Chrome): WebXR → だめなら Scene Viewer
- iPhone/iPad (Safari): Quick Look（USDZは自動生成）
- PC: 3D表示のみ（ARボタンは案内メッセージ）
