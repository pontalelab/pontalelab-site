import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch } from './helpers.mjs';

const srv = await startServer();
const browser = await launch();
after(async () => { await browser.close(); await srv.close(); });

test('印刷ページ: 6 まい・80mm 角・説明は隠れる・A4 1 ページ', async () => {
  const page = await browser.newPage();
  await page.goto(`${srv.url}/games/ikimono-kakurenbo/print.html`);
  await page.emulateMedia({ media: 'print' });
  const r = await page.evaluate(() => ({
    cards: [...document.querySelectorAll('.card')].map(e => e.getBoundingClientRect().width),
    hidden: [...document.querySelectorAll('.no-print')].every(e => getComputedStyle(e).display === 'none'),
    imgs: [...document.querySelectorAll('.card img')].every(i => i.complete && i.naturalWidth > 0),
  }));
  assert.equal(r.cards.length, 6);
  for (const w of r.cards) assert.ok(Math.abs(w - 302.4) <= 4, `width ${w}`);
  assert.ok(r.hidden);
  assert.ok(r.imgs);
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.equal(pages, 1);
});
