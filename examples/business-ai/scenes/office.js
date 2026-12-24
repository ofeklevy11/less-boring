// Slide 1. A truly dull template, an agent that cannot stand it, and the first approval.
import { THREE, el, text, svg, ltr, selection, pointer, path, press, seg, lerp, clamp, E, rnd, camera, sun, arrowGeo, AGENT, OFEK, NAVY, MINT } from '../kit.js';

export function dull(root, n) { const d = el('div', 'dull', null, root); el('div', 'n', String(n), d); return d; }
function chart(parent) { // the sample chart every new slide is born with
  const s = svg('svg', { viewBox: '0 0 420 260' }, parent); s.style.cssText = 'position:absolute;left:6.5cqw;top:15cqw;width:39cqw;direction:ltr';
  const D = [[4.3, 2.4, 2], [2.5, 4.4, 2], [3.5, 1.8, 3], [4.5, 2.8, 5]], C = ['#4472c4', '#ed7d31', '#a5a5a5'], bars = [];
  const t = (x, y, z, str, a = 'middle') => { const e = svg('text', { x, y, 'font-size': z, 'text-anchor': a, fill: '#595959', 'font-family': 'Arial' }, s); e.textContent = str; };
  t(220, 16, 15, 'כותרת תרשים'); for (let i = 0; i <= 5; i++) { svg('line', { x1: 34, x2: 412, y1: 210 - i * 34, y2: 210 - i * 34, stroke: '#d9d9d9' }, s); t(24, 214 - i * 34, 11, i); }
  D.forEach((r, i) => { r.forEach((v, j) => bars.push(svg('rect', { x: 52 + i * 94 + j * 21, y: 210 - v * 34, width: 18, height: v * 34, fill: C[j] }, s))); t(82 + i * 94, 226, 11, 'קטגוריה ' + (i + 1)); });
  C.forEach((c, j) => { svg('rect', { x: 118 + j * 76, y: 243, width: 9, height: 9, fill: c }, s); t(132 + j * 76, 252, 11, 'סדרה ' + (j + 1), 'start'); }); return s;
}
export function typed(node, from, to, x, at, sp = .055) { // select all, then type over it
  const n = Math.floor((x - at) / sp), s = x < at ? from : to.slice(0, clamp(n, 0, to.length)); if (node._s === s && node._c === (x >= at && n < to.length + 8)) return; node._s = s; node._c = x >= at && n < to.length + 8; node.replaceChildren(s, ...(node._c ? [el('span', 'caret')] : []));
}
export const rectOf = (n, root, p = .7) => { const a = n.getBoundingClientRect(), b = root.getBoundingClientRect(); return [(a.left - b.left) / b.width * 100 - p, (a.top - b.top) / b.height * 100 - p * 1.4, a.width / b.width * 100 + p * 2, a.height / b.height * 100 + p * 2.8]; };

export function swarm(word, count, size, w, h, pal = [AGENT, '#8fa2ff', '#1b2f9e']) { // thousands of cursors that settle into letters
  const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; let px = 300; do { x.font = `900 ${px -= 6}px Rubik, Arial`; } while (x.measureText(word).width > 380); x.fillText(word, 200, 158);
  const d = x.getImageData(0, 0, 400, 300).data, T = []; for (let i = 0, k = 0; T.length < count && k < 4e5; k++) { const a = rnd(k * 1.7) * 400 | 0, b = rnd(k * 2.3 + 5) * 300 | 0; if (d[(b * 400 + a) * 4 + 3] > 128) T.push([(a / 400 - .5) * w, (.5 - b / 300) * h, (rnd(k * 3.1) - .5) * 1.1]); }
  const m = new THREE.InstancedMesh(arrowGeo(), new THREE.MeshStandardMaterial({ roughness: .38, metalness: .1 }), T.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const col = new THREE.Color(), [A, B, D] = pal.map(c => new THREE.Color(c));
  T.forEach((_, i) => { const r = rnd(i + .5); m.setColorAt(i, r > .55 ? col.copy(A).lerp(B, rnd(i) * .7) : col.copy(A).lerp(D, rnd(i + 9) * .7)); });
  const o = new THREE.Object3D(); m.fly = (t, k) => { for (let i = 0; i < T.length; i++) { const [a, b, c2] = T[i], r = rnd(i), r2 = rnd(i + 77), e = E.io(clamp(k * 1.9 - r * .9)), an = r * 6.283 + t * (.5 + r2 * .5), R = 7 + r2 * 7; const X = Math.cos(an) * R, Y = Math.sin(an * 1.3 + r2 * 6) * 3.4, Z = Math.sin(an) * R - 3, wv = Math.sin(a * 1.1 + b * .8 - t * 1.5); o.position.set(lerp(X, a, e), lerp(Y, b, e), lerp(Z, c2 + wv * .13, e)); o.rotation.set((1 - e) * an * 2 + wv * .22, (1 - e) * an + wv * .35, (1 - e) * an * 1.5 + (r2 - .5) * .5); o.scale.setScalar(size * (.75 + r2 * .5)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return m;
}

const D0 = 7.3, F = [[D0, 1.5], [D0 + 1.5, 1.35], [D0 + 2.85, 1.25], [D0 + 4.1, 1.15], [D0 + 5.25, 1.1], [D0 + 6.35, 1], [D0 + 7.35, 3.6]], GR = F[6][0], CL = GR + 2.35;
export default {
  id: 'office', slide: 1, title: 'פתיחה',
  beats: [
    { dur: .05, say: 'תודה דקלה.', see: 'שקופית משעממת בכוונה. לעמוד רגע ולתת לה להיות משעממת.' },
    { dur: .05, say: 'אני רוצה לספר לכם איך זה התחיל אצלי,', see: 'סדר היום לפי השאלות של דקלה. עדיין תבנית רגילה.' },
    { dur: CL + 6.2, say: 'ואחר כך ממש להראות לכם איך אני עובד היום.', see: 'לא לגעת. הסוכן עורך את השקופית לבד כ־20 שניות, ואז אופק מאשר. נגמר בכותרת עם AI.' }],
  make({ G, root }) {
    const S = new THREE.Scene(), cam = camera(30); S.background = new THREE.Color('#0a1836'); S.environment = G.env([.25, .4, .9], [.1, .16, .4], [.03, .04, .1], [[-6, 6, 5, 5, 5, 7, '#cfe0ff'], [7, 2, 4, 3, 6, 3, '#7df0d2']]);
    sun(S, '#dfe8ff', 2.6, [-5, 7, 9], 8); const W = swarm('AI', 2600, .3, 6.6, 5); const g = new THREE.Group(); g.position.set(-3.35, -.1, 0); g.rotation.y = .3; g.add(W); S.add(g);
    const me = new THREE.Mesh(arrowGeo(), new THREE.MeshStandardMaterial({ color: OFEK, emissive: OFEK, emissiveIntensity: .7, roughness: .3 })); me.scale.setScalar(.95); g.add(me);
    const p1 = dull(root, 1); el('div', 't', ['איך הפכתי את סוכנות השיווק שלי למבוססת כמעט כולה על סוכני AI?'], p1); el('div', 'st', ['אופק לוי / Business AI'], p1);
    const p2 = dull(root, 2), ttl = el('div', 'a', 'סדר היום', p2), ul = el('ul', '', ['איך הכול התחיל', 'קמפיין לפני ואחרי', 'מה נתקע בדרך', 'מי מנהל את הקמפיין', 'מחר בבוקר'].map(x => el('li', '', x)), p2), ch = chart(p2);
    const fm = (bg, css, kids) => el('div', 'fmt', kids, root, 'background:' + bg + ';' + css), word = (s, css) => el('div', 'w', s, null, css);
    const w = [word('ככה?', 'right:8cqw;top:30cqh;font:800 15cqw/1 Rubik;color:#111;letter-spacing:-.03em'), word('או ככה?', 'right:12cqw;top:34cqh;font:900 15cqw/1 Rubik;color:#f6ead2;background:#161616;padding:1.4cqw 2.6cqw'), word('ואולי ככה?', 'right:12.5cqw;top:33cqh;font:900 14cqw/1 Rubik;color:#e6127f;text-shadow:.4cqw .4cqw 0 #1d1147,.8cqw .8cqw 0 #1d1147,1.2cqw 1.2cqw 0 #1d1147'), word('ככה, בסטורי?', 'left:50%;top:44cqh;transform:translateX(-50%) rotate(-5deg);font:800 3.3cqw/1 Rubik;color:#1c1033;background:#fff;padding:1.1cqw 1.5cqw;border-radius:1cqw'), word('או בניאון?', 'left:50%;top:33cqh;transform:translateX(-50%);font:500 13cqw/1 Rubik;color:#fff3fb;text-shadow:0 0 .5cqw #ff4fc3,0 0 1.6cqw #ff2fb4,0 0 4.5cqw #ff2fb4,0 0 9cqw #ff2fb4'), word('ככה?', 'left:50%;top:50%;font:900 30cqw/.8 Rubik;color:#07301f;transform-origin:50% 50%')];
    const f = [
      fm('#fafafa', 'background-image:linear-gradient(#0000000f .1cqw,transparent 0),linear-gradient(90deg,#0000000f .1cqw,transparent 0);background-size:6.25cqw 6.25cqw', [w[0]]),
      fm('#e23d28', '', [el('div', '', null, null, 'position:absolute;width:46cqw;height:46cqw;border-radius:50%;background:#f6ead2;left:6cqw;top:-12cqw'), el('div', '', null, null, 'position:absolute;width:150cqw;height:7cqw;background:#161616;left:-20cqw;top:46cqw;transform:rotate(-11deg)'), w[1]]),
      fm('#ffd21f', 'background-image:radial-gradient(#ff9d00 28%,transparent 30%);background-size:2.2cqw 2.2cqw', [el('div', '', null, null, `position:absolute;left:8cqw;top:-14cqw;width:84cqw;height:84cqw;background:#fff6c4;clip-path:polygon(${[...Array(44)].map((_, i) => { const a = i / 44 * 6.283, r = i % 2 ? 36 : 50; return `${50 + Math.cos(a) * r}% ${50 + Math.sin(a) * r}%`; }).join()})`), w[2]]),
      fm('#1c1033', '', [el('div', '', [el('div', '', null, null, 'position:absolute;inset:1.2cqw 1.2cqw auto;height:.35cqw;border-radius:1cqw;background:linear-gradient(270deg,#fff 62%,#ffffff55 62%)')], null, 'position:absolute;left:50%;top:3cqh;height:94cqh;aspect-ratio:9/16;transform:translateX(-50%);border-radius:2cqw;background:linear-gradient(160deg,#5b2bff,#ff3d81 55%,#ffb347)'), w[3]]),
      fm('#1a1216', 'background-image:repeating-linear-gradient(0deg,#0008 0 .18cqw,transparent .18cqw 3cqw),repeating-linear-gradient(90deg,#0008 0 .18cqw,transparent .18cqw 7cqw),radial-gradient(circle at 50% 42%,#6d2350,#1a1216 62%)', [w[4]]),
      fm('#16c98d', '', [w[5]]), fm('#0a1836', '', null)];
    const P = [[NAVY, MINT], ['#263cc4', '#fff'], [MINT, NAVY], ['#ffd21f', '#1d1147'], ['#e23d28', '#f6ead2'], ['#f3efe6', '#111'], ['#ff8fb8', '#3a0a2a'], ['#141414', '#ffd21f'], ['#ff7a30', '#fff'], ['#7c5cff', '#fff'], ['#dfe8ff', '#263cc4'], ['#0c5b46', MINT]], tiles = [], NX = 12, NY = 8, PX = 4, PY = 3;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x, me_ = x === PX && y === PY, [bg, fg] = me_ ? P[0] : P[Math.floor(rnd(i + 3) * 12)], r = me_ ? 0 : rnd(i + 40), sp = el('span', '', 'ככה?', null, `font:${me_ ? 800 : [400, 600, 800, 900][Math.floor(rnd(i + 8) * 4)]} ${me_ ? 2.7 : 1.7 + rnd(i) * 1.9}cqw ${r > .5 ? 'Rubik' : 'Heebo'};transform:${r > .8 ? 'rotate(-14deg)' : r > .6 ? 'scaleY(1.7)' : r < .15 ? 'skewX(-14deg)' : 'none'}`); const t = el('div', 'tile', sp, f[6], `left:${x / NX * 100}%;top:${y / NY * 100}%;width:${100 / NX + .05}%;height:${100 / NY + .05}%;background:${bg};color:${fg}`); t.d = Math.hypot(x - 6, (y - 3.5) * 1.2) * .13 + rnd(i) * .18; tiles.push(t); }
    const pick = tiles[PY * NX + PX], hero = el('div', '', null, root, 'position:absolute;background:#0a1836;visibility:hidden');
    const H = text(root, 'h1', ['איך הפכתי את', 'סוכנות השיווק שלי', 'למבוססת כמעט', ['כולה על סוכני ', ltr('AI'), '?']], 'right:6.5cqw;top:15cqw'), sub = text(root, 'p', [['אופק לוי / ', ltr('Business AI')]], 'right:6.6cqw;top:42.5cqw;color:#7df0d2');
    const sel = selection(root), ag = pointer(root, 'agent'), of = pointer(root, 'ofek'), okc = el('span', 'chip', 'מאשר', sel);
    return { S, cam, root, post: { bloom: .7, thr: 1.1, vig: .35, exp: 1.05, ao: .8, aoR: .4 },
      update(s) {
        const x = s.b[2], on = s.beat >= 2, z = CL + .55; p1.style.visibility = s.beat === 0 ? 'inherit' : 'hidden'; p2.style.visibility = s.beat >= 1 && x < D0 ? 'inherit' : 'hidden';
        cam.go([0, 0, 15.5 - 1.2 * E.out(seg(x, z, z + 5))], [0, 0, 0]);
        const k = seg(x, z - .4, z + 3.6); if (on && x > z - .5) { W.fly(s.t, k); me.position.set(-1.0 + Math.sin(s.t * .8) * .12, 1.15 + Math.cos(s.t * .9) * .1 + (1 - E.out(seg(x, z + 2, z + 3.4))) * 6, 1.6); } W.visible = me.visible = on && x > z - .5; g.rotation.y = .3 + Math.sin(s.t * .35) * .07;
        if (!on) { [sel, ag, of].forEach(e => e.set(0, 0, 1, 1, 0)); ag.set(0, 0, 0); of.set(0, 0, 0); f.forEach(e => { e.style.visibility = 'hidden'; }); hero.style.visibility = 'hidden'; H.show(0); sub.show(0); typed(ttl, 'סדר היום', '', 0, 9); ul.style.opacity = ch.style.opacity = 1; [...ul.children].forEach(l => { l.style.opacity = 1; }); return; }
        if (x < 5.55) typed(ttl, 'סדר היום', 'השקופית הזאת משעממת.', x, 1.7); else typed(ttl, 'השקופית הזאת משעממת.', 'תן לי לנסות.', x, 5.75, .07);
        [...ul.children].forEach((l, i) => { l.style.opacity = x > 4.35 + (4 - i) * .09 ? 0 : 1; }); ch.style.opacity = x > 5.2 ? 0 : 1;
        f.forEach((e, i) => { e.style.visibility = x >= F[i][0] && x < F[i][0] + F[i][1] + (i === 6 ? .9 : 0) ? 'inherit' : 'hidden'; });
        const l = i => clamp(x - F[i][0], 0, 9); w[0].style.transform = `scale(${.86 + .14 * E.out5(seg(l(0), 0, .4))})`; w[1].style.transform = `rotate(-11deg) translateX(${(1 - E.out5(seg(l(1), 0, .45))) * 60}cqw)`; w[2].style.transform = `rotate(-6deg) scale(${lerp(1.6, 1, E.out5(seg(l(2), 0, .35)))})`; w[4].style.opacity = l(4) < .5 ? (Math.floor(l(4) * 22) % 3 ? 1 : .12) : 1; w[5].style.transform = `translate(-50%,-50%) scale(1.32,${lerp(.1, 1.95, E.out5(seg(l(5), 0, .55)))})`;
        tiles.forEach(t => { const a = E.back(seg(x, GR + t.d, GR + t.d + .28)); t.style.transform = `scale(${a})`; }); pick.style.zIndex = 2;
        // the approved tile becomes the show
        const e = E.io(seg(x, CL + .15, CL + .95)); hero.style.visibility = x > CL + .12 && x < CL + 1.5 ? 'inherit' : 'hidden'; hero.style.left = lerp(PX / NX * 100, 0, e) + '%'; hero.style.top = lerp(PY / NY * 100, 0, e) + '%'; hero.style.width = lerp(100 / NX, 100, e) + '%'; hero.style.height = lerp(100 / NY, 100, e) + '%'; hero.style.opacity = 1 - seg(x, CL + .95, CL + 1.4); if (x > CL + .95) f[6].style.visibility = 'hidden';
        H.show(x - z - 1.3, .13); sub.show(x - z - 2.3);
        // selection box and cursors
        let r = null; if (x > 1.25 && x < 3.55) r = rectOf(ttl, root); else if (x >= 3.55 && x < 4.8) r = rectOf(ul, root); else if (x >= 4.8 && x < 5.2) r = rectOf(ch, root); else if (x >= 5.45 && x < D0) r = rectOf(ttl, root); else for (let i = 0; i < 6; i++) if (x >= F[i][0] && x < F[i][0] + F[i][1]) r = rectOf(w[i], root, 1);
        const ok = x > CL && x < CL + .16; if (x > CL - .5 && x < CL + .16) r = rectOf(pick, root, 0); sel.classList.toggle('ok', ok); okc.style.visibility = ok ? 'inherit' : 'hidden'; if (r) sel.set(...r); else sel.set(0, 0, 1, 1, 0);
        const a = path(x, [[0, -6, 80], [1.15, 74, 13], [3.1, 74, 13], [3.5, 70, 36], [4.3, 70, 36], [4.75, 30, 50], [5.1, 30, 50], [5.4, 80, 13], [D0 - .1, 80, 13], [D0 + .4, 60, 62], [D0 + 1.6, 30, 70], [D0 + 3, 74, 66], [D0 + 4.3, 58, 66], [D0 + 5.4, 72, 68], [D0 + 6.5, 40, 80], [GR + .8, 88, 84]]); ag.set(a[0], a[1], seg(x, .1, .3) * (1 - seg(x, CL, CL + .3)), press(x, 1.2) + press(x, 3.52) + press(x, 4.8));
        const o = path(x, [[GR + 1, 112, 70], [CL - .1, 38.4, 45]]); of.set(o[0], o[1], x > GR + 1 ? 1 - seg(x, CL + .5, CL + .9) : 0, press(x, CL));
      } };
  },
};
