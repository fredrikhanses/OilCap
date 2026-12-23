// Start-up: picks the layout, draws screens, routes taps and runs the clock.
import { T } from './i18n.js';
import * as S from './store.js';
import { fieldOf } from './levels.js';
import { icon } from './art.js';
import * as P from './play.js';
import { fieldScreen, fieldsScreen, careerScreen, bonusScreen } from './screens.js';

const stage = document.getElementById('stage');
let at = { screen: 'map', field: S.currentField() }, modal = null; // modal: 'settings' | 'erase'

// Smallest design size per screen and layout. The stage scales to fit and then stretches to fill the screen.
const BASE = {
  play: { phone: [390, 640], phoneL: [780, 360], tablet: [1180, 820], portrait: [820, 1180] },
  map: { phone: [390, 694], phoneL: [780, 360], tablet: [1180, 820], portrait: [820, 1180] },
  field: { phone: [390, 694], phoneL: [780, 360], tablet: [900, 540], portrait: [560, 860] },
  career: { phone: [390, 1], phoneL: [780, 1], tablet: [1180, 820], portrait: [820, 1180] },
  bonuses: { phone: [390, 1], phoneL: [780, 1], tablet: [1180, 820], portrait: [820, 1180] }
};
const COLOR = { play: '#F7B52C', map: '#F7B52C', field: '#F7B52C', career: '#0B4F5C', bonuses: '#F7B52C' };

function layout() {
  const W = innerWidth, H = innerHeight, wide = W > H, small = Math.min(W, H) < 600;
  const real = small ? (wide ? 'phoneL' : 'phone') : wide ? 'tablet' : 'portrait', [bw, bh] = BASE[at.screen][real];
  const scale = Math.min(W / bw, H / bh, small && bh === 1 ? 1.35 : 9), L = { w: W / scale, h: H / scale, mode: real };
  if (at.screen === 'field') L.mode = wide ? 'phoneL' : 'phone';
  Object.assign(stage.style, { width: L.w + 'px', height: L.h + 'px', transform: `scale(${scale})` });
  return L;
}

function render() {
  const L = layout(), kept = document.activeElement && stage.contains(document.activeElement) ? selectorOf(document.activeElement) : '', scroll = stage.querySelector('.scroll'), y = scroll && stage.dataset.s === at.screen ? scroll.scrollTop : 0;
  const overview = at.screen === 'map' && (L.mode === 'tablet' || L.mode === 'portrait');
  const html = at.screen === 'play' ? P.playScreen(L) : at.screen === 'career' ? careerScreen(L) : at.screen === 'bonuses' ? bonusScreen(L) : overview ? fieldsScreen(L) : fieldScreen(L, at.field);
  stage.className = `${L.mode === 'phone' && L.h < 760 ? 'tight ' : ''}m-${L.mode} s-${at.screen === 'map' && !overview ? 'field' : at.screen}`; stage.dataset.s = at.screen;
  stage.innerHTML = `<main class="screen">${html}</main><div class="layer"></div>`;
  document.documentElement.lang = S.save.lang; document.title = at.screen === 'play' ? `${T().level(P.game().id)} – Oil Cap` : 'Oil Cap';
  document.body.style.background = COLOR[at.screen]; document.querySelector('meta[name=theme-color]').content = COLOR[at.screen];
  if (at.screen === 'play') P.mount(stage.querySelector('.screen'), { dialog });
  if (y) stage.querySelector('.scroll').scrollTop = y;
  dialog();
  if (kept && !stage.querySelector('.dlg')) { const el = stage.querySelector(kept); if (el) el.focus({ preventScroll: true }); }
}
const selectorOf = el => el.dataset.act ? `[data-act="${el.dataset.act}"]` + ['to', 'id', 'f', 'k', 'lang'].map(a => el.dataset[a] ? `[data-${a}="${el.dataset[a]}"]` : '').join('') : '';

function settingsDialog() {
  const t = T();
  if (modal === 'erase') return { cls: 'set', label: t.progress, close: 'settings', html: `<h2 class="sm">${t.resetAsk}</h2><div class="btns"><button class="btn red" data-act="erase">${t.resetYes}</button><button class="btn teal" data-act="settings">${t.cancel}</button></div>` };
  return { cls: 'set', label: t.settings, close: 'close-settings', html: `<div class="split mid"><h2 class="sm">${t.settings}</h2><button class="x" data-act="close-settings" aria-label="${t.close}">${icon('close', 20, 3.5)}</button></div>
    <h3>${t.language}</h3><div class="langs" role="group" aria-label="${t.language}">${[['en', 'English'], ['sv', 'Svenska']].map(([id, n]) => `<button lang="${id}" data-act="lang" data-lang="${id}" aria-pressed="${S.save.lang === id}">${n}</button>`).join('')}</div>` +
    (at.screen === 'play' ? `<button class="btn teal" data-act="play" data-id="${P.game().id}">${t.restart}</button>` : `<h3>${t.progress}</h3><button class="btn plain" data-act="ask-erase">${t.resetBtn}</button>`) };
}
let opener = '';
function dialog() {
  const layer = stage.querySelector('.layer'), screen = stage.querySelector('.screen'), d = modal ? settingsDialog() : at.screen === 'play' ? P.levelDialog() : null;
  const had = !!layer.firstChild;
  if (!d) { layer.innerHTML = ''; screen.inert = false; if (had && opener) { const el = stage.querySelector(opener); if (el) el.focus({ preventScroll: true }); } opener = ''; return; }
  if (!had && document.activeElement) opener = selectorOf(document.activeElement) || opener;
  layer.innerHTML = `<div class="veil ${d.cls}"${d.close ? ` data-veil="${d.close}"` : ''}><div class="dlg" role="dialog" aria-modal="true" aria-label="${d.label}" tabindex="-1">${d.html}</div></div>`;
  screen.inert = true; layer.querySelector('.dlg').focus({ preventScroll: true });
}

function go(screen, field) {
  if (at.screen === 'play' && screen !== 'play') P.stop();
  at = { screen, field: field ?? at.field }; modal = null; render();
}
// Leave a level. Phones have no overview, so both layouts land on a map that shows this field.
function leave() { const g = P.game(); const f = g ? fieldOf(g.id) : at.field; go('map', g && g.result && g.result.won && !S.nextIn(f) ? S.currentField() : f); }

const ACTS = {
  go: el => go(el.dataset.to, el.dataset.to === 'map' ? S.currentField() : undefined),
  field: el => go(innerWidth && Math.min(innerWidth, innerHeight) < 600 ? 'map' : 'field', +el.dataset.f),
  play: el => { const id = +el.dataset.id; if (!S.levelOpen(id)) return; modal = null; P.start(id); at = { screen: 'play', field: fieldOf(id) }; render(); },
  back: leave,
  collect: () => { S.collectDaily(); render(); },
  buy: el => { S.buy(el.dataset.id); render(); },
  settings: () => { modal = 'settings'; if (P.game()) P.pauseFor(true); dialog(); },
  'close-settings': () => { modal = null; if (P.game()) P.pauseFor(false); dialog(); },
  lang: el => { S.save.lang = el.dataset.lang; S.persist(); if (P.game()) P.game().msg = P.game().run ? '' : T().msg.first; render(); },
  'ask-erase': () => { modal = 'erase'; dialog(); },
  erase: () => { S.reset(); go('map', 0); }
};
function run(name, el) { if (at.screen === 'play' && P.act(name, el)) return; if (ACTS[name]) ACTS[name](el); }

stage.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) { if (!el.disabled) run(el.dataset.act, el); } else if (e.target.dataset.veil) run(e.target.dataset.veil, e.target);
});
addEventListener('keydown', e => { if (e.key === 'Escape') { const v = stage.querySelector('[data-veil]'); if (v) run(v.dataset.veil, v); } });
let queued = 0;
addEventListener('resize', () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(render); });

let last = performance.now();
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; P.tick(dt); requestAnimationFrame(frame); }
render(); requestAnimationFrame(frame);
