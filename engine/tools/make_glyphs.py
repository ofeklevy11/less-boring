# One time tool: Rubik ExtraBold outlines -> src/glyphs.json, so words can be real solid objects. Rubik is OFL licensed.
import json, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
here = pathlib.Path(__file__).resolve().parent.parent
fonts = pathlib.Path(sys.argv[1])  # node_modules/@fontsource-variable/rubik/files
out = {}
for f, chars in [('hebrew', [chr(c) for c in range(0x5D0, 0x5EB)] + ['\u20aa']), ('latin', [chr(c) for c in range(0x20, 0x7F)] + list('“”‘’•×°€'))]:
    font = instantiateVariableFont(TTFont(fonts / f'rubik-{f}-wght-normal.woff2'), {'wght': 750})
    cmap, gs, upm = font.getBestCmap(), font.getGlyphSet(), font['head'].unitsPerEm
    for ch in chars:
        if ord(ch) in cmap and ch not in out:
            pen = SVGPathPen(gs, lambda v: str(round(v))); g = gs[cmap[ord(ch)]]; g.draw(pen); out[ch] = [round(g.width / upm, 4), pen.getCommands()]
(here / 'src/glyphs.json').write_text(json.dumps({'upm': upm, 'g': out}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8'); print(len(out), 'glyphs', upm)
