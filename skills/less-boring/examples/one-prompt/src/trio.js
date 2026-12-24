// The thread of the deck: a red circle, a blue square and a yellow triangle are "the animation". Paper, cards, cargo, sails, flowers.
import { THREE, mesh, gloss, extrude, shapeOf, rbox } from '@kit';
export const RED = '#ff4a33', BLUE = '#2f50ff', YEL = '#ffc21a', TRIO = [RED, BLUE, YEL], INK = '#13274b', CREAM = '#fff4dc';
const TRI = [[0, .6], [-.62, -.46], [.62, -.46]];
export function solids(size = 1, m = TRIO.map(c => gloss(c))) { // [ball, cube, prism], about `size` wide, centred, front +z
  const p = extrude(shapeOf(TRI.map(([a, b]) => [a * size * .86, b * size * .86])), size * .56, m[2], size * .06);
  return [mesh(new THREE.SphereGeometry(size * .5, 48, 32), m[0]), mesh(rbox(size * .86, size * .86, size * .86, size * .09), m[1]), p];
}
export function flat(x, i, px, py, s, rot = 0, sy = 1, fill = true) { // the same three on a canvas, centre px,py, width s
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(2 - sy, sy); x.beginPath();
  if (i === 0) x.arc(0, 0, s * .5, 0, 7); else if (i === 1) x.rect(-s * .43, -s * .43, s * .86, s * .86); else { TRI.forEach(([a, b], k) => k ? x.lineTo(a * s * .86, -b * s * .86) : x.moveTo(a * s * .86, -b * s * .86)); x.closePath(); }
  x.lineJoin = 'round'; if (fill) { x.fillStyle = TRIO[i]; x.fill(); } else x.stroke(); x.restore();
}
export const hop = (p, d = 1) => p > 0 && p < d ? 4 * (p / d) * (1 - p / d) : 0; // height of a jump, 0 to 1 to 0
