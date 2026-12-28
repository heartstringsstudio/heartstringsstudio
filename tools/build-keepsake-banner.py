"""Rebuild the keepsake builder's fallback banner from the master mark.

    python3 tools/build-keepsake-banner.py <master.png> <fonts-dir>

Writes banner.jpeg (1920x600). <master.png> is heartstrings-mark-MASTER-1254.png
from the studio's Drive (Misc Graphics), never an already-downscaled copy.
<fonts-dir> holds LibreCaslonDisplay.ttf and DMSans-Bold.ttf.

The banner is the keepsake builder's no-song-linked fallback. It keeps its size
and name because keepsake pages already sent to clients hardcode both. The
site's own share cards are drawn by build-share-cards.cjs.

This is a one-off tool, not a build step: the site still serves as plain static
files.
"""
import sys

from PIL import Image, ImageDraw, ImageFont

MASTER   = sys.argv[1] if len(sys.argv) > 1 else 'heartstrings-mark-MASTER-1254.png'
FONT_DIR = sys.argv[2].rstrip('/') if len(sys.argv) > 2 else 'fonts'

CREAM     = (244, 232, 210)
WALNUT    = (119, 72,  38)
WALNUT_D  = (90,  52,  25)
INK_SOFT  = (125, 106, 85)
GRAD      = [(90, 52, 25), (119, 72, 38), (237, 178, 104)]  # --grad stops

WORDMARK = 'Heartstrings Studio'
SUBLINE  = 'LUMBERPORT, WEST VIRGINIA  ·  CUSTOM SONGWRITING'
TAGLINE  = 'Your story deserves a song.'   # the slogan in index.html's JSON-LD

caslon = lambda s: ImageFont.truetype(FONT_DIR + '/LibreCaslonDisplay.ttf', s)
sans   = lambda s: ImageFont.truetype(FONT_DIR + '/DMSans-Bold.ttf', s)


def ground(w, h, glow_y):
    """Cream, with the page's radial warmth bled in from above."""
    img = Image.new('RGB', (w, h), CREAM)
    glow = Image.new('L', (w, h), 0)
    gd = ImageDraw.Draw(glow)
    for i in range(120, 0, -1):
        r = i * 6
        gd.ellipse([w//2 - r, glow_y - r, w//2 + r, glow_y + r], fill=int(20 * (1 - i / 120)))
    img.paste(Image.new('RGB', (w, h), WALNUT), (0, 0), glow)
    return img


def load_mark(width):
    """The mark, trimmed and scaled exactly as the logo.png files are."""
    src = Image.open(MASTER).convert('RGBA')
    bbox = src.getchannel('A').point(lambda v: 255 if v >= 12 else 0).getbbox()
    mark = src.crop(bbox)
    return mark.resize((width, round(mark.height * width / mark.width)), Image.LANCZOS)


def tracked_width(draw, text, font, tracking):
    return sum(draw.textlength(c, font=font) for c in text) + tracking * (len(text) - 1)


def draw_tracked(draw, x, y, text, font, fill, tracking):
    for c in text:
        draw.text((x, y), c, font=font, fill=fill)
        x += draw.textlength(c, font=font) + tracking


def grad_rule(draw, x, y, width, height=2):
    for i in range(width):
        t = i / (width - 1)
        if t < 0.55:
            a, b, u = GRAD[0], GRAD[1], t / 0.55
        else:
            a, b, u = GRAD[1], GRAD[2], (t - 0.55) / 0.45
        draw.rectangle([x + i, y, x + i, y + height],
                       fill=tuple(round(a[k] + (b[k] - a[k]) * u) for k in range(3)))


def build_banner(out='banner.jpeg'):
    W, H = 1920, 600
    banner = ground(W, H, -260)
    draw = ImageDraw.Draw(banner)

    mark = load_mark(352)
    gap = 84

    f_word, f_sub, f_tag = caslon(104), sans(25), caslon(46)
    tracking = 6
    block_w = max(draw.textlength(WORDMARK, font=f_word),
                  tracked_width(draw, SUBLINE, f_sub, tracking),
                  draw.textlength(TAGLINE, font=f_tag))

    x0 = round((W - (mark.width + gap + block_w)) / 2)
    banner.paste(mark, (x0, (H - mark.height) // 2), mark)

    tx = x0 + mark.width + gap
    y = 168
    draw.text((tx, y), WORDMARK, font=f_word, fill=WALNUT_D);        y += 132
    draw_tracked(draw, tx, y, SUBLINE, f_sub, INK_SOFT, tracking);   y += 60
    grad_rule(draw, tx, y, 360);                                     y += 48
    draw.text((tx, y), TAGLINE, font=f_tag, fill=WALNUT)

    banner.save(out, quality=92, optimize=True, progressive=True)
    print('wrote', out, banner.size)


build_banner()
