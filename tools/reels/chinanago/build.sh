#!/usr/bin/env bash
# ============================================================
# にょろにょろチンアナゴ 新作告知リール 編集スクリプト（ffmpeg）
#
# 使い方:
#   ./build.sh <プレイ動画A: 22→25匹〜クリア画面> <プレイ動画B: サイト→タイトル→プレイ> <水族館のイメージ動画（AI生成）> <ナレーション（合成音声）>
#
# 出力（outputs/）:
#   chinanago-reel.mp4   1080x1920 / 30fps / H.264 + AAC（ナレーションのみ。-14 LUFS）
#   cover.jpg            カバー画像
#   check_*.jpg          検証用サムネイル
#
# ぽんたーれらぼの方針:
#   - 子どもの顔は映さない：水族館の動画は、後ろ姿だけの 0〜2.3秒 だけを使う
#     （4.0〜5.5秒・9.0〜9.5秒は横顔が映るので使わない）
#   - 水族館の動画はAIで作ったリアルな映像なので、画面に「イメージ（AI生成）」と表示する
#     （投稿時は Instagram の「AIラベル」もオンにする）
#   - ゲーム画面は切り取らない。上部のiOSステータスバーだけ除き、余白はぼかし
#   - テロップはゲーム画面の文字と重ねない。上部220px・下部320pxに大事な文字を置かない
#   - 音楽・著作権のある素材は入れない（ゲームのBGMは第三者の音源なので使わない）
#   - 入力ファイルは読むだけで、上書きしない
# ============================================================
set -euo pipefail

if [ $# -ne 4 ]; then
  echo "使い方: $0 <プレイ動画A> <プレイ動画B> <水族館のイメージ動画> <ナレーション>" >&2
  exit 1
fi
A=$(realpath "$1")   # 1170x2532：0-3秒 22→25匹 / 3-9.5秒 全員でダンス（7.5秒でかくれる） / 10.3秒〜 クリア画面
B=$(realpath "$2")   # 592x1280：0-1.5秒 サイトのトップ（NEW） / 2-6.5秒 タイトル / 9秒〜 プレイ（3→10匹）
C=$(realpath "$3")   # 1280x720 横長・AI生成：0-3秒 後ろ姿 / 4-5.5秒・9-9.5秒 横顔（使わない）
NARR=$(realpath "$4")   # ナレーション v4（25.75秒・合成音声）

DIR=$(cd "$(dirname "$0")" && pwd)
OUT="$DIR/outputs"; WORK="$DIR/.work"
FONTDIR="$DIR/../.fonts"; FONT="$FONTDIR/NotoSansJP-Bold.ttf"
mkdir -p "$OUT" "$WORK" "$FONTDIR"

echo "== 入力ファイル =="
for f in "$A" "$B" "$C" "$NARR"; do
  echo "--- $(basename "$f")"
  ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate -of compact "$f"
done

if [ ! -f "$FONT" ]; then   # Noto Sans JP Bold（SIL Open Font License）
  TMP=$(mktemp -d)
  (cd "$TMP" && npm pack @expo-google-fonts/noto-sans-jp@0.4.4 --silent >/dev/null \
    && tar xzf expo-google-fonts-noto-sans-jp-0.4.4.tgz package/700Bold/NotoSansJP_700Bold.ttf)
  cp "$TMP/package/700Bold/NotoSansJP_700Bold.ttf" "$FONT"; rm -rf "$TMP"
fi

# ---------- レイアウト（ソースごと） ----------
BG_A="crop=1170:2392:0:140,scale=1080:-2,crop=1080:1920,boxblur=40:2,eq=brightness=-0.06:saturation=0.85"
BG_B="crop=592:1209:0:71,scale=1080:-2,crop=1080:1920,boxblur=40:2,eq=brightness=-0.06:saturation=0.85"
# AF/BF: ゲーム画面を高さいっぱい（横940px）／AS: クリア画面用に少し小さく（高さ1500px、y=400）
lay() {  # lay <種類>
  case "$1" in
    AF) echo "split[x1][x2];[x1]${BG_A}[bg];[x2]crop=1170:2392:0:140,scale=-2:1920:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:0" ;;
    AS) echo "split[x1][x2];[x1]${BG_A}[bg];[x2]crop=1170:2392:0:140,scale=-2:1500:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:400" ;;
    BF) echo "split[x1][x2];[x1]${BG_B}[bg];[x2]crop=592:1209:0:71,scale=-2:1920:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:0" ;;
    C)  echo "split[x1][x2];[x1]scale=-2:1920,crop=1080:1920,boxblur=40:2,eq=brightness=-0.1[bg];[x2]crop=576:720:480:0,scale=1080:1350:flags=lanczos[fg];[bg][fg]overlay=0:285" ;;
    END) echo "${BG_A},eq=brightness=-0.25" ;;
  esac
}

# ---------- 区間（ソース 開始 終了 レイアウト 静止を足す秒数） ----------
#  0.0- 2.3  C 0.0-2.3   水族館（後ろ姿のみ）
#  2.3- 4.8  A 3.0-5.5   全員そろった群れ
#  4.8- 6.8  B 2.0-4.0   タイトル画面
#  6.8-10.8  B 15.0-19.0 プレイ（5→9匹）
# 10.8-13.8  A 0.0-3.0   22→25匹
# 13.8-15.8  A 7.0-9.0   ダンス（かくれて、また顔を出す）。テロップなし
# 15.8-18.8  A 10.3-11.4 クリア画面（4種類の名前）＋静止1.9秒
# 18.8-25.8  エンドカード（クリア画面をぼかした背景）。ナレーションの最後の3文（キャッチコピーまで）に合わせて7秒
TOTAL=25.8
SEGS=(
  "C 0.0 2.3 C 0"
  "A 3.0 5.5 AF 0"
  "B 2.0 4.0 BF 0"
  "B 15.0 19.0 BF 0"
  "A 0.0 3.0 AF 0"
  "A 7.0 9.0 AF 0"
  "A 10.3 11.4 AS 1.9"
  "A 11.3 11.4 END 6.9"
)
echo "== 区間を書き出し =="
LIST="$WORK/list.txt"; : > "$LIST"; n=0
for s in "${SEGS[@]}"; do
  read -r src ss ee ly pad <<< "$s"
  case "$src" in A) IN="$A";; B) IN="$B";; C) IN="$C";; esac
  n=$((n+1)); seg="$WORK/seg$n.mp4"
  NF=$(awk -v a="$ss" -v b="$ee" 'BEGIN{printf "%d", (b-a)*30+0.5}')   # 30fpsでのフレーム数（24fpsの素材でも長さを正確にそろえる）
  ffmpeg -hide_banner -nostdin -y -loglevel error -i "$IN" -an \
    -vf "trim=${ss}:${ee},setpts=PTS-STARTPTS,fps=30,trim=end_frame=${NF},$(lay "$ly"),tpad=stop_mode=clone:stop_duration=${pad},setsar=1,format=yuv420p" \
    -c:v libx264 -preset fast -crf 12 -r 30 "$seg"
  echo "file '$seg'" >> "$LIST"
  echo "  seg$n: $src ${ss}-${ee}秒 ($ly) → $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$seg")秒"
done

# ---------- テロップ ----------
# 切り替え時刻は、映像のカットの0.02秒前に置く（ちょうどの時刻だと1フレーム遅れることがあるため）
# 「イメージ（AI生成）」の表示は、Instagramの右側のボタンと重ならないよう左下に置く
ASS="$WORK/telop.ass"
cat > "$ASS" <<'EOF'
[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
; テロップの帯は BorderStyle 4（テロップ全体に1枚の帯）。行ごとの帯（BorderStyle 3）は
; 2行のときに帯が重なって濃くなるため使わない。OutlineColour は透明にして、帯は BackColour で描く
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Big,Noto Sans JP,84,&H00FFFFFF,&H00FFFFFF,&HFF102A1C,&H40102A1C,-1,0,0,0,100,100,2,0,4,22,0,5,40,40,0,1
Style: Main,Noto Sans JP,64,&H00FFFFFF,&H00FFFFFF,&HFF102A1C,&H40102A1C,-1,0,0,0,100,100,1,0,4,20,0,5,40,40,0,1
Style: Label,Noto Sans JP,32,&H00FFFFFF,&H00FFFFFF,&HFF000000,&H60000000,-1,0,0,0,100,100,1,0,4,10,0,3,40,40,0,1
Style: EndTitle,Noto Sans JP,92,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,3,0,1,6,0,5,40,40,0,1
Style: EndSub,Noto Sans JP,54,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1
Style: EndInfo,Noto Sans JP,48,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1
Style: EndCopy,Noto Sans JP,44,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,2,0,1,5,0,5,40,40,0,1
Style: EndBrand,Noto Sans JP,38,&H00E8F5EE,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,4,0,5,40,40,0,1
Style: EndLink,Noto Sans JP,48,&H0096E6FF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:02.28,Big,,0,0,0,,{\pos(540,400)}水族館で見た\Nあの にょろにょろ
Dialogue: 1,0:00:00.00,0:00:02.28,Label,,0,0,0,,{\an1\pos(50,1580)}イメージ（AI生成）
Dialogue: 0,0:00:02.28,0:00:04.78,Big,,0,0,0,,{\pos(540,380)}チンアナゴの\Nゲームを作りました！
Dialogue: 0,0:00:04.78,0:00:06.78,Main,,0,0,0,,{\pos(540,1150)}ぽんたーれらぼの新作です
Dialogue: 0,0:00:06.78,0:00:08.44,Main,,0,0,0,,{\pos(540,330)}タップで泳いで
Dialogue: 0,0:00:08.44,0:00:10.78,Main,,0,0,0,,{\pos(540,330)}なかまをたくさん集めよう
Dialogue: 0,0:00:10.78,0:00:13.78,Main,,0,0,0,,{\pos(540,330)}たくさん集めると、みんなで踊るよ
Dialogue: 0,0:00:15.78,0:00:18.78,Main,,0,0,0,,{\pos(540,300)\fs52}チンアナゴのなかま4種類に出会える
Dialogue: 2,0:00:18.78,0:00:25.80,EndSub,,0,0,0,,{\pos(540,700)}水族館に行く前も、行ったあとも
Dialogue: 2,0:00:18.78,0:00:25.80,EndTitle,,0,0,0,,{\pos(540,820)}にょろにょろチンアナゴ
Dialogue: 2,0:00:18.78,0:00:25.80,EndSub,,0,0,0,,{\pos(540,935)}で遊んでみてね
Dialogue: 2,0:00:18.78,0:00:25.80,EndInfo,,0,0,0,,{\pos(540,1090)}無料・登録なし・広告なし
Dialogue: 2,0:00:18.78,0:00:25.80,EndLink,,0,0,0,,{\pos(540,1170)}プロフィールのリンクから遊べます
Dialogue: 2,0:00:22.08,0:00:25.80,EndCopy,,0,0,0,,{\pos(540,1300)}遊びの先には、まだ知らない世界がある。
Dialogue: 2,0:00:24.58,0:00:25.80,EndBrand,,0,0,0,,{\pos(540,1375)}ぽんたーれらぼ
EOF

# ---------- ナレーション：文ごとに切り出して、対応する場面の頭に置く ----------
# 「音声の開始-終了 → 動画で置く位置」（silencedetect noise=-38dB d=0.15 で文の区切りを確認）
PHRASES=(
  "0.276 1.985 0.05"    # 水族館で見た、あのにょろにょろ。        → 水族館（0-2.3秒）
  "2.550 4.050 2.45"    # チンアナゴのゲームを、作りました！      → 群れ（2.3-4.8秒）
  "5.450 6.873 4.95"    # ぽんたーれらぼの、新作です。            → タイトル（4.8-6.8秒）
  "7.350 9.607 7.05"    # タップで泳いで、なかまをたくさん集めよう。→ プレイ（6.8-10.8秒）。「泳いで、」の後の間は動画の8.44秒
  "11.047 13.142 11.00" # たくさん集めると……みんなでおどるよ！  → 22→25匹（10.8-13.8秒）。ダンス（13.8-15.8秒）はナレーションなし
  "15.476 17.769 15.95" # チンアナゴのなかま、よんしゅるいに出会えるよ。→ クリア画面（15.8-18.8秒）
  "18.450 21.281 18.95" # 水族館に行く前も、行ったあとも、遊んでみてね。→ エンドカード
  "21.847 24.046 22.10" # 遊びの先には、まだ知らない世界がある。  → エンドカード（コピーの文字もこの時刻に出す）
  "24.569 25.286 24.60" # ぽんたーれらぼ                          → エンドカード
)
AF=""; MIX=""; i=0
for p in "${PHRASES[@]}"; do
  read -r a b at <<< "$p"
  i=$((i+1)); ms=$(awk -v t="$at" 'BEGIN{printf "%d", t*1000}')
  AF="${AF}[1:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.02,afade=t=out:st=$(awk -v a="$a" -v b="$b" 'BEGIN{printf "%.3f", b-a-0.03}'):d=0.03,adelay=${ms}:all=1[p$i];"
  MIX="${MIX}[p$i]"
done
ACUT="${AF}${MIX}amix=inputs=${i}:normalize=0:duration=longest,aformat=channel_layouts=stereo,apad,atrim=0:${TOTAL}[mix]"

echo "== ラウドネス測定（正規化前） =="
ffmpeg -hide_banner -nostdin -f lavfi -i anullsrc=r=48000:cl=stereo -i "$NARR" \
  -filter_complex "${ACUT};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]" -map "[o]" -t "$TOTAL" -f null - 2> "$WORK/loudnorm1.log"
measure() { grep "\"$1\"" "$WORK/loudnorm1.log" | tail -1 | sed -E 's/.*: "([^"]+)".*/\1/'; }
MI=$(measure input_i); MTP=$(measure input_tp); MLRA=$(measure input_lra); MTH=$(measure input_thresh); OFF=$(measure target_offset)
echo "  入力: ${MI} LUFS / トゥルーピーク ${MTP} dBTP"

# ---------- 連結＋テロップ＋ナレーション ----------
echo "== 書き出し =="
ffmpeg -hide_banner -nostdin -y -loglevel error -f concat -safe 0 -i "$LIST" -i "$NARR" \
  -filter_complex "[0:v]trim=0:${TOTAL},setpts=PTS-STARTPTS,ass='${ASS}':fontsdir='${FONTDIR}'[v];${ACUT};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${MI}:measured_TP=${MTP}:measured_LRA=${MLRA}:measured_thresh=${MTH}:offset=${OFF}:linear=true,aresample=48000[a]" \
  -map "[v]" -map "[a]" -t "$TOTAL" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -pix_fmt yuv420p -r 30 -g 60 \
  -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart "$OUT/chinanago-reel.mp4"

# ---------- カバー（全員そろった群れ＋タイトル） ----------
COVER_ASS="$WORK/cover.ass"
sed -n '1,/^Format: Layer/p' "$ASS" > "$COVER_ASS"
cat >> "$COVER_ASS" <<'EOF'
Dialogue: 0,0:00:00.00,0:00:05.00,Big,,0,0,0,,{\pos(540,380)}新作ゲーム\Nにょろにょろチンアナゴ
EOF
ffmpeg -hide_banner -nostdin -y -loglevel error -ss 4.2 -i "$A" -frames:v 1 \
  -vf "$(lay AF),ass='${COVER_ASS}':fontsdir='${FONTDIR}'" -q:v 2 -update 1 "$OUT/cover.jpg"

# ---------- 検証 ----------
echo "== 完成ファイル =="
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,profile,width,height,r_frame_rate -of compact "$OUT/chinanago-reel.mp4"
for t in 0 1 3 5.5 8 10 12 14.5 17 19.5 23 25; do
  ffmpeg -hide_banner -nostdin -y -loglevel error -ss "$t" -i "$OUT/chinanago-reel.mp4" -frames:v 1 -q:v 3 "$OUT/check_${t}s.jpg"
done
echo "== ラウドネス（完成ファイル） =="
ffmpeg -hide_banner -nostdin -i "$OUT/chinanago-reel.mp4" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak"
echo "完了: $OUT"
