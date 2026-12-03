#!/usr/bin/env bash
# ============================================================
# テスト環境（プレビュー）用のサイト一式を _site/ に組み立てる。
#
# Cloudflare Pages のビルドコマンドとして実行される想定：
#   ビルドコマンド : bash scripts/build-preview.sh
#   出力ディレクトリ: _site
# 手元でも同じコマンドで動く（確認は `npx serve _site` など）。
#
# やること：
#   1. リポジトリを _site/ にコピー（リポジトリ自体のファイルは一切書き換えない）
#   2. Vite製ゲーム（むしたん・けんけんちず・おさかなひらがな）を
#      本番CI（.github/workflows/build-*.yml）と同じ手順でビルドして反映
#      → main にマージする前のソース変更もプレビューで確認できる
#   3. テスト環境用の安全対策
#      - Googleアナリティクスを無効化（本番の数字を汚さない）
#      - お問い合わせフォームは実際には送信しない（本物のメールが飛ばない）
#      - 検索エンジンに載らないよう noindex
#      - 画面左下に「テスト環境」バッジを表示
# ============================================================
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/_site"
VITE_GAMES=(mushimushi kenkenchizu pokopokosea)

echo "▶ _site/ を作り直します"
rm -rf "$OUT"
mkdir -p "$OUT"

# ---------- 1. コピー ----------
( cd "$ROOT" && tar \
    --exclude='./.git' --exclude='./_site' --exclude='node_modules' \
    --exclude='./.github' --exclude='./.claude' --exclude='./supabase' \
    --exclude='./tools' --exclude='./scripts' \
    -cf - . ) | ( cd "$OUT" && tar -xf - )

# ---------- 2. Vite製ゲームのビルド ----------
for game in "${VITE_GAMES[@]}"; do
  dir="$OUT/games/$game"
  echo "▶ $game をビルドします"
  cp "$dir/index.dev.html" "$dir/index.html"
  ( cd "$dir" && npm ci --no-audit --no-fund --loglevel=error && npm run build )
  # 本番CIと同じく dist/ の中身を配信ディレクトリへ上書き
  if command -v rsync >/dev/null 2>&1; then
    rsync -a "$dir/dist/" "$dir/"
  else
    cp -a "$dir/dist/." "$dir/"
  fi
  rm -rf "$dir/dist" "$dir/node_modules"
done

# ---------- 3. テスト環境用の安全対策 ----------
echo "▶ テスト環境用の設定を入れます"

# GA4 を無効化（analytics.js は測定IDがプレースホルダーなら何もしない作り）
sed -i 's/const GA_MEASUREMENT_ID = "G-[A-Z0-9]*";/const GA_MEASUREMENT_ID = "G-XXXXXXXXXX";/' "$OUT/js/analytics.js"

# バッジ・フォーム送信止めのスクリプトを配置し、全HTMLの <head> 直後に差し込む
mkdir -p "$OUT/_preview"
cp "$ROOT/scripts/preview/preview.js" "$OUT/_preview/preview.js"
find "$OUT" -name '*.html' -not -path '*/node_modules/*' -print0 | while IFS= read -r -d '' f; do
  sed -i '0,/<head[^>]*>/s//&\n  <meta name="robots" content="noindex, nofollow">\n  <script src="\/_preview\/preview.js"><\/script>/' "$f"
done

# 検索エンジン避け
printf 'User-agent: *\nDisallow: /\n' > "$OUT/robots.txt"
printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > "$OUT/_headers"
# AR用3Dモデルの MIME（model-viewer / Quick Look 用）
printf '/*.glb\n  Content-Type: model/gltf-binary\n/*.usdz\n  Content-Type: model/vnd.usdz+zip\n' >> "$OUT/_headers"
rm -f "$OUT/CNAME" "$OUT/sitemap.xml"

echo "✔ 完了: $OUT"
