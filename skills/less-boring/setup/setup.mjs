// Installs or repairs everything the skill needs. Started by install.sh, install.ps1 or `lb setup`. Safe to run again: what is ready is skipped.
//   --no-voice          leave out the speech model (about 1.6 GB, only needed to turn recordings into text)
//   --only claude|codex install the skill for one agent only      --root <folder>   where decks are saved
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { WIN, SKILL, VERSION, HOME, at, PY, FF, VOICE, config, saveConfig, root, run, quiet, slash, hasVoice } from './lib.mjs';
const A = process.argv.slice(2), opt = k => A.includes(k) ? A[A.indexOf(k) + 1] : null, T0 = Date.now(), bad = [], LOG = at('install.log');
fs.mkdirSync(at('bin'), { recursive: true }); fs.writeFileSync(LOG, `less-boring ${VERSION} ${new Date().toISOString()} ${process.platform} ${process.arch}\n`);
const log = d => fs.appendFileSync(LOG, d), say = t => { console.log(t); log(t + '\n'); };
const UV_V = '0.14.0', UV = { // pinned file and its sha256
  'win32-x64': ['x86_64-pc-windows-msvc.zip', '4599e5fcab7f4eb1c1524c2ead0a95f825971b5d32015cdc22477193b4b7e27f'], 'win32-arm64': ['aarch64-pc-windows-msvc.zip', '8499027486706f43a068b484e8ff22cc2eafe84d9207da46de848832544ff404'],
  'darwin-x64': ['x86_64-apple-darwin.tar.gz', '07fdb9ee2c47f75a690aa112499a47795d16f4d4c6003e1fb039d129a7f75f45'], 'darwin-arm64': ['aarch64-apple-darwin.tar.gz', '9f29a3f22aff771cb5695eb5e3f77e359177e6d09ea0278b0aa3928ec6b63fb1'],
  'linux-x64': ['x86_64-unknown-linux-gnu.tar.gz', '5ef099434875a9c9178db4c6d058b829f9b0619aaf9258ee38dec848acc216b9'], 'linux-arm64': ['aarch64-unknown-linux-gnu.tar.gz', '8c02faed8eca1fba99194a9ee56c4795ff78d894bb28559cc2898257d7a88fef'],
}[`${process.platform}-${process.arch}`];
const wait = ms => new Promise(z => setTimeout(z, ms));
const must = async (cmd, args, o = {}) => { let r; for (let i = 0; i < 3; i++) { r = await run(cmd, args, { quiet: true, log, ...o }); if (!r.code) return r.out; if (i < 2) { say('      it did not work, trying again'); await wait(4000); } } throw new Error(r.out.trim().split('\n').slice(-6).join('\n')); };
const total = A.includes('--no-voice') ? 6 : 7; let n = 0;
async function step(name, ready, work, optional) {
  n++; const t = Date.now(); if (await ready()) { say(`[${n}/${total}] ${name}: ready`); return; }
  say(`[${n}/${total}] ${name} ...`);
  try { await work(); say(`      done in ${Math.round((Date.now() - t) / 1000)}s`); }
  catch (e) { bad.push(name); say(`      FAILED: ${e.message}`); if (!optional) { say(`\nSTOPPED. The rest was not installed. Fix the problem above and run the same command again, it continues from here. Log: ${LOG}`); process.exit(1); } }
}
const stamp = (k, v) => ({ is: () => config().ready?.[k] === v, set: () => saveConfig({ ready: { ...config().ready, [k]: v } }) }), hash = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 16);
if (opt('--root')) saveConfig({ root: path.resolve(opt('--root')) });
say(`less-boring ${VERSION}. Everything goes into ${HOME}, no admin rights needed.`);
if (process.platform === 'darwin' && parseInt(os.release()) < 23) { say('STOPPED, nothing was installed: this needs macOS 14 or newer. Update the Mac and run the same command again.'); process.exit(1); } // release 23 is macOS 14

// 1. the skill itself, for every agent that lives on this computer
const only = opt('--only'), H = os.homedir(), has = c => !quiet(WIN ? 'where.exe' : 'which', [c]).status, to = [];
const codex = fs.existsSync(path.join(H, '.codex')) || has('codex'), claude = fs.existsSync(path.join(H, '.claude')) || has('claude');
if (only !== 'codex' && (only || claude || !codex)) to.push(path.join(process.env.CLAUDE_CONFIG_DIR || path.join(H, '.claude'), 'skills', 'less-boring'));
if (only !== 'claude' && (only || codex)) to.push(path.join(H, '.agents', 'skills', 'less-boring'));
const junk = /__pycache__|[\\/]\.git([\\/]|$)/, real = p => { try { return fs.realpathSync(p); } catch { return ''; } };
const tree = d => fs.existsSync(d) ? fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.join(e.parentPath, e.name)).filter(f => !junk.test(f)).map(f => slash(path.relative(d, f))).sort() : [];
const print = d => tree(d).map(f => f + hash(path.join(d, f))).join('|'), mine = print(SKILL), stale = () => to.filter(d => real(d) !== real(SKILL) && print(d) !== mine);
await step('the skill', () => !stale().length, async () => {
  for (const d of stale()) {
    if (tree(d).length) { const b = at('backup', `${new Date().toISOString().slice(0, 19).replace(/\D/g, '')}-${d.includes('.agents') ? 'codex' : 'claude'}`); fs.cpSync(d, b, { recursive: true, dereference: true }); say(`      the version that was there is saved in ${b}`); }
    fs.rmSync(d, { recursive: true, force: true }); fs.cpSync(SKILL, d, { recursive: true, filter: f => !junk.test(f) }); say(`      ${d}`);
  }
});
const app = to[0], q = s => `"${s}"`; // the lb command: one door to every tool
fs.writeFileSync(at('bin', 'lb'), `#!/bin/sh\nexec ${q(slash(process.execPath))} ${q(slash(path.join(app, 'cli.mjs')))} "$@"\n`); fs.chmodSync(at('bin', 'lb'), 0o755);
if (WIN) fs.writeFileSync(at('bin', 'lb.cmd'), `@echo off\r\nchcp 65001 >nul\r\n${q(process.execPath)} ${q(path.join(app, 'cli.mjs'))} %*\r\n`);

// 2. three.js, esbuild and the fonts, shared by all decks
const npm = stamp('npm', hash(path.join(SKILL, 'engine/package-lock.json')) + root());
await step('3D engine and fonts', () => npm.is() && ['three', 'esbuild'].every(x => fs.existsSync(path.join(root(), 'node_modules', x))), async () => {
  fs.mkdirSync(root(), { recursive: true }); for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(SKILL, 'engine', f), path.join(root(), f));
  await must('npm ci --no-audit --no-fund', [], { cwd: root(), shell: true }); npm.set();
});

// 3. a private Python with the picture tools
const core = path.join(SKILL, 'setup/core.lock'), py = stamp('core', hash(core)), uv = at('bin', WIN ? 'uv.exe' : 'uv'), uvEnv = { UV_PYTHON_INSTALL_DIR: at('python-base'), UV_CACHE_DIR: at('cache'), UV_NO_CONFIG: '1', VIRTUAL_ENV: at('python') };
const pip = f => must(uv, ['pip', 'install', '--python', PY, '--only-binary', ':all:', '--require-hashes', '-r', f], { env: uvEnv });
await step('Python tools', () => py.is() && fs.existsSync(PY), async () => {
  if (!UV) throw new Error(`no Python build for ${process.platform} ${process.arch}`);
  if (!quiet(uv, ['--version']).stdout?.includes(UV_V)) {
    const f = at('cache', 'uv-' + UV[0]), d = at('cache', 'uv'); fs.mkdirSync(d, { recursive: true }); let b;
    for (let i = 0; !b; i++) try { const r = await fetch(`https://github.com/astral-sh/uv/releases/download/${UV_V}/uv-${UV[0]}`); if (!r.ok) throw new Error('answer ' + r.status); b = Buffer.from(await r.arrayBuffer()); } catch (e) { if (i > 1) throw new Error('could not download uv from github.com: ' + (e.cause?.message || e.message)); await wait(3000); }
    if (crypto.createHash('sha256').update(b).digest('hex') !== UV[1]) throw new Error('the uv download is damaged, run the command again');
    fs.writeFileSync(f, b); await must(WIN ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\tar.exe') : 'tar', ['-xf', f, '-C', d]);
    const x = fs.readdirSync(d, { recursive: true }).find(e => path.basename(e) === path.basename(uv)); fs.copyFileSync(path.join(d, x), uv); fs.chmodSync(uv, 0o755);
  }
  await must(uv, ['venv', '--python', '3.12', '--managed-python', '--clear', at('python')], { env: uvEnv }); saveConfig({ ready: { ...config().ready, voice: '' } }); await pip(core); py.set();
});

// 4. the browser that takes the pictures and runs the checks
const br = stamp('browser', fs.readFileSync(core, 'utf8').match(/^playwright==(\S+)/m)[1]);
await step('test browser', () => br.is() && fs.existsSync(at('browsers')), async () => {
  const deps = process.platform === 'linux' && process.getuid?.() === 0; await must(PY, ['-m', 'playwright', 'install', '--only-shell', ...(deps ? ['--with-deps'] : []), 'chromium']); br.set();
});

// 5. ffmpeg, for the preview film and for reading recordings
await step('video tool (ffmpeg)', () => fs.existsSync(FF) && !quiet(FF, ['-version']).status, async () => {
  const f = (await must(PY, ['-c', 'import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())'])).trim().split(/\r?\n/).pop(); fs.copyFileSync(f, FF); fs.chmodSync(FF, 0o755); if (quiet(FF, ['-version']).status) throw new Error('ffmpeg does not start');
});

// 6. speech to text. it runs on this computer, so the model has to be here
if (!A.includes('--no-voice')) {
  const vl = path.join(SKILL, 'setup/voice.lock'), vs = stamp('voice', hash(vl) + VOICE.rev.slice(0, 8));
  await step('speech to text (1.6 GB, the long one)', () => vs.is() && hasVoice(), async () => {
    await pip(vl);
    const have = !!quiet(PY, ['-c', `from huggingface_hub import try_to_load_from_cache as t; print(isinstance(t('${VOICE.id}','model.bin'), str))`]).stdout?.includes('True'); // already used on this computer
    if (!have) await must(PY, ['-c', `from huggingface_hub import snapshot_download as s; import sys; s('${VOICE.id}', revision='${VOICE.rev}', local_dir=sys.argv[1])`, VOICE.dir]);
    saveConfig({ voiceCached: have }); vs.set();
  }, true);
}
fs.rmSync(at('cache'), { recursive: true, force: true }); saveConfig({ version: VERSION, app });

// 7. proof: a real deck is built, drawn, checked and filmed
await step('test: build and draw real 3D slides', () => false, async () => { const r = await run(process.execPath, [path.join(app, 'cli.mjs'), 'doctor'], { quiet: true, log: d => { log(d); process.stdout.write(String(d).replace(/^(?=.)/gm, '      ')); } }); if (r.code) throw new Error('see the lines above'); }, true);
say(bad.length ? `\nNOT COMPLETE: ${bad.join(', ')}. Run the same command again, only what is missing is installed. Log: ${LOG}` : `\nREADY in ${Math.round((Date.now() - T0) / 6e3) / 10} minutes. Open a new chat and write /less-boring and what the talk is about.`);
say(`See a finished example:  "${slash(at('bin', 'lb'))}" demo${WIN ? `   (in PowerShell: & "${at('bin', 'lb.cmd')}" demo)` : ''}`); process.exit(bad.length ? 1 : 0);
