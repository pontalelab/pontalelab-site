#!/usr/bin/env python3
"""glb のテクスチャを縮小・再圧縮してスマホ向けに軽くする。

使い方: python3 -I tools/ikimono-kakurenbo/optimize-glb.py <入力.glb> <出力.glb> [最大px=1024] [JPEG品質=82]
- 埋め込み画像（bufferView 参照）を最大px に縮小し、JPEG で書き直す（PNG で透過があれば PNG のまま）
- それ以外（メッシュ・マテリアル）はそのまま。バッファを詰め直して書き出す
"""
import io
import json
import struct
import sys

from PIL import Image


def read_glb(path):
    data = open(path, 'rb').read()
    magic, version, _ = struct.unpack('<4sII', data[:12])
    assert magic == b'glTF' and version == 2, 'glTF 2.0 binary only'
    off, gltf, binary = 12, None, b''
    while off < len(data):
        length, ctype = struct.unpack('<I4s', data[off:off + 8])
        chunk = data[off + 8:off + 8 + length]
        if ctype == b'JSON':
            gltf = json.loads(chunk)
        elif ctype == b'BIN\x00':
            binary = chunk
        off += 8 + length
    return gltf, binary


def shrink(img_bytes, mime, max_px, quality):
    im = Image.open(io.BytesIO(img_bytes))
    if max(im.size) > max_px:
        im.thumbnail((max_px, max_px), Image.LANCZOS)
    out = io.BytesIO()
    has_alpha = im.mode in ('RGBA', 'LA') and im.getextrema()[-1][0] < 255
    if mime == 'image/png' and has_alpha:
        im.save(out, 'PNG', optimize=True)
        return out.getvalue(), 'image/png'
    im.convert('RGB').save(out, 'JPEG', quality=quality, optimize=True, progressive=True)
    return out.getvalue(), 'image/jpeg'


def main():
    src, dst = sys.argv[1], sys.argv[2]
    max_px = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
    quality = int(sys.argv[4]) if len(sys.argv) > 4 else 82
    gltf, binary = read_glb(src)
    views = gltf['bufferViews']
    replaced = {}
    for im in gltf.get('images', []):
        if 'bufferView' not in im:
            continue
        bv = views[im['bufferView']]
        start = bv.get('byteOffset', 0)
        new, mime = shrink(binary[start:start + bv['byteLength']], im.get('mimeType', 'image/jpeg'), max_px, quality)
        replaced[im['bufferView']] = new
        im['mimeType'] = mime
    # バッファを詰め直す（4バイト境界）
    out = bytearray()
    for i, bv in enumerate(views):
        if bv.get('buffer', 0) != 0:
            continue
        chunk = replaced.get(i)
        if chunk is None:
            start = bv.get('byteOffset', 0)
            chunk = binary[start:start + bv['byteLength']]
        while len(out) % 4:
            out.append(0)
        bv['byteOffset'] = len(out)
        bv['byteLength'] = len(chunk)
        out += chunk
    while len(out) % 4:
        out.append(0)
    gltf['buffers'][0]['byteLength'] = len(out)
    js = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    js += b' ' * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(dst, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<I4s', len(js), b'JSON') + js)
        f.write(struct.pack('<I4s', len(out), b'BIN\x00') + bytes(out))
    print(f'{src} -> {dst}: {total // 1024} KB')


if __name__ == '__main__':
    main()
