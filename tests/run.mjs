// Tests a finished installation the way a person uses it. Writes tests/results/<name>.md
//   node tests/run.mjs [--name windows] [--full] [--update]      tests the installation of the current user
//   node tests/run.mjs --clean <empty folder> [...]              first installs from this folder for a made up user who has nothing on the computer
// --full: also the live speed checks, needs a real graphics card.   --update: also `lb update`, downloads from GitHub.   --no-voice: installed without speech to text
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const A = process.argv.slice(2), opt = k => A.includes(k) ? A[A.indexOf(k) + 1] : null, WIN = process.platform === 'win32', MAC = process.platform === 'darwin', REPO = path.resolve(import.meta.dirname, '..'), voice = !A.includes('--no-voice');
const clean = opt('--clean') && path.resolve(opt('--clean')), HOME = clean || os.homedir(), name = opt('--name') || { win32: 'windows', darwin: 'mac', linux: 'linux' }[process.platform], T0 = Date.now(), rows = [], log = [];
const E = { ...process.env };
if (clean) {
  if (fs.existsSync(clean) && fs.readdirSync(clean).length) { console.error('the folder for --clean has to be empty: ' + clean); process.exit(1); }
  const tmp = path.join(clean, 'tmp'); fs.mkdirSync(tmp, { recursive: true }); for (const d of ['.claude', '.codex']) fs.mkdirSync(path.join(clean, d)); // both agents live there
  const keep = ['SystemRoot', 'SystemDrive', 'windir', 'ComSpec', 'PATHEXT', 'PROCESSOR_ARCHITECTURE', 'NUMBER_OF_PROCESSORS', 'ProgramData', 'ProgramFiles', 'OS', 'LANG'].map(k => k.toLowerCase()); for (const k of Object.keys(E)) if (!keep.includes(k.toLowerCase())) delete E[k];
  const S = process.env.SystemRoot; Object.assign(E, WIN ? { USERPROFILE: clean, HOMEDRIVE: clean.slice(0, 2), HOMEPATH: clean.slice(2), APPDATA: path.join(clean, 'AppData/Roaming'), LOCALAPPDATA: path.join(clean, 'AppData/Local'), TEMP: tmp, TMP: tmp, PATH: `${S}\\System32;${S};${S}\\System32\\WindowsPowerShell\\v1.0` } : { HOME: clean, TMPDIR: tmp, PATH: '/usr/bin:/bin:/usr/sbin:/sbin' });
}
const hide = s => s.replaceAll('\\', '/').split(HOME.replaceAll('\\', '/')).join('~').split(REPO.replaceAll('\\', '/')).join('<repo>').replace(/[A-Z]:\/Users\/[^/\s"']+/gi, '~');
// a command that never ends: Windows stops only the shell, so stop everything it started
const stop = pid => WIN && spawnSync('powershell.exe', ['-NoProfile', '-Command', `$a = Get-CimInstance Win32_Process; $q = @(${pid}); while ($q) { $n = @($a | Where-Object { $q -contains $_.ParentProcessId }); $n | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; $q = @($n | ForEach-Object { $_.ProcessId }) }`], { windowsHide: true });
const sh = (line, o = {}) => { const t = Date.now(), r = spawnSync(line, { shell: true, encoding: 'utf8', windowsHide: true, env: { ...E, ...o.env }, cwd: o.cwd || HOME, timeout: 60 * 6e4, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }), out = (r.stdout || '') + (r.stderr || ''); if (r.error?.code === 'ETIMEDOUT') stop(r.pid); log.push(`$ ${line}\n${out}\n(exit ${r.status}, ${Math.round((Date.now() - t) / 1000)}s)\n`); return { ok: r.status === 0, code: r.status, out }; };
const LB = `"${path.join(HOME, '.less-boring/bin', WIN ? 'lb.cmd' : 'lb')}"`, lb = (a, o) => sh(`${LB} ${a}`, o), tail = o => o.trim().split(/\r?\n/).slice(-4).join(' / ').slice(0, 400);
const test = (what, f) => { const t = Date.now(); let ok = false, x = ''; try { [ok, x] = f(); } catch (e) { x = e.message; } x = hide(String(x || '')).replaceAll('|', '/').replace(/\s+/g, ' ').slice(0, 300); rows.push({ what, ok, x, s: Math.round((Date.now() - t) / 1000) }); console.log(`${ok === null ? 'SKIP' : ok ? 'PASS' : 'FAIL'}  ${what}  (${rows.at(-1).s}s)${x ? '  ' + x : ''}`); return ok; };
const walk = d => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.join(e.parentPath, e.name)).filter(f => !/[\\/](\.git|node_modules|__pycache__|dist|results)[\\/]/.test(f));

// the repo itself
test('no private folder, mail or key in the files', () => { const bad = walk(REPO).filter(f => /\.(m?js|py|md|sh|ps1|yml|json|in|lock)$/.test(f)).filter(f => /[A-Z]:[\\/]+Users[\\/]+\w|[\w.]+@gmail\.com|ghp_\w{20}|sk-\w{20}/.test(fs.readFileSync(f, 'utf8'))).filter(f => path.basename(f) !== 'run.mjs'); return [!bad.length, bad.join(' ')]; });
test('links between the documents lead to real files', () => { const bad = []; for (const f of walk(REPO).filter(f => f.endsWith('.md'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\]\((?!https?:|#|mailto:)([^)\s#]+)/g)) if (!fs.existsSync(path.resolve(path.dirname(f), m[1]))) bad.push(path.basename(f) + ' > ' + m[1]); return [!bad.length, bad.join(' ')]; });
test('both installers bring the same Node', () => { const a = fs.readFileSync(path.join(REPO, 'install.sh'), 'utf8').match(/NODE_V="([\d.]+)"/)[1], b = fs.readFileSync(path.join(REPO, 'install.ps1'), 'utf8').match(/\$v = '([\d.]+)'/)[1]; return [a === b, a]; });

// installation for a new user
if (clean) test('installation from nothing', () => { const r = sh((WIN ? `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${path.join(REPO, 'install.ps1')}"` : `sh "${path.join(REPO, 'install.sh')}"`) + (voice ? '' : ' --no-voice')); return [r.ok && /READY in/.test(r.out), r.out.match(/READY in [\d.]+ minutes/)?.[0] || tail(r.out)]; });

// daily use, only through the installed lb command
let W = {};
test('lb where', () => { const r = lb('where'); W = JSON.parse(r.out.slice(r.out.indexOf('{'))); return [r.ok && fs.existsSync(path.join(W.skill, 'SKILL.md')) && W.voice === voice, `version ${W.version}, speech to text ${W.voice}`]; });
test('the skill is in place for Claude Code and Codex', () => { const c = path.join(HOME, '.claude/skills/less-boring/SKILL.md'), x = path.join(HOME, '.agents/skills/less-boring/SKILL.md'), codex = fs.existsSync(path.join(HOME, '.codex')); return [fs.existsSync(c) && (!codex || fs.existsSync(x)), codex ? 'both' : 'Claude Code, no Codex here']; });
test('a second installation has nothing to do', () => { const r = lb('setup' + (voice ? '' : ' --no-voice')), n = (r.out.match(/: ready/g) || []).length; return [r.ok && n === (voice ? 6 : 5), `${n} steps ready`]; });
test('lb doctor', () => { const r = lb('doctor'); return [r.ok && !/FAIL/.test(r.out), r.ok ? 'everything works' : r.out.split(/\r?\n/).filter(l => /FAIL|NOTE/.test(l)).join(' ') || tail(r.out)]; });
const deck = '_test-' + process.pid, D = () => path.join(W.decks, deck);
test('a new deck is made and built', () => { const a = lb(`new ${deck}`), b = a.ok ? lb(`build "${D()}"`) : a, f = path.join(D(), 'dist/Show.html'); return [b.ok && fs.statSync(f).size > 3e5, b.ok ? `${(fs.statSync(f).size / 1e6).toFixed(2)} MB, one file` : tail(b.out)]; });
test('pictures of exact moments', () => { const f = path.join(HOME, 'less-boring-test.jpg'), r = lb(`shot "${D()}" "${f}" 2 640 all`), ok = fs.existsSync(f) && fs.statSync(f).size > 1e4; fs.rmSync(f, { force: true }); return [r.ok && ok, r.ok ? '' : tail(r.out)]; });
test('film', () => { const f = path.join(HOME, 'less-boring-test.mp4'), r = lb(`film "${D()}" "${f}" --only 0:0`), ok = fs.existsSync(f) && fs.statSync(f).size > 1e4; const p = ok && sh(`"${path.join(HOME, '.less-boring/bin', WIN ? 'ffmpeg.exe' : 'ffmpeg')}" -v error -i "${f}" -f null -`); for (const x of [f, f.replace('.mp4', '-phone.mp4')]) fs.rmSync(x, { force: true }); return [r.ok && ok && p.ok && !p.out.trim(), r.ok ? 'plays from start to end' : tail(r.out)]; });
if (W.decks) fs.rmSync(D(), { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
test('the example deck passes its checks', () => { const a = lb('demo --no-open'), r = a.ok ? lb(`gate "${path.join(W.decks, '_demo')}"${A.includes('--full') ? '' : ' --quick'}`) : a; return [r.ok && / 0 FAIL/.test(r.out), r.out.split(/\r?\n/).filter(l => /^(FAIL|WARN)|slides,/.test(l)).join(' ') || tail(r.out)]; });
if (voice) test('a spoken recording becomes text', () => { // the voice of the computer writes into a file, nothing is played
  const said = 'This presentation has seven slides and one yellow bridge.', want = ['presentation', 'seven', 'slides', 'yellow', 'bridge'], f = path.join(HOME, 'less-boring-voice.' + (MAC ? 'aiff' : 'wav'));
  const s = WIN ? sh(`powershell.exe -NoProfile -Command "Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SetOutputToWaveFile('${f}'); $s.Speak('${said}'); $s.Dispose()"`) : MAC ? sh(`say -o "${f}" "${said}"`) : null; if (!s) return [null, 'no computer voice on Linux, lb doctor reads a test sound instead'];
  const r = lb(`transcribe "${f}" --lang en --out "${HOME}"`), t = f.replace(/\.\w+$/, '.txt'), text = fs.existsSync(t) ? fs.readFileSync(t, 'utf8') : '', low = text.toLowerCase().replace(/\b7\b/g, 'seven'), hit = want.filter(w => low.includes(w)); for (const x of [f, t, t.replace('.txt', '.words.json')]) fs.rmSync(x, { force: true });
  return [r.ok && hit.length >= 4, text.trim() || tail(s.out + r.out)];
});
if (A.includes('--update')) test('lb update', () => { const r = lb('update'); return [r.ok && /READY in/.test(r.out), r.out.match(/READY in [\d.]+ minutes/)?.[0] || tail(r.out)]; });
test('lb uninstall only shows, deletes nothing', () => { const r = lb('uninstall'); return [r.ok && r.out.includes('.less-boring') && fs.existsSync(path.join(HOME, '.less-boring/config.json')), '']; });

const fail = rows.filter(r => r.ok === false).length, dir = path.join(REPO, 'tests/results'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, name + '.md'), `# ${name}: ${fail ? fail + ' FAILED' : 'all passed'}\n\n${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, ${os.type()} ${os.release()} ${process.arch}, less-boring ${W.version || '?'}, ${opt('--commit') || spawnSync('git', ['describe', '--always', '--dirty=, with changes not committed yet'], { cwd: REPO, encoding: 'utf8', windowsHide: true }).stdout?.trim() || '?'}, ${Math.round((Date.now() - T0) / 6e4)} minutes\n\n| | Test | Seconds | Details |\n|---|---|---|---|\n${rows.map(r => `| ${r.ok === null ? 'skipped' : r.ok ? 'pass' : '**FAIL**'} | ${r.what} | ${r.s} | ${r.x} |`).join('\n')}\n`);
fs.writeFileSync(path.join(dir, name + '.log'), hide(log.join('\n'))); console.log(`\n${rows.length} tests, ${fail} failed. tests/results/${name}.md`); process.exit(fail ? 1 : 0);
