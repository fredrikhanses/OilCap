// Pure game rules: pipes, oil tracing, route solver and dealing. No DOM in here.
export const ROWS = 8, COLS = 7;
export const DIR = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
export const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
export const TYPES = ['NS', 'EW', 'NE', 'NW', 'SE', 'SW', 'X'];
const BASIC = TYPES.slice(0, 6);

// Small seeded generator, so every level is the same on every device.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function inside(k) { const [r, c] = k.split(',').map(Number); return r >= 0 && c >= 0 && r < ROWS && c < COLS; }
export function step(k, d) { const [r, c] = k.split(',').map(Number); return (r + DIR[d][0]) + ',' + (c + DIR[d][1]); }

// The square the oil reaches when it leaves k in direction d. Sinkholes carry it on, same direction.
export function follow(lv, k, d) {
  const n = step(k, d), i = lv.holes.indexOf(n);
  return i < 0 ? n : step(lv.holes[1 - i], d);
}
export function leave(type, from) {
  if (type === 'X') return OPP[from];
  return type.includes(from) ? type.replace(from, '') : null;
}
function pieceFor(a, b) { return BASIC.find(t => t.includes(a) && t.includes(b)); }

// Follow the pipes from one well. cells: { 'r,c': { t: type, g: gold } }
export function trace(lv, cells, well) {
  const chain = []; let k = well, d = 'S';
  for (let i = 0; i < 300; i++) {
    const n = follow(lv, k, d);
    if (n === lv.tank) return { chain, done: true };
    const out = cells[n] && leave(cells[n].t, OPP[d]);
    if (!out) return { chain, done: false, k: n, d };
    chain.push({ k: n, a: OPP[d], b: out }); k = n; d = out;
  }
  return { chain, done: false, k, d };
}

function bfs(lv, from, to, blocked, dirs) {
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const k = q.shift();
    if (k === to) { const p = []; for (let x = k, e; x; x = e && e.k) { e = prev[x]; p.unshift({ k: x, d: e && e.d }); } return p; }
    for (const d of dirs) {
      const n = follow(lv, k, d);
      if (inside(n) && !(n in prev) && !blocked.has(n)) { prev[n] = { k, d }; q.push(n); }
    }
  }
  return null;
}

// Path entries are { k, d }: d is the direction the oil moved to get there.
function planStream(lv, start, golds, block, want, dirs) {
  let path = [{ k: start.k, d: start.d }];
  for (const goal of [...golds, lv.tank]) {
    const avoid = new Set([...block, ...path.slice(0, -1).map(p => p.k)]);
    if (goal !== lv.tank) avoid.add(lv.tank);
    const leg = bfs(lv, path[path.length - 1].k, goal, avoid, dirs);
    if (!leg) return null;
    path = path.concat(leg.slice(1));
  }
  // Too short for the pipe goal: push the line out two squares at a time.
  for (let i = 0; path.length - 1 < want && i < path.length - 1;) {
    const d = path[i + 1].d; let grew = false;
    if (step(path[i].k, d) === path[i + 1].k) {
      for (const s of dirs) {
        if (s === d || s === OPP[d]) continue;
        const x = step(path[i].k, s), y = step(path[i + 1].k, s);
        const free = n => inside(n) && n !== lv.tank && !lv.holes.includes(n) && !block.has(n) && !path.some(p => p.k === n);
        if (free(x) && free(y)) {
          path.splice(i + 1, 1, { k: x, d: s }, { k: y, d }, { k: path[i + 1].k, d: OPP[s] });
          grew = true; break;
        }
      }
    }
    if (!grew) i++;
  }
  return path;
}

// Find the pipes still missing: [{ k, type }] in the order the oil needs them, or null if there is no way through.
// frozen(k) says whether a laid pipe can no longer be changed.
export function solve(lv, cells, { rand = rng(7), wet = new Set(), frozen = () => false, tries = 24 } = {}) {
  const base = lv.wells.map(w => trace(lv, cells, w));
  if (base.every(t => t.done)) return { pipes: [], full: true };
  let best = null;
  // cut > 0 gives up that many dry pipes at the end of a line that has run into a dead end.
  for (let cut = 0; cut < 40 && !best; cut++) {
    const kept = { ...cells }; let removed = 0;
    if (cut) for (const t of base) {
      if (t.done) continue;
      const tail = t.chain.slice(-cut).filter(x => !wet.has(x.k) && !frozen(x.k));
      removed += tail.length; tail.forEach(x => { delete kept[x.k]; });
    }
    if (cut && !removed) break;
    const streams = lv.wells.map(w => trace(lv, kept, w));
    const open = streams.map((t, i) => i).filter(i => !streams[i].done);
    const used = streams.flatMap(t => t.chain.map(x => x.k));
    const hard = new Set([...lv.wells, ...lv.rocks, ...lv.holes, ...used, ...Object.keys(kept).filter(frozen)]);
    if (open.some(i => !inside(streams[i].k) || hard.has(streams[i].k) || streams[i].k === lv.tank)) continue;
    const soft = new Set([...hard, ...Object.keys(kept)]);
    open.forEach(i => soft.delete(streams[i].k));
    const goldLeft = lv.gold.filter(g => !used.includes(g));
    const want = lv.goal - used.length;
    for (const block of [soft, hard]) {
      const reach = goldLeft.filter(g => !block.has(g));
      for (let n = 0; n < tries; n++) {
        const dirs = shuffle('SEWN', rand), order = shuffle(open, rand);
        // Later tries drop a barrel or two, so a blocked barrel never hides a working line.
        const golds = shuffle(reach, rand).slice(0, n < tries * 0.6 ? 9 : n % (reach.length + 1));
        const share = order.map(() => []);
        golds.forEach(g => share[Math.floor(rand() * order.length)].push(g));
        const taken = new Set(block), plans = []; let left = want;
        order.forEach(i => taken.add(streams[i].k));
        for (let j = 0; j < order.length; j++) {
          const s = streams[order[j]]; taken.delete(s.k);
          const plan = planStream(lv, s, share[j], taken, Math.ceil(left / (order.length - j)), dirs);
          if (!plan) break;
          plan.slice(0, -1).forEach(p => taken.add(p.k)); left -= plan.length - 1; plans.push(plan);
        }
        if (plans.length < order.length) continue;
        const spots = plans.flat().map(p => p.k), hit = goldLeft.filter(g => spots.includes(g)).length;
        const full = left <= 0 && hit === goldLeft.length;
        // Every cap first, then the shortest line.
        const value = (full ? 1000 : 0) + hit * 100 - Math.max(0, left) - spots.length / 100;
        if (!best || value > best.value) best = { value, plans, full };
      }
      if (best && best.full) break;
    }
  }
  if (!best) return null;
  const lists = best.plans.map(plan => plan.slice(0, -1).map((p, i) => ({ k: p.k, type: pieceFor(OPP[p.d], plan[i + 1].d) })));
  const pipes = [];
  for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => { if (l[i]) pipes.push(l[i]); });
  return { full: best.full, pipes: pipes.filter(p => !(cells[p.k] && cells[p.k].t === p.type)) };
}

// Pick the next pipe for the queue. Most of the time it is one the best line still needs.
export function deal(need, queue, goldPipe, rand = Math.random) {
  const left = [...need];
  queue.forEach(q => { const i = left.indexOf(q.t); if (i >= 0) left.splice(i, 1); });
  const t = left.length && rand() < 0.7 ? left[0] : TYPES[Math.floor(rand() * TYPES.length)];
  return { t, g: goldPipe && rand() < 0.2 };
}

// Score a board. flow: how many pipes each stream has filled.
export function tally(lv, cells, flow) {
  const seen = {}; let pipes = 0, cross = 0, base = 0;
  lv.wells.forEach((w, i) => trace(lv, cells, w).chain.slice(0, Math.floor(flow[i] + 0.001)).forEach(x => {
    pipes++; base += cells[x.k].g ? 10 : 5;
    if (seen[x.k]) cross++; seen[x.k] = 1;
  }));
  return { pipes, base, cross, gold: lv.gold.filter(g => seen[g]).length };
}
