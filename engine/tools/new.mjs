// node new.mjs <deck-name> [--root <folder>]   a new deck folder with its own copy of the engine, so old decks keep building
// node new.mjs --setup [--root <folder>]       installs three, esbuild and the fonts once, shared by every deck under the root
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const a = process.argv.slice(2), ri = a.indexOf('--root'), root = path.resolve(ri >= 0 ? a[ri + 1] : process.env.LESS_BORING_ROOT || path.join(os.homedir(), 'less-boring-decks')), engine = path.resolve(import.meta.dirname, '..'), name = a.find((x, i) => !x.startsWith('--') && i !== ri + 1 || (ri < 0 && !x.startsWith('--')));
fs.mkdirSync(root, { recursive: true });
if (!fs.existsSync(path.join(root, 'node_modules/three'))) {
  for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(engine, f), path.join(root, f));
  const r = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: root, shell: true, windowsHide: true, encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } console.log('installed in', root);
}
if (!name) process.exit(0);
const deck = path.join(root, name); if (fs.existsSync(deck)) { console.error('already there, nothing was changed:', deck); process.exit(1); }
fs.cpSync(path.join(engine, 'template'), deck, { recursive: true });
for (const d of ['src', 'tools']) fs.cpSync(path.join(engine, d), path.join(deck, 'engine', d), { recursive: true, filter: f => !f.includes('__pycache__') });
fs.mkdirSync(path.join(deck, 'src/assets'), { recursive: true }); console.log(deck.replaceAll('\\', '/'));
