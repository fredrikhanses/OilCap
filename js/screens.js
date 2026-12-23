// Map, career and bonus screens. Each returns HTML for the stage; L = { mode, w, h } in design pixels.
import { T } from './i18n.js';
import { FIELDS } from './levels.js';
import * as S from './store.js';
import { icon, barrel, bulb, marker, line, SCENE, GROUND, EARN } from './art.js';

const n1 = n => +n.toFixed(1);
const svg = (L, body) => `<svg class="back" aria-hidden="true" viewBox="0 0 ${n1(L.w)} ${n1(L.h)}">${body}</svg>`;
export const gear = () => `<button class="chip gear" data-act="settings" aria-label="${T().settings}">${icon('gear', 26)}</button>`;

function rankInfo() {
  const caps = S.totalCaps(), r = S.rankAt(caps), next = S.RANKS[r + 1];
  return { caps, r, next, name: T().ranks[S.RANKS[r].id], part: next ? (caps - S.RANKS[r].at) / (next.at - S.RANKS[r].at) : 1 };
}
function rankChip() {
  const i = rankInfo();
  return `<button class="chip rank" data-act="go" data-to="career"><span class="split"><b>${i.name}</b><span>${i.next ? T().capsOf(i.caps, i.next.at) : T().caps(i.caps)}</span></span><span class="bar"><span style="width:${n1(i.part * 100)}%"></span></span></button>`;
}
const bankChip = () => `<div class="chip num" aria-live="polite">${barrel(T().barrelsIcon, 23)}${S.save.bank}</div>`;
const hintChip = () => `<div class="chip num">${bulb(T().hintsIcon, 23)}${S.save.hints}</div>`;
const nav = on => `<nav class="nav on-${on}" aria-label="${T().main}">${['map', 'career', 'bonuses'].map(s => `<button data-act="go" data-to="${s}"${s === on ? ' aria-current="page"' : ''}>${icon(s, 26, 2.5)}<span>${T()[s]}</span></button>`).join('')}</nav>`;

// ---------- Level map for one field ----------
export function fieldScreen(L, f) {
  const t = T(), F = FIELDS[f], g = GROUND[f], wide = L.mode === 'phoneL', open = S.fieldOpen(f), next = S.nextIn(f), master = f === 5;
  const per = wide ? 6 : 3, rows = 12 / per, nodes = [];
  const cx = L.w / 2, yb = L.h - (wide ? (L.h > 440 ? 110 : 80) : 154);
  const top = wide ? Math.max(162, yb - 190) : Math.max(216, yb - 390), gap = (yb - top) / (rows - 1);
  const xs = wide ? [0, 1, 2, 3, 4, 5].map(i => 150 + i * (L.w - 260) / 5) : [cx - 120, cx, cx + 105];
  const right = wide ? L.w - 90 : cx + 95, left = cx - 95;
  for (let i = 0; i < 12; i++) { const r = Math.floor(i / per), c = i % per; nodes.push({ r, x: xs[r % 2 ? per - 1 - c : c], y: yb - r * gap }); }
  const path = upto => {
    let d = `M-20 ${yb}`;
    nodes.slice(0, upto + 1).forEach((n, i) => {
      if (i && nodes[i - 1].r !== n.r) { const s = nodes[i - 1].r % 2 ? -1 : 1, e = s > 0 ? right : left, y0 = nodes[i - 1].y; d += `H${e}Q${e + 60 * s} ${y0} ${e + 60 * s} ${(y0 + n.y) / 2}Q${e + 60 * s} ${n.y} ${e} ${n.y}`; }
      d += `H${n.x}`;
    });
    return d;
  };
  const wave = (y, c) => `<path d="M0 ${y}C${L.w * .23} ${y - 28} ${L.w * .6} ${y + 10} ${L.w} ${y - 14}V${L.h}H0Z" fill="${c}"/>`;
  const land = top - 38, sx = L.w / 390;
  const back = `<rect width="${L.w}" height="${L.h}" fill="${g.sky}"/><circle cx="${L.w * .75}" cy="${land - 100}" r="112" fill="${g.sun}"/><path d="${g.shape}" fill="${g.far}" transform="translate(0 ${land - 262}) scale(${n1(sx)} 1)"/>` +
    g.bands.map((c, i) => wave(land + i * (L.h - land) / 4.4, c)).join('') +
    (land < 230 ? '' : `<g transform="translate(${L.w - 62} ${land}) scale(.8)"><path d="M-29 -8-8 -116H8L29 -8M-19 -58h38M-24 -32h48M-13 -90h26M-19 -58l43 26M19 -58l-43 26" fill="none" stroke="#06303A" stroke-width="6" stroke-linejoin="round"/><rect x="-16" y="-128" width="32" height="14" rx="4" fill="#C92A20"/><rect x="-39" y="-12" width="78" height="12" rx="4" fill="#06303A"/></g>`);
  const lastDone = next ? next - F.from : open ? 11 : -1;
  const pipes = `<g>${line(path(11), null, .82)}${lastDone >= 0 ? `<path d="${path(lastDone)}" fill="none" stroke="#17100D" stroke-width="16"/>` : ''}</g>`;
  const dots = nodes.map((n, i) => {
    const id = F.from + i, caps = S.save.caps[id] || 0, now = id === next, can = S.levelOpen(id), label = caps ? t.nodeDone(id, caps) : now ? t.nodeNow(id) : t.nodeLocked(id);
    return `<div class="node${now ? ' now' : ''}" style="left:${n1(n.x)}px;top:${n1(n.y)}px">` +
      `<button class="lvl" data-act="play" data-id="${id}" aria-label="${label}"${can ? '' : ' disabled'}>${id}</button>` +
      (caps ? `<div class="dots" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k < caps ? 'on' : ''}"></i>`).join('')}</div>` : '') +
      (now ? `<button class="go" data-act="play" data-id="${id}">${t.play}</button>` : '') +
      (id % 3 === 0 && !caps ? `<svg class="gift" role="img" aria-label="${t.hintReward}" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#FFF" stroke="#06303A" stroke-width="3"/><path d="M15 7a5 5 0 0 0-3 9c.6.500.8 1 .8 1.800h4.400c0-.8.2-1.300.8-1.800a5 5 0 0 0-3-9ZM13 21.500h4" fill="#F7B52C" stroke="#06303A" stroke-width="1.8"/></svg>` : '') + '</div>';
  }).join('');
  const name = t.fields[F.id], sub = !open ? t.opensAt(F.caps) : master ? t.masterLine(S.fieldCaps(f)) : t.fieldLine(f + 1, S.fieldCaps(f));
  return svg(L, back + pipes) + `<header class="top">${rankChip()}${bankChip()}${hintChip()}</header>
  <div class="place"><h1 class="${name.length > 9 ? 'long' : ''}">${name}</h1><div class="pager"><button data-act="field" data-f="${f - 1}" aria-label="${t.prevField}"${f ? '' : ' disabled'}>${icon('left', 20, 3.5)}</button><span>${sub}</span><button data-act="field" data-f="${f + 1}" aria-label="${t.nextField}"${f < 5 ? '' : ' disabled'}>${icon('right', 20, 3.5)}</button></div></div>
  ${gear()}${dots}${nav('map')}`;
}

// ---------- All fields, tablets only ----------
export function fieldsScreen(L) {
  const t = T(), tall = L.mode === 'portrait', cur = S.currentField(), playing = S.nextIn(cur);
  const col = L.w / 5, extra = (L.h - 1180) / 5, tops = [0]; for (let i = 0; i < 5; i++) tops.push(tops[i] + (i ? 220 : 300) + extra);
  const at = [0, 1, 2, 3, 4].map(i => tall ? { x: i % 2 ? 410 : 350, y: i ? tops[i] + 110 + extra / 2 : 194 } : { x: (i + .5) * col, y: L.h - (i % 2 ? 280 : 340) });
  const path = n => {
    let d = tall ? 'M350 -20' : `M-20 ${at[0].y}`;
    for (let i = 0; i <= n; i++) {
      if (i) { const a = at[i - 1], b = at[i]; if (tall) { const e = tops[i]; d += `V${e - 64}Q${a.x} ${e - 20} 380 ${e}T${b.x} ${e + 64}`; } else { const e = i * col; d += `H${e - 46}Q${e} ${a.y} ${e} ${(a.y + b.y) / 2}T${e + 46} ${b.y}`; } }
      d += tall ? `V${at[i].y}` : `H${at[i].x}`;
    }
    return d;
  };
  const scenes = SCENE[tall ? 'low' : 'wide'].map((s, i) => {
    const w = tall ? L.w : col + 1, h = tall ? tops[i + 1] - tops[i] + 1 : L.h, vb = tall ? `0 0 820 ${i ? 220 : 300}` : '0 0 237 820';
    return `<svg x="${tall ? 0 : n1(i * col)}" y="${tall ? n1(tops[i]) : 0}" width="${n1(w)}" height="${n1(h)}" viewBox="${vb}" preserveAspectRatio="${tall ? 'xMinYMax' : 'xMidYMid'} slice">${s}</svg>`;
  }).join('');
  const reach = Math.min(cur, 4), cards = FIELDS.slice(0, 5).map((F, i) => {
    const open = S.fieldOpen(i), next = S.nextIn(i), now = i === cur && !!playing, k = !open ? 2 : next ? 1 : 0, name = t.fields[F.id];
    const range = tall ? t.range(F.from, F.from + 11) : t.levels(F.from, F.from + 11), state = !open ? t.fieldLocked : !next ? t.fieldDone : now ? t.fieldNow : t.fieldFree;
    const foot = now ? `<button class="cta" data-act="play" data-id="${next}">${t.playN(next)}</button>` : open ? `<button class="foot" data-act="field" data-f="${i}">${t.capsOf(S.fieldCaps(i), 36)}</button>` : `<div class="foot">${t.opensAt(F.caps)}</div>`;
    const pos = tall ? `right:28px;top:${n1(at[i].y - 90)}px` : `left:${n1(i * col + 12)}px;width:${n1(col - 24)}px;bottom:22px`;
    return `<button class="mark" style="left:${n1(at[i].x)}px;top:${n1(at[i].y)}px" data-act="field" data-f="${i}" aria-label="${state}. ${t.openField(name)}"${open ? '' : ' disabled'}>${marker(k, ['check', 'play', 'lock'][k])}</button>
    <section class="card${now ? ' now' : ''}" style="${pos}"><div class="head"><h2>${name}</h2>${open ? `<button class="range" data-act="field" data-f="${i}">${range}</button>` : `<b class="range">${range}</b>`}</div><p>${t.twist[F.id]}</p>${foot}</section>`;
  }).join('');
  return svg(L, scenes + line(path(4) + (tall ? `V${L.h + 20}` : `H${L.w + 20}`)) + `<path d="${path(reach)}" fill="none" stroke="#17100D" stroke-width="20"/>`) +
    `<header class="top"><h1>Oil Cap</h1>${rankChip()}<button class="chip red" data-act="go" data-to="bonuses">${t.bonuses}</button>${bankChip()}${hintChip()}${gear()}</header>${cards}`;
}

// ---------- Career ----------
export function careerScreen(L) {
  const t = T(), i = rankInfo(), tall = L.mode === 'portrait', nowText = i.next ? t.youHaveB(i.caps, t.ranks[i.next.id], i.next.at - i.caps) : null;
  const list = S.RANKS.map((r, n) => ({ n, k: n < i.r ? 0 : n === i.r ? 1 : 2, name: t.ranks[r.id], at: r.at ? t.caps(r.at) : t.start, gift: t.gifts[r.gift][0], text: t.gifts[r.gift][1], master: r.gift === 'master' }));
  const state = k => [t.rankReached, t.rankNow, t.rankLocked][k], icons = ['check', 'up', 'lock'];
  const masterBtn = r => r.master && r.k < 2 ? `<button class="cta" data-act="field" data-f="5">${t.play}</button>` : '';
  const note = r => r.k !== 1 ? '' : `<div class="note">${nowText ? `<b>${nowText[0]}</b> ${nowText[1]}` : t.topRank(i.caps)}</div>`;

  if (L.mode === 'phone' || L.mode === 'phoneL') {
    const seg = r => { const fill = r.k === 0 ? 100 : r.k === 1 ? i.part * 100 : 0; return `<span class="seg" aria-hidden="true"><i style="height:${n1(fill)}%"></i></span>`; };
    return `<div class="scroll"><h1>${t.career}</h1><p class="lead">${t.careerLead}</p><ol class="ranks">${list.map(r => `<li class="k${r.k}">${seg(r)}<div class="rankcard"><div class="split"><span class="disp">${r.name}</span><b>${r.at}</b></div><div>${r.gift}: ${r.text.charAt(0).toLowerCase() + r.text.slice(1)}</div>${r.k === 1 ? `<b class="you">${i.next ? t.youHave(i.caps, t.ranks[i.next.id], i.next.at - i.caps) : t.topRank(i.caps)}</b>` : ''}${masterBtn(r)}</div></li>`).join('')}</ol></div>${nav('career')}`;
  }
  const head = `<header class="top"><h1>${t.career}</h1>${nav('career')}</header><p class="lead">${t.careerLead}</p>`;
  if (tall) {
    const dy = L.h - 1180, half = y => 26 + (y - 170) / 980 * 116, side = (y, s) => n1(175 + s * half(y)) + ' ' + y, ys = [1150, 987, 822, 657, 492, 327, 170];
    const legs = (a, b) => `M${side(a, -1)}L${side(b, -1)}M${side(a, 1)}L${side(b, 1)}`;
    const brace = (a, b) => { let d = ''; for (let n = a; n < b; n++) d += `M${side(ys[n], -1)}L${side(ys[n + 1], 1)}M${side(ys[n], 1)}L${side(ys[n + 1], -1)}M${side(ys[n + 1], -1)}L${side(ys[n + 1], 1)}`; return d; };
    const steel = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`, lit = i.r + 1, oilY = 1070 - (i.r + (i.next ? i.part : 0)) * 165;
    const back = `<circle cx="250" cy="${420 + dy}" r="300" fill="#2A8F9F"/><g transform="translate(0 ${n1(dy)})"><path d="M0 860C160 800 330 890 520 840S740 800 ${L.w} 820V1180H0Z" fill="#0E6474"/><path d="M0 1040C180 990 340 1060 540 1020S740 1000 ${L.w} 1010V1180H0Z" fill="#0B4F5C"/>` +
      steel(legs(170, ys[lit]) + brace(lit, 6), '#083C46', 10) + steel(legs(ys[lit], 1150) + brace(0, lit), '#FFFFFF', 10) + `<path d="M138 146h74v24h-74z" fill="${i.r === 5 ? '#C92A20' : '#083C46'}"/>` +
      line('M175 245V1160') + `<path d="M175 ${n1(oilY)}V1160" stroke="#17100D" stroke-width="20"/><path d="M12 1146h326v34H12z" fill="#06303A"/><path d="${[0, 1, 2, 3, 4, 5].map(n => `M175 ${1070 - n * 165}H350`).join('')}" stroke="#06303A" stroke-width="16"/></g>`;
    return svg(L, back) + head + [...list].reverse().map(r => { const y = 1070 + dy - r.n * 165; return `<div class="mark" role="img" aria-label="${state(r.k)}" style="left:175px;top:${n1(y)}px">${marker(r.k, icons[r.k])}</div><section class="rankcard k${r.k}" style="top:${n1(y - 73)}px"><div class="split"><h2>${r.name}</h2><b>${r.at}</b></div><div><b>${r.gift}:</b> ${r.text.charAt(0).toLowerCase() + r.text.slice(1)}</div>${note(r)}${masterBtn(r)}</section>`; }).join('');
  }
  const dy = L.h - 820, gap = (L.w - 56 + 11) / 6, cw = gap - 11, mid = n => 28 + n * gap + cw / 2;
  const rig = r => {
    const h = 100 + r.n * 36, y = 476 + dy, top = y - h, x = mid(r.n), hw = 20 + h * .13, at = f => { const w = hw + (9 - hw) * f; return [n1(x - w), n1(x + w), n1(y - h * f)]; };
    const m = 2 + Math.floor(r.n / 2), steel = ['#FFFFFF', '#F7B52C', '#083C46'][r.k]; let b = '';
    for (let j = 0; j < m; j++) { const a = at(j / m * .86), c = at((j + 1) / m * .86); b += `M${a[0]} ${a[2]}L${c[1]} ${c[2]}M${a[1]} ${a[2]}L${c[0]} ${c[2]}M${c[0]} ${c[2]}H${c[1]}`; }
    return `<g fill="none" stroke="${steel}" stroke-linejoin="round"><path d="M${n1(x - hw)} ${y}L${n1(x - 9)} ${top}H${n1(x + 9)}L${n1(x + hw)} ${y}" stroke-width="9"/><path d="${b}" stroke-width="5"/></g><path d="M${n1(x - 20)} ${top - 12}h40v16h-40z" fill="${r.k < 2 ? '#C92A20' : '#083C46'}"/><path d="M${n1(x - hw - 10)} ${y - 4}h${n1(2 * hw + 20)}v12h-${n1(2 * hw + 20)}z" fill="#06303A"/>`;
  };
  const oilX = i.next ? mid(i.r) + i.part * gap : L.w;
  const hills = `<circle cx="${L.w * .78}" cy="${330 + dy}" r="270" fill="#2A8F9F"/><path d="M0 ${430 + dy}C${L.w * .15} ${370 + dy} ${L.w * .28} ${440 + dy} ${L.w * .47} ${400 + dy}S${L.w * .81} ${340 + dy} ${L.w} ${390 + dy}V${L.h}H0Z" fill="#0E6474"/><path d="M0 ${480 + dy}C${L.w * .2} ${440 + dy} ${L.w * .36} ${490 + dy} ${L.w * .56} ${460 + dy}S${L.w * .85} ${440 + dy} ${L.w} ${460 + dy}V${L.h}H0Z" fill="#0B4F5C"/>`;
  const py = 506 + dy;
  return svg(L, hills + list.map(rig).join('') + line(`M0 ${py}H${L.w}`) + `<path d="M0 ${py}H${n1(oilX)}" stroke="#17100D" stroke-width="20"/>`) + head +
    list.map(r => `<div class="mark" role="img" aria-label="${state(r.k)}" style="left:${n1(mid(r.n))}px;top:${n1(py)}px">${marker(r.k, icons[r.k])}</div><section class="rankcard k${r.k}" style="left:${n1(28 + r.n * gap)}px;width:${n1(cw)}px"><h2>${r.name}</h2><b>${r.at}</b><h3>${r.gift}</h3><div>${r.text}</div>${note(r)}${masterBtn(r)}</section>`).join('');
}

// ---------- Bonuses ----------
export function bonusScreen(L) {
  const t = T(), d = S.daily(), [gn, gu] = S.DAILY[d.day], phone = L.mode.startsWith('phone');
  const days = S.DAILY.map(([n, u], i) => `<div class="${i === d.day && !d.taken ? 'now' : i <= d.day ? 'got' : ''}">${phone ? '' : `<span>${t.day(i + 1)}</span>`}<b>${n}</b><span>${t.unit(n, u)}</span></div>`).join('');
  const tool = id => {
    const u = S.upgradeInfo(id), name = t.tools[id], step = t.steps[id], rank = S.RANKS.find(r => r.gift === id);
    const text = !u.open ? t.unlocksAt(t.ranks[rank.id]) : u.max ? t.maxed(step(u.steps[u.lv])) : step(u.steps[u.lv]) + ' → ' + step(u.steps[u.lv + 1]);
    const btn = !u.open ? t.caps(rank.at) : u.max ? t.max : t.price(u.price);
    return row(id, name, text, `<button data-act="buy" data-id="${id}"${u.can ? '' : ' disabled'} aria-label="${u.open && !u.max ? t.buyFor(name, u.price) : name + ': ' + (u.open ? t.max : text)}">${btn}</button>`, u.open, u.open ? u.steps.map((x, i) => `<i class="${i <= u.lv ? 'on' : ''}"></i>`).join('') : '');
  };
  const row = (id, name, text, btn, open, pips) => `<div class="tool${open ? '' : ' off'}"><span class="plate" aria-hidden="true">${icon(id, 27)}</span><div class="what"><h3>${name}</h3>${text}<div class="pips" aria-hidden="true">${pips}</div></div>${btn}</div>`;
  const hs = S.unlocked('headstart'), tp = S.RANKS[3];
  const earn = [['+50', t.goldBarrel, EARN.gold], ['+40', t.crosses, EARN.cross], ['+30', t.noHints, EARN.none], ['+1', t.streakHint, EARN.hint]];
  const back = phone ? '' : svg(L, `<circle cx="${L.w * .26}" cy="235" r="260" fill="#FBCB5C"/>` + [[.68, '#EE8F3A'], [.865, '#DD6A33']].map(([f, c]) => { const y = L.h * f; return `<path d="M0 ${y}C${L.w * .2} ${y - 60} ${L.w * .36} ${y + 30} ${L.w * .56} ${y - 20}S${L.w * .85} ${y - 60} ${L.w} ${y - 10}V${L.h}H0Z" fill="${c}"/>`; }).join(''));
  return `${back}<div class="scroll"><header class="top"><h1>${t.bonuses}</h1>${bankChip()}${phone ? '' : nav('bonuses')}</header><div class="cols">
  <section class="daily"><div class="split"><div><h2>${t.daily(d.day + 1)}</h2><p>${t.dailyNote}</p></div><button data-act="collect"${d.taken ? ' disabled' : ''}>${d.taken ? t.collected : t.collect(gn, gu)}</button></div><div class="days">${days}</div></section>
  <section class="up"><h2>${t.upgrade}</h2><div class="tools">${['valve', 'wrench', 'swap', 'blast'].map(tool).join('')}${row('headstart', t.gifts.headstart[0], hs ? t.extraSecs : t.unlocksAt(t.ranks[tp.id]), `<button disabled>${hs ? t.active : t.caps(tp.at)}</button>`, hs, '')}</div></section>
  <section class="earn"><h2>${t.earn}</h2><div>${earn.map(([n, s, pic]) => `<div>${phone ? '' : pic}<p><b>${n}</b>${s}</p></div>`).join('')}</div></section></div></div>${phone ? nav('bonuses') : ''}`;
}
