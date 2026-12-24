// The player: state, transitions, keyboard, presenter window, prompts drawer, grid, progress, test hooks.
import { makeGfx } from './gfx.js';
import { CFG, RTL, el, E, seg, lerp, selection, clamp, pending } from './kit.js';
import SCENES from '@scenes';

const $ = id => document.getElementById(id), stage = $('stage'), layer = $('layer'), T = RTL ? { load: 'פותח את המצגת', back: 'הקודם', next: 'הבא', again: 'שוב', grid: 'שקפים', notes: 'הערות', prompts: 'פרומפטים', full: 'מסך מלא', press: 'לחיצה', of: 'מתוך', then: 'בלחיצה הבאה', end: 'סוף', copy: 'העתקה', copied: 'הועתק', slide: 'שקף', nogl: 'המצגת צריכה כרטיס מסך פעיל. פותחים אותה ב-Chrome או Edge במחשב, או מציגים את הגיבוי Slides.pdf.', none: 'אין פרומפטים בשקף הזה.' }
  : { load: 'Opening', back: 'Back', next: 'Next', again: 'Again', grid: 'Slides', notes: 'Notes', prompts: 'Prompts', full: 'Full screen', press: 'press', of: 'of', then: 'Next press', end: 'End', copy: 'Copy', copied: 'Copied', slide: 'Slide', nogl: 'This deck needs WebGL. Open it in Chrome or Edge on a computer, or show the backup Slides.pdf.', none: 'No prompts on this slide.' };
document.documentElement.lang = CFG.lang; document.documentElement.dir = RTL ? 'rtl' : 'ltr'; if (CFG.title) document.title = CFG.title;
for (const [k, v] of [['agent', CFG.agent.color], ['agent-ink', CFG.agent.ink], ['hero', CFG.hero.color], ['hero-ink', CFG.hero.ink]]) document.documentElement.style.setProperty('--' + k, v);
const GPU = !!document.createElement('canvas').getContext('webgl2'), G = GPU ? makeGfx($('gl')) : null, QS = new URLSearchParams(location.search), TEST = QS.has('test'); if (TEST) document.body.classList.add('test');
let q = 1, cur = null, trans = null, last = 0, paused = false, black = false, slow = .016, frames = 0, prog = !!CFG.progress;
const inst = []; SCENES.forEach((d, i) => { d.slide ??= i + 1; });

function size() {
  const w = Math.min(innerWidth, innerHeight * 16 / 9), h = w * 9 / 16; stage.style.width = w + 'px'; stage.style.height = h + 'px';
  G.size(w, h, Math.min(devicePixelRatio || 1, Math.max(1, 1920 / w)) * q);
}
function get(i) { // scenes are built once, on demand
  if (inst[i]) return inst[i]; const d = SCENES[i], root = el('section', 'scene', null, layer); root.id = 's-' + d.id; root.setAttribute('aria-label', d.title); root.style.visibility = 'hidden'; window.MAKING = i;
  const n = inst[i] = { d, i, root, ...d.make({ G, root }) }; if (!n.S || !n.cam) throw new Error(`scene ${d.id}: this deck is 3D only, make() must return S and cam`); return n;
}
const vis = (i, on) => { const r = get(i).root; r.style.display = on ? '' : 'none'; r.style.visibility = on ? 'visible' : 'hidden'; if (on) r.style.opacity = 1; };
const fresh = (i, beat, done) => ({ i, beat, t: done ? 60 : 0, b: SCENES[i].beats.map((x, k) => k < beat || (done && k === beat) ? x.dur : 0), rush: 0, wait: 0, hold: 0 });
const st = s => ({ t: s.t, b: s.b, beat: s.beat, hold: s.hold });
function run(s, dt) {
  s.t += dt; if (s.wait > 0) { s.wait -= dt; return; } const B = SCENES[s.i].beats[s.beat], d = B.dur;
  if (s.b[s.beat] < d) { if (s.rush) s.rush += dt; s.b[s.beat] = Math.min(d, s.b[s.beat] + dt * (s.rush ? 5 + s.rush * 60 : 1)); } else { s.rush = 0; s.hold += dt; if (B.auto && !s.man && s.hold >= B.auto && s === cur) next(); }
}
const tsel = selection($('over')), bars = el('div', '', null, stage); bars.id = 'prog'; const segs = SCENES.map(() => el('i', '', null, bars));
function go(i, beat = 0, done = false, cut = false) {
  if (i < 0 || i >= SCENES.length) return; get(i); const en = SCENES[i].enter || {}, from = cur;
  if (trans) { if (trans.a.i !== i) vis(trans.a.i, false); trans = null; tsel.set(0, 0, 1, 1, 0); }
  const s = fresh(i, beat, done);
  if (from && from.i !== i) { if (!cut && !done && en.dur) { trans = { a: from, k: 0, en }; s.wait = en.wait ?? en.dur * .7; } else vis(from.i, false); }
  cur = s; vis(i, true); mark();
}
function next() {
  if (!cur) return; if (black) { black = false; $('black').hidden = true; return; } if (trans && trans.k < 1) { trans.k = Math.max(trans.k, .985); cur.wait = 0; return; }
  const B = SCENES[cur.i].beats; if (cur.b[cur.beat] < B[cur.beat].dur - .05) { if (cur.rush) cur.b[cur.beat] = B[cur.beat].dur; else cur.rush = .01; cur.wait = 0; return; } // one press runs to the end, a second one is already there
  if (cur.beat < B.length - 1) { cur.beat++; cur.hold = 0; mark(); } else go(cur.i + 1);
}
function back() { if (!cur) return; if (cur.beat > 0) go(cur.i, cur.beat - 1, true, true); else if (cur.i > 0) go(cur.i - 1, SCENES[cur.i - 1].beats.length - 1, true, true); cur.man = true; }
function mark() {
  if (!TEST) try { history.replaceState(null, '', '#' + (cur.i + 1) + (cur.beat ? '-' + (cur.beat + 1) : '')); } catch { /* file urls may refuse */ }
  bars.hidden = !prog || cur.i === 0; segs.forEach((b, i) => b.style.setProperty('--k', (i < cur.i ? 100 : i > cur.i ? 0 : (cur.beat + 1) / SCENES[i].beats.length * 100) + '%')); notes(); if (!$('drawer').hidden) drawer(true);
}

function draw(dt) {
  if (!paused) { run(cur, dt); if (trans) trans.k += dt / trans.en.dur; }
  const n = get(cur.i); n.update(st(cur));
  if (trans && trans.k >= 1) { vis(trans.a.i, false); n.root.style.opacity = 1; tsel.set(0, 0, 1, 1, 0); trans = null; }
  if (!trans) { G.one(n); return; }
  const a = get(trans.a.i), as = trans.a; if (!paused) as.t += dt; a.update(st(as)); const k = clamp(trans.k), m = trans.en.mode || 'fade';
  a.root.style.opacity = 1 - seg(k, 0, .3); n.root.style.opacity = seg(k, .72, 1);
  let mode = 0, kk = E.s(k), rc = [.5, .5, 1, 1];
  if (m === 'iris') { a.S.updateMatrixWorld(true); const g = (a.gate && a.gate()) || [48, 48, 4, 4], x = (g[0] + g[2] / 2) / 100, y = 1 - (g[1] + g[3] / 2) / 100, asp = 16 / 9, R = Math.hypot(Math.max(x, 1 - x) * asp, Math.max(y, 1 - y)); mode = 3; rc = [x, y, E.in(seg(k, .02, .98)) * R * 1.02 + .0001, 1]; }
  else if (m !== 'fade') { // a frame carries one scene into the next
    const src = m === 'in' ? a : n; src.S.updateMatrixWorld(true); const small = (src.gate && src.gate()) || [40, 40, 20, 20], e = m === 'in' ? E.io(seg(k, .12, .92)) : 1 - E.io(seg(k, .08, .9));
    const x = lerp(small[0], 0, e), y = lerp(small[1], 0, e), w = lerp(small[2], 100, e), h = lerp(small[3], 100, e); rc = [(x + w / 2) / 100, 1 - (y + h / 2) / 100, w / 100, h / 100]; mode = m === 'in' ? 1 : 2; kk = m === 'in' ? 0 : seg(k, .84, 1);
    tsel.set(x, y, w, h, CFG.thread !== 'cursor' ? 0 : m === 'in' ? seg(k, 0, .1) * (1 - seg(k, .9, 1)) : 1 - seg(k, .86, 1));
  }
  G.two(a, n, { mode, k: kk, rc });
}
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return; size(); draw(Math.min(raw, .05));
  if (raw < .5) { slow = slow * .97 + Math.min(raw, .06) * .03; if (window.WARM && ++frames > 60 && slow > 1 / 38) { frames = 0; if (q > .62) q -= .13; else if (G.dof) G.dof = false; else if (G.ao) G.ao = false; } } // weaker computers get a softer picture, never a slower talk
}

// ---------- presenter tools ----------
let win = null, timer = null;
function notes() {
  if (!win || win.closed || !cur) return; const d = SCENES[cur.i], b = d.beats[cur.beat], nx = d.beats[cur.beat + 1] ? d.beats[cur.beat + 1].say : SCENES[cur.i + 1] ? SCENES[cur.i + 1].title : T.end, D = win.document, box = D.getElementById('n');
  box.replaceChildren(...[['small', `${T.slide} ${d.slide} ${T.of} ${SCENES.length} • ${d.section ? d.section + ' • ' : ''}${d.title} • ${T.press} ${cur.beat + 1} ${T.of} ${d.beats.length}`], ['h1', b.say], ...(b.points || []).map(p => ['li', p]), ['p', b.see], ['hr', ''], ['small', T.then], ['p', nx]].map(([t, s]) => { const e = D.createElement(t); if (s) e.textContent = s; return e; }));
}
function presenter() {
  win = window.open('', 'deck-notes', 'width=820,height=680'); if (!win) return; const D = win.document; D.title = T.notes; D.body.replaceChildren();
  const s = D.createElement('style'); s.textContent = `body{margin:0;background:#101420;color:#eef;font:22px/1.5 Heebo,Arial;direction:${RTL ? 'rtl' : 'ltr'};padding:32px}h1{font-size:34px;line-height:1.35;margin:12px 0;white-space:pre-line}li{font-size:24px;margin:6px 0}small{color:#8fa3c8;font-size:18px}hr{border:0;border-top:1px solid #334;margin:28px 0}#c{font-size:30px;font-variant-numeric:tabular-nums;color:${CFG.hero.color};margin-bottom:14px}#c.late{color:#ff8a7a}`; D.head.replaceChildren(s);
  const c = D.createElement('div'), n = D.createElement('div'); c.id = 'c'; n.id = 'n'; D.body.append(c, n); D.onkeydown = key; const t0 = Date.now(), f = x => (x / 60 | 0) + ':' + String(x % 60).padStart(2, '0'); clearInterval(timer); const tick = () => { const x = (Date.now() - t0) / 1000 | 0; c.textContent = f(x) + (CFG.minutes ? ' / ' + f(CFG.minutes * 60) : ''); c.className = CFG.minutes && x > CFG.minutes * 60 ? 'late' : ''; }; tick(); timer = setInterval(tick, 500); notes();
}
function drawer(open) { // prompts to copy during a live demo
  const d = $('drawer'); if (open === false || (open !== true && !d.hidden)) { d.hidden = true; return; } const list = SCENES[cur.i].prompts || SCENES.flatMap(s => s.prompts || []); d.replaceChildren(el('h2', '', T.prompts), ...(list.length ? list : [{ text: T.none }]).map(p => { const a = el('article', '', [el('h3', '', p.title || ''), el('p', '', p.text)]); if (list.length) { const b = el('button', '', T.copy, a); b.onclick = async e => { e.stopPropagation(); try { await navigator.clipboard.writeText(p.text); } catch { const r = document.createRange(); r.selectNodeContents(a.querySelector('p')); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); getSelection().removeAllRanges(); } b.textContent = T.copied; setTimeout(() => { b.textContent = T.copy; }, 1400); }; } return a; })); d.hidden = false;
}
function grid(open) {
  if (!cur) return; const g = $('grid'); if (open === false || !g.hidden) { g.hidden = true; return; } g.replaceChildren();
  SCENES.forEach((d, i) => { const im = el('img'); im.alt = ''; if ((window.THUMBS || [])[i]) im.src = window.THUMBS[i]; const b = el('button', i === cur.i ? 'on' : '', [im, el('span', '', d.slide + '. ' + d.title)], g); b.onclick = () => { grid(false); go(i, 0, false, true); }; }); g.hidden = false; g.querySelector('.on').focus();
}
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { });
const again = () => cur && go(cur.i, 0, false, true); let num = '';
function key(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (k === 'Escape') { grid(false); drawer(false); $('help').hidden = true; num = ''; return; } if ((!$('grid').hidden || !$('drawer').hidden) && ['Enter', ' ', 'Tab'].includes(k)) return;
  if (/^\d$/.test(k)) { num = (num + k).slice(-2); return; } if (k === 'Enter' && num) { e.preventDefault(); go(clamp(+num, 1, SCENES.length) - 1, 0, false, true); num = ''; return; } num = '';
  const fwd = [RTL ? 'ArrowLeft' : 'ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k), bk = [RTL ? 'ArrowRight' : 'ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k);
  if (fwd || bk) { e.preventDefault(); if (!e.repeat) fwd ? next() : back(); return; }
  const act = { KeyF: full, KeyG: () => grid(), KeyR: again, KeyP: () => { paused = !paused; }, KeyN: presenter, KeyM: presenter, KeyK: () => drawer(), KeyS: () => { prog = !prog; mark(); }, KeyB: () => { black = !black; $('black').hidden = !black; }, KeyH: () => { $('help').hidden = !$('help').hidden; }, Home: () => go(0, 0, false, true), End: () => go(SCENES.length - 1, 0, false, true) }[e.code]; if (act) act();
}
addEventListener('keydown', key);
stage.addEventListener('click', () => { if (!getSelection().toString()) next(); });
for (const a of ['back', 'next', 'again', 'grid', 'notes', ...(SCENES.some(s => s.prompts) ? ['prompts'] : []), 'full']) { const b = el('button', '', T[a], $('tools')); b.onclick = e => { e.stopPropagation(); b.blur(); ({ back, next, again, grid: () => grid(), notes: presenter, prompts: () => drawer(), full })[a](); }; }
for (const [a, b] of RTL ? [['חץ שמאלה, רווח', 'קדימה'], ['חץ ימינה', 'אחורה'], ['מספר ואז Enter', 'קפיצה לשקף'], ['F', 'מסך מלא'], ['G', 'כל השקפים'], ['N', 'חלון הערות ושעון'], ['K', 'פרומפטים להעתקה'], ['S', 'פס התקדמות'], ['R', 'השקף מההתחלה'], ['P', 'השהיה'], ['B', 'מסך שחור']] : [['Right, Space', 'Forward'], ['Left', 'Back'], ['Number, Enter', 'Jump'], ['F', 'Full screen'], ['G', 'All slides'], ['N', 'Notes and timer'], ['K', 'Prompts'], ['S', 'Progress'], ['R', 'Restart slide'], ['P', 'Pause'], ['B', 'Black']]) $('help').append(el('b', '', a), el('span', '', b));
let idle; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 1800); }; addEventListener('pointermove', wake); wake();
document.addEventListener('visibilitychange', () => { last = performance.now(); frames = 0; });

const zero = i => ({ t: 0, b: SCENES[i].beats.map(() => 0), beat: 0, hold: 0 });
(async () => {
  $('load').textContent = T.load; if (!GPU) { $('load').textContent = T.nogl; return; }
  await Promise.all(['400 20px Heebo', '800 20px Heebo', '500 20px Rubik', '800 20px Rubik'].flatMap(f => [document.fonts.load(f, 'אבג'), document.fonts.load(f, 'abc')]));
  size(); const h = location.hash.match(/^#(\d+)(?:-(\d+))?/) || [0, 1, 1], i0 = clamp(h[1] - 1, 0, SCENES.length - 1); go(i0, clamp((h[2] || 1) - 1, 0, SCENES[i0].beats.length - 1), false, true); await Promise.all(pending); $('load').hidden = true;
  const settle = async () => { let n = -1; while (n !== pending.length) { n = pending.length; await Promise.all(pending); } };
  if (!TEST) { last = performance.now(); requestAnimationFrame(loop); // warm the other scenes quietly while the first slide is on screen
    for (let i = 0; i < SCENES.length; i++) { await new Promise(r => setTimeout(r, 80)); if (i === cur.i) continue; const n = get(i); await settle(); if (!trans && i !== cur.i) n.root.style.display = 'none'; n.update(zero(i)); await G.r.compileAsync(n.S, n.cam); } }
  window.WARM = true;
  const still = () => { size(); const p = paused; paused = true; draw(0); paused = p; };
  window.DECK = { scenes: SCENES, cfg: CFG, inst: get, cur: () => cur, trans_: () => trans, go, next, back, G, step: dt => { size(); draw(dt); }, q: () => q, fps: () => 1 / slow,
    async at(i, beat, sec, t) { get(i); await settle(); go(i, beat, false, true); cur.b[beat] = Math.min(sec, SCENES[i].beats[beat].dur); cur.t = t ?? sec + beat * 8 + 2; cur.wait = 0; still(); },
    async trans(i, k) { get(i); get(i + 1); await settle(); go(i, 0, false, true); cur = fresh(i, SCENES[i].beats.length - 1, true); go(i + 1); if (trans) trans.k = k; still(); } };
})();
