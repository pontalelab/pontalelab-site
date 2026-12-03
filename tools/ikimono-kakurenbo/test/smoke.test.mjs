import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch } from './helpers.mjs';

const srv = await startServer();
const browser = await launch();
after(async () => { await browser.close(); await srv.close(); });

test('同梱ライブラリが読み込める', async () => {
  const page = await browser.newPage();
  await page.goto(`${srv.url}/tools/ikimono-kakurenbo/test/fixtures/smoke.html`);
  await page.waitForFunction(() => window.RESULT, null, { timeout: 30000 });
  const r = await page.evaluate(() => window.RESULT);
  assert.equal(r.compiler, 'function');
  assert.equal(r.revision, '160');
  assert.equal(r.gltf, 'function');
});
