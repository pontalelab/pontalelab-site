// カード SVG → PNG（800x800）→ MindAR 認識データ targets.mind
// 使い方: python3 -I tools/ikimono-kakurenbo/gen-cards.py <svgdir> && node tools/ikimono-kakurenbo/compile-targets.mjs <svgdir>
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, GAME } from './test/helpers.mjs';

const svgDir = path.resolve(process.argv[2] || '.');
const cardsDir = path.join(GAME, 'assets/cards');
fs.mkdirSync(cardsDir, { recursive: true });

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
for (let n = 1; n <= 6; n++) {
  await page.goto('file://' + path.join(svgDir, `card-${n}.svg`));
  await page.screenshot({ path: path.join(cardsDir, `card-${n}.png`), omitBackground: true });
}
const srv = await startServer();
await page.goto(`${srv.url}/tools/ikimono-kakurenbo/test/fixtures/compile.html`);
await page.waitForFunction(() => window.MIND, null, { timeout: 600000 });
const bytes = await page.evaluate(() => window.MIND);
fs.writeFileSync(path.join(GAME, 'assets/targets.mind'), Buffer.from(bytes));
console.log('targets.mind', bytes.length, 'bytes');
await browser.close(); await srv.close();
