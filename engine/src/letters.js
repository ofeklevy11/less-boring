// Words as solid objects. Rubik outlines, extruded and bevelled, Hebrew and English, in the right visual order.
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { THREE, mat, mesh } from './kit.js';
import DATA from './glyphs.json';

const loader = new SVGLoader(), geos = {};
export function glyph(ch, depth = .24, bevel = .018) { // 1 unit em, baseline at y 0, centred in z
  const key = ch + depth + '_' + bevel; if (geos[key]) return geos[key]; const d = DATA.g[ch]; if (!d || !d[1]) return null;
  const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d[1]}"/></svg>`).paths.flatMap(p => SVGLoader.createShapes(p));
  const g = new THREE.ExtrudeGeometry(shapes, { depth: Math.max(1, (depth - bevel * 2) * 1000), bevelEnabled: bevel > 0, bevelSize: bevel * 1000 * .6, bevelThickness: bevel * 1000, bevelSegments: 4, curveSegments: 10 });
  g.scale(.001, .001, .001); g.translate(0, 0, -depth / 2 + bevel); return geos[key] = g;
}
const HEB = /[\u0590-\u05FF\u20AA]/, FLIP = { '(': ')', ')': '(', '[': ']', ']': '[', '<': '>', '>': '<' };
export function visual(str) { // logical text -> [char, logical index] from left to right
  const c = [...str].map((x, i) => [x, i]); if (!HEB.test(str)) return c; const runs = []; let run = null;
  c.forEach(([x, i], k) => { const strong = /[A-Za-z0-9]/.test(x), inner = run && run.l && /[ .,:%+\-/&'×]/.test(x) && c[k + 1] && /[A-Za-z0-9]/.test(c[k + 1][0]) || (run && run.l && /[%+]/.test(x)); const l = strong || !!inner; if (!run || run.l !== l) runs.push(run = { l, a: [] }); run.a.push([l ? x : FLIP[x] || x, i]); });
  return runs.reverse().flatMap(r => r.l ? r.a : r.a.reverse());
}
export function word(str, o = {}) { // -> Group, .letters in reading order (each with .home), .width, .height
  (window.WORDS ??= []).push([window.MAKING, str]);
  const { size = 1, depth = .24, bevel = .018, tracking = 0, align = 'center' } = o, g = new THREE.Group(), m = o.mat || mat('#ffffff', .4); let x = 0; const L = [];
  for (const [ch, i] of visual(str)) { const G = glyph(ch, depth, bevel), a = (DATA.g[ch] || [.3])[0]; if (G) { const q = mesh(G.clone().translate(-a / 2, 0, 0), Array.isArray(m) ? m[i % m.length] : m); q.position.set((x + a / 2) * size, 0, 0); q.scale.setScalar(size); q.char = ch; L[i] = q; } x += a + tracking; }
  const W = (x - tracking) * size, off = align === 'center' ? -W / 2 : align === 'right' ? -W : 0; g.letters = L.filter(Boolean); g.letters.forEach(q => { q.position.x += off; q.home = q.position.clone(); g.add(q); }); g.width = W; g.height = .7 * size; return g;
}
export function lines3d(rows, o = {}) { // several lines, first line on top
  const { size = 1, lead = 1.12 } = o, g = new THREE.Group(); g.rows = rows.map((r, i) => { const w = word(r, o); w.position.y = (rows.length - 1 - i) * lead * size; g.add(w); return w; }); g.letters = g.rows.flatMap(r => r.letters); g.width = Math.max(...g.rows.map(r => r.width)); g.height = (rows.length - 1) * lead * size + .7 * size; return g;
}
