// node <engine>/tools/build.mjs [deck folder] [--dev]  ->  <deck>/dist/Show.html, one file, no network
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), deck = path.resolve(args[0] || '.'), engine = path.resolve(import.meta.dirname, '..');
const mods = [path.join(deck, 'node_modules'), path.join(deck, '../node_modules'), path.join(engine, 'node_modules')].find(d => fs.existsSync(path.join(d, 'three')));
if (!mods) { console.error('three is missing. run: node "' + path.join(import.meta.dirname, 'new.mjs') + '" --setup'); process.exit(1); }
const esbuild = createRequire(mods + '/x.js')('esbuild'), src = path.join(engine, 'src'), res = { '@deck': path.join(deck, 'src/deck.js'), '@scenes': path.join(deck, 'src/scenes/index.js'), '@kit': path.join(src, 'index.js') };
const r = await esbuild.build({ entryPoints: [path.join(src, 'player.js')], bundle: true, write: false, minify: !process.argv.includes('--dev'), format: 'iife', target: 'es2022', nodePaths: [mods], legalComments: 'none', charset: 'utf8', logLevel: 'error',
  loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.jpeg': 'dataurl', '.webp': 'dataurl', '.svg': 'text' }, plugins: [{ name: 'deck', setup(b) { b.onResolve({ filter: /^@(deck|scenes|kit)$/ }, a => ({ path: res[a.path] })); } }] }).catch(() => process.exit(1));
const F = (pkg, file, fam) => `@font-face{font-family:${fam};font-weight:300 900;font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(mods, '@fontsource-variable', pkg, 'files', file)).toString('base64')}) format('woff2');unicode-range:${file.includes('hebrew') ? 'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F' : 'U+0000-00FF,U+2000-200B,U+2011-206F,U+20AC,U+2122,U+2190-2193,U+2212'}}`;
const own = path.join(deck, 'src/deck.css'), css = ['heebo', 'rubik'].flatMap(p => ['hebrew', 'latin'].map(s => F(p, `${p}-${s}-wght-normal.woff2`, p[0].toUpperCase() + p.slice(1)))).join('') + fs.readFileSync(path.join(src, 'style.css'), 'utf8') + (fs.existsSync(own) ? fs.readFileSync(own, 'utf8') : '');
const th = path.join(deck, 'thumbs.json'), thumbs = fs.existsSync(th) ? fs.readFileSync(th, 'utf8') : '[]', title = (fs.readFileSync(res['@deck'], 'utf8').match(/title:\s*(['"`])(.*?)\1/) || [, , 'Deck'])[2];
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
for (const [k, v] of [['/*TITLE*/', title], ['/*CSS*/', css], ['/*THUMBS*/', thumbs], ['/*JS*/', r.outputFiles[0].text.replace(/<\/script/g, '<\\/script')]]) html = html.split(k).join(v);
fs.mkdirSync(path.join(deck, 'dist'), { recursive: true }); fs.writeFileSync(path.join(deck, 'dist/Show.html'), html); console.log('dist/Show.html', (html.length / 1e6).toFixed(2) + ' MB');
