"""The delivery folder. python pack.py <deck> [--out <parent folder, a subfolder with the deck title is made inside it>] [--no-film]   Show.html, Slides.pdf, Preview.mp4 (and a phone copy), Notes.txt. An existing delivery is never overwritten: it becomes v2, v3."""
import sys, pathlib, io, json, base64, shutil, subprocess, re
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from shot import *
A = sys.argv; here = pathlib.Path(__file__).parent; deck = pathlib.Path(A[1]).resolve(); HIDE = 0x08000000 if sys.platform == 'win32' else 0
build = lambda: subprocess.run(['node', str(here / 'build.mjs'), str(deck)], check=True, creationflags=HIDE); build(); d = deck / 'dist'
with sync_playwright() as p:
    b, pg, errs = open_deck(p, deck, 1920, 1080); sc = scenes(pg); cfg = pg.evaluate('DECK.cfg'); pages, th = [], []
    for i, s in enumerate(sc):
        for j, x in enumerate(s['beats']): pg.evaluate(f'DECK.at({i},{j},{x["dur"]})'); pages.append(grab(pg))
        f = io.BytesIO(); pages[-1].resize((480, 270), Image.LANCZOS).save(f, 'JPEG', quality=80); th.append('data:image/jpeg;base64,' + base64.b64encode(f.getvalue()).decode())
    b.close()
(deck / 'thumbs.json').write_text(json.dumps(th)); pages[0].save(d / 'Slides.pdf', save_all=True, append_images=pages[1:], resolution=144, quality=88); build()
he = cfg['lang'] != 'en'; name = re.sub(r'[\\/:*?"<>|]+', ' ', cfg['title'] or deck.name).strip(); base = pathlib.Path(A[A.index('--out') + 1]) if '--out' in A else pathlib.Path.home() / 'Downloads'; out = base / name; n = 2
while out.exists(): out = base / f'{name} v{n}'; n += 1
out.mkdir(parents=True); L = [name, ''] + (['איך מציגים', '1. פותחים את Show.html בכרום או באדג׳. אין צורך באינטרנט.', '2. לוחצים F למסך מלא.', '3. מתקדמים בחץ שמאלה, ברווח, בשלט או בקליק. חץ ימינה חוזר אחורה.', '4. לחיצה באמצע אנימציה מסיימת אותה מיד. הלחיצה הבאה ממשיכה.', '', 'עוד מקשים', 'N   חלון הערות עם שעון, למסך השני', 'G   כל השקפים', 'מספר ואז Enter   קפיצה לשקף', 'K   פרומפטים להעתקה', 'S   פס התקדמות', 'R   השקף מההתחלה', 'P   השהיה', 'B   מסך שחור', 'H   רשימת המקשים', '', 'גיבוי', 'Slides.pdf: כל השלבים כתמונות, למחשב שלא מריץ תלת ממד.', '', 'מה אומרים בכל לחיצה', ''] if he else ['How to present', '1. Open Show.html in Chrome or Edge. No internet needed.', '2. F for full screen.', '3. Right arrow, space, clicker or click to go on. Left arrow goes back.', '4. A press during an animation finishes it. The next press goes on.', '', 'N notes and timer, G all slides, number then Enter to jump, K prompts, S progress, R restart slide, P pause, B black, H keys.', '', 'Slides.pdf is the static backup.', '', 'What to say on every press', ''])
for i, s in enumerate(sc):
    L.append((f'שקף {i + 1}: ' if he else f'Slide {i + 1}: ') + s['title'])
    for j, x in enumerate(s['beats']): L += [f'  {j + 1}. {x["say"]}'.replace('\n', '\r\n     ')] + ([f'     ({x["see"]})'] if x['see'] else [])
    L.append('')
(out / 'Notes.txt').write_text('\r\n'.join(L), encoding='utf-8-sig')
for f in ('Show.html', 'Slides.pdf'): shutil.copy2(d / f, out / f)
if '--no-film' not in A: subprocess.run([sys.executable, '-X', 'utf8', str(here / 'film.py'), str(deck), str(out / 'Preview.mp4')], check=True, creationflags=HIDE)
print('DELIVERY', out); [print('  ', f.name, f'{f.stat().st_size / 1e6:.1f} MB') for f in sorted(out.iterdir())]; print('errors', errs[:4])
