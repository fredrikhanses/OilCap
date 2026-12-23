// 60 levels in five fields, plus twelve master levels. Boards come from a fixed seed
// and are only accepted when the solver can earn all three caps on them.
import { ROWS, COLS, rng, shuffle, solve, step, inside } from './engine.js';

export const FIELDS = [
  { id: 'dust', from: 1, caps: 0 },
  { id: 'mesa', from: 13, caps: 24 },
  { id: 'frost', from: 25, caps: 54 },
  { id: 'deep', from: 37, caps: 84 },
  { id: 'ember', from: 49, caps: 114 },
  { id: 'master', from: 61, caps: 150 }
];
export const LEVELS = 72;
export const fieldOf = id => Math.floor((id - 1) / 12);

// Level 18 is the board from the design.
const FIXED = {
  18: { wells: ['0,1'], tank: '7,5', gold: ['2,2', '6,3'], rocks: ['1,4', '5,3', '3,5', '6,0', '0,6'], ice: [], holes: [], goal: 14, secs: 4, wait: 15 }
};

function recipe(id) {
  const f = fieldOf(id), i = (id - 1) % 12, t = i / 11, mix = (a, b) => a + (b - a) * t, int = (a, b) => Math.round(mix(a, b));
  const r = { wells: 1, ice: 0, holes: false, wall: false, wait: 15 };
  if (f === 0) return { ...r, rocks: int(2, 6), gold: i < 4 ? 1 : 2, goal: int(8, 13), secs: mix(6, 4.8), wait: Math.round(mix(20, 16)) };
  if (f === 1) return { ...r, rocks: int(5, 8), gold: 2, goal: int(13, 16), secs: mix(4.6, 3.9) };
  if (f === 2) return { ...r, rocks: int(4, 6), ice: int(7, 16), gold: 2, goal: int(14, 17), secs: mix(4.4, 3.8) };
  if (f === 3) return { ...r, wells: 2, rocks: int(2, 5), gold: 2, goal: int(15, 20), secs: mix(8, 6.6), wait: 18 };
  if (f === 4) return { ...r, rocks: int(2, 4), holes: true, wall: i >= 3, gold: 2, goal: int(13, 17), secs: mix(4.4, 3.7) };
  const kind = i % 3; // masters take turns: ice and rocks, twin wells on ice, sinkholes on ice
  if (kind === 0) return { ...r, rocks: int(7, 9), ice: 14, gold: 3, goal: int(17, 20), secs: mix(3.6, 3.1) };
  if (kind === 1) return { ...r, wells: 2, rocks: int(4, 5), ice: 10, gold: 3, goal: int(19, 22), secs: mix(6.2, 5.4), wait: 18 };
  return { ...r, rocks: int(2, 4), holes: true, wall: true, ice: 10, gold: 3, goal: int(16, 19), secs: mix(3.7, 3.2) };
}

function build(id, seed) {
  const p = recipe(id), rand = rng(seed), pick = n => Math.floor(rand() * n);
  const wells = p.wells === 2 ? ['0,' + pick(3), '0,' + (4 + pick(3))] : ['0,' + pick(COLS)];
  const tank = (ROWS - 1) + ',' + (1 + pick(COLS - 2));
  const keep = new Set([...wells, tank, ...wells.map(w => step(w, 'S')), ...'NEW'.split('').map(d => step(tank, d))]);
  const holes = [], rocks = [];
  if (p.holes) {
    const wall = 3 + pick(2);
    holes.push((wall - 1) + ',' + (1 + pick(COLS - 2)), (wall + 1) + ',' + (1 + pick(COLS - 2)));
    if (holes.some(h => keep.has(h))) return null;
    for (const h of holes) { keep.add(h); 'NESW'.split('').forEach(d => keep.add(step(h, d))); }
    // The wall leaves the sinkholes as the only way down.
    if (p.wall) for (let c = 0; c < COLS; c++) rocks.push(wall + ',' + c);
  }
  const all = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) all.push(r + ',' + c);
  const free = shuffle(all.filter(k => !keep.has(k) && !rocks.includes(k)), rand);
  const gold = free.filter(k => +k[0] > 0).slice(0, p.gold);
  rocks.push(...free.filter(k => !gold.includes(k)).slice(0, p.rocks));
  const ice = shuffle(all.filter(k => !wells.includes(k) && k !== tank && !rocks.includes(k) && !holes.includes(k)), rand).slice(0, p.ice);
  return { wells, tank, gold, rocks, ice, holes, goal: p.goal, secs: p.secs, wait: p.wait };
}

const cache = {};
export function getLevel(id) {
  if (cache[id]) return cache[id];
  let lv = FIXED[id];
  for (let n = 0; !lv && n < 400; n++) {
    const b = build(id, id * 7919 + n * 104729);
    const s = b && solve(b, {}, { rand: rng(id + n), tries: 40 });
    if (s && s.full && b.wells.every(w => inside(step(w, 'S')))) lv = b;
  }
  if (!lv) throw new Error('No board for level ' + id);
  return (cache[id] = { id, ...lv });
}
