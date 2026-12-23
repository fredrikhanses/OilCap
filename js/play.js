// One level in play: state, clock, taps, hints and the board.
import { T } from './i18n.js';
import * as S from './store.js';
import { ROWS, COLS, solve, trace, deal, tally, follow, inside, rng } from './engine.js';
import { FIELDS, fieldOf, getLevel } from './levels.js';
import { icon, barrel, TILE, pipe, ghost, goalCap, resultCap, swapping } from './art.js';

const HINT_COST = { nudge: 1, route: 2, blueprint: 3 };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let g = null, root = null, api = null;
export const game = () => g;

export function start(id) {
  const lv = { ...getLevel(id) }; lv.rocks = [...lv.rocks];
  g = {
    id, lv, cells: {}, queue: [], flow: lv.wells.map(() => 0), wait: lv.wait + (S.unlocked('headstart') ? 5 : 0), hold: 0, run: false, mode: '', sheet: '', over: '', pause: 0,
    n: S.toolStart(), used: 0, blue: false, fee: 0, ghosts: {}, ring: '', msg: T().msg.first, msgFor: 0, fresh: '', swap: null, spill: '', result: null
  };
  for (let i = 0; i < 5; i++) refill();
  const first = FIELDS[fieldOf(id)];
  if (first.from === id && !S.save.intro[first.id]) g.sheet = 'how';
}
export function stop() { g = null; root = null; }

const wetSet = () => new Set(g.lv.wells.flatMap((w, i) => trace(g.lv, g.cells, w).chain.slice(0, Math.ceil(g.flow[i])).map(x => x.k)));
const frozen = k => g.lv.ice.includes(k) && !!g.cells[k];
// A pipe on its way in counts as laid when looking for a line, but carries no oil until it is in place.
const laid = () => g.swap ? { ...g.cells, [g.swap.k]: g.swap.next } : g.cells;
const plan = (tries = 24) => solve(g.lv, laid(), { wet: wetSet(), frozen, tries, rand: rng(g.id) });
function refill() { const p = plan(8); g.queue.push(deal(p ? p.pipes.map(x => x.type) : [], g.queue, S.unlocked('goldpipe'))); }
function say(msg, secs = 3) { g.msg = msg; g.msgFor = secs; }

// ---------- Clock ----------
export function tick(dt) {
  if (!g || g.sheet || g.result || !root) return;
  if (g.over) { g.pause -= dt; if (g.pause <= 0) showResult(); return; }
  if (!g.run) return;
  if (g.msgFor > 0 && (g.msgFor -= dt) <= 0) g.msg = '';
  if (g.swap && (g.swap.left -= dt) <= 0) { g.cells[g.swap.k] = g.swap.next; g.swap = null; }
  if (g.hold > 0) g.hold -= dt;
  else if (g.wait > 0) g.wait -= dt;
  else {
    const lines = g.lv.wells.map(w => trace(g.lv, g.cells, w)), all = lines.every(t => t.done);
    let lost = -1;
    lines.forEach((t, i) => {
      if (t.done && g.flow[i] >= t.chain.length) return;
      g.flow[i] += dt / (all ? 0.45 : g.lv.secs);
      if (g.flow[i] >= t.chain.length) { g.flow[i] = t.chain.length; if (!t.done) lost = i; }
    });
    // Two streams meeting head-on in one pipe is a spill too.
    if (lost < 0 && lines.length > 1) {
      const wet = lines.map((t, i) => new Set(t.chain.slice(0, Math.ceil(g.flow[i])).map(x => x.k + [x.a, x.b].sort().join(''))));
      const hit = [...wet[0]].find(x => wet[1].has(x));
      if (hit) { lost = 0; g.spill = hit.replace(/[A-Z]+$/, ''); }
    }
    if (lost >= 0) { const t = lines[lost], last = t.chain[t.chain.length - 1]; g.spill = g.spill || (inside(t.k) && !g.lv.rocks.includes(t.k) ? t.k : last ? last.k : g.lv.wells[lost]); end('lose', 1.1); }
    else if (lines.every((t, i) => t.done && g.flow[i] >= t.chain.length)) end('win', 0.6);
  }
  paint();
}
function end(how, pause) { g.over = how; g.pause = pause; g.run = false; g.mode = ''; g.swap = null; g.ghosts = {}; g.ring = ''; }

function score() {
  const t = tally(g.lv, g.cells, g.flow), won = g.over === 'win', clean = won && !g.used ? 30 : 0, ok = [won, t.pipes >= g.lv.goal, t.gold === g.lv.gold.length];
  let caps = won ? ok.filter(Boolean).length : 0; if (g.blue) caps = Math.min(2, caps);
  return { ...t, won, clean, ok, caps, total: Math.max(0, t.base + t.gold * 50 + t.cross * 40 + clean - g.fee) };
}
function showResult() { const s = score(); g.result = { ...s, extra: S.finish(g.id, s.won, s.caps, s.total) }; api.dialog(); paint(); }

// ---------- Actions ----------
function tap(k) {
  const m = T().msg, lv = g.lv;
  if (g.over || g.sheet) return;
  if (g.swap) return say(m.busy, 1);
  if (g.mode === 'blast') {
    if (!lv.rocks.includes(k)) return say(m.pickRock);
    lv.rocks = lv.rocks.filter(x => x !== k); g.mode = ''; g.n.blast--; g.ghosts = {}; g.ring = ''; return say(m.rockGone);
  }
  if (lv.wells.includes(k) || k === lv.tank || lv.rocks.includes(k) || lv.holes.includes(k)) return;
  if (wetSet().has(k)) return say(m.wet);
  if (g.mode === 'wrench' && !g.cells[k]) return say(m.pickPipe);
  if (frozen(k)) return say(m.frozen);
  if (g.mode === 'wrench') { delete g.cells[k]; g.mode = ''; g.n.wrench--; return say(m.removed); }
  const old = g.cells[k], next = g.queue.shift();
  const wasGhost = g.ghosts[k];
  if (old) { // swapping takes a while, and the line is broken until it is done
    const secs = S.swapSecs(); g.fee += 10; delete g.cells[k]; g.swap = { k, old, next, left: secs, secs }; g.fresh = '';
  } else { g.cells[k] = next; g.fresh = k; }
  g.ring = ''; g.run = true; say('', 0);
  if (wasGhost) delete g.ghosts[k];
  refill();
}
function useTool(id) {
  const m = T().msg; if (g.over) return;
  if (id === 'hint') { g.sheet = 'hint'; g.mode = ''; return api.dialog(); }
  if (g.n[id] <= 0) { if (!S.unlocked(id)) say(T().unlocksAt(T().ranks[S.RANKS.find(r => r.gift === id).id])); return; }
  if (id === 'valve') {
    if (!g.run) return say(m.valveEarly);
    if (g.hold > 0) return;
    // Spare valves from daily deliveries go last, after the level's own.
    if (g.n.valve <= S.save.spareValves) { S.save.spareValves--; S.persist(); }
    g.n.valve--; g.hold = S.valveSecs(); say('', 0); return;
  }
  const on = g.mode !== id; g.mode = on ? id : ''; say(on ? m[id] : '', on ? 60 : 0);
}
function useHint(kind) {
  const m = T().msg, cost = HINT_COST[kind]; if (S.save.hints < cost) return;
  g.sheet = ''; api.dialog();
  const p = plan(60);
  if (!p || !p.pipes.length) return say(m.noWay, 6);
  g.ghosts = {}; g.ring = '';
  if (kind === 'nudge') {
    const q = g.queue[0].t, hit = p.pipes.find(x => x.type === q) || (q === 'X' && p.pipes.find(x => x.type === 'NS' || x.type === 'EW'));
    if (hit) { g.ring = hit.k; g.ghosts[hit.k] = q; say(m.nudge, 8); }
    else {
      const on = new Set(p.pipes.map(x => x.k)), lv = g.lv, busy = k => lv.wells.includes(k) || k === lv.tank || laid()[k] || lv.rocks.includes(k) || lv.holes.includes(k) || on.has(k);
      for (let r = 0; r < ROWS && !g.ring; r++) for (let c = COLS - 1; c >= 0 && !g.ring; c--) if (!busy(r + ',' + c)) g.ring = r + ',' + c;
      if (!g.ring) return say(m.noWay, 6);
      say(m.park, 8);
    }
  } else { p.pipes.slice(0, kind === 'route' ? 4 : 99).forEach(x => { g.ghosts[x.k] = x.type; }); say(m.follow, 6); }
  S.save.hints -= cost; S.persist(); g.used++; g.blue = g.blue || kind === 'blueprint';
}
export function act(name, el) {
  if (!g) return false;
  if (name === 'cell') tap(el.dataset.k);
  else if (name === 'tool') useTool(el.dataset.id);
  else if (name === 'hint') useHint(el.dataset.id);
  else if (name === 'close-sheet') closeSheet();
  else return false;
  paint(); return true;
}
export function closeSheet() {
  if (!g || !g.sheet) return;
  if (g.sheet === 'how') { S.save.intro[FIELDS[fieldOf(g.id)].id] = 1; S.persist(); }
  g.sheet = ''; api.dialog();
}
export function pauseFor(on) { if (g) g.sheet = on ? 'settings' : ''; }

// ---------- View ----------
export function playScreen(L) {
  const t = T(), big = L.mode === 'tablet';
  return `<svg class="back" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice"><circle cx="640" cy="210" r="250" fill="#FBCB5C"/><path d="M0 520 L120 505 L150 400 L330 395 L365 500 L560 515 L590 440 L720 436 L752 510 L930 500 L965 380 L1130 376 L1180 470 V820 H0Z" fill="#EE8F3A"/><path d="M0 610 C200 560 380 640 600 600 S1000 560 1180 610 V820 H0Z" fill="#DD6A33"/><path d="M0 730 C260 670 420 750 660 715 S1040 690 1180 720 V820 H0Z" fill="#B94A2B"/></svg>
  <div class="p-head"><button class="sq" data-act="back" aria-label="${t.back}">${icon('left', 22, 3.5)}</button><div class="ttl"><h1>${t.level(g.id)}</h1><div class="status" aria-live="polite"></div></div><button class="sq" data-act="settings" aria-label="${t.settings}">${icon('gear', 24)}</button><div class="chip num">${barrel(t.barrelsIcon)}<span class="score"></span></div></div>
  <div class="p-goals"><div class="goals">${[0, 1, 2].map(() => '<div class="goal"></div>').join('')}</div>${big ? `<div class="here"><div class="disp">${t.bonusesHere}</div>${[[t.goldBarrel, 50], [t.crosses, 40], [t.eachPipe, 5], [t.noHints, 30]].map(([a, b]) => `<div class="split"><span>${a}</span><b>+${b}</b></div>`).join('')}</div>` : ''}</div>
  <div class="p-board"><div class="frame"><div class="grid">${Array.from({ length: ROWS * COLS }, (_, i) => { const r = Math.floor(i / COLS), c = i % COLS; return `<button class="cell${(r + c) % 2 ? ' odd' : ''}" data-act="cell" data-k="${r},${c}"></button>`; }).join('')}</div></div></div>
  <div class="p-next"><div class="disp">${t.layNow}</div>${[0, 1, 2, 3, 4].map(i => `<div class="q${i ? '' : ' first'}"></div>`).join('')}</div>
  <div class="p-tools">${['hint', 'valve', 'wrench', 'blast'].map(id => `<button class="tl ${id}" data-act="tool" data-id="${id}">${icon(id, 28)}<span>${t.tools[id]}</span><span class="cnt"></span></button>`).join('')}</div>`;
}
export function mount(el, hooks) { root = el; api = hooks; el.querySelectorAll('*').forEach(x => { x._h = undefined; }); paint(); }
const put = (el, html) => { if (el && el._h !== html) { el._h = html; el.innerHTML = html; } };

export function paint() {
  if (!g || !root) return;
  const t = T(), lv = g.lv, s = score(), wet = {};
  const lines = lv.wells.map((w, i) => { const x = trace(lv, g.cells, w); x.chain.forEach((c, n) => { const p = Math.min(1, g.flow[i] - n); if (p > 0) (wet[c.k] = wet[c.k] || []).push({ a: c.a, b: c.b, p }); }); return x; });
  put(root.querySelector('.status'), g.over ? (s.won ? t.msg.full : t.msg.spill) : g.msgFor > 0 ? g.msg : g.swap ? t.swapping(Math.ceil(g.swap.left)) : g.hold > 0 ? t.valveShut(Math.ceil(g.hold)) : g.msg || (lines.every(x => x.done) ? t.msg.connected : g.wait > 0 ? t.startsIn(Math.ceil(g.wait)) : t.msg.flowing));
  put(root.querySelector('.score'), '' + s.total);
  const vals = [s.won ? t.done : t.notYet, t.nOf(s.pipes, lv.goal), t.nOf(s.gold, lv.gold.length)];
  root.querySelectorAll('.goal').forEach((el, i) => put(el, goalCap(s.ok[i], 40) + `<div><b>${vals[i]}</b><div>${t.goals[i]}</div></div>`));
  root.querySelectorAll('.cell').forEach(el => {
    const k = el.dataset.k, sw = g.swap && g.swap.k === k ? g.swap : null, c = g.cells[k] || (sw && sw.next), gh = g.ghosts[k], rock = lv.rocks.includes(k), ice = lv.ice.includes(k), gold = lv.gold.includes(k), well = lv.wells.includes(k), tank = k === lv.tank, hole = lv.holes.includes(k);
    const what = well ? t.cells.well : tank ? t.cells.tank : rock ? t.cells.rock : hole ? t.cells.hole : c ? (c.g ? t.goldPipe : '') + t.pipes[c.t] : gold ? t.cells.gold : ice ? t.cells.ice : t.cells.empty;
    const [r, col] = k.split(','), label = t.cell(+r + 1, +col + 1, (gh && (!c || c.t !== gh) ? t.cells.here + t.pipes[gh] + ', ' : '') + what);
    if (el._l !== label) { el._l = label; el.setAttribute('aria-label', label); }
    put(el, (ice ? TILE.ice : '') + (gold ? TILE.gold : '') + (rock ? TILE.rock : '') + (hole ? TILE.hole : '') + (sw ? swapping(sw.old, sw.next, 1 - sw.left / sw.secs, calm.matches) : c ? pipe(c, wet[k]) : '') + (c && ice ? TILE.frost : '') + (gh && !(c && c.t === gh) ? ghost(gh) : '') +
      (well ? TILE.well : '') + (tank ? TILE.tank : '') + (g.ring === k && !gh ? TILE.ring : '') + (g.spill === k ? TILE.spill : ''));
    el.classList.toggle('swap', !!sw);
    el.classList.toggle('pop', g.fresh === k && !wet[k]);
  });
  root.querySelectorAll('.q').forEach((el, i) => put(el, pipe(g.queue[i], [], '-12 -12 124 124')));
  root.querySelectorAll('.tl').forEach(el => { const id = el.dataset.id, n = id === 'hint' ? S.save.hints : g.n[id]; put(el.querySelector('.cnt'), '' + n); el.setAttribute('aria-pressed', g.mode === id); el.classList.toggle('empty', id !== 'hint' && n <= 0); });
  root.querySelector('.grid').dataset.mode = g.mode;
}

// ---------- Dialogs that belong to a level ----------
export function levelDialog() {
  if (!g) return null;
  const t = T();
  if (g.sheet === 'hint') {
    const sq = [[6, 6], [20, 6], [34, 6], [6, 20], [20, 20], [34, 20], [6, 34], [20, 34], [34, 34]].map(([x, y]) => `M${x} ${y}h12v12h-12z`), on = { nudge: [4], route: [0, 1, 4, 5], blueprint: [0, 1, 2, 5, 8, 7] };
    return { cls: 'sheet', label: t.hintTitle, close: 'close-sheet', html: `<div class="split mid"><h2>${t.hintTitle}</h2><button class="x" data-act="close-sheet" aria-label="${t.close}">${icon('close', 20, 3.5)}</button></div><p>${t.hintLead(S.save.hints)}</p>` +
      Object.keys(HINT_COST).map(id => `<button class="hintrow" data-act="hint" data-id="${id}"${S.save.hints < HINT_COST[id] ? ' disabled' : ''}><svg aria-hidden="true" width="52" height="52" viewBox="0 0 52 52"><rect width="52" height="52" rx="10" fill="#0B4F5C"/><path d="${sq.filter((_, i) => !on[id].includes(i)).join('')}" fill="#6FA3AB"/><path d="${on[id].map(i => sq[i]).join('')}" fill="#F7B52C"/></svg><span><b>${t.hints[id][0]}</b>${t.hints[id][1]}</span><span class="disp">${HINT_COST[id]}</span></button>`).join('') + `<p class="small">${t.hintFoot}</p>` };
  }
  if (g.sheet === 'how') {
    const F = FIELDS[fieldOf(g.id)], first = F.from === 1;
    const pic = { dust: TILE.gold, mesa: pipe({ t: 'X' }), frost: TILE.ice, deep: TILE.well, ember: TILE.hole, master: TILE.rock }[F.id];
    return { cls: 'how', label: first ? t.howTitle : t.fields[F.id], close: 'close-sheet', html: `<h2>${first ? t.howTitle : t.fields[F.id]}</h2>` + (first ? `<ol>${t.how.map((x, i) => `<li><span class="pic">${[pipe({ t: 'NE' }), TILE.tank, TILE.gold][i]}</span>${x}</li>`).join('')}</ol>` : `<ol><li><span class="pic">${pic}</span>${t.twist[F.id]}</li></ol>`) + `<button class="btn red" data-act="close-sheet">${t.letsGo}</button>` };
  }
  if (g.result) {
    const r = g.result, x = r.extra, caps = S.totalCaps(), i = S.rankAt(caps), next = S.RANKS[i + 1], after = S.levelAfter(g.id), f = fieldOf(g.id);
    const rows = [[t.rowPipes(r.pipes), '+' + r.base], [t.rowGold(r.gold), '+' + r.gold * 50]];
    if (r.cross) rows.push([t.rowCross, '+' + r.cross * 40]);
    if (g.fee) rows.push([t.rowFee, '−' + g.fee]);
    if (r.clean) rows.push([t.noHints, '+30']);
    rows.push([t.rowTotal, r.total]);
    [[x.third, t.rowThird], [x.streak, t.rowStreak], [x.free, t.rowFree]].forEach(([on, s]) => { if (on) rows.push([s, t.plusHint]); });
    const needs = r.won && !after && g.id % 12 === 0 && f < 5 ? `<p class="small">${t.needCaps(FIELDS[f + 1].caps)}</p>` : '';
    return { cls: 'result', label: t.result, html: `<h2>${r.won ? t.won : t.lost}</h2><div class="rcaps" role="img" aria-label="${t.capsEarned(r.caps)}">${[0, 1, 2].map(n => resultCap(n < r.caps, n === 1 ? 96 : 74)).join('')}</div><div class="rows">${rows.map(([a, b]) => `<div class="split"><span>${a}</span><b>${b}</b></div>`).join('')}</div>` +
      (x.rank !== null ? `<div class="rankup">${t.newRank(t.ranks[S.RANKS[x.rank].id], t.gifts[S.RANKS[x.rank].gift][0])}</div>` : '') +
      (r.won ? `<div class="prog"><div class="split"><b>${t.ranks[S.RANKS[i].id]}</b><span>${next ? t.toRank(caps, next.at, t.ranks[next.id]) : t.caps(caps)}</span></div><div class="track"><div style="width:${next ? Math.round((caps - S.RANKS[i].at) / (next.at - S.RANKS[i].at) * 100) : 100}%"></div></div></div>` : '') + needs +
      `<div class="btns">${r.won ? (after ? `<button class="btn red" data-act="play" data-id="${after}">${t.next}</button>` : `<button class="btn red" data-act="back">${t.map}</button>`) : ''}<button class="btn teal" data-act="play" data-id="${g.id}">${r.won ? t.again : t.retry}</button>${r.won ? '' : `<button class="btn plain" data-act="back">${t.map}</button>`}</div>` };
  }
  return null;
}
