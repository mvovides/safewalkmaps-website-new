"""Builds src/assets/fonts/wordmark.woff2: Inter at weight 800, cut down to the
letters in "SafeWalkMaps".

The logo's wordmark is live text in Inter, while the site itself is set in Red Hat.
Shipping the whole family for twelve letters would cost every visitor 48 KB; this
file is about 2 KB. Run it again only if the wordmark changes.

    pip install fonttools brotli
    npm pack inter-ui@4.1.1 && tar xzf inter-ui-4.1.1.tgz
    python scripts/subset-wordmark.py package/variable/InterVariable.woff2

The source has to be the full Inter: the subsets on Google Fonts and @fontsource leave
out cv11, the single-storey "a" the logo is drawn with. (SIL OFL 1.1; the
licence is next to the output).
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUTPUT = Path(__file__).resolve().parent.parent / "src/assets/fonts/wordmark.woff2"

font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": 800, "opsz": 14})
options = subset.Options()
# cv11 is the single-storey "a".
options.layout_features = ["kern", "cv11"]
options.flavor = "woff2"
subsetter = subset.Subsetter(options)
subsetter.populate(text="SafeWalkMaps")
subsetter.subset(font)
font.flavor = "woff2"
font.save(OUTPUT)
print(f"{OUTPUT.name}: {OUTPUT.stat().st_size} bytes")
