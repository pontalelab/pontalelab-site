"""むしたんの虫の絵から、虫本体の中心と大きさを測り、つかまえる判定に使う表を作る。
虫の絵を足したり差し替えたりしたら、リポジトリの直下で実行する：
  python3 tools/mushitan-bg/measure_bugs.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / "games/mushimushi"
SPRITE = 72  # 画面での絵の枠（px）。BugSprite.tsx の SPRITE_PX と同じ

lines = []
for path in sorted((ROOT / "public/bugs").glob("*.png")):
    alpha = np.asarray(Image.open(path).convert("RGBA"))[:, :, 3] > 40
    height, width = alpha.shape
    scale = SPRITE / max(width, height)
    ys, xs = np.nonzero(alpha)
    # 本体の中心は、見えている範囲のまんなか（羽や触角の片よりに引っぱられにくい）と重心の中間
    cx = ((xs.min() + xs.max()) / 2 + xs.mean()) / 2
    cy = ((ys.min() + ys.max()) / 2 + ys.mean()) / 2
    radius = np.percentile(np.hypot(xs - cx, ys - cy), 95) * scale
    lines.append(f"  {path.stem}: {{ x: {(cx - width / 2) * scale:.1f}, y: {(cy - height / 2) * scale:.1f}, r: {radius:.1f} }},")

out = ROOT / "src/data/bugs/hitAreas.ts"
out.write_text(
    "// tools/mushitan-bg/measure_bugs.py が作る。手で直さない\n"
    "/** 虫本体の中心（絵の中心からのずれ）と半径。72px の枠に描いたときの px */\n"
    "export const HIT_AREAS: Record<string, { x: number; y: number; r: number }> = {\n" + "\n".join(lines) + "\n}\n"
)
print(f"{len(lines)}種を書き出し")
