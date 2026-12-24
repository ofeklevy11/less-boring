"""Contact sheet of exact moments. python shot.py <deck> out.jpg <cols> <tile width> spec spec ...
spec = id:press:seconds (presses count from 0) | exit:<id>:<k> the transition from that scene to the next one, at 0..1 | all (end of every press) | flow:<scene> (that scene every half second)"""
import sys, pathlib, io
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import quiet
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
GPU = ['--use-angle=d3d11', '--ignore-gpu-blocklist'] if sys.platform == 'win32' else ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']

def open_deck(p, deck, w=1280, h=720, test=True):
    b = p.chromium.launch(headless=True, args=GPU + ['--mute-audio']); pg = b.new_page(viewport={'width': w, 'height': h}); errs = []
    pg.on('console', lambda m: errs.append(m.text[:600]) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)[:900]))
    pg.goto((pathlib.Path(deck).resolve() / 'dist/Show.html').as_uri() + ('?test' if test else ''))
    try: pg.wait_for_function('window.DECK', timeout=90000)
    except Exception: print('THE DECK DID NOT OPEN', errs[:6]); b.close(); sys.exit(1)
    return b, pg, errs
def scenes(pg): return pg.evaluate("DECK.scenes.map(s=>({id:s.id,title:s.title,enter:s.enter||null,beats:s.beats.map(b=>({dur:b.dur,say:b.say,see:b.see,auto:b.auto||0}))}))")
def index(sc, x): return int(x) if x.lstrip('-').isdigit() else next(i for i, s in enumerate(sc) if s['id'] == x)
def grab(pg): return Image.open(io.BytesIO(pg.screenshot())).convert('RGB')

if __name__ == '__main__':
    deck, out, cols, W, specs = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
    with sync_playwright() as p:
        b, pg, errs = open_deck(p, deck); sc = scenes(pg); L = []
        for s in specs:
            if s == 'all': L += [f'{i}:{k}:{x["dur"]}' for i, d in enumerate(sc) for k, x in enumerate(d['beats'])]
            elif s.startswith('flow:'):
                i = index(sc, s[5:]); L += [f'{i}:{k}:{round(t * .5, 2)}' for k, x in enumerate(sc[i]['beats']) for t in range(int(x['dur'] * 2) + 1)]
            else: L.append(s)
        ims, names = [], []
        for s in L:
            if s.startswith('exit:') or (s[0] == 't' and s[1:].split(':')[0].isdigit()):
                a, k = (s[5:] if s.startswith('exit:') else s[1:]).split(':'); a = index(sc, a)
                if a + 1 >= len(sc): print('no slide after', s); continue
                pg.evaluate(f'DECK.trans({a},{k})')
            else: a, bt, x = s.split(':'); pg.evaluate(f'DECK.at({index(sc, a)},{bt},{x})')
            ims.append(grab(pg)); names.append(s)
        h = W * 9 // 16; S = Image.new('RGB', (cols * W, ((len(ims) + cols - 1) // cols) * (h + 15)), '#333'); d = ImageDraw.Draw(S)
        for i, (im, s) in enumerate(zip(ims, names)): x, y = (i % cols) * W, (i // cols) * (h + 15); S.paste(im.resize((W, h), Image.LANCZOS), (x, y + 15)); d.text((x + 4, y + 2), s, fill='white')
        S.save(out, quality=90); print('ok', len(ims), 'pictures. errors:', list(dict.fromkeys(errs))[:6]); b.close()
