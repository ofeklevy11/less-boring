"""python selftest.py <deck>   used by `lb doctor`: draws real slides on this computer and makes a one second film. Prints OK, NOTE and FAIL lines."""
import sys, pathlib, subprocess, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from shot import *
import numpy as np, cv2
deck = sys.argv[1]; bad = 0
def line(good, t):
    global bad; bad += not good; print('OK  ' if good else 'FAIL', t)
with sync_playwright() as p:
    b, pg, errs = open_deck(p, deck); gpu = pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl2');if(!g)return'';const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'webgl2'})()")
    line(bool(gpu), f'3D in the browser: {gpu[:90] or "no WebGL2"}')
    if any(k in gpu.lower() for k in ('swiftshader', 'llvmpipe', 'basic render')): print('NOTE no graphics card was found. decks are built correctly, only slower. present them on a computer with a graphics card')
    sc = scenes(pg); pics = []
    for i, s in enumerate(sc): pg.evaluate(f'DECK.at({i},{len(s["beats"]) - 1},{s["beats"][-1]["dur"]})'); pics.append(np.asarray(grab(pg).resize((320, 180))).astype(float))
    line(all(x.std() > 12 for x in pics), f'{len(pics)} slides drawn, none is empty'); line(not errs, 'no errors in the page' if not errs else f'page errors {errs[:2]}'); b.close()
with tempfile.TemporaryDirectory() as t:
    f = str(pathlib.Path(t) / 'a.mp4'); r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=d=1:s=320x180', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', f], capture_output=True, text=True, creationflags=0x08000000 if sys.platform == 'win32' else 0)
    line(r.returncode == 0 and pathlib.Path(f).stat().st_size > 1000, 'film' + (': ' + r.stderr[-200:] if r.returncode else ''))
sys.exit(1 if bad else 0)
