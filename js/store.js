// Saved progress and the rules for caps, ranks, bonuses and upgrades.
import { FIELDS, LEVELS, fieldOf } from './levels.js';

const KEY = 'oilcap.v1';
export const RANKS = [
  { id: 'roughneck', at: 0, gift: 'wrench' }, { id: 'derrickhand', at: 15, gift: 'valve' }, { id: 'driller', at: 36, gift: 'blast' },
  { id: 'toolpusher', at: 70, gift: 'headstart' }, { id: 'rigboss', at: 110, gift: 'goldpipe' }, { id: 'baron', at: 150, gift: 'master' }
];
export const UPGRADES = { valve: { steps: [10, 12, 15], cost: 400 }, wrench: { steps: [3, 4, 5], cost: 600 }, blast: { steps: [1, 2], cost: 900 }, swap: { steps: [2.5, 1.6, 0.8], cost: 300 } };
export const DAILY = [[40, 'barrels'], [1, 'hints'], [60, 'barrels'], [80, 'barrels'], [1, 'valve'], [100, 'barrels'], [3, 'hints']];
export const VALVE_USES = 2;

const fresh = () => ({ caps: {}, bank: 0, hints: 3, lv: { valve: 0, wrench: 0, blast: 0, swap: 0 }, spareValves: 0, streak: 0, fails: 0, day: 0, lastDay: '', intro: {} });
const wasSwedish = () => /^sv/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '');

export let save = { lang: wasSwedish() ? 'sv' : 'en', ...fresh() };
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && typeof old === 'object') save = { ...save, ...old, lv: { ...save.lv, ...old.lv } };
} catch { /* a blocked or broken save starts a new game */ }
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } }
export function reset() { save = { lang: save.lang, ...fresh() }; persist(); }

export const totalCaps = () => Object.values(save.caps).reduce((a, b) => a + b, 0);
export const fieldCaps = f => { let n = 0; for (let i = 0; i < 12; i++) n += save.caps[FIELDS[f].from + i] || 0; return n; };
export const rankAt = caps => RANKS.reduce((r, x, i) => caps >= x.at ? i : r, 0);
export const unlocked = gift => totalCaps() >= RANKS.find(r => r.gift === gift).at;
export const fieldOpen = f => totalCaps() >= FIELDS[f].caps;
export const levelOpen = id => fieldOpen(fieldOf(id)) && ((id - 1) % 12 === 0 || !!save.caps[id - 1]);
// First unfinished level of a field, or null when it is finished or locked.
export function nextIn(f) {
  if (!fieldOpen(f)) return null;
  for (let i = 0; i < 12; i++) if (!save.caps[FIELDS[f].from + i]) return FIELDS[f].from + i;
  return null;
}
// The earliest open field with something left to play, else the last open one.
export function currentField() {
  let last = 0;
  for (let f = 0; f < FIELDS.length; f++) { if (nextIn(f)) return f; if (fieldOpen(f)) last = f; }
  return last;
}
export const levelAfter = id => id < LEVELS && levelOpen(id + 1) ? id + 1 : null;

export const toolStart = () => ({
  valve: (unlocked('valve') ? VALVE_USES : 0) + save.spareValves,
  wrench: UPGRADES.wrench.steps[save.lv.wrench],
  blast: unlocked('blast') ? UPGRADES.blast.steps[save.lv.blast] : 0
});
export const valveSecs = () => UPGRADES.valve.steps[save.lv.valve];
export const swapSecs = () => UPGRADES.swap.steps[save.lv.swap];

export function upgradeInfo(id) {
  const u = UPGRADES[id], lv = save.lv[id], max = lv >= u.steps.length - 1, price = u.cost * (lv + 1);
  const open = !RANKS.some(r => r.gift === id) || unlocked(id); // pipe swap needs no rank
  return { lv, max, price, steps: u.steps, open, can: open && !max && save.bank >= price };
}
export function buy(id) {
  const u = upgradeInfo(id); if (!u.can) return false;
  save.bank -= u.price; save.lv[id]++; persist(); return true;
}

const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export function daily() {
  const taken = save.lastDay === today();
  return { taken, day: taken ? (save.day + 6) % 7 : save.day };
}
export function collectDaily() {
  const d = daily(); if (d.taken) return;
  const [n, unit] = DAILY[d.day];
  if (unit === 'barrels') save.bank += n; else if (unit === 'hints') save.hints += n; else save.spareValves += n;
  save.day = (save.day + 1) % 7; save.lastDay = today(); persist();
}

// Book a finished run. Returns the extras worth showing in the result.
export function finish(id, won, caps, score) {
  const extra = { third: false, streak: false, free: false, rank: null }, before = rankAt(totalCaps());
  save.bank += score;
  if (won) {
    if (!save.caps[id] && id % 3 === 0) { save.hints++; extra.third = true; }
    save.caps[id] = Math.max(save.caps[id] || 0, caps);
    save.fails = 0; save.streak++;
    if (save.streak >= 3) { save.streak = 0; save.hints++; extra.streak = true; }
    const now = rankAt(totalCaps()); if (now > before) extra.rank = now;
  } else {
    save.streak = 0; save.fails++;
    if (save.fails >= 2) { save.fails = 0; save.hints++; extra.free = true; }
  }
  persist(); return extra;
}
