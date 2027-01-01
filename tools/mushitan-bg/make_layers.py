"""むしたんの、虫の手前に置く草と葉の絵を作る。

使い方: python3 tools/mushitan-bg/make_layers.py   （要 Pillow・numpy）
出力:   games/mushimushi/public/bg/layers/<背景名>/<名前>.png
- 水に浮く葉：背景の絵から切り抜く
- 草：絵の中の草は小さくて引き伸ばすとぼやけるので、絵の草の色で1本ずつ描く
置く場所と大きさは games/mushimushi/src/data/foreground.ts で決める。
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BG = Path(__file__).resolve().parents[2] / "games/mushimushi/public/bg"

LAYERS = {
    "pond_day": {
        # 切り抜く範囲（左, 上, 右, 下）は元の絵（1248×832）の座標
        "pads": {"cut": (291, 590, 395, 617)},
        # 幅・高さ（px）、本数、乱数の種、色（根元・中ほど・葉先・光）
        "reeds_tall": {"size": (440, 560), "blades": 26, "seed": 11},
        "reeds_low": {"size": (620, 300), "blades": 40, "seed": 5},
    },
    # wide は葉の太さ（1が池の草）
    "grass_day": {
        "reeds_tall": {"size": (560, 480), "blades": 22, "seed": 21, "wide": 1.75},
        "reeds_low": {"size": (620, 260), "blades": 34, "seed": 8, "wide": 1.35},
    },
    "forest_evening": {
        "reeds_tall": {"size": (560, 480), "blades": 20, "seed": 33, "wide": 1.8},
        "reeds_low": {"size": (620, 260), "blades": 32, "seed": 14, "wide": 1.3},
        "leaf": {"leaf": (150, 84)},
    },
    "rice_evening": {
        "rice": {"size": (560, 480), "blades": 24, "seed": 7, "wide": 1.1, "ears": 11},
        "grass_low": {"size": (620, 260), "blades": 34, "seed": 19, "wide": 1.3, "colors": "forest_evening"},
    },
    "waterside_night": {
        "reeds_tall": {"size": (440, 560), "blades": 26, "seed": 17},
        "reeds_low": {"size": (620, 280), "blades": 36, "seed": 29},
    },
    "night_field": {
        "reeds_tall": {"size": (560, 480), "blades": 20, "seed": 46, "wide": 1.8},
        "reeds_low": {"size": (620, 260), "blades": 32, "seed": 52, "wide": 1.3},
    },
}
COLORS = {
    "pond_day": {"root": (44, 78, 42), "body": (86, 120, 58), "tip": (146, 168, 88), "light": (198, 212, 132)},
    "grass_day": {"root": (22, 84, 22), "body": (52, 138, 24), "tip": (112, 186, 36), "light": (190, 228, 84)},
    "forest_evening": {"root": (26, 32, 12), "body": (62, 74, 20), "tip": (132, 120, 32), "light": (222, 186, 72)},
    "rice_evening": {"root": (88, 78, 22), "body": (150, 112, 34), "tip": (208, 154, 56), "light": (246, 206, 112)},
    "waterside_night": {"root": (10, 32, 34), "body": (22, 62, 56), "tip": (46, 96, 80), "light": (104, 156, 138)},
    "night_field": {"root": (4, 18, 24), "body": (10, 40, 42), "tip": (24, 72, 66), "light": (78, 136, 132)},
}


def smooth(x, lo, hi):
    t = ((x - lo) / (hi - lo)).clip(0, 1)
    return t * t * (3 - 2 * t)


def cut_pads(img, box, scale=5):
    crop = img.crop(box)
    big = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6))
    rgb = np.asarray(big).astype(float)
    g, b = rgb[..., 1], rgb[..., 2]
    # 水は青が強く、葉は青が弱い。明るさで割って、かげの部分も拾う
    alpha = smooth((g - b) / (g + 1), 0.13, 0.24)
    rgb[..., 2] = np.minimum(b, g * 0.72)  # ふちに残った水の青みを取る
    return Image.fromarray(np.dstack([rgb.clip(0, 255), alpha * 255]).astype("uint8"), "RGBA")


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def draw_blade(layer, rng, colors, root, tip, width, shade):
    """根元から葉先へ、細くなりながらしなる1枚の葉"""
    d = ImageDraw.Draw(layer)
    bend = (root[0] + (tip[0] - root[0]) * 0.16, root[1] + (tip[1] - root[1]) * 0.78)
    n = 46
    pts = []
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * root[0] + 2 * t * (1 - t) * bend[0] + t * t * tip[0]
        y = (1 - t) ** 2 * root[1] + 2 * t * (1 - t) * bend[1] + t * t * tip[1]
        pts.append((x, y))
    sides = []
    for i, (x, y) in enumerate(pts):
        t = i / n
        ax, ay = pts[max(0, i - 1)]
        bx, by = pts[min(n, i + 1)]
        length = math.hypot(bx - ax, by - ay) or 1
        nx, ny = -(by - ay) / length, (bx - ax) / length
        w = width * (0.62 + 0.38 * math.sin(min(1, t * 1.7) * math.pi / 2)) * (1 - t ** 2.6) ** 0.8 + 0.6
        sides.append((x, y, nx * w, ny * w))
    sunny = rng.random() < 0.5
    for i in range(n):
        t = i / n
        base = mix(colors["root"], colors["body"], min(1, t * 1.9))
        base = mix(base, colors["tip"], max(0, t - 0.35) / 0.65 * 0.85)
        base = tuple(c * shade for c in base)
        x0, y0, a0, b0 = sides[i]
        x1, y1, a1, b1 = sides[i + 1]
        fill = lambda c: tuple(int(v) for v in c) + (255,)
        d.polygon([(x0 - a0, y0 - b0), (x0 + a0, y0 + b0), (x1 + a1, y1 + b1), (x1 - a1, y1 - b1)], fill=fill(base))
        # 片側に光、反対側にかげ。まんなかの筋で葉らしく見せる
        lit = mix(base, colors["light"], (0.5 if sunny else 0.2) * min(1, t * 1.6) * shade)
        dark = mix(base, colors["root"], 0.35)
        d.polygon([(x0, y0), (x0 + a0, y0 + b0), (x1 + a1, y1 + b1), (x1, y1)], fill=fill(lit))
        d.polygon([(x0 - a0, y0 - b0), (x0 - a0 * 0.62, y0 - b0 * 0.62), (x1 - a1 * 0.62, y1 - b1 * 0.62), (x1 - a1, y1 - b1)], fill=fill(dark))


def draw_leaf(size, colors):
    """ひらひら落ちる葉。上が明るく、まんなかに筋"""
    ss = 4
    w, h = (v * ss for v in size)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    top, bottom = [], []
    for i in range(61):
        t = i / 60
        x = w * (0.16 + 0.8 * t)
        y = h * (0.56 - 0.1 * math.sin(t * math.pi))
        half = h * 0.36 * math.sin(math.pi * t ** 0.8) ** 0.85 * (1 + 0.05 * math.sin(t * 40))
        top.append((x, y - half))
        bottom.append((x, y + half))
    vein = [(x1, (y1 + y2) / 2) for (x1, y1), (_, y2) in zip(top, bottom)]
    d.polygon(top + vein[::-1], fill=tuple(int(c) for c in mix(colors["tip"], colors["light"], 0.75)) + (255,))
    d.polygon(bottom + vein[::-1], fill=tuple(int(c) for c in mix(colors["body"], colors["tip"], 0.9)) + (255,))
    d.line([(w * 0.03, h * 0.7)] + vein, fill=colors["body"] + (255,), width=2 * ss)
    return img.resize(size, Image.LANCZOS)


def draw_ear(layer, rng, colors, root, tip, ss):
    """実った稲の穂。茎の先から、重みで弓なりにたれる"""
    d = ImageDraw.Draw(layer)
    side = 1 if tip[0] >= root[0] else -1
    length = rng.uniform(128, 156) * ss
    line = lambda t: (tip[0] + side * length * 0.6 * t ** 1.35, tip[1] + length * (-0.26 * math.sin(t * 2.5) + 0.86 * t ** 2.3))
    bend = (root[0] + (tip[0] - root[0]) * 0.1, root[1] + (tip[1] - root[1]) * 0.7)
    stem = [((1 - t) ** 2 * root[0] + 2 * t * (1 - t) * bend[0] + t * t * tip[0], (1 - t) ** 2 * root[1] + 2 * t * (1 - t) * bend[1] + t * t * tip[1]) for t in (i / 30 for i in range(31))]
    d.line(stem + [line(i / 30) for i in range(1, 29)], fill=tuple(int(c) for c in mix(colors["body"], colors["tip"], 0.4)) + (255,), width=3 * ss, joint="curve")
    for i in range(30):
        t = 0.3 + 0.7 * i / 29
        x, y = line(t)
        x2, y2 = line(min(1, t + 0.03) if t < 0.97 else t - 0.03)
        ang = math.atan2(y2 - y, x2 - x) if t < 0.97 else math.atan2(y - y2, x - x2)
        ang += (0.5 if i % 2 else -0.5) + rng.uniform(-0.12, 0.12)
        gl, gw = rng.uniform(8.5, 10.5) * ss, rng.uniform(3.6, 4.4) * ss
        cx, cy = x + math.cos(ang) * gl * 0.7, y + math.sin(ang) * gl * 0.7
        grain = lambda k, ox=0, oy=0: [(cx + ox + math.cos(a) * gl * k * math.cos(ang) - math.sin(a) * gw * k * math.sin(ang),
                                       cy + oy + math.cos(a) * gl * k * math.sin(ang) + math.sin(a) * gw * k * math.cos(ang)) for a in (j * math.pi / 9 for j in range(18))]
        tone = rng.uniform(0, 0.55)
        d.polygon(grain(1.14), fill=tuple(int(c * 0.82) for c in colors["body"]) + (255,))
        d.polygon(grain(0.95), fill=tuple(int(c) for c in mix(colors["tip"], colors["light"], tone)) + (255,))
        d.polygon(grain(0.42, -0.8 * ss, -1.2 * ss), fill=tuple(int(c) for c in mix(colors["light"], (255, 240, 190), 0.4)) + (255,))


def draw_reeds(spec, colors):
    rng = random.Random(spec["seed"])
    ss = 3
    w, h = (v * ss for v in spec["size"])
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for i in range(spec["blades"]):
        depth = i / (spec["blades"] - 1)  # 0=奥、1=手前
        # かたよらないよう、横にならべた区画を飛び飛びに使う
        u = ((i * 0.618 + rng.uniform(-0.03, 0.03)) % 1) * 2 - 1
        x = w * (0.5 + 0.27 * u)
        # まんなかほど高く、奥ほど高い
        tall = h * (0.98 - 0.42 * depth) * (1 - 0.38 * u * u) * rng.uniform(0.72, 1.0)
        lean = (u * 0.34 + rng.uniform(-0.2, 0.2)) * tall
        tip = (min(w - 8 * ss, max(8 * ss, x + lean)), h - tall + 6 * ss)
        draw_blade(img, rng, colors, (x, h + 4 * ss), tip, rng.uniform(5.5, 9) * spec.get("wide", 1) * ss, 0.74 + 0.3 * depth)
    for i in range(spec.get("ears", 0)):
        u = ((i * 0.618 + 0.2) % 1) * 2 - 1
        x = w * (0.5 + 0.24 * u)
        tall = h * rng.uniform(0.66, 0.9) * (1 - 0.25 * u * u)
        draw_ear(img, rng, colors, (x, h), (x + (u * 0.2 + rng.uniform(-0.06, 0.06)) * tall, h - tall), ss)
    out = np.asarray(img.resize(spec["size"], Image.LANCZOS)).astype(float).copy()
    low = np.mgrid[: out.shape[0], : out.shape[1]][0] / out.shape[0]
    out[..., 3] *= 1 - smooth(low, 0.9, 1.0)  # 根元の切り口をぼかす
    return Image.fromarray(out.astype("uint8"), "RGBA")


if __name__ == "__main__":
    for name, pieces in LAYERS.items():
        picture = Image.open(BG / f"{name}.png").convert("RGB")
        out = BG / "layers" / name
        out.mkdir(parents=True, exist_ok=True)
        for piece, spec in pieces.items():
            if "cut" in spec:
                img = cut_pads(picture, spec["cut"])
            elif "leaf" in spec:
                img = draw_leaf(spec["leaf"], COLORS[name])
            else:
                img = draw_reeds(spec, COLORS[spec.get("colors", name)])
            img.save(out / f"{piece}.png", optimize=True)
            print("作成", name, piece, img.size)
