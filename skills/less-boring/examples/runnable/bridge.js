// A complete scene on the current kit, as a pattern for structure and density. Do not reuse the drawbridge itself.
import { THREE, camera, group, box, mat, clay, wood, metal, sky, daylight, water, dust, truck, chain, tex, font, text, pointer, projBox, path, press, seg, lerp, E, rnd, shake, HERO } from '@kit';

const W = 2.6, LEN = 4.4, HIT = 3.1; // road width, bridge length, second in which it lands (press 2)
export default {
  id: 'bridge', hero: 'drawbridge', title: 'מי נותן את האישור', section: 'שליטה', enter: { dur: 1.4, mode: 'in' },
  beats: [
    { dur: 4.2, say: 'הסוכן הכין הכל.\nאבל הוא לא עובר לבד.', see: 'המשאית מגיעה ונעצרת בקצה. הגשר מורם.' },
    { dur: 7, say: 'אני מאשר.\nורק אז זה יוצא לדרך.', see: 'המרצה לוחץ, הגשר יורד בחבטה והמשאית חוצה.' },
  ],
  make({ G, root }) {
    const S = new THREE.Scene(), cam = camera(30);
    sky(S, '#2b2f7a', '#c9503f', { sun: [9, 2.2, -40] }); daylight(G, S, { top: '#3a3f8f', low: '#c9503f', ground: '#3b3550', key: '#ffd2a1', k: 4.4, dir: [-4, 5, 7], size: 9, fog: [22, 120] });
    const sea = water(S, '#152a63'); sea.position.y = -2.2;
    // two stone banks with a road on top: many small irregular blocks read as stone, one big box does not
    const stone = ['#b7a795', '#a59684', '#c4b6a4'].map(c => clay(c, 1)), road = mat('#3a3d4c', .9);
    for (const [x0, dir] of [[-LEN / 2 - 3.6, -1], [LEN / 2 + 3.6, 1]]) {
      for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) for (const z of [-1, 1]) { const k = rnd(r * 7 + i + z); S.add(box(1.2 - k * .06, .46, .5, stone[Math.floor(k * 3)], x0 - 3 + i * 1.2 + (r % 2) * .3, -2.1 + r * .47, z * (W / 2 - .05), .05)); }
      S.add(box(7.2, 2.3, W - .5, stone[1], x0, -1.18, 0, 0), box(7.3, .12, W, road, x0, .06, 0, .02));
      for (let i = 0; i < 7; i++) S.add(box(.4, .012, .07, mat('#f4e7c8', .8), x0 - 3 + i, .125, 0, 0));
      for (const z of [-1, 1]) S.add(box(.4, .5, .3, stone[0], x0 - dir * 3.3, .3, z * (W / 2 + .1), .05), box(.5, .09, .4, stone[2], x0 - dir * 3.3, .58, z * (W / 2 + .1), .03));
    }
    // the hero: planks on a hinge at the far bank, chains, a tower that holds them
    const deck = group(); deck.position.set(LEN / 2, .06, 0); S.add(deck); const plank = [wood('#9b6a3f', 1), wood('#8a5c35', 1), wood('#a97648', 1)];
    for (let i = 0; i < 12; i++) deck.add(box(LEN / 12 - .03, .14, W - .1, plank[i % 3], -LEN / 12 * (i + .5), 0, (rnd(i) - .5) * .06, .02)); for (const z of [-1, 1]) deck.add(box(LEN, .12, .12, metal('#5b606c', .45), -LEN / 2, -.1, z * .8, .02));
    for (const z of [-1, 1]) S.add(box(.42, 3.6, .42, stone[0], LEN / 2 + .5, 1.8, z * (W / 2 + .3), .05), box(.6, .16, .6, stone[2], LEN / 2 + .5, 3.66, z * (W / 2 + .3), .04)); S.add(box(.36, .3, W + 1, wood('#7b4f2c'), LEN / 2 + .5, 3.3, 0, .03));
    const chains = [-1, 1].map(z => { const c = chain({ n: 40, r: .07 }); c.z = z * (W / 2 - .1); S.add(c); return c; });
    const cargo = tex(920, 500, (x, w, h) => { x.fillStyle = '#f3f5fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2350'; x.textAlign = 'center'; x.font = font(150, 800); x.fillText('הקמפיין', w / 2, 300); }), car = truck({ color: '#3d5bff', map: cargo }); car.scale.setScalar(.72); S.add(car);
    const dst = dust(S, 60, '#e9d7bd', { spread: 2.4, size: 1.5, op: .5 });
    const H = text(root, 'h1', ['מי נותן', 'את האישור?'], 'right:5cqw;top:7cqw'), a = text(root, 'p', ['הסוכן הכין הכל.', 'אבל הוא לא עובר לבד.'], 'right:5.1cqw;top:20.6cqw;font-size:2.4cqw;font-weight:500'), b = text(root, 'p', ['אני מאשר.', 'ורק אז זה יוצא לדרך.'], `right:5.1cqw;top:28.6cqw;font-size:2.4cqw;font-weight:700;color:#b9ffe9`), of = pointer(root, 'hero');
    return { S, cam, root, post: { bloom: .45, thr: 1.25, vig: .25, exp: 1.05, ao: 1, aoR: .45 }, gate: () => projBox(cam, car.side, 0),
      update(s) {
        const x = s.b[0], y = s.b[1], t = s.t; sea.tick(t);
        const f = seg(y, 1.5, HIT), ang = -1.12 * (1 - f * f) + (y > HIT ? -Math.sin(seg(y, HIT, HIT + .35) * Math.PI) * .045 : 0) + Math.sin(t * 1.3) * .008 * (1 - f); deck.rotation.z = ang; // falls with its weight, bounces once
        const tip = deck.localToWorld(new THREE.Vector3(-LEN * .82, .06, 0)); chains.forEach(c => c.link([LEN / 2 + .5, 3.3, c.z], [tip.x, tip.y, c.z], lerp(.5, .3, f)));
        const come = E.out(seg(x, .2, 2.6)), brake = Math.sin(seg(x, 2.3, 2.9) * Math.PI) * .03, go = E.in(seg(y, HIT + .7, 6.9)), d = lerp(-9.5, -3.7, come) + go * 18; car.position.set(d, .12, 0); car.roll(d / .72); car.rotation.z = -brake; dst.at(y - HIT, [-LEN / 2 + .1, .1, .6]);
        const c = E.io(seg(y, HIT, 6.6)), sh = shake(y, HIT, .06); cam.go([lerp(-1.6, 0, c) + Math.sin(t * .2) * .1, lerp(2.5, 3, c) + sh, lerp(13.2, 13.8, c)], [lerp(1.35, 1.9, c), 1.25 + sh, 0]);
        H.show(x - .4); a.show(x - 2.2, .5); b.show(y - .5, 2.6); const o = path(y, [[0, 60, 106], [.6, 45, 40], [1.3, 45, 40], [1.8, 50, 52]]); of.set(o[0], o[1], seg(y, 0, .1) * (1 - seg(y, 1.5, 1.8)), press(y, .85));
      } };
  },
};
