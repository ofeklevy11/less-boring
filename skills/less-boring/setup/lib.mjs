// Shared by setup.mjs and cli.mjs: where everything lives, and how a tool is started. Node built-ins only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
export const WIN = process.platform === 'win32', MAC = process.platform === 'darwin', SKILL = path.resolve(import.meta.dirname, '..'), VERSION = fs.readFileSync(path.join(SKILL, 'VERSION'), 'utf8').trim();
export const HOME = process.env.LESS_BORING_HOME || path.join(os.homedir(), '.less-boring'), at = (...p) => path.join(HOME, ...p);
export const PY = WIN ? at('python', 'Scripts', 'python.exe') : at('python', 'bin', 'python'), FF = at('bin', WIN ? 'ffmpeg.exe' : 'ffmpeg'), CONFIG = at('config.json'), PROFILE = at('profile.md');
export const VOICE = { id: 'ivrit-ai/whisper-large-v3-turbo-ct2', rev: '72ad623a37947395efcc3933132353790e5a12f5', dir: at('models', 'ivrit-turbo') };
export const config = () => { try { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch { return {}; } };
export const saveConfig = c => { fs.mkdirSync(HOME, { recursive: true }); fs.writeFileSync(CONFIG, JSON.stringify({ ...config(), ...c }, null, 2)); };
export const root = () => path.resolve(process.env.LESS_BORING_ROOT || config().root || path.join(os.homedir(), 'less-boring-decks'));
export const env = () => { // the private tools come first, only for the processes that start here
  const e = { ...process.env }, k = Object.keys(e).find(x => x.toUpperCase() === 'PATH') || 'PATH'; e[k] = [path.dirname(process.execPath), at('bin'), e[k] || ''].join(path.delimiter);
  return { ...e, LESS_BORING_HOME: HOME, LESS_BORING_ROOT: root(), PLAYWRIGHT_BROWSERS_PATH: at('browsers'), PLAYWRIGHT_SKIP_BROWSER_GC: '1', PLAYWRIGHT_NODEJS_PATH: process.execPath, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1', HF_HUB_DISABLE_TELEMETRY: '1', HF_HUB_DISABLE_SYMLINKS_WARNING: '1', npm_config_update_notifier: 'false' };
};
export const run = (cmd, args, o = {}) => new Promise(done => { // shows what the tool prints, never opens a window
  const p = spawn(cmd, args, { stdio: o.quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit', windowsHide: true, env: { ...env(), ...o.env }, cwd: o.cwd, shell: o.shell || false }); let out = '';
  for (const s of [p.stdout, p.stderr]) s?.on('data', d => { out += d; o.log?.(d); }); p.on('error', e => done({ code: 1, out: String(e) })); p.on('close', code => done({ code: code ?? 1, out }));
});
export const quiet = (cmd, args, o = {}) => spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, env: env(), ...o });
export const open = f => { const [c, a] = WIN ? ['rundll32.exe', ['url.dll,FileProtocolHandler', f]] : MAC ? ['open', [f]] : ['xdg-open', [f]]; const p = spawn(c, a, { detached: !WIN, stdio: 'ignore', windowsHide: true }); p.on('error', () => console.log('open this file in Chrome or Edge:', f)); p.unref(); };
export const hasVoice = () => fs.existsSync(path.join(VOICE.dir, 'model.bin')) || !!config().voiceCached;
export const slash = p => p.replaceAll('\\', '/');
