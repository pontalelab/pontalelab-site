import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { startServer, launch, makeCamVideo, card, TMP, denyCamera } from './helpers.mjs';

const srv = await startServer();
after(() => srv.close());
const FIX = `/tools/ikimono-kakurenbo/test/fixtures/ar.html`;

test('card-3 を映すと onFound(2)、生き物が描かれる', async () => {
  const cam = makeCamVideo([{ png: card(3), seconds: 4 }], path.join(TMP, 'ar3.y4m'));
  const browser = await launch({ camVideo: cam });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
    await page.goto(srv.url + FIX);
    await page.click('#startBtn');
    await page.waitForFunction(() => window.FOUND.length > 0, null, { timeout: 40000 });
    assert.equal(await page.evaluate(() => window.FOUND[0]), 2);
    await page.waitForTimeout(1000);
    assert.equal(await page.evaluate(() => window.AR.running), true);
    await page.screenshot({ path: path.join(TMP, 'ar3.png') });
    console.log('screenshot:', path.join(TMP, 'ar3.png'));
  } finally { await browser.close(); }
});

test('カメラ拒否で camera-denied', async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await denyCamera(page);
    await page.goto(srv.url + FIX);
    await page.click('#startBtn');
    await page.waitForFunction(() => window.ERR, null, { timeout: 20000 });
    assert.equal(await page.evaluate(() => window.ERR), 'camera-denied');
  } finally { await browser.close(); }
});

test('setCast を続けて呼んでも、前の割り当ての生き物は まざらない', async () => {
  const cam = makeCamVideo([{ png: null, seconds: 2 }], path.join(TMP, 'blank.y4m'));
  const browser = await launch({ camVideo: cam });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
    await page.goto(srv.url + FIX);
    await page.click('#startBtn');
    await page.waitForFunction(() => window.STARTED, null, { timeout: 40000 });
    const ids = await page.evaluate(async () => {
      window.AR.setCast([6, 7, 8, 9, 10, 0]);   // あり らいおん ペンギン ティラノ パンダ てんとうむし
      window.AR.setCast([1, 2, 3, 4, 5, 0]);    // すぐ入れかえる
      await window.AR.celebrate(0, 'new');
      await new Promise(r => setTimeout(r, 4000)); // 前の割り当ての読み込みが終わるのを待つ
      return window.AR.modelIds(0);
    });
    assert.deepEqual(ids, ['frog']);
  } finally { await browser.close(); }
});
