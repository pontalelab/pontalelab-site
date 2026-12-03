// テスト共通: 静的サーバー・偽カメラ映像・ブラウザ起動
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const GAME = path.join(REPO, 'games/ikimono-kakurenbo');
export const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ikimono-test-'));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary', '.mind': 'application/octet-stream',
};

export function startServer(root = REPO) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(root, p);
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}`;
    resolve({ url, close: () => new Promise(r => server.close(r)) });
  }));
}

/** frames: [{png: string|null, seconds: number}] → 640x480 15fps y4m */
export function makeCamVideo(frames, out) {
  const args = ['-loglevel', 'error', '-y'];
  const filters = [];
  frames.forEach((f, i) => {
    if (f.png) {
      args.push('-loop', '1', '-t', String(f.seconds), '-i', f.png);
      filters.push(`[${i}:v]scale=340:340,pad=640:480:150:70:color=0x8a7a66,fps=15,format=yuv420p,setsar=1[v${i}]`);
    } else {
      args.push('-f', 'lavfi', '-t', String(f.seconds), '-i', 'color=c=0x8a7a66:s=640x480:r=15');
      filters.push(`[${i}:v]fps=15,format=yuv420p,setsar=1[v${i}]`);
    }
  });
  filters.push(frames.map((_, i) => `[v${i}]`).join('') + `concat=n=${frames.length}:v=1:a=0[out]`);
  args.push('-filter_complex', filters.join(';'), '-map', '[out]', out);
  execFileSync('ffmpeg', args);
  return out;
}

/** 実機でカメラを「許可しない」を押したときと同じ NotAllowedError を返すようにする */
export function denyCamera(page) {
  return page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'));
  });
}

export function launch({ camVideo, denyCamera = false } = {}) {
  const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'];
  if (camVideo) args.push(`--use-file-for-fake-video-capture=${camVideo}`);
  if (!denyCamera) args.push('--use-fake-ui-for-media-stream');
  else args.push('--deny-permission-prompts');
  return chromium.launch({ args });
}

export const card = n => path.join(GAME, `assets/cards/card-${n}.png`);
