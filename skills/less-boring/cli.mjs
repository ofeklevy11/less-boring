// lb: one command for every tool, always with the private Node, Python, browser and ffmpeg.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WIN, SKILL, VERSION, HOME, at, PY, FF, PROFILE, config, root, run, quiet, open, slash, hasVoice } from './setup/lib.mjs';
const [cmd = 'help', ...a] = process.argv.slice(2), exit = r => process.exit(r.code), mjs = (f, x) => run(process.execPath, [f, ...x]), E = path.join(SKILL, 'engine/tools');
const tool = f => { const own = path.resolve(a.find(x => !x.startsWith('--')) || '.', 'engine/tools', f); return fs.existsSync(own) ? own : path.join(E, f); }; // a deck keeps the engine it was made with
const py = async f => { if (!fs.existsSync(PY)) { console.error('the tools are not installed yet. run: lb setup'); process.exit(1); } exit(await run(PY, ['-X', 'utf8', f, ...a])); };
const HELP = `lb ${VERSION}
  lb new <name>                a new deck folder, prints its path
  lb build <deck> [--dev]      dist/Show.html, one file that works offline
  lb open <deck>               build and open it in the browser
  lb shot <deck> <out.jpg> <columns> <tile width> <specs>    pictures of exact moments
  lb gate <deck> [--quick]     all checks, must end with 0 FAIL
  lb film <deck> <out.mp4> [--only 2:3]
  lb pack <deck> [--out <folder>] [--no-film]    the delivery folder
  lb transcribe <recording> [--out <folder>] [--lang he]     on this computer, nothing is uploaded
  lb demo                      open a finished example deck
  lb where                     folders and versions
  lb doctor                    test everything with real slides
  lb setup [--no-voice]        repair or complete the installation
  lb update                    the newest version from GitHub
  lb uninstall                 show what to delete`;
if (cmd === 'new') { if (!a[0] || a[0].startsWith('--')) { console.error('lb new <name>'); process.exit(1); } exit(await mjs(path.join(E, 'new.mjs'), a)); }
else if (cmd === 'build') exit(await mjs(tool('build.mjs'), a.length ? a : ['.']));
else if (cmd === 'open') { const d = path.resolve(a[0] || '.'), r = await mjs(tool('build.mjs'), [d]); if (!r.code) open(path.join(d, 'dist/Show.html')); exit(r); }
else if (cmd === 'transcribe') { if (!hasVoice()) { console.error('speech to text is not installed yet (1.6 GB). run: lb setup'); process.exit(1); } await py(path.join(E, 'transcribe.py')); }
else if (['shot', 'gate', 'film', 'pack'].includes(cmd)) { if (!a.length) a.push('.'); await py(tool(cmd + '.py')); }
else if (cmd === 'demo') {
  const d = path.join(root(), '_demo');
  if (!fs.existsSync(d)) { const r = await mjs(path.join(E, 'new.mjs'), ['_demo']); if (r.code) exit(r); fs.rmSync(path.join(d, 'src'), { recursive: true }); fs.cpSync(path.join(SKILL, 'examples/one-prompt/src'), path.join(d, 'src'), { recursive: true }); }
  const r = await mjs(path.join(d, 'engine/tools/build.mjs'), [d]); if (r.code) exit(r); const f = path.join(d, 'dist/Show.html'); if (!a.includes('--no-open')) open(f); console.log(slash(f) + '\nF full screen, N notes, arrows to move');
}
else if (cmd === 'where') console.log(JSON.stringify({ version: VERSION, skill: slash(SKILL), decks: slash(root()), tools: slash(HOME), profile: slash(PROFILE), profileExists: fs.existsSync(PROFILE), voice: hasVoice(), node: process.version }, null, 2));
else if (cmd === 'setup') exit(await mjs(path.join(SKILL, 'setup/setup.mjs'), a));
else if (cmd === 'update') {
  const raw = `https://raw.githubusercontent.com/ofeklevy11/less-boring/${process.env.LESS_BORING_REF || 'main'}/install.${WIN ? 'ps1' : 'sh'}`, r = await fetch(raw).catch(() => ({})); if (!r.ok) { console.error('could not reach GitHub, nothing was changed'); process.exit(1); }
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lb-')), path.basename(raw)), x = hasVoice() ? a : ['--no-voice', ...a]; fs.writeFileSync(f, await r.text());
  exit(WIN ? await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', f, ...x]) : await run('sh', [f, ...x]));
}
else if (cmd === 'uninstall') console.log(`Delete these folders to remove everything. Your decks stay in ${root()}\n  ${[HOME, path.join(os.homedir(), '.claude/skills/less-boring'), path.join(os.homedir(), '.agents/skills/less-boring')].filter(d => fs.existsSync(d)).join('\n  ')}`);
else if (cmd === 'doctor') {
  process.env.LESS_BORING_FAST = '1';
  let bad = 0; const line = (ok, t, x = '') => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${t}${x ? ': ' + x : ''}`); }, last = r => (r.out || '').trim().split(/\r?\n/).slice(-3).join(' | ').slice(0, 400), q = { quiet: true };
  line(fs.existsSync(path.join(root(), 'node_modules/three')), '3D engine'); line(fs.existsSync(PY), 'Python'); line(!quiet(FF, ['-version']).status, 'ffmpeg');
  const name = '_doctor-' + process.pid, d = path.join(root(), name);
  try {
    let r = await run(process.execPath, [path.join(E, 'new.mjs'), name], q); line(!r.code, 'new deck', r.code ? last(r) : '');
    fs.copyFileSync(path.join(SKILL, 'examples/runnable/bridge.js'), path.join(d, 'src/scenes/02-bridge.js')); fs.writeFileSync(path.join(d, 'src/scenes/index.js'), "import start from './01-start.js';\nimport bridge from './02-bridge.js';\nimport end from './99-end.js';\nexport default [start, bridge, end];\n");
    r = await run(process.execPath, [path.join(E, 'build.mjs'), d], q); line(!r.code, 'build', last(r));
    r = await run(PY, ['-X', 'utf8', path.join(E, 'selftest.py'), d], q);
    if (r.code === 3) console.log('NOTE a Zoom meeting is live, so the drawing test was skipped. later: lb doctor');
    else { const L = r.out.split(/\r?\n/).filter(x => /^(OK|FAIL|NOTE)/.test(x)); for (const l of L) { console.log(l); if (l.startsWith('FAIL')) bad++; } if (r.code && !L.some(l => l.startsWith('FAIL'))) line(false, 'drawing', last(r)); }
  } catch (e) { line(false, 'test deck', e.message); } finally { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
  if (hasVoice()) { const r = await run(PY, ['-X', 'utf8', path.join(E, 'transcribe.py'), '--check'], q); if (r.code !== 3) line(!r.code, 'speech to text', last(r)); } else console.log('NOTE speech to text is not installed. add it: lb setup');
  if (bad && process.platform === 'linux') console.log('NOTE on Linux the browser may need system libraries: sudo npx playwright install-deps chromium'); console.log(bad ? `${bad} problems. repair: lb setup` : 'everything works'); process.exit(bad ? 1 : 0);
}
else { console.log(HELP); process.exit(cmd === 'help' || cmd === '--help' ? 0 : 1); }
