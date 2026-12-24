"""Imported first by every heavy tool. Runs at low priority (at normal priority when the computer is already full, otherwise it would wait for ever), and stops when a Zoom meeting is live on this computer, because rendering would make the broadcast stutter.
LESS_BORING_LIVE=1 in the environment runs anyway, only when the user said so."""
import sys, os, subprocess
NAME = 'cpthost.exe' # Zoom runs it only during a meeting
def zoom_live():
    if sys.platform == 'darwin': return subprocess.run(['pgrep', '-x', 'CptHost'], capture_output=True).returncode == 0
    if sys.platform != 'win32': return False
    import ctypes; from ctypes import wintypes as w # asks Windows directly. tasklist can hang for minutes on a busy computer
    class P(ctypes.Structure): _fields_ = [('size', w.DWORD), ('u', w.DWORD), ('pid', w.DWORD), ('heap', ctypes.c_size_t), ('mod', w.DWORD), ('thr', w.DWORD), ('ppid', w.DWORD), ('pri', ctypes.c_long), ('fl', w.DWORD), ('exe', ctypes.c_wchar * 260)]
    k = ctypes.WinDLL('kernel32'); k.CreateToolhelp32Snapshot.restype = w.HANDLE; k.Process32FirstW.argtypes = k.Process32NextW.argtypes = [w.HANDLE, ctypes.POINTER(P)]; k.CloseHandle.argtypes = [w.HANDLE]
    h = k.CreateToolhelp32Snapshot(2, 0); p = P(size=ctypes.sizeof(P)); more = k.Process32FirstW(h, ctypes.byref(p)); live = False
    while more and not live: live = p.exe.lower() == NAME; more = k.Process32NextW(h, ctypes.byref(p))
    k.CloseHandle(h); return live
def full(): # Windows gives a low priority program almost nothing while others keep every core busy, and then the browser does not even start
    import ctypes, time; k = ctypes.windll.kernel32; n = ctypes.c_ulonglong
    def read(): i, c, u = n(), n(), n(); k.GetSystemTimes(ctypes.byref(i), ctypes.byref(c), ctypes.byref(u)); return i.value, c.value + u.value # kernel time includes idle
    a = read(); time.sleep(.5); b = read(); return b[1] > a[1] and 1 - (b[0] - a[0]) / (b[1] - a[1]) > .85
if not os.environ.get('LESS_BORING_LIVE') and zoom_live(): print('STOP: a Zoom meeting is live on this computer. Rendering now would make it stutter. Wait until it ends.'); sys.exit(3)
if os.environ.get('LESS_BORING_FAST'): pass # the installation test: on a computer that is already full, low priority would mean minutes of waiting
elif sys.platform == 'win32':
    import ctypes; k = ctypes.windll.kernel32
    if not full(): k.GetCurrentProcess.restype = ctypes.c_void_p; k.SetPriorityClass.argtypes = [ctypes.c_void_p, ctypes.c_uint]; k.SetPriorityClass(k.GetCurrentProcess(), 0x4000)
else: os.nice(5)
