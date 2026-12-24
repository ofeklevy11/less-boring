"""Imported first by every heavy tool. Runs at low priority, and stops when a Zoom meeting is live on this computer, because rendering would make the broadcast stutter.
LESS_BORING_LIVE=1 in the environment runs anyway, only when the user said so."""
import sys, os, subprocess
def zoom_live():
    if sys.platform == 'darwin': return subprocess.run(['pgrep', '-x', 'CptHost'], capture_output=True).returncode == 0
    if sys.platform != 'win32': return False
    r = subprocess.run(['tasklist', '/FI', 'IMAGENAME eq CptHost.exe', '/NH'], capture_output=True, text=True, errors='replace', creationflags=0x08000000)
    return 'CptHost.exe' in r.stdout
if sys.platform == 'win32':
    import ctypes; k = ctypes.windll.kernel32; k.GetCurrentProcess.restype = ctypes.c_void_p; k.SetPriorityClass.argtypes = [ctypes.c_void_p, ctypes.c_uint]; k.SetPriorityClass(k.GetCurrentProcess(), 0x4000)
else: os.nice(5)
if not os.environ.get('LESS_BORING_LIVE') and zoom_live(): print('STOP: a Zoom meeting is live on this computer. Rendering now would make it stutter. Wait until it ends.'); sys.exit(3)
