import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch } from './helpers.mjs';

const srv = await startServer();
const browser = await launch();
after(async () => { await browser.close(); await srv.close(); });

test('印刷ページ: 6 まい・70mm 角・説明は隠れる・A4 1 ページ', async () => {
  const page = await browser.newPage();
  await page.goto(`${srv.url}/games/ikimono-kakurenbo/print.html`);
  await page.emulateMedia({ media: 'print' });
  const r = await page.evaluate(() => ({
    cards: [...document.querySelectorAll('.card')].map(e => e.getBoundingClientRect().width),
    hidden: [...document.querySelectorAll('.no-print')].every(e => getComputedStyle(e).display === 'none'),
    imgs: [...document.querySelectorAll('.card img')].every(i => i.complete && i.naturalWidth > 0),
  }));
  assert.equal(r.cards.length, 6);
  for (const w of r.cards) assert.ok(Math.abs(w - 264.6) <= 4, `width ${w}`); // 70mm = 264.6px
  assert.ok(r.hidden);
  assert.ok(r.imgs);
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.equal(pages, 1);
});

test('印刷ページ: ブラウザが余白を広く取り、上下にURLや日付を入れても A4 1 ページに収まる', async () => {
  // ページの @page 指定はブラウザによって無視されるので、余白を CSS で上書きして厳しい条件を作る
  for (const [margin, header] of [['10mm', false], ['20mm 13mm', true], ['25mm 19mm', false], ['33mm 19mm', true]]) {
    const page = await browser.newPage();
    await page.goto(`${srv.url}/games/ikimono-kakurenbo/print.html`);
    await page.waitForFunction(() => [...document.images].every(i => i.complete));
    await page.addStyleTag({ content: `@page { size: A4; margin: ${margin} !important }` });
    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true, displayHeaderFooter: header });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    assert.equal(pages, 1, `margin ${margin} header ${header}`);
    await page.close();
  }
});
