// Shared drawings, taken from the design.
import { OPP } from './engine.js';

const PT = { N: '50 0', E: '100 50', S: '50 100', W: '0 50' };
const STUB = { N: ['M50 -1V14', 'M50 -1V10'], E: ['M101 50H86', 'M101 50H90'], S: ['M50 101V86', 'M50 101V90'], W: ['M-1 50H14', 'M-1 50H10'] };
const p = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${more}/>`;
export const seg = (a, b) => OPP[a] === b ? `M${PT[a]}L${PT[b]}` : `M${PT[a]}Q50 50 ${PT[b]}`;
const pairs = t => t === 'X' ? [['W', 'E'], ['N', 'S']] : [[t[0], t[1]]];

// wet: [{ a, b, p }] says how far the oil has come through this pipe.
export function pipe(cell, wet = [], box = '0 0 100 100') {
  return pairs(cell.t).map(([a, b]) => {
    const w = wet.find(x => x.a === a || x.a === b), d = seg(a, b), len = OPP[a] === b ? 100 : 81.2;
    return `<svg viewBox="${box}" aria-hidden="true">${p(d, '#06303A', 46)}${p(d, cell.g ? '#F7B52C' : '#FFFFFF', 37)}${p(d, cell.g ? '#FFF1C9' : '#A9C6C9', 20)}` +
      (w ? p(seg(w.a, w.b), '#17100D', 21, `stroke-dasharray="${w.p >= 1 ? '300 1' : (w.p * len).toFixed(1) + ' 300'}"`) : '') +
      p(STUB[a][0] + STUB[b][0], '#06303A', 58) + p(STUB[a][1] + STUB[b][1], '#C92A20', 49) + '</svg>';
  }).join('');
}

const tile = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
export const TILE = {
  gold: tile('<rect x="6" y="6" width="88" height="88" rx="14" fill="#FFF1C9" stroke="#8A5A00" stroke-width="4" stroke-dasharray="11 7"/><rect x="31" y="22" width="38" height="56" rx="9" fill="#F7B52C" stroke="#06303A" stroke-width="5"/><path d="M32 41h36M32 59h36" stroke="#06303A" stroke-width="5"/>'),
  rock: tile('<path d="M10 82 18 46 40 22 66 26 88 54 92 82Z" fill="#8E4A2E"/><path d="M18 46 40 22 66 26 52 46 32 56Z" fill="#C97A4C"/><path d="M52 46 66 26 88 54 92 82H60Z" fill="#6E3521"/>'),
  ice: tile('<rect x="3" y="3" width="94" height="94" rx="12" fill="#BFE3EA" stroke="#8CC3D0" stroke-width="4"/><path d="M14 40 40 14M14 60 60 14M66 88 88 66" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>'),
  frost: tile('<rect x="3" y="3" width="94" height="94" rx="12" fill="none" stroke="#6FB4C6" stroke-width="6"/><path d="M4 30V14Q4 4 14 4H34L22 14 18 26ZM96 70V86Q96 96 86 96H66L78 86 82 74Z" fill="#FFFFFF" stroke="#6FB4C6" stroke-width="3"/>'),
  hole: tile('<ellipse cx="50" cy="52" rx="44" ry="42" fill="#C97A4C"/><ellipse cx="50" cy="54" rx="37" ry="34" fill="#7E2A24"/><ellipse cx="50" cy="57" rx="28" ry="25" fill="#17100D"/><path d="M50 40a16 15 0 1 1-15 18M50 48a9 8 0 1 0 9 9" fill="none" stroke="#C97A4C" stroke-width="4" stroke-linecap="round"/>'),
  well: tile('<path d="M50 60V100" stroke="#06303A" stroke-width="46"/><path d="M50 60V100" stroke="#17100D" stroke-width="30"/><path d="M24 84 43 12h14l19 72M34 48h32M29 66h42M38 30h24M34 48l37 18M66 48 29 66" fill="none" stroke="#C92A20" stroke-width="7" stroke-linejoin="round"/><rect x="37" y="5" width="26" height="12" rx="3" fill="#06303A"/><rect x="14" y="80" width="72" height="13" rx="4" fill="#06303A"/>'),
  tank: tile('<rect x="8" y="20" width="84" height="72" rx="13" fill="#0B6F80" stroke="#06303A" stroke-width="5"/><path d="M66 23h13q10 0 10 11v44q0 11-10 11H66Z" fill="#0B4F5C"/><path d="M10 44h80M10 68h80" stroke="#06303A" stroke-width="4"/><circle cx="50" cy="56" r="21" fill="#C92A20" stroke="#FFFFFF" stroke-width="5"/><rect x="35" y="51" width="30" height="10" rx="5" fill="#FFFFFF"/><rect x="29" y="5" width="42" height="17" rx="4" fill="#C92A20" stroke="#06303A" stroke-width="5"/>'),
  ring: tile('<rect x="6" y="6" width="88" height="88" rx="12" fill="none" stroke="#C92A20" stroke-width="8"/>'),
  spill: tile('<path d="M50 14c14-10 24 4 26 14 14-2 22 12 12 22 12 10 4 26-10 24-2 14-18 18-26 8-10 10-26 4-26-10-14 0-20-16-10-24C6 38 14 24 28 28 28 16 40 8 50 14Z" fill="#17100D"/><path d="M34 38q6-8 14-7" fill="none" stroke="#6A5A52" stroke-width="5" stroke-linecap="round"/>')
};
export const ghost = t => tile('<rect x="5" y="5" width="90" height="90" rx="12" fill="#CDEBF0" stroke="#0B6F80" stroke-width="6"/>' + pairs(t).map(([a, b]) => p(seg(a, b), '#0B6F80', 22, 'stroke-dasharray="12 7"')).join(''));

// Swapping a pipe. p runs 0 to 1: wrench the old pipe loose, a puff of dust, then the new one drops in.
export function swapping(old, next, p, calm) {
  const layer = (css, html) => `<span class="fx" style="${css}">${html}</span>`, clamp = x => Math.max(0, Math.min(1, x));
  let out = '';
  if (p < .5) {
    const q = p / .5, shake = calm ? 0 : Math.sin(q * 34) * (3 + 7 * q), size = calm ? 1 : 1 - .45 * clamp((q - .7) / .3);
    out += layer(`transform:rotate(${shake.toFixed(1)}deg) scale(${size.toFixed(2)})`, pipe(old));
    const turn = calm ? 0 : -50 + 100 * ((q * 3) % 1);
    out += tile(`<g transform="rotate(${turn.toFixed(1)} 50 50) translate(14 14) scale(3)" stroke-linejoin="round"><path d="${ICON.wrench}" fill="#F7B52C" stroke="#06303A" stroke-width="2"/></g>`);
  } else {
    const q = clamp((p - .5) / .42), back = 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2, size = calm ? 1 : 1.6 - .6 * back;
    out += layer(`opacity:${clamp(q * 3).toFixed(2)};transform:scale(${size.toFixed(2)})`, pipe(next));
  }
  const puff = (p - .38) / .37;
  if (!calm && puff > 0 && puff < 1) {
    const far = 12 + 34 * Math.sqrt(puff), r = 17 * (1 - puff * .55);
    out += tile(`<g fill="#FFF1C9" stroke="#8E4A2E" stroke-width="3" opacity="${(1 - puff ** 3).toFixed(2)}">` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${(50 + far * Math.cos(i * .785)).toFixed(1)}" cy="${(50 + far * Math.sin(i * .785)).toFixed(1)}" r="${(i % 2 ? r : r * .75).toFixed(1)}"/>`).join('') + '</g>');
  }
  return out + tile(`<rect x="5" y="5" width="90" height="90" rx="12" fill="none" stroke="#06303A" stroke-width="9" opacity=".25"/><rect x="5" y="5" width="90" height="90" rx="12" fill="none" stroke="#C92A20" stroke-width="7" pathLength="1" stroke-dasharray="${p.toFixed(3)} 2"/>`);
}

export const ICON = {
  hint: 'M9 18h6M10 21.500h4M12 2.500a6.500 6.500 0 0 0-4 11.600c.7.600 1 1.200 1 2h6c0-.8.3-1.400 1-2a6.500 6.500 0 0 0-4-11.600Z', valve: 'M3 21v-6h18v6M12 15V8M5 8h14M5 5v6M19 5v6',
  wrench: 'M20.500 6.500a5 5 0 0 1-6.700 5.700L7 19.500a2 2 0 0 1-3-3l7.300-6.800a5 5 0 0 1 5.700-6.700L14 6l1 3 3 1Z', blast: 'M4 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15.500 8.500 18 6c1-1 2-1 3 0M20 2.500v.1M22.500 9v.1',
  swap: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4', headstart: 'M12 7v6l4 2M12 4a9 9 0 1 0 .1 0M9 1.500h6', map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15', career: 'M3 17h18M5 17v-3a7 7 0 0 1 14 0v3M10 7.500V5h4v2.500M10 7.500V12M14 7.500V12',
  bonuses: 'M3 11h18v10H3ZM2 7h20v4H2ZM12 7v14M12 7C8 7 6 2 9 2s3 5 3 5 0-5 3-5 1 5-3 5Z', close: 'M5 5l14 14M19 5 5 19', left: 'M15 4 7 12l8 8', right: 'M9 4l8 8-8 8', lock: 'M5 11h14v10H5ZM8 11V8a4 4 0 0 1 8 0v3',
  gear: 'M3 7h8M19 7h2M3 17h2M13 17h8M15 4a3 3 0 1 0 .01 0M9 14a3 3 0 1 0 .01 0'
};
export const icon = (name, size = 26, w = 2.4) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[name]}"/></svg>`;
export const barrel = (label, h = 24) => `<svg role="img" aria-label="${label}" width="${h * 20 / 24}" height="${h}" viewBox="0 0 20 24"><rect x="1.5" y="1.5" width="17" height="21" rx="4" fill="#C92A20" stroke="#06303A" stroke-width="2.5"/><path d="M2 8.500h16M2 15.500h16" stroke="#06303A" stroke-width="2.5"/></svg>`;
export const bulb = (label, h = 24) => `<svg role="img" aria-label="${label}" width="${h}" height="${h}" viewBox="0 0 24 24" fill="#F7B52C" stroke="#06303A" stroke-width="2.3" stroke-linejoin="round"><path d="M12 2a6.500 6.500 0 0 0-4 11.600c.7.600 1 1.200 1 2.400h6c0-1.200.3-1.800 1-2.400A6.500 6.500 0 0 0 12 2ZM9 20h6"/></svg>`;

// Round bottle cap used as a marker: k 0 done, 1 current, 2 locked.
const MARK = { check: 'M13.500 20.500l4.500 4.500 8.500-9', play: 'M17 14.500l8 5.500-8 5.500Z', up: 'M13.500 22.500l6.500-6 6.500 6', lock: 'M14 19h12v7H14ZM16.500 19v-3a3.500 3.500 0 0 1 7 0v3' };
export const marker = (k, mark) => `<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17.5" fill="${['#C92A20', '#F7B52C', '#DCEDEF'][k]}" stroke="#06303A" stroke-width="3"/><g fill="none" stroke="${['#FFFFFF', '#06303A', '#35565E'][k]}"><circle cx="20" cy="20" r="13" stroke-width="1.5" stroke-dasharray="3 2.45"/><path d="${MARK[mark]}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
export const resultCap = (on, size) => { const c = on ? '#FFFFFF' : '#7FA3AA'; return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 40 40"><circle cx="20" cy="22" r="17" fill="#06303A"/><circle cx="20" cy="19.5" r="17" fill="${on ? '#C92A20' : '#DCEDEF'}"/><circle cx="20" cy="19.5" r="12.5" fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="3 2.6"/><rect x="9" y="15.5" width="22" height="8" rx="4" fill="${c}"/></svg>`; };
export const goalCap = (on, size) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="${on ? '#C92A20' : 'none'}" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="${on ? 'none' : '5 4'}"/><rect x="8" y="15.5" width="24" height="9" rx="4.5" fill="${on ? '#FFFFFF' : '#8FBAC1'}"/></svg>`;
// A long pipe line drawn in layers; oil is the filled part of the same line.
export const line = (d, oil, w = 1) => p(d, '#06303A', 46 * w) + p(d, '#FFFFFF', 36 * w) + p(d, '#A9C6C9', 19 * w) + (oil ? p(oil[0], '#17100D', 20 * w, `pathLength="1" stroke-dasharray="${oil[1]} 2"`) : '');

export const EARN = {
  gold: '<svg aria-hidden="true" viewBox="0 0 100 100"><rect x="25" y="10" width="50" height="80" rx="12" fill="#F7B52C" stroke="#06303A" stroke-width="6"/><path d="M60 13h3q9 0 9 9v56q0 9-9 9h-3Z" fill="#D98F10"/><path d="M26 36h48M26 64h48" stroke="#06303A" stroke-width="6"/></svg>',
  cross: '<svg aria-hidden="true" viewBox="0 0 100 100"><g fill="none"><path d="M4 50H96" stroke="#06303A" stroke-width="40"/><path d="M4 50H96" stroke="#FFFFFF" stroke-width="30"/><path d="M4 50H96" stroke="#17100D" stroke-width="17"/><path d="M50 4V96" stroke="#06303A" stroke-width="40"/><path d="M50 4V96" stroke="#FFFFFF" stroke-width="30"/><path d="M50 4V96" stroke="#17100D" stroke-width="17"/><path d="M50 2v12M50 86v12M2 50h12M86 50h12" stroke="#C92A20" stroke-width="46"/></g></svg>',
  none: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#06303A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.500a6.500 6.500 0 0 0-4 11.600c.7.600 1 1.200 1 2.400h6c0-1.200.3-1.800 1-2.400A6.500 6.500 0 0 0 12 2.500ZM9.500 20h5" fill="#DCEDEF"/><path d="M3.500 3.500l17 17" stroke="#C92A20" stroke-width="3"/></svg>',
  hint: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="#F7B52C" stroke="#06303A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.500a6.500 6.500 0 0 0-4 11.600c.7.600 1 1.200 1 2.400h6c0-1.200.3-1.800 1-2.400A6.500 6.500 0 0 0 12 2.500ZM9.500 20h5"/></svg>'
};

// Field scenery. wide: one 237 x 820 panel each. low: one 820 x 220 band each (first is 300 tall).
export const SCENE = {
  wide: [
    '<rect width="237" height="820" fill="#F9C64B"/><circle cx="170" cy="205" r="58" fill="#FFF1C9"/><path d="M0 390C70 340 150 400 237 350V820H0Z" fill="#F0A53A"/><path d="M0 470C90 420 160 490 237 440V820H0Z" fill="#E3923A"/><path d="M168 372V300q0-9 9-9t9 9v72M168 340h-13q-7 0-7-8v-12M186 330h12q7 0 7-8v-10" fill="none" stroke="#4E7A3A" stroke-width="13" stroke-linecap="round"/><path class="rig" d="M66 392 84 294h14l18 98M74 346h34M70 370h42M79 320h24M74 346l38 24M108 346 70 370"/>',
    '<rect width="237" height="820" fill="#F28F45"/><path d="M0 330 24 322 40 210 132 204 150 306 237 322V820H0Z" fill="#CF5A30"/><path d="M100 206 132 204 150 306 237 322V480H108Z" fill="#B54727"/><path d="M0 440C90 400 160 460 237 410V820H0Z" fill="#9F3B24"/><path class="rig" d="M174 372 190 282h14l16 90M181 330h32M177 352h40M181 330l36 22M213 330l-36 22"/>',
    '<rect width="237" height="820" fill="#BFE3EA"/><path d="M0 330 52 232 88 288 142 196 237 340V820H0Z" fill="#8CC3D0"/><path d="M52 232 88 288 70 296 50 276 30 274ZM142 196 186 263 160 254 142 272 116 240Z" fill="#FFFFFF"/><path d="M0 420C80 380 170 440 237 396V820H0Z" fill="#FFFFFF"/><path d="M0 520C90 480 160 540 237 500V820H0Z" fill="#DCEDEF"/><path class="rig" d="M114 408 132 312h14l18 96M122 362h34M118 386h42M127 336h24M122 362l38 24M156 362l-38 24"/>',
    '<rect width="237" height="820" fill="#6DB6C4"/><path d="M0 330q20-16 40 0t40 0 40 0 40 0 40 0 40 0V820H0Z" fill="#147A8C"/><path d="M0 450q20-16 40 0t40 0 40 0 40 0 40 0 40 0V820H0Z" fill="#0B5F6E"/><path d="M56 330V430M176 330V430M56 372 176 420M176 372 56 420" stroke="#06303A" stroke-width="9"/><rect x="36" y="306" width="160" height="26" rx="4" fill="#06303A"/><rect x="52" y="272" width="48" height="36" fill="#FFFFFF"/><path d="M62 282h10v10h-10zM80 282h10v10h-10z" fill="#147A8C"/><path class="rig" d="M118 308 136 212h14l18 96M126 262h34M122 286h42M131 236h24M126 262l38 24M160 262l-38 24"/>',
    '<rect width="237" height="820" fill="#7E2A24"/><path d="M0 380 84 222H146L237 390V820H0Z" fill="#4A1B1A"/><path d="M84 222h62l-12 20 10 50-16 18-4-40-14 72-8-70-14 22-2-48Z" fill="#FF8A2B"/><path d="M0 460C80 420 160 480 237 430V820H0Z" fill="#341314"/><path class="rig hot" d="M166 424 182 334h12l16 90M173 382h30M169 404h38M173 382l34 22M203 382l-34 22"/>'
  ],
  low: [
    '<rect width="820" height="300" fill="#F9C64B"/><circle cx="262" cy="158" r="46" fill="#FFF1C9"/><path d="M0 236C120 196 250 250 400 222S680 200 820 226V300H0Z" fill="#F0A53A"/><path d="M0 272C140 244 280 284 440 262S700 250 820 266V300H0Z" fill="#E3923A"/><path d="M70 262V188q0-9 9-9t9 9v74M70 226H57q-7 0-7-8v-12M88 216h12q7 0 7-8v-10" fill="none" stroke="#4E7A3A" stroke-width="13" stroke-linecap="round"/><path class="rig" d="M170 254 188 158h14l18 96M178 210h34M174 234h42M183 184h24M178 210l38 24M212 210l-38 24"/>',
    '<rect width="820" height="220" fill="#F28F45"/><path d="M0 150 34 142 54 40 176 34 198 128 330 140 820 120V220H0Z" fill="#CF5A30"/><path d="M132 36 176 34 198 128 330 140V220H142Z" fill="#B54727"/><path d="M0 186C160 150 300 200 470 174S700 160 820 178V220H0Z" fill="#9F3B24"/><path class="rig" d="M248 182 266 86h14l18 96M256 138h34M252 162h42M261 112h24M256 138l38 24M290 138l-38 24"/>',
    '<rect width="820" height="220" fill="#BFE3EA"/><path d="M0 170 88 62 142 118 224 26 356 170 520 110 820 160V220H0Z" fill="#8CC3D0"/><path d="M88 62 142 118 120 124 92 104 60 98ZM224 26 292 100 258 92 232 112 186 70Z" fill="#FFFFFF"/><path d="M0 184C160 148 320 196 480 172S700 156 820 174V220H0Z" fill="#FFFFFF"/><path class="rig" d="M170 182 188 86h14l18 96M178 138h34M174 162h42M183 112h24M178 138l38 24M212 138l-38 24"/>',
    '<rect width="820" height="220" fill="#6DB6C4"/><path d="M0 132q20-14 41 0t41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0V220H0Z" fill="#147A8C"/><path d="M0 188q20-14 41 0t41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0 41 0V220H0Z" fill="#0B5F6E"/><path d="M84 124V200M264 124V200M84 140 264 194M264 140 84 194" stroke="#06303A" stroke-width="9"/><rect x="60" y="106" width="230" height="24" rx="4" fill="#06303A"/><rect x="80" y="68" width="62" height="40" fill="#FFFFFF"/><path d="M92 80h12v12H92zM116 80h12v12h-12z" fill="#147A8C"/><path class="rig" d="M190 106 206 18h14l16 88M197 66h32M193 88h40M197 66l36 22M229 66l-36 22"/>',
    '<rect width="820" height="220" fill="#7E2A24"/><path d="M0 200 124 38H196L350 200 560 150 820 190V220H0Z" fill="#4A1B1A"/><path d="M124 38h72l-13 18 12 44-18 16-5-34-15 62-10-60-15 20-3-42Z" fill="#FF8A2B"/><path d="M0 194C160 160 320 208 500 180S700 170 820 186V220H0Z" fill="#341314"/><path class="rig hot" d="M260 192 278 96h14l18 96M268 148h34M264 172h42M273 122h24M268 148l38 24M302 148l-38 24"/>'
  ]
};

// Level map backdrops: sky, sun or moon, far shape, then four ground bands from light to dark.
export const GROUND = [
  { sky: '#F7B52C', sun: '#FBCB5C', far: '#F0A53A', bands: ['#E9963A', '#DF8636', '#D07630', '#BC6529'], ink: '#06303A', shape: 'M0 262C60 200 120 196 190 244S330 214 390 232V330H0Z' },
  { sky: '#F7B52C', sun: '#FBCB5C', far: '#EE8F3A', bands: ['#DD6A33', '#CE5A2E', '#B94A2B', '#9F3B24'], ink: '#06303A', shape: 'M0 232 L30 226 46 150 134 146 150 214 206 224 260 240 390 226V330H0Z' },
  { sky: '#BFE3EA', sun: '#E6F5F8', far: '#8CC3D0', bands: ['#EAF5F7', '#D3E9EE', '#B6D8E0', '#97C5D1'], ink: '#06303A', shape: 'M0 240 60 160 104 206 168 134 262 250 330 200 390 244V330H0Z' },
  { sky: '#6DB6C4', sun: '#9AD0DA', far: '#3C97A8', bands: ['#1F8598', '#147A8C', '#0E6474', '#0B5363'], ink: '#06303A', shape: 'M0 246q24-18 49 0t49 0 49 0 49 0 49 0 49 0 49 0 49 0V330H0Z' },
  { sky: '#F28F45', sun: '#FFB36B', far: '#7E2A24', bands: ['#6B2420', '#5A1E1C', '#4A1B1A', '#341314'], ink: '#06303A', shape: 'M0 262 100 150H156L250 256 390 226V330H0Z' },
  { sky: '#F7B52C', sun: '#FBCB5C', far: '#147A8C', bands: ['#0E6474', '#0B4F5C', '#0A4450', '#083C46'], ink: '#06303A', shape: 'M0 240C90 190 180 250 260 214S350 210 390 226V330H0Z' }
];
