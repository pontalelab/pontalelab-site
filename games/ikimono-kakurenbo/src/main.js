// 画面遷移と各モジュールの配線
import { createGame, markFound } from './game.js';
import { CREATURES } from './creatures.js';
import { createAR } from './ar.js';
import { sfx, unlockAudio } from './sfx.js';

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const HINT_AFTER_MS = 15000;
const DONE_PANEL_DELAY_MS = 1800; // 最後の1匹の「みつけた！」を見せてから、結果ボタンを出す

let game = createGame(6);
let pickedCount = 6;
let screen = 'title';
let hintTimer, toastTimer, doneTimer;
let observing = false, obsList = [], obsIdx = 0, viewer = null;

/* ---------- 画面 ---------- */
function show(name) {
  screen = name;
  $$('section[data-screen]').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
}
$$('[data-go]').forEach(b => b.addEventListener('click', async () => { sfx('tap'); await leaveSeek(); show(b.dataset.go); }));

/* ---------- 紙吹雪 ---------- */
function confetti(n = 40) {
  const box = $('#confetti');
  const colors = ['#ff3d4f', '#ffd23f', '#4fc95a', '#3fa9f5', '#ff8fb4', '#b98cff'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
    c.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    c.style.animationDelay = Math.random() * 0.3 + 's';
    box.appendChild(c);
    setTimeout(() => c.remove(), 3400);
  }
}

/* ---------- 準備 ---------- */
$('#playBtn').addEventListener('click', () => { unlockAudio(); sfx('pop'); show('setup'); });
$$('#countPicker button').forEach(b => b.addEventListener('click', () => {
  sfx('tap');
  pickedCount = Number(b.dataset.n);
  $$('#countPicker button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
}));

/* ---------- さがす ---------- */
const ar = createAR($('#arStage'), { onFound, onError });

function renderHud(bump = false) {
  const remaining = game.total - game.found.length;
  const num = $('#remaining');
  num.textContent = String(remaining);
  if (bump) { num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); }
  const row = $('#foundIcons');
  row.innerHTML = '';
  for (let k = 0; k < game.total; k++) {
    const slot = document.createElement('span');
    const card = game.found[k];
    const idx = card === undefined ? undefined : game.cast[card];
    if (idx === undefined) { slot.className = 'slot'; slot.textContent = '?'; }
    else {
      slot.className = 'slot got';
      const img = new Image(); img.src = `assets/icons/${CREATURES[idx].id}.png`; img.alt = CREATURES[idx].name;
      slot.appendChild(img);
    }
    row.appendChild(slot);
  }
  $('#observeBtn').hidden = game.found.length === 0;
}

function resetHint() {
  clearTimeout(hintTimer);
  const h = $('#seekHint');
  h.classList.remove('warn');
  h.textContent = game.found.length ? 'つぎの カードも さがしてね' : 'カードを さがして うつしてね';
  hintTimer = setTimeout(() => {
    if (screen !== 'seek') return;
    h.textContent = 'あかるい ところで カードを うつしてね';
    h.classList.add('warn');
  }, HINT_AFTER_MS);
}

function toast(card, kind) {
  const c = CREATURES[game.cast[card]];
  const el = $('#toast');
  el.dataset.creature = c.id;
  el.className = 'toast' + (kind === 'dup' ? ' dup' : '');
  el.style.setProperty('--c', c.color);
  const title = kind === 'dup' ? `${c.name}は もう みつけたよ` : `${c.name} みつけた！`;
  el.innerHTML = `<div class="t-card" style="--c:${c.color}"><span class="t-icon"><img src="assets/icons/${c.id}.png" alt=""></span>
    <div><p class="t-title"></p>${kind === 'dup' ? '' : '<p class="t-fact"></p>'}</div></div>`;
  el.querySelector('.t-title').textContent = title;
  if (kind !== 'dup') el.querySelector('.t-fact').textContent = c.fact;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), kind === 'dup' ? 1800 : 3600);
}

function onFound(i) {
  if (screen !== 'seek') return;
  const r = markFound(game, i);
  game = r.state;
  if (r.event === 'new') {
    ar.celebrate(i, 'new');
    sfx('found');
    if (navigator.vibrate) navigator.vibrate(40);
    confetti(30);
    toast(i, 'new');
    renderHud(true);
    resetHint();
    if (r.cleared) {
      // すぐ結果画面には行かない。カメラのまま生き物を眺めて遊べるようにし、ボタンで結果へ
      clearTimeout(hintTimer);
      $('#seekHint').hidden = true;
      doneTimer = setTimeout(() => { $('#donePanel').hidden = false; sfx('clear'); confetti(50); }, DONE_PANEL_DELAY_MS);
    }
  } else if (r.event === 'ignored' && game.cleared && game.found.includes(i)) {
    ar.celebrate(i, 'dup'); // クリア後も、見つけた生き物はかざすたびに ぴょん
  } else if (r.event === 'dup') {
    ar.celebrate(i, 'dup');
    sfx('dup');
    toast(i, 'dup');
  }
}

async function startSeek() {
  show('seek');
  $('#loading').classList.remove('hide');
  $('#confirm').hidden = true;
  $('#donePanel').hidden = !game.cleared;
  $('#seekHint').hidden = game.cleared;
  renderHud();
  await ar.start();
  if (ar.running && screen === 'seek') { $('#loading').classList.add('hide'); resetHint(); }
}

async function leaveSeek() {
  clearTimeout(hintTimer); clearTimeout(doneTimer);
  if (observing) { observing = false; viewer?.close(); $('#observe').hidden = true; }
  $('#toast').classList.remove('show');
  await ar.stop();
}

$('#startBtn').addEventListener('click', () => {
  unlockAudio(); sfx('pop');
  game = createGame(pickedCount);
  ar.setCast(game.cast);
  document.body.dataset.cast = game.cast.join(',');
  startSeek();
});

$('#quitBtn').addEventListener('click', () => { sfx('tap'); $('#confirm').hidden = false; });
$('#confirmNo').addEventListener('click', () => { sfx('tap'); $('#confirm').hidden = true; });
$('#confirmYes').addEventListener('click', async () => { sfx('tap'); $('#confirm').hidden = true; await leaveSeek(); show('setup'); });

/* ---------- クリア ---------- */
$('#resultBtn').addEventListener('click', () => { sfx('pop'); showClear(); });

/* ---------- かんさつ（見つけた生き物を大きく見る） ---------- */
const foundCreatures = () => game.found.map(card => game.cast[card]);

function renderObsInfo() {
  const c = CREATURES[obsList[obsIdx]];
  const ob = $('#observe');
  ob.dataset.creature = c.id;
  ob.style.setProperty('--c', c.color);
  $('#obsName').textContent = c.name;
  $('#obsFact').textContent = c.fact;
  $('#obsPrev').hidden = $('#obsNext').hidden = obsList.length < 2;
}

async function showObserved() {
  const ob = $('#observe');
  ob.dataset.ready = '0';
  renderObsInfo();
  try {
    if (!viewer) {
      const { createViewer } = await import('./viewer.js');
      viewer = await createViewer($('#obsStage'), {
        onView: ({ zoom, pan }) => {
          if (ob.dataset.zoom !== String(zoom)) ob.dataset.zoom = String(zoom);
          if (ob.dataset.pan !== pan) ob.dataset.pan = pan;
        },
      });
      viewer.setMode(ob.dataset.mode || 'rotate');
    }
    await viewer.open(CREATURES[obsList[obsIdx]]);
    if (observing) ob.dataset.ready = '1';
  } catch {
    $('#obsLoading').textContent = 'よびだせなかったよ';
  }
}

async function openObserve(list, idx) {
  if (!list.length) return;
  sfx('pop');
  observing = true;
  obsList = list; obsIdx = idx;
  $('#obsLoading').textContent = 'よびだし ちゅう…';
  $('#observe').hidden = false;
  setObsMode('rotate');
  if (screen === 'seek') { clearTimeout(hintTimer); await ar.stop(); } // かんさつ中はカメラを止めて電池を節約
  await showObserved();
}

async function closeObserve() {
  if (!observing) return;
  sfx('tap');
  observing = false;
  viewer?.close();
  $('#observe').hidden = true;
  if (screen === 'seek') { await ar.start(); if (!game.cleared) resetHint(); }
}

$('#observeBtn').addEventListener('click', () => { const l = foundCreatures(); openObserve(l, l.length - 1); });
$('#obsClose').addEventListener('click', closeObserve);
$('#obsPrev').addEventListener('click', () => { sfx('tap'); obsIdx = (obsIdx - 1 + obsList.length) % obsList.length; showObserved(); });
$('#obsNext').addEventListener('click', () => { sfx('tap'); obsIdx = (obsIdx + 1) % obsList.length; showObserved(); });
$('#zoomIn').addEventListener('click', () => { sfx('tap'); viewer?.zoom(1.35); });
function setObsMode(mode) {
  const ob = $('#observe');
  ob.dataset.mode = mode;
  const b = $('#moveMode');
  b.setAttribute('aria-pressed', String(mode === 'move'));
  b.querySelector('.tool-ico').textContent = mode === 'move' ? '🔄' : '✋';
  b.querySelector('.tool-lbl').textContent = mode === 'move' ? 'まわす' : 'うごかす';
  $('#obsTip').textContent = mode === 'move' ? 'ゆびで なぞると うごくよ' : 'ゆびで くるくる・2ほんゆびで おおきく／うごかす';
  viewer?.setMode(mode);
}
$('#moveMode').addEventListener('click', () => { sfx('tap'); setObsMode($('#observe').dataset.mode === 'move' ? 'rotate' : 'move'); });
$('#obsReset').addEventListener('click', () => { sfx('pop'); viewer?.reset(); });
$('#zoomOut').addEventListener('click', () => { sfx('tap'); viewer?.zoom(1 / 1.35); });

async function showClear() {
  await leaveSeek();
  $('#donePanel').hidden = true;
  const box = $('#clearIcons');
  box.innerHTML = '';
  game.found.forEach((card, k) => {
    const c = CREATURES[game.cast[card]];
    const d = document.createElement('div');
    d.className = 'icon';
    d.style.setProperty('--c', c.color);
    d.style.animationDelay = (0.25 + k * 0.12) + 's';
    d.innerHTML = `<img src="assets/icons/${c.id}.png" alt=""><p></p>`;
    d.querySelector('p').textContent = c.name;
    d.setAttribute('role', 'button');
    d.addEventListener('click', () => openObserve(foundCreatures(), k));
    box.appendChild(d);
  });
  show('clear');
  sfx('clear');
  confetti(70);
}
$('#againBtn').addEventListener('click', () => { sfx('pop'); show('setup'); });

/* ---------- エラー ---------- */
const ERRORS = {
  'camera-denied': {
    icon: '📷', title: 'カメラを つかえないよ',
    html: `カメラの きょかが ひつようです。<br><b>iPhone</b><ol><li>「せってい」アプリ →「Safari」→「カメラ」</li><li>「きょか」に して もういちど</li></ol>
      <b>Android</b><ol><li>アドレスバーの 🔒 マーク →「カメラ」</li><li>「きょか」に して もういちど</li></ol>`,
  },
  'no-camera': {
    icon: '📱', title: 'スマホで ひらいてね',
    html: 'この ゲームは スマホや タブレットの カメラで あそびます。<br>スマホの ブラウザで この ページを ひらいてね。',
  },
  'load-failed': {
    icon: '📶', title: 'よみこめなかったよ',
    html: 'インターネットの つながりを たしかめて、もういちど ためしてね。<br>ふるい スマホだと うごかない ことが あります。',
  },
};
function onError(kind) {
  const e = ERRORS[kind] || ERRORS['load-failed'];
  clearTimeout(hintTimer);
  $('#errorKind').dataset.kind = kind;
  $('#errorKind .error-icon').textContent = e.icon;
  $('#errorTitle').textContent = e.title;
  $('#errorText').innerHTML = e.html;
  show('error');
}
$('#retryBtn').addEventListener('click', () => {
  sfx('pop');
  // 読み込みに失敗したモジュールはブラウザに覚えられてしまうので、ページごと読み直す
  if ($('#errorKind').dataset.kind === 'load-failed') { location.reload(); return; }
  startSeek();
});

window.__ikimonoReady = true; // 本体が動いた印（index.html の古いブラウザ向け案内を止める）

/* ---------- アプリ切替・画面ロック ---------- */
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'hidden') {
    if (screen === 'seek') await ar.stop();
  } else if (screen === 'seek' && !observing) {
    await ar.start();
  }
});
