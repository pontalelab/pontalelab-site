#!/usr/bin/env bash
# ============================================================
# おさかなひらがな Instagramリール 編集スクリプト（ffmpeg）
#
# 使い方:
#   ./build.sh <プレイ動画1: まぐろの回> <プレイ動画2: たいの回> <ナレーション音声>
#   例) ./build.sh ScreenRecording_16-30-48.mp4 ScreenRecording_16-18-50.mov narration.mp3
#
# 出力（このスクリプトと同じフォルダの outputs/）:
#   outputs/osakana-hiragana-reel.mp4   1080x1920 / 30fps / H.264 + AAC
#   outputs/cover.jpg                   カバー画像（1080x1920）
#   outputs/check_01s.jpg ほか          検証用サムネイル（1・8・15・25秒）
#
# 方針:
#   - 音声はナレーションのみ（ゲーム音は入れない。GAME_AUDIO=on で -20dB で重ねられる）
#   - 入力ファイルは読むだけで、上書きしない
#   - BGM・著作権のある素材は使わない。フォントは Noto Sans JP（SIL OFL）
#   - ゲーム画面は切り取らない。上部のiOSステータスバー（時刻・録画中表示）だけ除き、
#     左右の余白は同じ映像をぼかして埋める
# ============================================================
set -euo pipefail

if [ $# -ne 3 ]; then
  echo "使い方: $0 <プレイ動画1(まぐろ)> <プレイ動画2(たい)> <ナレーション>" >&2
  exit 1
fi
PLAY_A=$(realpath "$1")   # まぐろの回：タイトル画面 → レベル選択 → 問題「まぐろ」
PLAY_B=$(realpath "$2")   # たいの回：問題「たい」 → 答え → 次の問題
NARR=$(realpath "$3")     # ナレーション v2（約27.2秒）

DIR=$(cd "$(dirname "$0")" && pwd)
OUT="$DIR/outputs"
WORK="$DIR/.work"
FONTDIR="$DIR/../.fonts"
FONT="$FONTDIR/NotoSansJP-Bold.ttf"
mkdir -p "$OUT" "$WORK" "$FONTDIR"

# ---------- 1. 入力の確認 ----------
echo "== 入力ファイル =="
for f in "$PLAY_A" "$PLAY_B" "$NARR"; do
  echo "--- $(basename "$f")"
  ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of compact "$f"
done

# ---------- 2. フォント（Noto Sans JP Bold / SIL Open Font License） ----------
if [ ! -f "$FONT" ]; then
  echo "== Noto Sans JP Bold をダウンロード =="
  TMP=$(mktemp -d)
  (cd "$TMP" && npm pack @expo-google-fonts/noto-sans-jp@0.4.4 --silent >/dev/null \
    && tar xzf expo-google-fonts-noto-sans-jp-0.4.4.tgz package/700Bold/NotoSansJP_700Bold.ttf)
  cp "$TMP/package/700Bold/NotoSansJP_700Bold.ttf" "$FONT"
  rm -rf "$TMP"
fi

# ---------- 3. 構成（秒） ----------
# ナレーション v2 の無音区間（silencedetect noise=-35dB d=0.25）:
#   2.84-3.38 / 5.78-6.41 / 7.90-8.32 / 9.30-9.99 / 11.62-11.88 / 13.87-14.45
#   15.53-16.01 / 17.69-18.03 / 20.91-21.39 / 23.48-24.02 / 24.55-24.85
# テロップの切り替えは、各無音区間の中ほどに合わせている
TOTAL=27.5          # ナレーション v2（27.17秒、最後の発話は27.0秒まで）＋余韻0.5秒
END_CARD=25.5       # 最後の2秒はエンドカード
# レイアウト: テロップは上部の帯（y=230〜520、ぼかし背景の上）に置き、ゲーム画面とは重ねない。
# ゲーム画面は高さ1240pxに縮小して y=530 に配置（選択肢ボタンが下部320pxの範囲に入らない高さ）
GAME_H=1240
GAME_Y=530
# 区間4: まぐろの回 6.75-13.44秒（6.69秒）を 14-21秒（7.0秒）に → 0.9557倍速
SP4=0.955714
# 区間5: たいの回 8.0-11.2秒（答え「たい」の画面の終わりまで。11.3秒以降は別の問題なので使わない）を
#        0.95倍速（3.37秒）にし、最終フレームを静止させて 21-27.5秒に（25.5秒以降はエンドカードで隠れる）
SP5=0.95

# ---------- 4. テロップ（ASS字幕。上220px・下320pxは使わない） ----------
ASS="$WORK/telop.ass"
cat > "$ASS" <<'EOF'
[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
; 白文字＋半透明の濃い帯（BorderStyle 3）
Style: Big,Noto Sans JP,100,&H00FFFFFF,&H00FFFFFF,&H40102A1C,&H00000000,-1,0,0,0,100,100,2,0,3,22,0,5,40,40,0,1
Style: Main,Noto Sans JP,66,&H00FFFFFF,&H00FFFFFF,&H40102A1C,&H00000000,-1,0,0,0,100,100,1,0,3,18,0,5,40,40,0,1
; エンドカード（暗くした背景の上に、縁取りの白文字）
Style: EndTitle,Noto Sans JP,112,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,4,0,1,6,0,5,40,40,0,1
Style: EndSub,Noto Sans JP,62,&H00FFFFFF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1
Style: EndLink,Noto Sans JP,56,&H0096E6FF,&H00FFFFFF,&H00102A1C,&H00000000,-1,0,0,0,100,100,1,0,1,5,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,0:00:00.00,0:00:03.00,Big,,0,0,0,,{\pos(540,305)\fad(0,150)}4歳のパパママへ
Dialogue: 0,0:00:00.00,0:00:05.85,Main,,0,0,0,,{\pos(540,455)\fs54\fad(0,150)}魚の名前で覚えるゲームを作りました
Dialogue: 0,0:00:06.00,0:00:08.10,Big,,0,0,0,,{\pos(540,375)\fad(100,100)}この魚、なーんだ？
Dialogue: 0,0:00:08.10,0:00:09.65,Big,,0,0,0,,{\pos(540,375)\fad(100,100)}正解は『たい』
Dialogue: 0,0:00:09.65,0:00:14.15,Main,,0,0,0,,{\pos(540,375)\fs62\fad(100,100)}見つけた魚の名前が\Nひらがなで1文字ずつ\N出てきます
Dialogue: 0,0:00:14.15,0:00:17.86,Main,,0,0,0,,{\pos(540,375)\fad(100,100)}読めなくても大丈夫\Nタップするだけで進みます
Dialogue: 0,0:00:17.86,0:00:21.15,Main,,0,0,0,,{\pos(540,375)\fad(100,100)}一緒に声に出して\N読むのがおすすめ
Dialogue: 0,0:00:21.15,0:00:27.50,Main,,0,0,0,,{\pos(540,375)\fs62\fad(100,100)}無料・登録なし・広告なし\N保存して、週末に\N子どもとやってみてください
Dialogue: 2,0:00:25.50,0:00:27.50,EndTitle,,0,0,0,,{\pos(540,820)\fad(200,0)}ぽんたーれらぼ
Dialogue: 2,0:00:25.50,0:00:27.50,EndSub,,0,0,0,,{\pos(540,990)\fad(200,0)}無料・登録なし・広告なし
Dialogue: 2,0:00:25.50,0:00:27.50,EndLink,,0,0,0,,{\pos(540,1100)\fad(200,0)}プロフィールのリンクから遊べます
EOF

# ---------- 5. フィルタ ----------
# 映像: 区間を切り出し → 30fpsにそろえて連結 → ステータスバー除去 → ぼかし背景に重ねる → テロップ
VCUT="[0:v]split=2[a1][a2];[1:v]split=3[b1][b2][b3];
[a1]trim=0:6,setpts=PTS-STARTPTS,fps=30[s1];
[b1]trim=0:2,setpts=PTS-STARTPTS,fps=30[s2];
[b2]trim=2:8,setpts=PTS-STARTPTS,fps=30[s3];
[a2]trim=6.75:13.44,setpts=(PTS-STARTPTS)/${SP4},fps=30[s4];
[b3]trim=8:11.2,setpts=(PTS-STARTPTS)/${SP5},fps=30,tpad=stop_mode=clone:stop_duration=3.5[s5];
[s1][s2][s3][s4][s5]concat=n=5:v=1:a=0,trim=0:${TOTAL},setpts=PTS-STARTPTS,
crop=1170:2392:0:140,split[r1][r2];
[r1]scale=1080:-2,crop=1080:1920,boxblur=40:2,eq=brightness=-0.06:saturation=0.85[bg];
[r2]scale=-2:${GAME_H}[fg]"
# エンドカードの2秒はゲーム画面を消し、暗くしたぼかし背景の上に文字だけを出す
VOUT="[bg][fg]overlay=(W-w)/2:${GAME_Y}:enable='lt(t,${END_CARD})',format=yuv420p,
drawbox=x=0:y=0:w=iw:h=ih:color=black@0.35:t=fill:enable='gte(t,${END_CARD})',
ass='${ASS}':fontsdir='${FONTDIR}'[v]"

# 音声: 既定はナレーションのみ（ゲーム音なし）。
# GAME_AUDIO=on で実行すると、ゲーム音を同じ区間で切り出して -20dB で重ねる
GAME_AUDIO=${GAME_AUDIO:-off}
if [ "$GAME_AUDIO" = "on" ]; then
ACUT="[0:a]asplit=2[aa1][aa2];[1:a]asplit=3[ab1][ab2][ab3];
[aa1]atrim=0:6,asetpts=PTS-STARTPTS[g1];
[ab1]atrim=0:2,asetpts=PTS-STARTPTS[g2];
[ab2]atrim=2:8,asetpts=PTS-STARTPTS[g3];
[aa2]atrim=6.75:13.44,asetpts=PTS-STARTPTS,atempo=${SP4}[g4];
[ab3]atrim=8:11.2,asetpts=PTS-STARTPTS,atempo=${SP5},apad=pad_dur=3.5[g5];
[g1][g2][g3][g4][g5]concat=n=5:v=0:a=1,aresample=48000,aformat=channel_layouts=stereo,volume=-20dB,atrim=0:${TOTAL}[game];
[2:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:${TOTAL}[nar];
[nar][game]amix=inputs=2:normalize=0:duration=first[mix]"
else
ACUT="[2:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:${TOTAL}[mix]"
fi

# ---------- 6. ラウドネス測定（1回目） ----------
echo "== ラウドネス測定（正規化前） =="
ffmpeg -hide_banner -nostdin -i "$PLAY_A" -i "$PLAY_B" -i "$NARR" \
  -filter_complex "${ACUT};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]" \
  -map "[o]" -f null - 2> "$WORK/loudnorm1.log"
measure() { grep "\"$1\"" "$WORK/loudnorm1.log" | tail -1 | sed -E 's/.*: "([^"]+)".*/\1/'; }
MI=$(measure input_i); MTP=$(measure input_tp); MLRA=$(measure input_lra); MTH=$(measure input_thresh); OFF=$(measure target_offset)
echo "  入力: ${MI} LUFS / トゥルーピーク ${MTP} dBTP / LRA ${MLRA}"

# ---------- 7. 書き出し（2回目：測定値を使って正規化） ----------
echo "== 書き出し =="
ffmpeg -hide_banner -nostdin -y -loglevel warning -i "$PLAY_A" -i "$PLAY_B" -i "$NARR" \
  -filter_complex "${VCUT};${VOUT};${ACUT};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${MI}:measured_TP=${MTP}:measured_LRA=${MLRA}:measured_thresh=${MTH}:offset=${OFF}:linear=true,aresample=48000[a]" \
  -map "[v]" -map "[a]" -t "$TOTAL" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -pix_fmt yuv420p -r 30 -g 60 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  "$OUT/osakana-hiragana-reel.mp4"

# ---------- 8. カバー画像（魚と「たい」が見える答えの画面＋タイトル） ----------
COVER_ASS="$WORK/cover.ass"
sed -n '1,/^Format: Layer/p' "$ASS" > "$COVER_ASS"
echo 'Dialogue: 0,0:00:00.00,0:00:05.00,Big,,0,0,0,,{\pos(540,375)\fs92}4歳向け｜魚でひらがな' >> "$COVER_ASS"
ffmpeg -hide_banner -nostdin -y -loglevel warning -ss 6.2 -i "$PLAY_B" -frames:v 1 \
  -vf "crop=1170:2392:0:140,split[r1][r2];[r1]scale=1080:-2,crop=1080:1920,boxblur=40:2,eq=brightness=-0.06:saturation=0.85[bg];[r2]scale=-2:${GAME_H}[fg];[bg][fg]overlay=(W-w)/2:${GAME_Y},ass='${COVER_ASS}':fontsdir='${FONTDIR}'" \
  -q:v 2 -update 1 "$OUT/cover.jpg"

# ---------- 9. 検証 ----------
echo "== 完成ファイル =="
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,profile,width,height,r_frame_rate,sample_rate,channels -of compact "$OUT/osakana-hiragana-reel.mp4"
for t in 1 8 15 25; do
  ffmpeg -hide_banner -nostdin -y -loglevel error -ss "$t" -i "$OUT/osakana-hiragana-reel.mp4" -frames:v 1 -q:v 3 "$OUT/check_$(printf %02d "$t")s.jpg"
done
echo "== ラウドネス（完成ファイル） =="
ffmpeg -hide_banner -nostdin -i "$OUT/osakana-hiragana-reel.mp4" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=summary -f null - 2>&1 \
  | grep -E "Input Integrated|Input True Peak|Input LRA"
echo "完了: $OUT"
