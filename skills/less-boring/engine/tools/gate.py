"""The gate. python gate.py <deck> [--quick]   nothing is delivered while a FAIL is open. WARN = look at the picture and decide.
Texts, 3D only, one hero per slide, picture, contrast, overlaps, brands, every press is an event, forward and back, speed, network, QR."""
import sys, pathlib, re, json, time
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from shot import *
deck = pathlib.Path(sys.argv[1]).resolve(); quick = '--quick' in sys.argv; F, WN, OK = [], [], []
fail, warn, ok = F.append, WN.append, OK.append
DASH = re.compile(r'(?<![A-Za-z0-9])[-\u2010\u2011\u2012\u2013\u2014\u2015\u05be]|[-\u2010\u2011\u2012\u2013\u2014\u2015\u05be](?![A-Za-z0-9])|[\u2013\u2014\u2015\u05be]')
MID = re.compile(r'[^\s.]\.\s+[^\s.]')
BRANDS = {'meta': r'מטא\b|\bMeta\b', 'whatsapp': r'וואטסאפ|WhatsApp', 'googleads': r'גוגל אדס|Google Ads', 'google': r'גוגל(?! אדס)|\bGoogle\b(?! Ads)', 'tiktok': r'טיקטוק|TikTok', 'instagram': r'אינסטגרם|Instagram', 'facebook': r'פייסבוק|Facebook', 'openai': r'\bCodex\b|ChatGPT|OpenAI|קודקס|צ.אט ?GPT', 'claude': r'\bClaude\b|קלוד(?!י)'}
RECORD = """(()=>{const S=window.CANVAS_TEXT=[];const P=CanvasRenderingContext2D.prototype,f=P.fillText;P.fillText=function(t,...a){S.push([window.MAKING??-1,String(t)]);return f.call(this,t,...a)};})()"""
INFO = """(i)=>{const n=DECK.inst(i),R=document.getElementById('stage').getBoundingClientRect(),rows=[],bad=[];
 const op=e=>{let o=1;while(e&&e.id!=='layer'){o*=+getComputedStyle(e).opacity;e=e.parentElement}return o};
 n.root.querySelectorAll('.tx').forEach((t,k)=>{const c=getComputedStyle(t);if(c.visibility==='hidden'||c.display==='none')return;t.querySelectorAll('.ln').forEach(l=>{const q=l.querySelector('.in'),r=document.createRange();r.selectNodeContents(q);const b=r.getBoundingClientRect(),s=l.innerText.trim();if(!s||b.width<2)return;const m=l.getBoundingClientRect();if(b.top>m.bottom-4)return;const z=[...q.querySelectorAll('*')].pop()||q;rows.push({k,s,x:(b.left-R.left)/R.width*100,y:(b.top-R.top)/R.height*100,w:b.width/R.width*100,h:b.height/R.height*100,fs:parseFloat(getComputedStyle(q).fontSize)/R.width*100,o:op(q),col:getComputedStyle(q).color,lines:Math.round(b.height/parseFloat(getComputedStyle(q).lineHeight)),strike:!!t.closest('.strike')})})});
 const tags=[...n.root.querySelectorAll('.tag,.chip')].filter(t=>getComputedStyle(t).visibility!=='hidden'&&op(t)>.3).map(t=>t.innerText.trim()).filter(Boolean);
 n.root.querySelectorAll('*').forEach(e=>{if(['IMG','VIDEO','CANVAS','IFRAME','TABLE'].includes(e.tagName))bad.push(e.tagName);if(e.closest('.sel,.ptr,.chip,.caret,svg'))return;const c=getComputedStyle(e);if((c.backgroundColor!=='rgba(0, 0, 0, 0)'&&c.backgroundColor!=='transparent')||c.backgroundImage!=='none'||parseFloat(c.borderTopWidth)>0||c.boxShadow!=='none')bad.push((e.className||e.tagName)+' has a painted box')});
 let tri=0,meshes=0,sh=0;const geo=new Set();n.S.traverse(o=>{if(o.isMesh&&o.visible){const g=o.geometry,c=(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)/3;tri+=c*(o.isInstancedMesh?o.count:1);meshes++;geo.add(g.uuid)}if(o.isLight&&o.castShadow)sh++});
 const d=DECK.scenes[i];return{rows,tags,bad:[...new Set(bad)],tri:Math.round(tri),meshes,geo:geo.size,sh,hero:d.hero||'',qr:d.qr||''}}"""
CUT = """(i)=>{const n=DECK.inst(i),out=[];n.S.updateMatrixWorld(true);const v=n.cam.position.clone();n.S.traverse(g=>{if(!g.letters||!g.letters.length)return;for(let p=g;p;p=p.parent)if(!p.visible)return;let a=9,b=-9,c=9,d=-9,z=false;
 g.letters.forEach(q=>{const e=q.geometry.boundingBox||(q.geometry.computeBoundingBox(),q.geometry.boundingBox);for(const x of [e.min.x,e.max.x])for(const y of [e.min.y,e.max.y]){v.set(x,y,e.max.z).applyMatrix4(q.matrixWorld).applyMatrix4(n.cam.matrixWorldInverse);if(v.z>-.05){z=true;return}v.applyMatrix4(n.cam.projectionMatrix);a=Math.min(a,v.x);b=Math.max(b,v.x);c=Math.min(c,v.y);d=Math.max(d,v.y)}});
 if(z||a>1||b<-1||c>1||d<-1)return;if(a<-1.01||b>1.01||c<-1.01||d>1.01)out.push(g.letters.map(q=>q.char).join(''))});return out}""" # solid words that the frame edge cuts
lum = lambda a: np.dot(np.where(a <= .03928, a / 12.92, ((a + .055) / 1.055) ** 2.4), [.2126, .7152, .0722])
arr = lambda im, w=320: np.asarray(im.resize((w, w * 9 // 16), Image.BILINEAR), dtype=np.float32)
def changed(a, b): return float((np.abs(arr(a) - arr(b)).max(2) > 14).mean() * 100)

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=GPU + ['--mute-audio']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs, net = [], []
    pg.on('console', lambda m: errs.append(m.type + ': ' + m.text[:400]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)[:600])); pg.on('request', lambda r: net.append(r.url[:120]) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    pg.add_init_script(RECORD); url = (deck / 'dist/Show.html').as_uri(); pg.goto(url + '?test')
    try: pg.wait_for_function('window.DECK', timeout=90000)
    except Exception: print('FAIL the deck did not open', errs[:5]); sys.exit(1)
    sc = scenes(pg); N = len(sc); heroes = {}; ends, backs = [], []; bare = lambda on: pg.evaluate(f"document.getElementById('layer').style.opacity={0 if on else 1}")
    for i, s in enumerate(sc):
        who = f'slide {i + 1} {s["id"]}'; prev = None; colour = None; pg.evaluate(f'DECK.at({i},0,0)')
        for j, x in enumerate(s['beats']):
            at = f'{who} press {j + 1}'
            if not (x['say'] or '').strip() and x['dur'] > .3: warn(f'{at}: no words for the speaker (say)')
            if not (x['see'] or '').strip(): fail(f'{at}: "see" is empty, the presenter window cannot tell what happens')
            for t in (x['say'], x['see']):
                if t and DASH.search(t): fail(f'{at}: a dash in the notes: "{t[:70]}"')
            pg.evaluate(f'DECK.at({i},{j},{x["dur"]})'); pg.wait_for_timeout(30); im = grab(pg); d = pg.evaluate(INFO, i); bare(True); pic = grab(pg); bare(False); ends.append(im)
            # words
            live = [r for r in d['rows'] if r['o'] > .75]; words = sum(len(r['s'].split()) for r in live)
            if words > 46: fail(f'{at}: {words} words on screen. cut, or move the rest to the notes')
            elif words > 32: warn(f'{at}: {words} words on screen')
            for r in d['rows']:
                if DASH.search(r['s']): fail(f'{at}: a dash on screen: "{r["s"]}"')
                if MID.search(r['s']): fail(f'{at}: a new sentence must start on a new line: "{r["s"]}"')
                if r['lines'] > 1: warn(f'{at}: this line wraps, break it by hand: "{r["s"][:60]}"')
                if r['x'] < 2 or r['x'] + r['w'] > 98.4 or r['y'] < 1.5 or r['y'] + r['h'] > 98.5: fail(f'{at}: text leaves the frame: "{r["s"][:50]}"')
                if r['fs'] < 1.5 and r['o'] > .3: warn(f'{at}: small text ({r["fs"]:.2f}cqw), the back row will not read: "{r["s"][:50]}"')
            R = [r for r in d['rows'] if r['o'] > .15]
            for a in range(len(R)):
                for c in range(a + 1, len(R)):
                    u, v = R[a], R[c]; ox = min(u['x'] + u['w'], v['x'] + v['w']) - max(u['x'], v['x']); oy = min(u['y'] + u['h'] * .82, v['y'] + v['h'] * .82) - max(u['y'] + u['h'] * .18, v['y'] + v['h'] * .18)
                    if u['k'] != v['k'] and ox > .6 and oy > .5: fail(f'{at}: two texts overlap: "{u["s"][:30]}" and "{v["s"][:30]}"')
            A = np.asarray(pic, dtype=np.float32) / 255
            for r in live:
                box = A[int(max(0, r['y']) * 7.2):int(min(100, r['y'] + r['h']) * 7.2) + 1, int(max(0, r['x']) * 12.8):int(min(100, r['x'] + r['w']) * 12.8) + 1].reshape(-1, 3)
                if not len(box): continue
                col = [float(v) for v in re.findall(r'[\d.]+', r['col'])[:3]]; t = float(lum(np.array(col) / 255)); L = lum(box); q = np.percentile(L, 88 if t > np.median(L) else 12); cr = (max(t, q) + .05) / (min(t, q) + .05); need = 3 if r['fs'] >= 2.6 else 4
                if cr < need * .8: fail(f'{at}: hard to read ({cr:.1f}, needs {need}): "{r["s"][:50]}"')
                elif cr < need: warn(f'{at}: low contrast ({cr:.1f}, needs {need}): "{r["s"][:50]}"')
            for w in pg.evaluate(CUT, i): warn(f'{at}: the solid word "{w}" is cut by the edge of the frame')
            # the world
            for q in d['bad']: fail(f'{at}: flat element in the page, build it in 3D: {q}')
            g = arr(pic, 480).mean(2); bl = g[:270, :480].reshape(27, 10, 48, 10).transpose(0, 2, 1, 3).reshape(27, 48, 100); fill = float((bl.std(2) > 3.2).mean() * 100); dull = 'dull' in d['hero']
            if g.std() < 5 and not dull: fail(f'{at}: the picture is almost empty')
            elif fill < 11 and not dull: warn(f'{at}: the picture fills only {fill:.0f}% of the frame, one big object should own its side')
            if d['tri'] < 2500 and not dull: fail(f'{at}: only {d["tri"]} triangles, this is not a 3D scene')
            if not d['sh']: fail(f'{at}: no light casts a shadow')
            if d['geo'] < 6 and not re.match('dull|word|question', d['hero']): warn(f'{at}: only {d["geo"]} different shapes in the world')
            if prev is not None:
                m = changed(prev, pic); (fail if m < .5 else warn if m < 2 else ok)(f'{at}: the press changes {m:.1f}% of the 3D picture' + (', a press must be an event in the world, not only new text' if m < 2 else ''))
            prev = pic
            if x['dur'] >= 1.2:
                bare(True); z = []
                for k in (.15, .4, .65, .9): pg.evaluate(f'DECK.at({i},{j},{x["dur"] * k})'); z.append(grab(pg))
                bare(False); mv = max(changed(z[k], z[k + 1]) for k in range(3))
                if mv < .8 and not dull: warn(f'{at}: almost nothing moves while it plays ({mv:.1f}%)')
        # one slide, one hero, one palette
        if not d['hero']: fail(f'{who}: hero is missing, name the one object this slide is about')
        elif d['hero'] in heroes: fail(f'{who}: the hero "{d["hero"]}" already starred on slide {heroes[d["hero"]] + 1}')
        else: heroes[d['hero']] = i
        backs.append(np.median(np.asarray(pic.resize((64, 36))).reshape(-1, 3).astype(float), 0))
        if i and np.linalg.norm(backs[i] - backs[i - 1]) < 26: warn(f'{who}: almost the same colours as the slide before')
        canvas = [t for k, t in pg.evaluate('CANVAS_TEXT') if k == i]; solid = [t for k, t in pg.evaluate('window.WORDS||[]') if k == i]; full = ' '.join([r['s'] for r in d['rows']] + d['tags'] + canvas + solid)
        for t in set(canvas + solid + d['tags']):
            if DASH.search(t) and re.search('[\u05d0-\u05ea]', t): fail(f'{who}: a dash inside the world: "{t[:60]}"')
        marks = {str(k).lower() for n, k in pg.evaluate('window.MARKS||[]') if n == i}
        for k, rx in BRANDS.items():
            if re.search(rx, ' '.join(r['s'] for r in d['rows']) + ' ' + ' '.join(solid)) and k not in marks and not (k == 'google' and 'googleads' in marks): warn(f'{who}: names {k} without its mark')
        if d['qr']:
            import cv2
            pg.evaluate(f'DECK.at({i},{len(s["beats"]) - 1},{s["beats"][-1]["dur"]})'); got = cv2.QRCodeDetector().detectAndDecode(np.asarray(grab(pg))[:, :, ::-1].copy())[0]; (ok if got == d['qr'] else fail)(f'{who}: the QR reads "{got}", expected "{d["qr"]}"')
    modes = [(s['enter'] or {}).get('mode', 'cut') for s in sc[1:]]
    for i in range(len(modes) - 2):
        if modes[i] == modes[i + 1] == modes[i + 2]: warn(f'slides {i + 2} to {i + 4}: three times the same transition ({modes[i]})')
    if N > 3 and 'dull' not in next(iter(heroes), ''): warn('the deck does not open on a dull slide')
    gpu = pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''})()"); b.close()
    if any(k in gpu.lower() for k in ('swiftshader', 'llvmpipe', 'basic render')): warn('this computer draws without a graphics card, so the live run (speed, back and forth, fast presses) was not tested. run the gate on the computer that presents')
    else:
        # like a presenter: forward, back, fast fingers, speed
        b = p.chromium.launch(headless=True, args=GPU + ['--mute-audio']); pg = b.new_page(viewport={'width': 1920, 'height': 1080}); pg.on('console', lambda m: errs.append(m.type + ': ' + m.text[:400]) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)[:600])); pg.on('request', lambda r: net.append(r.url[:120]) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        t0 = time.time(); pg.goto(url); pg.wait_for_function("document.getElementById('load').hidden", timeout=90000); first = time.time() - t0; pg.wait_for_function('window.WARM', timeout=180000); ok(f'first slide after {first:.1f}s, everything ready after {time.time() - t0:.1f}s')
        he = pg.evaluate("DECK.cfg.lang!=='en'"); FW, BK = ('ArrowLeft', 'ArrowRight') if he else ('ArrowRight', 'ArrowLeft'); st = lambda: pg.evaluate('[DECK.cur().i,DECK.cur().beat]'); seen = lambda: pg.evaluate("[...document.querySelectorAll('.scene')].filter(e=>e.style.display!=='none'&&e.style.visibility!=='hidden').map(e=>e.id)")
        pg.evaluate("()=>{window.FT=[];let l=performance.now();const f=n=>{if(DECK.cur())FT.push([n-l,DECK.cur().i]);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)}"); order = [[i, j] for i, s in enumerate(sc) for j in range(len(s['beats']))]
        pg.keyboard.press('Home'); pg.wait_for_timeout(200)
        for k, e in enumerate(order):
            if st() != e and sc[max(0, e[0])]['beats'] and any(x['auto'] for s in sc for x in s['beats']): pass
            elif st() != e: fail(f'forward: expected slide {e[0] + 1} press {e[1] + 1}, got {st()}'); break
            en = sc[e[0]]['enter'] or {}; pg.wait_for_timeout(int(((1.2 if quick else min(4, sc[e[0]]['beats'][e[1]]['dur'])) + (en.get('dur', 0) if e[1] == 0 and e[0] else 0)) * 1000) + 250)
            if len(seen()) != 1: fail(f'slide {e[0] + 1}: another slide is still on screen {seen()}')
            if k < len(order) - 1:
                for _ in range(5):
                    pg.keyboard.press(FW); pg.wait_for_timeout(120)
                    if st() != e: break
                    pg.wait_for_timeout(900)
        T = pg.evaluate('FT'); pg.keyboard.press('End'); pg.wait_for_timeout(300)
        for _ in range(len(order) + 2): pg.keyboard.press(BK); pg.wait_for_timeout(90); (len(seen()) == 1) or fail(f'back: two slides on screen {seen()}')
        (ok if st() == [0, 0] else fail)(f'back to the start: {st()}')
        for _ in range(len(order) * 4): pg.keyboard.press(FW); pg.wait_for_timeout(35)
        pg.wait_for_timeout(1500); (ok if st() == order[-1] and len(seen()) == 1 else fail)(f'fast fingers end on {st()}, on screen {seen()}')
        for i, s in enumerate(sc):
            v = sorted(x[0] for x in T if x[1] == i)
            if len(v) > 20: fps = 1000 * len(v) / sum(v); p95 = v[int(len(v) * .95)]; (ok if fps > 44 and p95 < 45 else warn)(f'slide {i + 1} {s["id"]}: {fps:.0f} fps, 95% of frames under {p95:.0f} ms')
        (ok if pg.evaluate('DECK.q()') > .85 else warn)(f'picture quality kept at {pg.evaluate("DECK.q()"):.2f}'); b.close()
for e in dict.fromkeys(errs): (fail if not e.startswith('warning') else warn)('console ' + e)
for u in dict.fromkeys(net): fail('the deck must work offline, it asked for ' + u)
mb = (deck / 'dist/Show.html').stat().st_size / 1e6; (ok if mb < 60 else warn)(f'Show.html {mb:.1f} MB')
F, WN = list(dict.fromkeys(F)), list(dict.fromkeys(WN)); (deck / 'gate.json').write_text(json.dumps({'fail': F, 'warn': WN, 'ok': OK}, ensure_ascii=False, indent=1), encoding='utf-8')
print('\n'.join(['FAIL ' + x for x in F] + ['WARN ' + x for x in WN] + ['ok   ' + x for x in OK])); print(f'\n{N} slides, {sum(len(s["beats"]) for s in sc)} presses. {len(F)} FAIL, {len(WN)} WARN'); sys.exit(1 if F else 0)
