# Craft: how a scene is built, and how it is judged

`examples/runnable/bridge.js` is a complete scene on this kit. Read it first: a hero built of many small parts, a hinge with weight, chain, dust, two presses, text, a cursor. Then the exact options of any function are one command away, every export carries its defaults and a comment:
```bash
grep -nE "^export|const \{" engine/src/props.js | cut -c1-400     # also kit.js, worlds.js, fx.js, letters.js, brands.js
```

## The contract
```js
import { THREE, camera, studio, text, seg, lerp, E, ... } from '@kit';   // everything comes from here
import photo from '../assets/photo.jpg';                                  // files in src/assets are packed into the HTML
export default {
  id: 'scale', hero: 'kitchen scale',             // hero: one object name, unique in the deck. the gate checks
  title: 'כמה זה שוקל', section: 'שם הפרק',        // for the overview and the notes window
  enter: { dur: 1.3, mode: 'in' },                // how we arrive: 'in' | 'out' | 'iris' | 'fade'. wait: seconds to hold the first beat
  beats: [ { dur: 4, say: 'מה הוא אומר', see: 'מה קורה על המסך', points: ['תזכורת'] } ],   // one per press. auto: true starts by itself
  prompts: [ { title: 'שם', text: '...' } ],      // optional, key K during a live demo
  make({ G, root }) {
    const S = new THREE.Scene(), cam = camera(30);
    // build everything once here
    return { S, cam, root, post: { ... }, gate: () => projBox(cam, screenMesh), update(s) { /* pose everything from s */ } };
  },
};
```
- `s = { t, b, beat, hold }`. `s.t` is seconds in the scene, for idle life only. `s.b[0]`, `s.b[1]` are seconds inside each press, 0 before it, clamped at `dur` after it. `s.hold` counts from the end of a press and starts again at every press, so a motion that must run on across presses (a wheel, a sea, a flag) uses `s.t`, and a motion that begins inside a press and never stops uses `s.b[1] + (s.beat === 1 ? s.hold : 0)` only on the last press.
- **The picture is a pure function of `s`.** No accumulating, no physics steps, no `Math.random` in `update` (use `rnd(i)`). That is why back, jump, film and the gate work.
- `gate()` returns the rectangle `[x, y, w, h]` in % that the next or previous scene lives in during an `in` or `out` transition. `projBox(cam, mesh, 0)` of a screen, window or sign.
- `post`: `bloom` .3 to .6, `thr` 1.25 (what may glow), `exp` 1, `vig` .2, `sat`, `con`, `ao` 1, `aoR` .3 to .6, `dof` 0 to 1 with `focus` (distance) and `dofMax`, `fade`. The object is live: change it in `update` for a rack focus or a light change.
- Units are metres. A person is 1.75, a desk .74 high. Real scale makes light, shadow and focus look right.

## Text over the world
`text(root, cls, lines, style)` returns `{ show(x, step), el }`. Each line slides out of its own mask: `H.show(x - .4)` starts at .4 seconds, `a.show(x - 2, .8)` leaves .8 seconds between lines.
- Classes: `h0` 7.4cqw, `h1` 5.4, `h2` 4.3, `p` 2.15, `small` 1.35 (credits only). `c` centres. Body text of a big moment may be larger: `font-size:2.8cqw`.
- Position with `cqw`, both ways: `right:6cqw;top:7cqw`. The frame is 100 by 56.25cqw. Hebrew sits on the right, so the hero sits on the left. Second block at the same `right` plus .1.
- Mixed text: `['רק ', ltr('Claude Code'), ' עושה את זה']`, `bold('מילה')`.
- Text lies on a calm area of the world. Plan it: aim the camera so that the hero ends before the text starts. If contrast fails, change the world (darker sky, wall colour, light angle), not a box behind the text.
- A word can live in the world: `word('די', { size, depth, mat })` gives solid letters (`.letters`, each with `.home`), `lines3d([...])`, `speech('...')`, `signpost(...)`.
- Drop old lines when a new press needs the place: `a.el.style.opacity = 1 - seg(y, 0, .3)`.

## Worlds (`worlds.js`): each sets background, environment and key light
| World | For | Notes |
|---|---|---|
| `studio(G,S,{color,k,dir})` | one product like hero | the colour is the slide's mood. Choose strong colours |
| `stage(G,S,{to})` | quote, reveal | dark. The spot aims at `to`, put the hero there |
| `room(G,S,{wall,floor,night})` | home, office, workshop | light falls through a window |
| `sky` + `daylight` | everything outside | same `top` and `low` in both. `sun:[x,y,z]` draws a disc, `stars` for night |
| `dunes`, `water` (`.tick(t)`), `cloud`, `city`, `floorPlane`, `backdrop(photo)` | parts of an outside world | mix them: harbour, roof at night, desert road |

Build other worlds from these parts. Three depths in every wide picture: something near the lens (soft), the hero, and something far that explains the place.

## Parts
- Materials: `clay(color)`, `wood`, `fabric`, `brushed`, `metal`, `gloss` (toys, paint), `glass`, `screenMat(tex)`, `glow(color, k)` for lamps, `mat`. Neighbouring surfaces get different roughness.
- Solids: `box(w,h,d,m,x,y,z,r)` with soft edges, `cyl`, `ball`, `ringOf`, `lathe(points)` for anything turned, `tube(points, r)` for cables and rails, `extrude(shapeOf(points), depth, m)`, `slab` and `face` for rounded screens, `arrow` for a solid cursor.
- `tex(w, h, (x, w, h) => draw)` is a canvas for screens, papers and signs. Draw them like a real designer: big type, real alignment, one accent, never grey placeholder bars. `t.redraw(f)` repaints, cheap only for small canvases and only when something changed. `picture(url)` for photos and screenshots.
- Props (`props.js`): desk, officeChair, monitor, laptop, keyboard, mouse, mug, books, plant, deskLamp, wallClock, calendar, folder, paper, frame, easel, person, robot, crate, parcel, gift, door, safe, padlock, keyProp, balance, hourglass, gear, conveyor, truck, serverRack, bulb, trophy, magnifier, envelope, megaphone, target, dart, flag, signpost, trafficLight, microphone, filmCamera, stamp, ladder, coin, coins, dominoes, rocket, tree, rock, cactus, palm, speech, chain, phone. Moving ones have a method with a pose from 0 to 1 (`.open(k)`, `.tilt(k)`, `.fall(k)`, `.flow(k)`) or time (`.sway(t)`).
- Brands (`brands.js`): `appTile('meta')`, `logo3d('google')`, `logoTex`, `brandImage` inside a screen. Built in: meta, googleads, google, tiktok, whatsapp, instagram, facebook, claude, openai (also for ChatGPT and Codex). Others come from `simple-icons`: `import { siSlack } from 'simple-icons'; appTile(siSlack)`. A brand that is not there: ask for its logo file, never redraw it from memory.
- Effects: `dust(...).at(sec, pos)`, `burst(...).at(sec, pos)`, `motes(...).tick(t)`, `beam(...)`, `swarm('מילה', { geo })` for thousands of solid pieces that become a word.
- Signature slides: `opening({ how: 'shatter' | 'fall' | 'peel', ... })`, `question({ look: 'gloss' | 'neon' | 'metal', ... })`, `ending({ word, photo, qr, ... })`. Their options are written above each one in `signature.js`. For your own opening use the same parts: `dullTex()` draws the dull slide (`.paint({ title, sub, items, n })`) and `fill(cam, w)` is the distance at which a 16:9 board `w` wide fills the frame exactly. Keep its rule: dull for a moment, then his words break it. A second question slide in the same deck uses another look and colour.

## Movement
- Name the seconds: `const HIT = 3.1`. Every reaction uses the same number: dust, shake, sound of a word appearing, the camera.
- Weight: a fall is `f * f` and not `E.io`. Heavy things start slowly, land once hard, and bounce a little: `drop(x, a, b, h)`, or `Math.sin(seg(x, HIT, HIT + .35) * Math.PI) * small`. Add `shake(x, HIT, .06)` to the camera position and target.
- Anticipation before action (a small move the other way), overlap after it (things that hang, swing or roll arrive later). Many objects start one after another: `seg(x, a + i * .05, b + i * .05)`.
- Tension is time: let the thing almost fall, wait .5 seconds, then fall.
- The camera always breathes (`Math.sin(t * .2) * .1`) and has one motivated move per press, eased with `E.io`. `cam.go([x,y,z], [target])`.
- Something small lives when nothing happens: steam, leaves, water, a blinking light. The speaker may stand on one slide for three minutes.
- Cursors: `pointer(root, 'hero' | 'agent').set(xPercent, yPercent, opacity, press(x, at))`, positions from `path(x, [[sec, x, y], ...])` or `proj(cam, x, y, z)`, so that the tip really touches the thing. `selection(root, 'label')` draws the editing box with handles.
- A press is usually 3 to 8 seconds long and readable after 1.5. The end pose must be a good still, because it stays while he talks.

## Transitions
`in`: the new scene is already alive inside the `gate()` of the old one and grows to full frame. Best when the old scene ends on a screen, window, sign or box. `out`: the reverse, the old scene shrinks into the `gate()` of the new one. `iris` and `fade` need no gate. Always look at three moments of each: `exit:<id>:.25 exit:<id>:.5 exit:<id>:.75`.

## Traps that were paid for
- Metals look brown or black in a coloured studio, since they mirror it. Use `room`, daylight or a neutral studio, or raise `env`, or choose `gloss`.
- A single big box reads as a box. Brick, plank, panel, bevel, screws and seams make it a wall, a bridge, a machine.
- Text over a bright sky or a white wall fails in a hall. Use a darker sky, or dark text on a light world.
- A dark scene on a projector turns grey. Keep the hero bright and the key light strong, even at night.
- White haze over everything means bloom is too strong or `thr` too low.
- `near` stays at .3. A smaller value brings striped shadows on floors.
- `castShadow` on glass, sky, sprites and ghosts is off. Small things far away do not need shadows.
- Speed: repeated things are `THREE.InstancedMesh`. No big canvas repaint and no vertex loop per frame. One or two shadow lights. Build once, only move in `update`.
- Reused `THREE.Vector3` inside `update`, no new geometry or material there.
- Hebrew inside `tex()` is already right to left and aligned right, so `x.fillText('...', X, Y)` starts at X and grows to the left. An English word or code line alone needs `x.direction = 'ltr'; x.textAlign = 'left'`, then set both back. A line that mixes both keeps the Hebrew direction and starts with a Hebrew word. Always zoom into every painted text once.
- A solid word on the hero (a sign on a roof) is the first thing the frame edge or the hero itself cuts. Look at its top and its feet.
- `document`, listeners, timers and `requestAnimationFrame` are never used in a scene.

## The art director's checklist (step 5)
Look at each final frame at 1280 and answer in writing, with what you see and not with what you planned.
1. Cover the text. Is the idea still there?
2. Is there one hero, large, at least a third of the frame, with a clear outline against the background?
3. Do things stand on something? Contact shadows, no floating, no cutting through each other.
4. Does it look made of a material, or of default plastic? Is there a detail that rewards a second look?
5. Is there a light direction, a bright side and a dark side? Is the palette chosen and strong, or beige and grey?
6. Near, middle and far?
7. Is text far from the hero, large, calm behind it, and inside safe edges? Any word cut by an object or under the cursor?
8. Is any side empty by accident? Is anything cropped by accident?
9. In `flow`, does every press change the picture a lot? Can the moment of impact be seen?
10. Are screens, papers and signs in the world designed, readable and true, and marked as example when they are?
11. Next to its neighbours and the gold sheet: another place, light, height and distance? Would he be proud to stand in front of it?

A "no" is a fix, not a remark. The usual cures, in this order: bigger hero, better camera, stronger colour and light, more parts and seams in the hero, a foreground, less text.
