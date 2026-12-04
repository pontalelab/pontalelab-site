// 生き物アイコン（assets/icons/<id>.png, 256px・背景透明）を 3D モデルから描く
// 使い方: node tools/ikimono-kakurenbo/render-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, GAME } from './test/helpers.mjs';
import { CREATURES } from '../../games/ikimono-kakurenbo/src/creatures.js';

const out = path.join(GAME, 'assets/icons');
fs.mkdirSync(out, { recursive: true });
const srv = await startServer();
const browser = await launch();
for (const c of CREATURES) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  await page.goto(`${srv.url}/tools/ikimono-kakurenbo/test/fixtures/icon.html?id=${c.id}`);
  await page.waitForFunction(() => window.DONE, null, { timeout: 60000 });
  const big = path.join(out, `${c.id}.big.png`);
  await page.locator('canvas').screenshot({ path: big, omitBackground: true });
  await page.close();
  // 256px に縮小（ImageMagick）
  const { execFileSync } = await import('node:child_process');
  execFileSync('convert', [big, '-trim', '+repage', '-resize', '236x236', '-background', 'none', '-gravity', 'center', '-extent', '256x256', '-strip', path.join(out, `${c.id}.png`)]);  // 余白を切って大きさをそろえる
  fs.unlinkSync(big);
  console.log('icon', c.id);
}
await browser.close(); await srv.close();
