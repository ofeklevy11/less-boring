// Shared helpers: easing, geometry, materials, text textures, DOM text, the two cursors, the selection box.
import * as THREE from 'three';
import DECK from '@deck';
export { THREE };
export const CFG = { title: '', lang: 'he', minutes: 0, thread: 'cursor', progress: false, ...DECK, agent: { name: 'סוכן', color: '#3d5bff', ink: '#ffffff', ...(DECK.agent || {}) }, hero: { name: DECK.lang === 'en' ? 'Speaker' : 'המרצה', color: '#7df0d2', ink: '#0a2c27', ...(DECK.hero || {}) } };
export const AGENT = CFG.agent.color, HERO = CFG.hero.color, OFEK = HERO, NAVY = '#13274b', BLUE = '#263cc4', MINT = '#a8f2df', PAPER = '#f4f1ea';
export const RTL = CFG.lang !== 'en';
export const pending = []; // everything that loads async (photos, svg logos). the player and the test tools wait for it

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (x, a, b) => clamp((x - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x, out5: x => 1 - Math.pow(1 - x, 5),
  back: x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2), s: x => x * x * (3 - 2 * x),
  bounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; },
};
export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const mat = (color, rough = .75, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
export const glow = (color, k = 2) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) }); m.color.multiplyScalar(k); return m; };
export function rbox(w, h, d, r = .04, seg_ = 3) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const N = seg_ * 2 + 1, g = new THREE.BoxGeometry(w, h, d, N, N, N), p = g.attributes.position, n = g.attributes.normal;
  const V = new THREE.Vector3(), C = new THREE.Vector3(), b = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) { // concentrate the inner loops near the edges, then round them
    const c = [p.getX(i), p.getY(i), p.getZ(i)].map((x, k) => { const j = Math.round((x / (2 * b[k]) + .5) * N), f = j <= seg_ ? j / seg_ : (N - j) / seg_; return (j <= seg_ ? -1 : 1) * (b[k] - r + r * (1 - f)); });
    V.set(...c); C.set(...c.map((x, k) => clamp(x, -(b[k] - r), b[k] - r))); V.sub(C);
    if (V.lengthSq() > 1e-12) { V.normalize(); n.setXYZ(i, V.x, V.y, V.z); V.multiplyScalar(r); } p.setXYZ(i, C.x + V.x, C.y + V.y, C.z + V.z);
  }
  return g;
}
export const mesh = (g, m, x = 0, y = 0, z = 0, sh = 3) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = !!(sh & 1); q.receiveShadow = !!(sh & 2); return q; };
export const box = (w, h, d, m, x, y, z, r = .02) => mesh(r ? rbox(w, h, d, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (a, b, h, m, x, y, z, n = 32) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);

let arrowG;
export function arrowGeo() { // the mouse cursor as a solid object, tip at the origin, 1 unit tall
  if (arrowG) return arrowG; const s = new THREE.Shape(); [[0, 0], [0, -.92], [.21, -.73], [.35, -1.04], [.5, -.97], [.36, -.67], [.64, -.66]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  arrowG = new THREE.ExtrudeGeometry(s, { depth: .13, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3 }); arrowG.translate(0, 0, -.065); arrowG.computeVertexNormals(); return arrowG;
}
export const arrow = (color, size = .5, em = .35) => { const c = new THREE.Color(color), m = mesh(arrowGeo(), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: em, roughness: .35 })); m.scale.setScalar(size); return m; };

export function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.direction = RTL ? 'rtl' : 'ltr'; x.textAlign = RTL ? 'right' : 'left'; draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.redraw = f => { f(x, w, h); t.needsUpdate = true; }; return t;
}
export const font = (px, w = 700, f = 'Heebo') => `${w} ${px}px ${f}, Arial`;
export function wrap(x, text, X, Y, max, lh) { let line = '', y = Y; for (const w of text.split(' ')) { const n = line ? line + ' ' + w : w; if (x.measureText(n).width > max && line) { x.fillText(line, X, y); y += lh; line = w; } else line = n; } x.fillText(line, X, y); return y + lh; }
export function picture(url, o = {}) { // a photo or a screenshot imported from ../assets, as a texture. t.ratio is ready after loading
  const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.ratio = o.ratio || 1; const im = new Image();
  pending.push(new Promise(ok => { im.onload = () => { t.image = im; t.ratio = im.naturalWidth / im.naturalHeight; t.needsUpdate = true; if (o.done) o.done(t); ok(); }; im.onerror = () => { console.error('picture failed: ' + String(url).slice(0, 80)); ok(); }; im.src = url; })); return t;
}
export function drawPicture(url) { // the same, for drawing inside a canvas texture: const im = drawPicture(url); ... if (im.ok) x.drawImage(im.el, ...)
  const im = { el: new Image(), ok: false }; pending.push(new Promise(ok => { im.el.onload = () => { im.ok = true; ok(); }; im.el.onerror = ok; im.el.src = url; })); return im;
}

// ---------- DOM, built with nodes only ----------
export const el = (tag, cls, kids, parent, style) => { const e = document.createElement(tag); if (cls) e.className = cls; if (kids != null) e.append(...[].concat(kids)); if (style) e.style.cssText = style; if (parent) parent.append(e); return e; };
export const ltr = s => { const e = el('bdi', '', s); e.dir = 'ltr'; return e; };
export const bold = s => el('b', '', s);
export function text(root, cls, lines, style = '') { // each line slides up out of its own mask. a line is a string, a node or an array of them
  const d = el('div', 'tx ' + cls, null, root, style); d.rows = lines.map(l => el('span', 'in', l, el('span', 'ln', null, d)));
  d.show = (x, step = .12, dur = .8) => { d.style.visibility = x > 0 ? 'visible' : 'hidden'; d.rows.forEach((r, i) => { r.style.transform = `translateY(${(1 - E.out5(seg(x, i * step, i * step + dur))) * 112}%)`; }); return d; };
  d.dim = a => { d.style.opacity = a; return d; }; d.show(0); return d;
}
export function selection(root, chip) {
  const d = el('div', 'sel', [el('b')], root); for (const [x, y] of [[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]]) el('i', '', null, d, `left:${x}%;top:${y}%`); el('u', '', null, d);
  d.chip = chip != null ? el('span', 'chip', chip, d) : null;
  d.set = (x, y, w, h, a = 1, rot = 0) => { d.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;opacity:${a};transform:rotate(${rot}deg);visibility:${a > .01 ? 'visible' : 'hidden'}`; return d; }; d.set(0, 0, 1, 1, 0); return d;
}
const NS = 'http://www.w3.org/2000/svg';
export const svg = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
export function pointer(root, who) { // 'agent' | 'hero' (or 'ofek')
  if (who === 'ofek') who = 'hero'; const d = el('div', 'ptr ' + who, null, root); svg('path', { d: 'M2 1 L2 24 L8 18.5 L12 28 L16 26.2 L12 17 L20 16.6 Z' }, svg('svg', { viewBox: '0 0 24 30' }, d)); if (CFG[who].name) el('span', '', CFG[who].name, d);
  d.set = (x, y, a = 1, press = 0) => { d.style.cssText = `left:${x}%;top:${y}%;opacity:${a};transform:scale(${1 - .2 * press});visibility:${a > .01 ? 'visible' : 'hidden'}`; return d; }; d.set(0, 0, 0); return d;
}
export const path = (x, pts) => { // pts: [time, x, y]
  if (x <= pts[0][0]) return pts[0].slice(1); for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const k = E.io(seg(x, pts[i - 1][0], pts[i][0])); return pts[i].slice(1).map((v, j) => lerp(pts[i - 1][j + 1], v, k)); } return pts[pts.length - 1].slice(1);
};
export const press = (x, at) => { const k = seg(x, at - .12, at + .22); return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };
const V = new THREE.Vector3();
export const proj = (cam, x, y, z) => { V.set(x, y, z).project(cam); return [(V.x * .5 + .5) * 100, (.5 - V.y * .5) * 100]; };
export function projBox(cam, o, pad = .8) { // screen rectangle around a 3D object, in %
  const b = o.isBox3 ? o : new THREE.Box3().setFromObject(o); let a = 1e9, c = 1e9, e = -1e9, f = -1e9;
  for (let i = 0; i < 8; i++) { const [x, y] = proj(cam, i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z); a = Math.min(a, x); e = Math.max(e, x); c = Math.min(c, y); f = Math.max(f, y); }
  return [a - pad, c - pad * 1.78, e - a + pad * 2, f - c + pad * 3.56];
}
export function camera(fov, near = .3, far = 160) { const c = new THREE.PerspectiveCamera(fov, 16 / 9, near, far); c.go = (p, t) => { c.position.set(...p); c.lookAt(...t); c.updateMatrixWorld(); return c; }; return c; }
export const mixv = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
export function sun(S, color, k, pos, size = 10, map = 2048, o = {}) {
  const l = new THREE.DirectionalLight(color, k); l.position.set(...pos); l.castShadow = true; l.shadow.mapSize.set(map, map); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .1; c.far = o.far || 80; l.shadow.bias = o.bias ?? -.0004; l.shadow.normalBias = o.nb ?? .03; S.add(l, l.target); return l;
}

// ---------- set building ----------
export const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); // casts a shadow, never seen
export function rr(w, h, r) { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; }
export function slab(w, h, d, r, bev = .02) { const g = new THREE.ExtrudeGeometry(rr(w - bev * 2, h - bev * 2, Math.max(.001, r - bev)), { depth: d - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -d / 2 + bev); return g; }
export function face(w, h, r) { const g = new THREE.ShapeGeometry(rr(w, h, r), 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
export function cyc(x0, x1, color, rough = .92, R = 1.6, zf = 9, zb = -2.6, top = 12) { // a studio sweep, floor curving into wall
  const P = []; P.push([0, zf], [0, zb + R]); for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; P.push([R - Math.cos(a) * R, zb + R - Math.sin(a) * R]); } P.push([top, zb]); const g = new THREE.BufferGeometry(), v = [], ix = [];
  P.forEach(([y, z]) => v.push(x0, y, z, x1, y, z)); for (let i = 0; i < P.length - 1; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, new THREE.MeshStandardMaterial({ color, roughness: rough, side: THREE.DoubleSide }), 0, 0, 0, 2);
}
export function phone(map, o = {}) { // 1 wide, 2.06 tall, screen facing +z
  const g = new THREE.Group(), b = mesh(slab(1, 2.06, .1, .15, .022), mat(o.color || '#1b1e27', .28, .7)); const m = new THREE.MeshBasicMaterial({ map }); if (o.k) m.color.setScalar(o.k); const s = mesh(face(.93, 1.99, .12), m, 0, 0, .0512, 0); g.add(b, mesh(face(.955, 2.015, .13), mat('#050608', .2), 0, 0, .0506, 0), s, mesh(face(.24, .055, .027), mat('#050608', .3), 0, .925, .0518, 0), box(.02, .2, .03, b.material, .505, .35, 0, .008)); g.screen = s; return g;
}

// ---------- more building blocks ----------
export function typed(node, from, to, x, at, sp = .055) { // DOM text: select all, then type over it
  const n = Math.floor((x - at) / sp), s = x < at ? from : to.slice(0, clamp(n, 0, to.length)), c = x >= at && n < to.length + 8; if (node._s === s && node._c === c) return; node._s = s; node._c = c; node.replaceChildren(s, ...(c ? [el('span', 'caret')] : []));
}
export const rectOf = (n, root, p = .7) => { const a = n.getBoundingClientRect(), b = root.getBoundingClientRect(); return [(a.left - b.left) / b.width * 100 - p, (a.top - b.top) / b.height * 100 - p * 1.4, a.width / b.width * 100 + p * 2, a.height / b.height * 100 + p * 2.8]; };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const group = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => k && g.add(k)); return g; };
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const spread = (n, f) => [...Array(n)].map((_, i) => f(i, n));
export const shake = (x, hit, k = .05, d = .6) => x > hit && x < hit + d ? Math.sin((x - hit) * 60) * k * (1 - seg(x, hit, hit + d)) : 0; // camera kick when something heavy lands
export const drop = (x, a, b, h) => { const k = seg(x, a, b); return h * (1 - E.bounce(k)); }; // height above rest of a falling thing
export const lathe = (pts, m, n = 48) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), m); // turned objects: vases, bells, trophies, bottles
export const tube = (pts, r, m, n = 64, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p)), closed), n, r, 12, closed), m); // cables, rails, handles
export const ball = (r, m, x = 0, y = 0, z = 0) => mesh(new THREE.SphereGeometry(r, 40, 28), m, x, y, z);
export const ringOf = (R, r, m, x = 0, y = 0, z = 0) => mesh(new THREE.TorusGeometry(R, r, 16, 72), m, x, y, z);
export const extrude = (shape, depth, m, bev = .02) => { const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(.001, depth - bev * 2), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -depth / 2 + bev); return mesh(g, m); };
export const shapeOf = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };

// ---------- materials with a little life in them ----------
const noiseMaps = {};
function noiseMap(kind) { // small tiling height maps, used as bump
  if (noiseMaps[kind]) return noiseMaps[kind]; const N = 256, t = tex(N, N, (x, w, h) => {
    const d = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = rnd(i * 1.13 + j * 91.7); if (kind === 'fabric') v = .5 + .25 * Math.sin(i * Math.PI / 2) * Math.sin(j * Math.PI / 2) + (v - .5) * .4; if (kind === 'wood') v = .5 + .3 * Math.sin((j + 9 * Math.sin(i * Math.PI * 2 / N) + 4 * Math.sin(i * Math.PI * 6 / N)) * Math.PI * 2 / 21) + (v - .5) * .2; if (kind === 'brush') v = rnd(j * 3.7) * .8 + v * .2; const o = (j * w + i) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = v * 255; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); });
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return noiseMaps[kind] = t;
}
const bumped = (kind, color, rough, metal, k, rep) => { const t = noiseMap(kind).clone(); t.repeat.set(rep, rep); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, bumpMap: t, bumpScale: k }); };
export const clay = (color, rep = 3) => bumped('grain', color, .88, 0, .35, rep);
export const fabric = (color, rep = 6) => bumped('fabric', color, .95, 0, 1.2, rep);
export const wood = (color = '#a9744a', rep = 1.5) => bumped('wood', color, .58, 0, 1, rep);
export const metal = (color = '#b9c0ca', rough = .28) => mat(color, rough, 1);
export const brushed = (color = '#aab1bb') => bumped('brush', color, .42, .95, .5, 1);
export const gloss = (color, rough = .32) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: .08 }); // painted plastic, toys, cars
export const glass = (color = '#dff1ff', op = .22) => new THREE.MeshPhysicalMaterial({ color, roughness: .04, metalness: 0, transparent: true, opacity: op, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false });
export const screenMat = (map, k = 1.15) => { const m = new THREE.MeshBasicMaterial({ map }); m.color.setScalar(k); return m; }; // a display that gives light
