"""むしたんの背景を動かすための下地（マスク）を作る。

使い方: python3 tools/mushitan-bg/make_masks.py   （要 Pillow・numpy）
出力:   games/mushimushi/public/bg/motion/<背景名>.png
色の意味: 赤=水の強さ、緑=風でゆれる強さ（葉・草）、青=雲の影が落ちる地面と水
背景の絵を差し替えたら、下の SCENES の線を引き直して作り直す。
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BG = Path(__file__).resolve().parents[2] / "games/mushimushi/public/bg"
OUT_WIDTH = 416

# 座標は、元の絵（1248×832）のもの
SCENES = {
    "pond_day": {
        "water": [
            (262, 478), (300, 474), (365, 470), (440, 466), (545, 454), (520, 447), (500, 442), (680, 442),
            (700, 450), (830, 451), (760, 463), (715, 484), (800, 491), (850, 499), (935, 501), (915, 518),
            (950, 526), (1000, 529), (1050, 533), (1100, 541), (1170, 558), (1135, 574), (1090, 588),
            (1050, 597), (1020, 604), (950, 612), (880, 626), (820, 638), (760, 643), (600, 646), (500, 645),
            (460, 638), (400, 627), (330, 609), (250, 599), (190, 589), (150, 581), (142, 575), (200, 556),
            (250, 546), (320, 539), (390, 523), (385, 515), (340, 501), (300, 492),
        ],
        # 動かさないもの：遠くの山
        "still": [(375, 300), (500, 300), (560, 322), (640, 300), (745, 318), (740, 440), (450, 440), (440, 410), (385, 380)],
        # 水ぎわの背の高い草（左、上、右、下）：水ではなく、風でゆらす
        "reeds": [(205, 568, 300, 640), (290, 600, 380, 650), (440, 612, 500, 660), (360, 490, 440, 528),
                  (755, 606, 820, 660), (905, 580, 1010, 650), (1000, 560, 1130, 620)],
        "horizon": 440,
    },
}


def blur(a, r):
    return np.asarray(Image.fromarray((a.clip(0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r))) / 255


def polygon(size, points):
    m = Image.new("L", size)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m) / 255


def make(name, scene):
    img = Image.open(BG / f"{name}.png").convert("RGB")
    rgb = np.asarray(img).astype(float)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h, w = r.shape
    yy = np.mgrid[:h, :w][0]

    area = polygon(img.size, scene["water"])
    zones = Image.new("L", img.size)
    for box in scene["reeds"]:
        ImageDraw.Draw(zones).ellipse(box, fill=255)
    reeds = blur(np.asarray(zones) / 255, 7)
    # 水の上の葉や、水にかかる草は動かさない
    plants = blur((g - b > 42) & (r + g > 190), 2) > 0.45
    water = blur(area * ~plants, 2.2)
    # 岸の線がゆがまないよう、ふちを少し内側へ
    water = ((water - 0.35) / 0.65).clip(0, 1) * (1 - reeds)

    horizon = scene["horizon"]
    cloud = np.minimum(np.minimum(r, g), b) > 135
    sky = (((b > g + 4) & (b > 120)) | cloud) & (yy < horizon)
    trunk = (r > g + 6) & (r > b + 12) & (yy < horizon + 40)
    leaves = (~sky) & (~trunk) & (yy < horizon + 10)
    leaves = blur(leaves * (1 - polygon(img.size, scene["still"])), 7) * (1 - blur(trunk, 5) * 0.8)
    near = ((yy - horizon) / (h - horizon)).clip(0, 1)
    grass = blur((1 - area) * (yy >= horizon), 5) * (0.18 + 0.82 * near)
    sway = np.maximum(leaves * 0.75, grass) * (1 - blur(area, 4))
    sway = np.maximum(sway, reeds * 0.45)
    shade = blur(yy >= horizon - 20, 12)

    out = Image.fromarray((np.dstack([water, sway, shade]).clip(0, 1) * 255).astype("uint8"))
    (BG / "motion").mkdir(exist_ok=True)
    out.resize((OUT_WIDTH, round(OUT_WIDTH * h / w)), Image.LANCZOS).save(BG / "motion" / f"{name}.png", optimize=True)


if __name__ == "__main__":
    for name, scene in SCENES.items():
        make(name, scene)
        print("作成", name)
