#!/usr/bin/env bash
# ============================================================
# おさかなひらがな Instagramリール v3 編集スクリプト（ffmpeg）
#
# v2（build.sh）からの変更点:
#   - 冒頭3秒の離脱（スキップ率89%）対策として、最初のフレームからクイズ
#     （魚と空欄のマス＋「この魚、なんて名前？」）で始める
#   - テロップは1行にして文節ごとにハードカットで切り替え、
#     空いた分ゲーム画面を大きく（横幅 56% → 68%）
#   - 全体を約19.5秒に短縮。速度変更なし（すべて1.0倍）
#
# 使い方:
#   ./build-v3.sh <プレイ動画1: まぐろの回> <プレイ動画2: たいの回> <ナレーション v3>
#
# 出力（outputs/v3/）:
#   osakana-hiragana-reel-v3.mp4   1080x1920 / 30fps / H.264 + AAC
#   cover.jpg                      カバー画像
#   check_*.jpg                    検証用サムネイル
#
# 方針（v2と同じ）:
#   - 音声はナレーションのみ。BGM・著作権のある素材は使わない
#   - 入力ファイルは読むだけで、上書きしない
#   - ゲーム画面は切り取らない（iOSステータスバー140pxだけ除く）。余白はぼかし
#   - テロップはゲーム画面と重ねない。上部220px・下部320pxは使わない
# ============================================================
set -euo pipefail

if [ $# -ne 3 ]; then
  echo "使い方: $0 <プレイ動画1(まぐろ)> <プレイ動画2(たい)> <ナレーション v3>" >&2
  exit 1
fi
PLAY_A=$(realpath "$1")   # まぐろの回：0-5.3秒タイトル画面 / 5.5-7.23秒レベル選択 / 7.23秒〜問題「まぐろ」→ 10.5秒みつけた → 11.5秒〜答え
PLAY_B=$(realpath "$2")   # たいの回：0-2.9秒問題「たい」→ 2.9「た」3.5「い」→ 4.0秒みつけた → 5.0秒〜答え
NARR=$(realpath "$3")

DIR=$(cd "$(dirname "$0")" && pwd)
OUT="$DIR/outputs/v3"
WORK="$DIR/.work/v3"
FONTDIR="$DIR/../.fonts"
FONT="$FONTDIR/NotoSansJP-Bold.ttf"
mkdir -p "$OUT" "$WORK" "$FONTDIR"

echo "== 入力ファイル =="
for f in "$PLAY_A" "$PLAY_B" "$NARR"; do
  echo "--- $(basename "$f")"
  ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of compact "$f"
done

# Noto Sans JP Bold（SIL Open Font License）
if [ ! -f "$FONT" ]; then
  echo "== Noto Sans JP Bold をダウンロード =="
  TMP=$(mktemp -d)
  (cd "$TMP" && npm pack @expo-google-fonts/noto-sans-jp@0.4.4 --silent >/dev/null \
    && tar xzf expo-google-fonts-noto-sans-jp-0.4.4.tgz package/700Bold/NotoSansJP_700Bold.ttf)
  cp "$TMP/package/700Bold/NotoSansJP_700Bold.ttf" "$FONT"
  rm -rf "$TMP"
fi

# ---------- 構成（秒） ----------
# ナレーション v3（19.13秒）の文節（silencedetect noise=-38dB d=0.08）:
#   0.05-1.60 この魚、なんて名前？ / 1.98-2.92 正解は……たい！
#   3.47-6.09 魚の名前を、ひらがなで覚えるゲームです
#   6.61-8.12 字が読めなくても大丈夫 / 8.47-10.08 タップするだけで進みます
#   10.58-11.96 4歳ごろのお子さんと / 12.25-14.43 一緒に声に出して読んでみてください
#   14.86-16.80 無料・登録なし・広告なし / 17.24-18.96 プロフィールのリンクから遊べます
# 映像（すべて1.0倍）:
#   0.00-6.40  たいの回 1.0-7.4秒（最初のフレームから問題画面。「た」「い」→ みつけた → 答え「たい」）
#   6.40-12.54 まぐろの回 7.3-13.44秒（問題 → タップ → みつけた → 答え「まぐろ」。7.23秒まではレベル選択なので使わない）
#   12.54-17.50 まぐろの回 0.0-4.96秒（タイトル画面。ゲーム名を見せながら案内）
#   17.50-19.50 エンドカード（ゲーム画面は消し、ぼかし背景＋文字）
TOTAL=19.5
END_CARD=17.5
# レイアウト: テロップは上部の1行の帯（中心 y=295）、ゲーム画面は高さ1500px（横734px）を y=370 に配置
#   → 問題画面の選択肢ボタンは y≈1570（下部320pxの手前）
GAME_H=1500
GAME_Y=370
TELOP_Y=295

# ---------- テロップ（1行・文節ごとにハードカット） ----------
# 6.38秒の切り替えは、映像のカット（6.40秒）と同じフレームで切り替わるよう、フレームの間に置いている
ASS="$WORK/telop.ass"
cat > "$ASS" <<EOF
[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Big,Noto Sans JP,86,&H00FFFFFF,&H00FFFFFF,&H40102A1C,&H00000000,-1,0,0,0,100,100,2,0,3,22,0,5,40,40,0,1
Style: Main,Noto Sans JP,64,&H00FFFFFF,&H00FFFFFF,&H40102A1C,&H00000000,-1,0,0,0,100,100,1,0,3,20,0,5,40,40,0,1
Style: EndTitle,Noto Sans JP,112,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,4,0,1,6,0,5,40,40,0,1
Style: EndSub,Noto Sans JP,62,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1
Style: EndLink,Noto Sans JP,56,&H0096E6FF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:01.79,Big,,0,0,0,,{\pos(540,${TELOP_Y})}この魚、なんて名前？
Dialogue: 0,0:00:01.79,0:00:03.20,Big,,0,0,0,,{\pos(540,${TELOP_Y})}正解は「たい」！
Dialogue: 0,0:00:03.20,0:00:06.38,Main,,0,0,0,,{\pos(540,${TELOP_Y})\fs58}魚の名前をひらがなで覚えるゲーム
Dialogue: 0,0:00:06.38,0:00:08.29,Main,,0,0,0,,{\pos(540,${TELOP_Y})}字が読めなくても大丈夫
Dialogue: 0,0:00:08.29,0:00:10.33,Main,,0,0,0,,{\pos(540,${TELOP_Y})}タップするだけで進みます
Dialogue: 0,0:00:10.33,0:00:12.10,Main,,0,0,0,,{\pos(540,${TELOP_Y})}4歳ごろのお子さんと
Dialogue: 0,0:00:12.10,0:00:14.64,Main,,0,0,0,,{\pos(540,${TELOP_Y})}一緒に声に出して読んでみて
Dialogue: 0,0:00:14.64,0:00:17.50,Main,,0,0,0,,{\pos(540,${TELOP_Y})}無料・登録なし・広告なし
Dialogue: 2,0:00:17.50,0:00:19.50,EndTitle,,0,0,0,,{\pos(540,820)}ぽんたーれらぼ
Dialogue: 2,0:00:17.50,0:00:19.50,EndSub,,0,0,0,,{\pos(540,990)}無料・登録なし・広告なし
Dialogue: 2,0:00:17.50,0:00:19.50,EndLink,,0,0,0,,{\pos(540,1100)}プロフィールのリンクから遊べます
EOF

# ---------- フィルタ ----------
VCUT="[0:v]split=2[a1][a2];
[1:v]trim=1.0:7.4,setpts=PTS-STARTPTS,fps=30[s1];
[a1]trim=7.3:13.44,setpts=PTS-STARTPTS,fps=30[s2];
[a2]trim=0:4.96,setpts=PTS-STARTPTS,fps=30,tpad=stop_mode=clone:stop_duration=2.5[s3];
[s1][s2][s3]concat=n=3:v=1:a=0,trim=0:${TOTAL},setpts=PTS-STARTPTS,
crop=1170:2392:0:140,split[r1][r2];
[r1]scale=1080:-2,crop=1080:1920,boxblur=40:2,eq=brightness=-0.06:saturation=0.85[bg];
[r2]scale=-2:${GAME_H}[fg]"
VOUT="[bg][fg]overlay=(W-w)/2:${GAME_Y}:enable='lt(t,${END_CARD})',format=yuv420p,
drawbox=x=0:y=0:w=iw:h=ih:color=black@0.35:t=fill:enable='gte(t,${END_CARD})',
ass='${ASS}':fontsdir='${FONTDIR}'[v]"
ACUT="[2:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:${TOTAL}[mix]"

# ---------- ラウドネス（2パス：-14 LUFS / TP -1.5dB） ----------
echo "== ラウドネス測定（正規化前） =="
ffmpeg -hide_banner -nostdin -i "$PLAY_A" -i "$PLAY_B" -i "$NARR" \
  -filter_complex "${ACUT};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]" \
  -map "[o]" -f null - 2> "$WORK/loudnorm1.log"
measure() { grep "\"$1\"" "$WORK/loudnorm1.log" | tail -1 | sed -E 's/.*: "([^"]+)".*/\1/'; }
MI=$(measure input_i); MTP=$(measure input_tp); MLRA=$(measure input_lra); MTH=$(measure input_thresh); OFF=$(measure target_offset)
echo "  入力: ${MI} LUFS / トゥルーピーク ${MTP} dBTP / LRA ${MLRA}"

echo "== 書き出し =="
ffmpeg -hide_banner -nostdin -y -loglevel error -i "$PLAY_A" -i "$PLAY_B" -i "$NARR" \
  -filter_complex "${VCUT};${VOUT};${ACUT};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${MI}:measured_TP=${MTP}:measured_LRA=${MLRA}:measured_thresh=${MTH}:offset=${OFF}:linear=true,aresample=48000[a]" \
  -map "[v]" -map "[a]" -t "$TOTAL" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -pix_fmt yuv420p -r 30 -g 60 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  "$OUT/osakana-hiragana-reel-v3.mp4"

# ---------- カバー（魚と「たい」が見える答えの画面＋タイトル） ----------
COVER_ASS="$WORK/cover.ass"
sed -n '1,/^Format: Layer/p' "$ASS" > "$COVER_ASS"
echo "Dialogue: 0,0:00:00.00,0:00:05.00,Big,,0,0,0,,{\\pos(540,${TELOP_Y})}4歳向け｜魚でひらがな" >> "$COVER_ASS"
ffmpeg -hide_banner -nostdin -y -loglevel error -ss 6.2 -i "$PLAY_B" -frames:v 1 \
  -vf "crop=1170:2392:0:140,split[r1][r2];[r1]scale=1080:-2,crop=1080:1920,boxblur=40:2,eq=brightness=-0.06:saturation=0.85[bg];[r2]scale=-2:${GAME_H}[fg];[bg][fg]overlay=(W-w)/2:${GAME_Y},ass='${COVER_ASS}':fontsdir='${FONTDIR}'" \
  -q:v 2 -update 1 "$OUT/cover.jpg"

# ---------- 検証 ----------
echo "== 完成ファイル =="
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,profile,width,height,r_frame_rate,sample_rate,channels -of compact "$OUT/osakana-hiragana-reel-v3.mp4"
for t in 0 1 3 5 8 12 15 18; do
  ffmpeg -hide_banner -nostdin -y -loglevel error -ss "$t" -i "$OUT/osakana-hiragana-reel-v3.mp4" -frames:v 1 -q:v 3 "$OUT/check_$(printf %02d "$t")s.jpg"
done
echo "== ラウドネス（完成ファイル） =="
ffmpeg -hide_banner -nostdin -i "$OUT/osakana-hiragana-reel-v3.mp4" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=summary -f null - 2>&1 \
  | grep -E "Input Integrated|Input True Peak|Input LRA"
echo "完了: $OUT"
