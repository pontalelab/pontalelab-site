import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { startServer, launch, makeCamVideo, card, TMP, denyCamera } from './helpers.mjs';
import { CREATURES } from '../../../games/ikimono-kakurenbo/src/creatures.js';

const srv = await startServer();
after(() => srv.close());
const GAME_URL = () => `${srv.url}/games/ikimono-kakurenbo/`;
const active = page => page.evaluate(() => document.querySelector('section[data-screen].active')?.dataset.screen);

async function openAndStart(page, n) {
  await page.goto(GAME_URL());
  await page.click('#playBtn');
  await page.click(`#countPicker button[data-n="${n}"]`);
  await page.addScriptTag({ content: `window.TOASTS=[];new MutationObserver(()=>{const t=document.querySelector('#toast').textContent.trim();if(t&&window.TOASTS.at(-1)!==t)window.TOASTS.push(t)}).observe(document.querySelector('#toast'),{subtree:true,childList:true,characterData:true});window.AR_RUNNING=()=>!document.querySelector('#loading').classList.contains('hide')?false:document.querySelector('#arStage video')!==null;new MutationObserver(()=>{const id=document.querySelector('#toast').dataset.creature;if(id&&!window.FIRST_ID)window.FIRST_ID=id}).observe(document.querySelector('#toast'),{attributes:true});` });
  await page.click('#startBtn');
}

test('フロー: 3 ひき えらんで 3 まい みつけたらクリア（同じカードは数えない）', async () => {
  const cam = makeCamVideo([{ png: card(1), seconds: 3 }, { png: null, seconds: 2 }, { png: card(1), seconds: 3 },
    { png: null, seconds: 2 }, { png: card(4), seconds: 3 }, { png: null, seconds: 2 }, { png: card(6), seconds: 3 }, { png: null, seconds: 2 }],
    path.join(TMP, 'flow.y4m'));
  const browser = await launch({ camVideo: cam });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await openAndStart(page, 3);
    assert.equal(await active(page), 'seek');
    assert.equal(await page.textContent('#remaining'), '3');
    await page.waitForFunction(() => document.querySelector('#remaining').textContent === '2', null, { timeout: 60000 });
    await page.waitForFunction(() => window.TOASTS.some(t => t.includes('もう みつけたよ')), null, { timeout: 60000 });
    assert.equal(await page.textContent('#remaining'), '2');
    // ぜんぶ見つけても すぐには結果画面に行かず、カメラのまま遊べる
    await page.waitForFunction(() => document.querySelector('#remaining').textContent === '0', null, { timeout: 90000 });
    await page.waitForSelector('#resultBtn', { state: 'visible', timeout: 5000 });
    await page.waitForTimeout(5000);
    assert.equal(await active(page), 'seek');
    assert.equal(await page.evaluate(() => window.AR_RUNNING()), true);
    await page.click('#resultBtn');
    await page.waitForFunction(() => document.querySelector('section[data-screen="clear"]').classList.contains('active'), null, { timeout: 10000 });
    assert.equal(await page.locator('section[data-screen="clear"] .icon').count(), 3);
    // カード1 から出たのは、このゲームで カード1 に わりあてられた いきもの
    const { cast, firstId } = await page.evaluate(() => ({ cast: document.body.dataset.cast.split(',').map(Number), firstId: window.FIRST_ID }));
    assert.equal(cast.length, 6);
    assert.equal(firstId, CREATURES[cast[0]].id);
    assert.ok((await page.evaluate(() => window.TOASTS)).some(t => t.includes(`${CREATURES[cast[0]].name} みつけた！`)));
  } finally { await browser.close(); }
});

test('カメラを拒否するとエラー画面（camera-denied）', async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await denyCamera(page);
    await openAndStart(page, 6);
    await page.waitForSelector('#errorKind[data-kind="camera-denied"]', { timeout: 20000 });
    assert.equal(await active(page), 'error');
    assert.ok(await page.isVisible('#retryBtn'));
  } finally { await browser.close(); }
});

test('ライブラリの読み込みに失敗するとエラー画面（load-failed）', async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route('**/lib/controller-*.js', r => r.abort());
    await openAndStart(page, 6);
    await page.waitForSelector('#errorKind[data-kind="load-failed"]', { timeout: 25000 });
  } finally { await browser.close(); }
});

test('画面を離れて戻るとカメラ再開・見つけた数は保持', async () => {
  const cam = makeCamVideo([{ png: card(1), seconds: 3 }, { png: null, seconds: 2 }, { png: card(4), seconds: 3 }, { png: null, seconds: 2 }],
    path.join(TMP, 'vis.y4m'));
  const browser = await launch({ camVideo: cam });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await openAndStart(page, 6);
    await page.waitForFunction(() => Number(document.querySelector('#remaining').textContent) <= 5, null, { timeout: 60000 });
    const before = Number(await page.textContent('#remaining'));
    await page.evaluate(() => {
      const set = v => Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
      set('hidden'); document.dispatchEvent(new Event('visibilitychange'));
      window.VIS_DONE = new Promise(r => setTimeout(() => { set('visible'); document.dispatchEvent(new Event('visibilitychange')); r(); }, 1500));
    });
    await page.evaluate(() => window.VIS_DONE);
    assert.equal(Number(await page.textContent('#remaining')), before);
    await page.waitForFunction(b => Number(document.querySelector('#remaining').textContent) === b - 1, before, { timeout: 60000 });
  } finally { await browser.close(); }
});

test('カメラが無い（PC など）とエラー画面（no-camera）', async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => Object.defineProperty(navigator, 'mediaDevices', { configurable: true, get: () => undefined }));
    await openAndStart(page, 6);
    await page.waitForSelector('#errorKind[data-kind="no-camera"]', { timeout: 20000 });
  } finally { await browser.close(); }
});

test('古いブラウザで本体が読み込めないと「うごかない」案内（unsupported）', async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route('**/src/main.js', r => r.abort());
    await page.goto(GAME_URL());
    await page.click('#playBtn');
    await page.waitForSelector('#errorKind[data-kind="unsupported"]', { timeout: 10000 });
    assert.equal(await active(page), 'error');
  } finally { await browser.close(); }
});

test('かんさつ: 見つけた いきものを 大きく見られる（拡大ボタン・とじると カメラ再開）', async () => {
  const cam = makeCamVideo([{ png: card(1), seconds: 3 }, { png: null, seconds: 2 }], path.join(TMP, 'obs.y4m'));
  const browser = await launch({ camVideo: cam });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await openAndStart(page, 6);
    assert.equal(await page.isVisible('#observeBtn'), false);           // まだ見つけていないときは出ない
    await page.waitForFunction(() => document.querySelector('#remaining').textContent === '5', null, { timeout: 60000 });
    await page.waitForSelector('#observeBtn', { state: 'visible' });
    await page.click('#observeBtn');
    await page.waitForSelector('#observe[data-ready="1"]', { timeout: 20000 });
    const cast = await page.evaluate(() => document.body.dataset.cast.split(',').map(Number));
    assert.equal(await page.getAttribute('#observe', 'data-creature'), CREATURES[cast[0]].id);
    assert.equal(await page.textContent('#obsName'), CREATURES[cast[0]].name);
    assert.equal(await page.locator('#observe canvas').count(), 1);
    const z0 = Number(await page.getAttribute('#observe', 'data-zoom'));
    await page.click('#zoomIn'); await page.click('#zoomIn');
    await page.waitForTimeout(400);
    const z1 = Number(await page.getAttribute('#observe', 'data-zoom'));
    assert.ok(z1 > z0, `zoom ${z0} -> ${z1}`);
    await page.click('#zoomOut');
    await page.waitForTimeout(400);
    assert.ok(Number(await page.getAttribute('#observe', 'data-zoom')) < z1);
    // うごかす: モードを切りかえて 1本指（ドラッグ）で 見る場所を ずらせる
    const pan0 = await page.getAttribute('#observe', 'data-pan');
    await page.click('#moveMode');
    assert.equal(await page.getAttribute('#observe', 'data-mode'), 'move');
    const box = await page.locator('#obsStage').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.45);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height * 0.45 + 60, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    const pan1 = await page.getAttribute('#observe', 'data-pan');
    assert.notEqual(pan1, pan0, 'pan changed');
    // 何度ずらしても 生き物のまわりから はなれすぎない
    for (let k = 0; k < 6; k++) {
      await page.mouse.move(box.x + 40, box.y + 120); await page.mouse.down();
      await page.mouse.move(box.x + box.width - 40, box.y + box.height - 200, { steps: 6 }); await page.mouse.up();
    }
    const [px, py, pz] = (await page.getAttribute('#observe', 'data-pan')).split(',').map(Number);
    assert.ok(Math.abs(px) <= 0.61 && py >= -0.01 && py <= 1.01 && Math.abs(pz) <= 0.61, `clamped ${px},${py},${pz}`);
    await page.click('#moveMode');
    assert.equal(await page.getAttribute('#observe', 'data-mode'), 'rotate');
    await page.click('#obsReset');
    await page.waitForTimeout(900);
    assert.equal(await page.getAttribute('#observe', 'data-pan'), pan0);
    assert.equal(await page.isVisible('#obsPrev'), false);              // 1 ぴきだけなら 切りかえ なし
    await page.click('#obsClose');
    await page.waitForSelector('#observe', { state: 'hidden' });
    assert.equal(await active(page), 'seek');
    await page.waitForFunction(() => document.querySelector('#arStage video')?.srcObject?.active, null, { timeout: 20000 });
    assert.equal(await page.textContent('#remaining'), '5');
  } finally { await browser.close(); }
});

test('かんさつ: 結果画面の ずかんを タップしても 開く', async () => {
  const cam = makeCamVideo([{ png: card(2), seconds: 3 }, { png: null, seconds: 2 }], path.join(TMP, 'obs2.y4m'));
  const browser = await launch({ camVideo: cam });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await openAndStart(page, 1);
    await page.waitForSelector('#resultBtn', { state: 'visible', timeout: 60000 });
    await page.click('#resultBtn');
    await page.waitForFunction(() => document.querySelector('section[data-screen="clear"]').classList.contains('active'));
    await page.click('section[data-screen="clear"] .icon');
    await page.waitForSelector('#observe[data-ready="1"]', { timeout: 20000 });
    const cast = await page.evaluate(() => document.body.dataset.cast.split(',').map(Number));
    assert.equal(await page.getAttribute('#observe', 'data-creature'), CREATURES[cast[1]].id);
    await page.click('#obsClose');
    await page.waitForSelector('#observe', { state: 'hidden' });
    assert.equal(await active(page), 'clear');
  } finally { await browser.close(); }
});
