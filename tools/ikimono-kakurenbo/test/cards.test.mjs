import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { startServer, launch, makeCamVideo, card, TMP } from './helpers.mjs';

const srv = await startServer();
after(() => srv.close());

for (let n = 1; n <= 6; n++) {
  test(`card-${n} は ${n - 1} 番として認識される`, async () => {
    const cam = makeCamVideo([{ png: card(n), seconds: 3 }], path.join(TMP, `card${n}.y4m`));
    const browser = await launch({ camVideo: cam });
    try {
      const page = await browser.newPage({ viewport: { width: 640, height: 480 } });
      await page.goto(`${srv.url}/tools/ikimono-kakurenbo/test/fixtures/track.html`);
      await page.waitForFunction(() => window.FOUND !== undefined, null, { timeout: 30000 });
      assert.equal(await page.evaluate(() => window.FOUND), n - 1);
    } finally { await browser.close(); }
  });
}
