#!/usr/bin/env python3
"""いきもの かくれんぼ のカード SVG を生成する。

使い方: python3 -I tools/ikimono-kakurenbo/gen-cards.py <出力ディレクトリ>
card-1.svg … card-6.svg を出力する（800x800）。PNG化と認識データ生成は compile-targets.mjs。

認識しやすさが最優先：太い黒フチの図形を大量に、大きさ・角度・色をばらして重ねる。
左右対称や規則的な繰り返しは避ける（カード同士・カード内で特徴点が似ると誤認識する）。
"""
import math
import os
import random
import sys

W = 800
INK = '#2a1f17'
CENTER_R = 112

CARDS = [
    # (テーマ, 縁の色, 背景色, 名前メモ)
    ('leaf', '#ff3d4f', '#e9f7d4', 'ladybug'),
    ('pond', '#5fd068', '#d4f0ff', 'frog'),
    ('flower', '#ffb02e', '#fff2d6', 'butterfly'),
    ('mushroom', '#b68a5c', '#efe4ff', 'snail'),
    ('berry', '#4fb3ff', '#fff0e6', 'bird'),
    ('stone', '#3fae8a', '#f3ead8', 'turtle'),
]


def rnd_color(r, palette):
    return r.choice(palette)


# ---------- 背景の図形 ----------
def leaf(r, x, y, s, a):
    c = rnd_color(r, ['#2f9e3d', '#5fd068', '#1b6b2a', '#9be06b', '#c6e86a', '#3c8d2f'])
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
            f'<path d="M0,-40 C26,-26 26,26 0,40 C-26,26 -26,-26 0,-40Z" fill="{c}" stroke="{INK}" stroke-width="5"/>'
            f'<path d="M0,-34 L0,34 M0,-8 L12,-20 M0,8 L-12,-4 M0,20 L10,10" stroke="{INK}" stroke-width="3" fill="none"/></g>')


def pond(r, x, y, s, a):
    k = r.random()
    if k < 0.55:
        c = rnd_color(r, ['#3fae4f', '#6fd06a', '#2c8a3c', '#a6e07a'])
        return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
                f'<path d="M0,0 L34,-8 A35,35 0 1 1 30,-18 Z" fill="{c}" stroke="{INK}" stroke-width="5"/>'
                f'<path d="M0,0 L-20,14 M0,0 L-6,-24 M0,0 L10,22" stroke="{INK}" stroke-width="2.5"/></g>')
    if k < 0.8:
        c = rnd_color(r, ['#ffffff', '#9fdcff', '#5cbcf5'])
        return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
                f'<ellipse rx="34" ry="16" fill="none" stroke="{INK}" stroke-width="5"/>'
                f'<ellipse rx="20" ry="9" fill="{c}" stroke="{INK}" stroke-width="3"/></g>')
    c = rnd_color(r, ['#ff8fb4', '#ffffff', '#ffd23f'])
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
            + ''.join(f'<ellipse cx="0" cy="-16" rx="9" ry="18" transform="rotate({i * 60})" fill="{c}" stroke="{INK}" stroke-width="4"/>' for i in range(6))
            + f'<circle r="8" fill="#ffd23f" stroke="{INK}" stroke-width="4"/></g>')


def flower(r, x, y, s, a):
    petal = rnd_color(r, ['#ff5c8a', '#ffd23f', '#ffffff', '#b98cff', '#ff8a3d', '#5cc8ff'])
    core = rnd_color(r, ['#ffb000', '#7a4a1f', '#ff3d4f'])
    n = r.choice([5, 6, 8])
    petals = ''.join(f'<ellipse cx="0" cy="-22" rx="12" ry="22" transform="rotate({i * 360 / n:.0f})" fill="{petal}" stroke="{INK}" stroke-width="4"/>' for i in range(n))
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">{petals}'
            f'<circle r="12" fill="{core}" stroke="{INK}" stroke-width="4"/></g>')


def mushroom(r, x, y, s, a):
    if r.random() < 0.7:
        cap = rnd_color(r, ['#ff3d4f', '#b98cff', '#ff8a3d', '#8a5cff', '#e0559a'])
        dots = ''.join(f'<circle cx="{r.uniform(-22, 22):.0f}" cy="{r.uniform(-24, -8):.0f}" r="{r.uniform(3, 7):.0f}" fill="#fff" stroke="{INK}" stroke-width="2"/>' for _ in range(3))
        return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
                f'<path d="M-10,0 L-12,30 L12,30 L10,0Z" fill="#fff4dc" stroke="{INK}" stroke-width="5"/>'
                f'<path d="M-36,2 C-36,-40 36,-40 36,2Z" fill="{cap}" stroke="{INK}" stroke-width="5"/>{dots}</g>')
    c = rnd_color(r, ['#7aa8ff', '#b98cff', '#9fdcff'])
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
            f'<path d="M0,-24 C14,-4 16,8 0,16 C-16,8 -14,-4 0,-24Z" fill="{c}" stroke="{INK}" stroke-width="4"/></g>')


def berry(r, x, y, s, a):
    k = r.random()
    if k < 0.5:
        c = rnd_color(r, ['#ff3d4f', '#ff8a3d', '#8a2be2', '#c81e33', '#ffb000'])
        bs = ''.join(f'<circle cx="{dx}" cy="{dy}" r="11" fill="{c}" stroke="{INK}" stroke-width="4"/>' for dx, dy in [(-12, 6), (12, 6), (0, -12)])
        return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
                f'<path d="M0,-12 L0,-34 L14,-40" stroke="{INK}" stroke-width="4" fill="none"/>{bs}'
                f'<circle cx="-15" cy="3" r="3" fill="#fff"/></g>')
    if k < 0.8:
        c = rnd_color(r, ['#ff9f43', '#e8a400', '#c0392b', '#7fc35a'])
        return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
                f'<path d="M0,-30 L8,-10 L28,-12 L14,2 L22,22 L0,12 L-22,22 L-14,2 L-28,-12 L-8,-10Z" fill="{c}" stroke="{INK}" stroke-width="4"/></g>')
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
            f'<path d="M-40,0 Q0,-14 40,4" stroke="#7a4a1f" stroke-width="12" fill="none" stroke-linecap="round"/>'
            f'<path d="M-40,0 Q0,-14 40,4" stroke="{INK}" stroke-width="3" fill="none"/></g>')


def stone(r, x, y, s, a):
    if r.random() < 0.75:
        c = rnd_color(r, ['#9e9e9e', '#cfc6b8', '#7d7468', '#e0d6c2', '#b5a48a', '#5f5a55'])
        pts = []
        n = r.randint(6, 9)
        for i in range(n):
            ang = 2 * math.pi * i / n
            rr = r.uniform(22, 36)
            pts.append(f'{math.cos(ang) * rr * 1.3:.0f},{math.sin(ang) * rr:.0f}')
        return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
                f'<polygon points="{" ".join(pts)}" fill="{c}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                f'<path d="M-12,-8 L-2,-14" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>')
    c = rnd_color(r, ['#ffd6c2', '#fff1c2', '#ffb3c7'])
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})">'
            f'<path d="M0,22 L-26,-10 C-14,-30 14,-30 26,-10Z" fill="{c}" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M0,22 L-12,-24 M0,22 L0,-27 M0,22 L12,-24" stroke="{INK}" stroke-width="2.5"/></g>')


SHAPES = {'leaf': leaf, 'pond': pond, 'flower': flower, 'mushroom': mushroom, 'berry': berry, 'stone': stone}


# ---------- 中央の「？」マーク（座標は -100..100） ----------
# どの生き物が出るかはゲームごとにランダムなので、カードには「？」だけを描く。
def mystery(edge, r):
    sparkles = ''.join(
        f'<path transform="translate({x} {y}) scale({s_})" d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4Z" fill="#ffd23f" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
        for x, y, s_ in [(r.uniform(-80, 80), r.uniform(-80, 80), r.uniform(0.7, 1.4)) for _ in range(r.randint(2, 5))])
    tilt = r.uniform(-25, 25)
    return (f'{sparkles}<g transform="rotate({tilt:.0f})">'
            f'<text x="0" y="52" font-family="Arial Rounded MT Bold, Arial Black, Arial, sans-serif" font-size="150" font-weight="900" '
            f'text-anchor="middle" fill="{edge}" stroke="{INK}" stroke-width="10" paint-order="stroke fill">?</text>'
            f'<text x="-14" y="10" font-family="Arial Rounded MT Bold, Arial Black, Arial, sans-serif" font-size="40" font-weight="900" '
            f'text-anchor="middle" fill="#fff" opacity=".55">?</text></g>')


def card_svg(idx):
    theme, edge, bg, _ = CARDS[idx]
    r = random.Random(1000 + idx * 7919)
    shape = SHAPES[theme]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 {W} {W}">',
           f'<rect width="{W}" height="{W}" rx="48" fill="{edge}"/>',
           f'<rect x="28" y="28" width="{W - 56}" height="{W - 56}" rx="30" fill="{bg}" stroke="{INK}" stroke-width="6"/>',
           '<clipPath id="in"><rect x="31" y="31" width="738" height="738" rx="28"/></clipPath><g clip-path="url(#in)">']
    # 背景の小さな点（細かい特徴点を増やす）
    for _ in range(90):
        x, y = r.uniform(30, W - 30), r.uniform(30, W - 30)
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(3, 8):.0f}" fill="{INK}" opacity="{r.uniform(.35, .8):.2f}"/>')
    # テーマ図形
    placed = 0
    while placed < 150:
        x, y = r.uniform(10, W - 10), r.uniform(10, W - 10)
        if math.hypot(x - W / 2, y - W / 2) < CENTER_R + 10:
            continue
        out.append(shape(r, x, y, r.uniform(0.55, 1.45), r.uniform(0, 360)))
        placed += 1
    out.append('</g>')
    # 中央の丸窓と生き物
    cx = cy = W / 2
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{CENTER_R + 16}" fill="{edge}" stroke="{INK}" stroke-width="6"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{CENTER_R}" fill="#fffdf7" stroke="{INK}" stroke-width="5"/>')
    out.append(f'<g transform="translate({cx} {cy}) scale(0.9)">{mystery(edge, r)}</g>')
    # 番号バッジ（左上）と星（右下）— 回転方向の手がかり
    out.append(f'<circle cx="92" cy="92" r="46" fill="#fffdf7" stroke="{INK}" stroke-width="6"/>')
    out.append(f'<text x="92" y="112" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-size="58" font-weight="900" text-anchor="middle" fill="{INK}">{idx + 1}</text>')
    out.append(f'<path transform="translate({W - 92} {W - 92}) scale(1.5)" d="M0,-30 L8,-10 L28,-10 L12,4 L18,24 L0,12 L-18,24 L-12,4 L-28,-10 L-8,-10Z" fill="#ffd23f" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>')
    out.append('</svg>')
    return '\n'.join(out)


def main():
    """gen-cards.py <カードSVGの出力先>"""
    outdir = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(outdir, exist_ok=True)
    for i in range(len(CARDS)):
        with open(os.path.join(outdir, f'card-{i + 1}.svg'), 'w', encoding='utf-8') as f:
            f.write(card_svg(i))
    print(f'wrote {len(CARDS)} cards to {outdir}')

if __name__ == '__main__':
    main()
