"""The speaker's own words from a recording or a video, on this computer. python transcribe.py file [file ...] [--lang he] [--out folder] [--check]   writes <name>.txt with times, split at the pauses, into the current folder and never next to the recording. Nothing is played and nothing is uploaded."""
import sys, os, subprocess, pathlib, tempfile, json
os.environ['LESS_BORING_FAST'] = '1' # normal priority on a third of the cores: at low priority on a busy computer 14 seconds of speech took 20 minutes, this way 43 seconds
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import quiet
sys.stdout.reconfigure(encoding='utf-8'); A = sys.argv[1:]; lang = 'he'
if '--lang' in A: k = A.index('--lang'); lang = A[k + 1]; del A[k:k + 2]
to = pathlib.Path('.')
if '--out' in A: k = A.index('--out'); to = pathlib.Path(A[k + 1]); to.mkdir(parents=True, exist_ok=True); del A[k:k + 2]
from faster_whisper import WhisperModel
import ctypes
own = pathlib.Path(os.environ.get('LESS_BORING_HOME') or pathlib.Path.home() / '.less-boring') / 'models/ivrit-turbo' # the model that lb setup downloaded. it is whisper turbo tuned for Hebrew, other languages work too
name = str(own) if (own / 'model.bin').exists() else 'ivrit-ai/whisper-large-v3-turbo-ct2'
def cuda(): # without these libraries the graphics card path can end the whole process
    try: ctypes.CDLL('nvcuda.dll' if sys.platform == 'win32' else 'libcuda.so.1'); ctypes.CDLL('cublas64_12.dll' if sys.platform == 'win32' else 'libcublas.so.12'); return True
    except Exception: return False
def load(device):
    return WhisperModel(name, device=device, compute_type='int8', cpu_threads=min(8, max(4, (os.cpu_count() or 8) // 3)), local_files_only=True)
def hear(wav): # the graphics card is about three times faster, the processor is the fallback
    global model
    for device in (('cuda', 'cpu') if cuda() else ('cpu',)):
        try:
            if model is None: model = load(device)
            seg, info = model.transcribe(wav, language=lang, beam_size=5, word_timestamps=True, condition_on_previous_text=False); return list(seg), info
        except Exception as e: model = None; err = e
    sys.exit(f'the speech model did not run ({str(err)[:160]}). repair: lb setup')
model = None
if '--check' in A: # reads a real sound file from start to end, loading the model alone does not prove that a recording works
    import wave, math, struct
    with tempfile.TemporaryDirectory() as t:
        w = pathlib.Path(t) / 'a.wav'
        with wave.open(str(w), 'wb') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(16000); o.writeframes(b''.join(struct.pack('<h', int(3000 * math.sin(i * .17))) for i in range(16000)))
        hear(str(w))
    print('a test sound was read,', 'graphics card' if cuda() else 'processor'); sys.exit(0)
for f in map(pathlib.Path, A):
    with tempfile.TemporaryDirectory() as t:
        w = pathlib.Path(t) / 'a.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(f), '-vn', '-ac', '1', '-ar', '16000', str(w)], check=True, creationflags=0x08000000 if sys.platform == 'win32' else 0)
        seg, info = hear(str(w)); L, row, end, W = [], [], None, []
        for s in seg:
            for x in s.words or []:
                if end is not None and x.start - end > .9 and row: L.append(row); row = []
                row.append(x); end = x.end; W.append({'w': x.word.strip(), 's': round(x.start, 2), 'e': round(x.end, 2), 'p': round(x.probability, 2)})
        if row: L.append(row)
    txt = '\n\n'.join(f'[{int(r[0].start // 60)}:{int(r[0].start % 60):02d}] ' + ''.join(x.word for x in r).strip() for r in L); out = to / (f.stem + '.txt'); out.write_text(txt, encoding='utf-8'); (to / (f.stem + '.words.json')).write_text(json.dumps(W, ensure_ascii=False), encoding='utf-8')
    low = [x['w'] for x in W if x['p'] < .45]; print(out, f'{info.duration:.0f}s', len(W), 'words. unsure of:', ' | '.join(low[:40]) or 'nothing')
