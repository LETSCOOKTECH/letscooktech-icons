"""Regenerate the SVG outlines from the vendored Google Material Symbols fonts."""
import json
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent
for style in ("outlined", "rounded", "sharp"):
    source = ROOT / "site" / "assets" / f"material-{style}"
    codes = dict(row.split() for row in source.with_suffix(".codepoints").read_text().splitlines())
    outlines, paths = {}, {}
    with TTFont(source.with_suffix(".woff2")) as font:
        assert font["head"].unitsPerEm == 960
        cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
        for name, code in codes.items():
            glyph = cmap[int(code, 16)]
            if glyph not in paths:
                pen = SVGPathPen(glyphs, ntos=lambda number: f"{number:.3f}".rstrip("0").rstrip("."))
                glyphs[glyph].draw(pen)
                paths[glyph] = pen.getCommands()
            if not paths[glyph]:
                raise ValueError(f"No vector outline for {style}/{name}")
            outlines[name] = paths[glyph]
    output = ROOT / "vendor" / "google" / f"{style}.json"
    output.write_text(json.dumps(outlines, separators=(",", ":")) + "\n", encoding="utf-8")
