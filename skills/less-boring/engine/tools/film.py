"""A frame exact film of the whole deck. python film.py <deck> out.mp4 [--speed 1.3] [--hold .8] [--only 0:3]   (writes out.mp4 and out-phone.mp4)"""
import sys, subprocess, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from shot import *
A = sys.argv; opt = lambda k, d: A[A.index(k) + 1] if k in A else d
deck, out, speed, hold, FPS = A[1], A[2], float(opt('--speed', 1.3)), float(opt('--hold', .8)), 30; a, b_ = (opt('--only', '0:999') + ':').split(':')[:2]
HIDE = 0x08000000 if sys.platform == 'win32' else 0
N = 0
with sync_playwright() as p:
    b, pg, errs = open_deck(p, deck); sc = scenes(pg); last = min(len(sc) - 1, int(b_)); pg.evaluate(f'DECK.go({int(a)},0,false,true)')
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE, creationflags=HIDE)
    for i in range(len(sc)): pg.evaluate(f'DECK.inst({i})')
    pg.wait_for_timeout(1500)
    def play(sec):
        global N
        for _ in range(int(sec * FPS / speed)): pg.evaluate(f'DECK.step({speed / FPS})'); ff.stdin.write(pg.screenshot(type='jpeg', quality=94)); N += 1
    for i in range(int(a), last + 1):
        for j, x in enumerate(sc[i]['beats']):
            if (i, j) != (int(a), 0): pg.evaluate('DECK.next()')
            e = sc[i]['enter'] or {}; play((1.6 if i == 0 and j == 0 and x['dur'] < 1 else x['dur'] + hold) + ((e.get('wait') if e.get('wait') is not None else e.get('dur', 0) * .7) if j == 0 and i > int(a) else 0))
    play(1.5); b.close()
ff.stdin.close(); ff.wait(); phone = str(pathlib.Path(out).with_suffix('')) + '-phone.mp4'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', out, '-vf', 'scale=960:-2', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', phone], creationflags=HIDE, check=True)
print('frames', N, 'seconds', round(N / FPS, 1), [f'{pathlib.Path(f).stat().st_size / 1e6:.1f} MB' for f in (out, phone)], 'errors', errs[:4])
