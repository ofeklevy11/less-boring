// 1. The dull slide is the top page of a desk flip pad. The pages run, the drawing moves, and then it jumps off the paper.
import { THREE, camera, group, box, cyl, mesh, mat, gloss, metal, clay, ringOf, tex, font, el, text, pointer, path, press, studio, fill, dullTex, projBox, proj, seg, lerp, mixv, E, rnd, V3 } from '@kit';
import { TRIO, solids, flat, hop, INK } from '../trio.js';

const PW = 3.2, PH = 1.8, TILT = .24, N = 22, S0 = .8, POP = 5.05; // page size, lean of the pad, animated pages, first flip, the jump off the paper
const SPOT = [[.25, .62], [.5, .62], [.75, .62]], SZ = .46; // where the three shapes end on the page, in fractions, and their size in metres
const startOf = i => i === 0 ? S0 : 1.75 + (i - 1) * .16 - Math.max(0, i - 6) * .035; // the thumb lets go faster and faster
const poseOf = (j, f) => { // the drawn animation, f from 0 to 1: [x, y, rotation, squash]
  const [X, Y] = SPOT[j];
  if (j === 0) { const b = E.bounce(Math.min(1, f * 1.05)), hit = Math.max(0, 1 - Math.abs(f - .35) * 14) * .28; return [X, Y - (1 - b) * .62, 0, 1 - hit]; }
  if (j === 1) { const e = E.out(f), a = (1 - e) * -Math.PI * 1.5; return [lerp(-.12, X, e), Y - Math.abs(Math.sin(a * 2)) * .07, a, 1]; }
  const e = E.s(f); return [lerp(1.12, X, e), Y - Math.sin(e * Math.PI) * .42, (1 - e) * Math.PI * 2, 1];
};
export default {
  id: 'flip', hero: 'dull slide flip pad', title: 'אנימציה בפרומפט אחד', section: 'פתיחה',
  beats: [
    { dur: .05, say: 'אנימציה באתר שלי.', see: 'שקופית משעממת בכוונה. לעמוד רגע ולתת לה להיות משעממת.' },
    { dur: 8.4, say: 'אז איך בניתי את האנימציה המדהימה שאתם רואים כאן עכשיו באתר שלי, בפרומפט אחד?', see: 'אופק תופס את פינת הדף. הדפים מתדפדפים, הציור זז, והצורות קופצות מהנייר.' },
  ],
  make({ G, root }) {
    const S = new THREE.Scene(), cam = camera(30), D = fill(cam, PW) * .996; studio(G, S, { color: '#0b6f68', light: '#fff1dc', k: 3.1, dir: [-4.5, 7, 6.5], size: 5, env: .62, zb: -4.2, R: 3 }); S.fog = new THREE.Fog('#0b6f68', 11, 24);
    // the pad: boards, a block of paper, rings
    const F = group(); F.position.set(0, 1.12, 0); F.rotation.x = -TILT; S.add(F); const kraft = clay('#c9925a', 2), dark = mat('#123c3a', .7);
    F.add(box(PW + .14, PH + .2, .05, kraft, 0, -.03, -.27, .02)); for (let i = 0; i < 9; i++) F.add(box(PW - rnd(i) * .012, PH, .015, mat(i % 2 ? '#e7e2d6' : '#f8f5ec', .95), (rnd(i + 4) - .5) * .014, 0, -.112 - i * .0155, 0));
    const ridge = group(); F.updateMatrixWorld(true); ridge.position.copy(F.localToWorld(V3(0, PH / 2 + .04, -.27))); ridge.rotation.x = .42; ridge.add(box(PW + .14, 2.16, .05, kraft, 0, -1.08, 0, .02)); S.add(ridge);
    const rings = group(), wire = metal('#e9edf2', .22); for (let i = 0; i < 30; i++) { const q = ringOf(.135, .0125, wire, (i - 14.5) * PW / 30.6, PH / 2 - .02, -.12); q.rotation.y = Math.PI / 2; q.rotation.z = .06; rings.add(q); } F.add(rings);
    // pages
    const T0 = dullTex(); T0.paint({ title: 'אנימציה באתר שלי', items: ['כלי ליצירת אנימציות', 'סרטונים באמצעות קוד', 'המנוי שלנו', 'הסקיל'], chart: true, top: true, n: 1 });
    const pageTex = i => tex(1024, 576, (x, w, h) => { // an animator's page: ground line, pencil ghosts of the frames before, the frame number
      x.fillStyle = '#fffdf7'; x.fillRect(0, 0, w, h); const f = i / N, px = w / PW, gy = h * (SPOT[0][1]) + SZ * .5 * px; x.strokeStyle = INK; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * .07, gy); x.lineTo(w * .93, gy); x.stroke(); x.fillStyle = '#9aa6bb'; for (let k = 0; k < 30; k++) { x.beginPath(); x.arc((k + .8) * w / 30.6, 15, 7, 0, 7); x.fill(); }
      x.textAlign = 'left'; x.font = font(34, 600); x.fillText(String(i).padStart(2, '0'), w * .07, h * .93); if (i <= N) for (let j = 0; j < 3; j++) { x.strokeStyle = '#9aa6bb'; x.lineWidth = 2.5; x.setLineDash([9, 9]); for (let g = 2; g > 0; g--) if (i > g) { const [a, b, r, s] = poseOf(j, (i - g * 1.4) / N); if (Math.hypot(a - poseOf(j, f)[0], b - poseOf(j, f)[1]) > .03) flat(x, j, a * w, b * h, SZ * px, r, s, false); } x.setLineDash([]); const [a, b, r, s] = poseOf(j, f); flat(x, j, a * w, b * h, SZ * px, r, s); }
    });
    const last = tex(1024, 576, (x, w, h) => { x.fillStyle = '#fffdf7'; x.fillRect(0, 0, w, h); const px = w / PW, gy = h * SPOT[0][1] + SZ * .5 * px; x.fillStyle = '#9aa6bb'; for (let k = 0; k < 30; k++) { x.beginPath(); x.arc((k + .8) * w / 30.6, 15, 7, 0, 7); x.fill(); } x.strokeStyle = INK; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * .07, gy); x.lineTo(w * .93, gy); x.stroke(); x.lineWidth = 4; x.setLineDash([14, 12]); SPOT.forEach(([a, b], j) => { x.strokeStyle = TRIO[j]; flat(x, j, a * w, b * h, SZ * px, 0, 1, false); }); });
    const back = new THREE.MeshStandardMaterial({ color: '#f6f1e4', roughness: .95, side: THREE.BackSide }), M0 = new THREE.MeshStandardMaterial({ map: T0, emissiveMap: T0, emissive: '#ffffff', emissiveIntensity: 1, roughness: .95, color: '#000000' });
    const pages = [...Array(N + 1)].map((_, i) => { const g = new THREE.PlaneGeometry(PW, PH, 1, 18), q = mesh(g, i ? new THREE.MeshStandardMaterial({ map: pageTex(i), roughness: .95 }) : M0), b = mesh(g, back); q.add(b); q.position.z = -.004 * i; q.frustumCulled = b.frustumCulled = false; F.add(q); q.k = -1; return q; }), base = mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: last, roughness: .95 }), 0, 0, -.004 * (N + 1), 2); F.add(base);
    const MAX = Math.PI * 2 - TILT - .42 - .05, bend = (q, k) => { // a sheet that turns over the rings: the finger lifts the free edge first, later that edge arrives late
      if (q.k === k) return; q.k = k; q.visible = k < 1; if (!q.visible) return; const A = E.s(k) * MAX, C = Math.sin(Math.PI * 2 * k) * -1.2, p = q.geometry.attributes.position, n = q.geometry.attributes.normal; let y = PH / 2, z = 0;
      for (let j = 0; j <= 18; j++) { const u = j / 18, a = A - C * u; for (const s of [0, 1]) { p.setY(j * 2 + s, y); p.setZ(j * 2 + s, z); n.setXYZ(j * 2 + s, 0, Math.sin(a), Math.cos(a)); } y -= Math.cos(a) * PH / 18; z += Math.sin(a) * PH / 18; } p.needsUpdate = n.needsUpdate = true;
    };
    // the three solids, and a real desk around the pad
    const trio = solids(SZ), LAND = [[-1.12, 1.3, .3], [-.1, 1.62, -.35], [.98, 1.34, -.25]]; trio.forEach(q => S.add(q)); const paper0 = SPOT.map(([a, b]) => F.localToWorld(V3((a - .5) * PW, (.5 - b) * PH, .03)));
    const pencil = (c, x, z, r) => { const g = group(cyl(.055, .055, 1.5, gloss(c), 0, 0, 0, 6), cyl(.055, .012, .17, mat('#e9c79a', .8), 0, -.835, 0, 18), cyl(.016, .002, .05, mat('#222633', .5), 0, -.9, 0, 12), cyl(.057, .057, .1, metal('#cfd4da', .3), 0, .8, 0, 24), cyl(.054, .054, .12, mat('#ff8f9c', .9), 0, .9, 0, 24)); g.rotation.set(Math.PI / 2, 0, r); g.position.set(x, .055, z); return g; };
    S.add(pencil('#ffc21a', -2.25, 1.5, .5), pencil('#ff4a33', 2.35, 2.5, -.95)); const er = box(.42, .15, .24, mat('#ffffff', .85), 1.85, .076, .72, .04), sl = box(.27, .16, .25, gloss('#2f50ff'), 1.9, .078, .735, .02); er.rotation.y = sl.rotation.y = -.35; S.add(er, sl);
    for (let i = 0; i < 26; i++) { const q = mesh(new THREE.TorusGeometry(.03 + rnd(i) * .03, .006, 6, 14, 3.6), mat(i % 3 ? '#e9c79a' : '#ffc21a', .8), -1.9 + rnd(i + 3) * .9, .012, 2.05 + rnd(i + 6) * .55); q.rotation.set(1.3 + rnd(i) * .5, rnd(i + 1), rnd(i + 2) * 6); S.add(q); }
    const H = text(root, 'h1', ['איך בניתי', 'את האנימציה', 'באתר שלי', el('span', '', 'בפרומפט אחד?', null, 'color:#ffd23f')], 'right:6.5cqw;top:13.5cqw'), of = pointer(root, 'hero'), post = { bloom: .35, thr: 1.35, vig: .28, exp: 1.02, ao: 0, aoR: .3, raw: 1, dof: 0, focus: 7.4, dofMax: .008 };
    const nrm = V3(0, Math.sin(TILT), Math.cos(TILT)), C0 = F.position.toArray(), P0 = F.position.clone().addScaledVector(nrm, D).toArray(), P1 = [2.1, 2.75, 7.7], C1 = [1.66, .98, .2];
    return { S, cam, root, post, gate: () => projBox(cam, base, 0),
      update(s) {
        const on = s.beat >= 1, y = on ? s.b[1] : 0, t = s.t, br = E.s(seg(y, .3, .95)), k = E.io(seg(y, .75, 3.6)); post.raw = 1 - br; post.ao = br; post.dof = .55 * seg(y, 2.4, 3.6); M0.color.setScalar(br); M0.emissiveIntensity = 1 - br;
        const push = E.io(seg(y, POP - .4, 7.6)); cam.go(mixv(mixv(P0, P1, k), [1.45 + Math.sin(t * .2) * .09 * k, 2.35, 6.75], push), mixv(mixv(C0, C1, k), [1.3, .98, .2], push)); rings.position.z = lerp(-.42, 0, E.out(seg(y, .3, .7))); rings.visible = y > .3;
        const tug = E.out(seg(y, .45, .8)) * .055; pages.forEach((q, i) => { const a = startOf(i), f = seg(y, a, a + (i ? .72 : 1.25)); bend(q, i ? f : Math.max(tug * (1 - seg(y, S0, S0 + .3)), f)); });
        trio.forEach((q, j) => { const a = POP + j * .2, u = seg(y, a, a + .78), e = E.io(u), [X, Z, R] = LAND[j], h0 = SZ * (j === 2 ? .46 * .86 + .05 : j ? .43 : .5) * 1.25, L = a + .78; q.visible = u > 0; if (!q.visible) return; const sq = seg(y, L, L + .34), dip = Math.sin(sq * Math.PI) * .16, ph = ((t * .3 + j / 3) % 1), idle = hop(ph, .17) * .3 * seg(y, 7.4, 8), wob = Math.sin(seg(ph, .17, .25) * Math.PI) * .1 * seg(y, 7.4, 8);
          q.position.set(lerp(paper0[j].x, X, e), lerp(paper0[j].y, h0, u * u) + Math.sin(u * Math.PI) * .75 + idle - (dip + wob) * h0, lerp(paper0[j].z, Z, E.out(u))); const g = lerp(1, 1.25, e); q.scale.set(g * (1 + (dip + wob) * .5), g * (1 - dip - wob), g * lerp(.04, 1, seg(u, 0, .35))); q.rotation.set(-TILT * (1 - e) + (j === 0 ? 0 : Math.sin(u * Math.PI) * .7), R * e + (j ? (1 - E.out(seg(u, .1, 1))) * Math.PI * 1.0 * seg(u, 0, .12) : 0), 0); });
        H.show(y - 5.5, .16); const c = proj(cam, ...F.localToWorld(V3(-PW / 2 + .2, -PH / 2 + .13 + tug * 2.4, .04)).toArray()), o = path(y, [[0, 34, 104], [.42, c[0], c[1]], [.8, c[0], c[1]], [1.5, c[0] + 5, c[1] - 26]]); of.set(o[0], o[1], seg(y, 0, .12) * (1 - seg(y, 1.15, 1.45)), press(y, .5));
      } };
  },
};
