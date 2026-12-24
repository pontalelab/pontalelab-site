#!/usr/bin/env python3
"""アメンボレース の BGM を作る。

元の mp3（OpenTracks「Obtain」by RockCapers、ループ曲）を
AAC（m4a）に変換し、かんたんな難読化をかけて games/amenbo/bgm.dat に書き出す。
OpenTracks の音源利用ライセンスは「コンバート等を行わず、利用者が容易に音源ファイルに
アクセス・複製できる状態での利用」を禁止しているため、音声ファイルのまま置かない。

使い方：python3 tools/amenbo-build/make-bgm.py <元の mp3>
復号はゲーム側（games/amenbo/index.html の Bgm）で行う。形式はチンアナゴと同じ：
  先頭 4 バイト "AMB1" ＋ 各バイトを ((i*31+90) & 255) と XOR
"""
import os, subprocess, sys, tempfile

src = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = os.path.join(root, 'games', 'amenbo', 'bgm.dat')
with tempfile.TemporaryDirectory() as d:
    m4a = os.path.join(d, 'bgm.m4a')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-vn',
                    '-c:a', 'aac', '-b:a', '112k', '-ar', '44100', m4a], check=True)
    raw = open(m4a, 'rb').read()
enc = bytearray(b'AMB1')
enc += bytes(b ^ ((i * 31 + 90) & 255) for i, b in enumerate(raw))
open(out, 'wb').write(enc)
print(out, len(enc), 'bytes')
