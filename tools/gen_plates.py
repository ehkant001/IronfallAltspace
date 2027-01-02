#!/usr/bin/env python3
"""Generate crisp 1024x256 dark-slate sign/button plates (DejaVu Sans Bold, >=48 px).
Usage: python3 tools/gen_plates.py  -> Assets/Ironfall/Textures/plates/*.png"""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "Assets", "Ironfall", "Textures", "plates")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W, H = 1024, 256
SLATE = (26, 31, 40)
PLATES = {
    "plate_bay_striker":  (["BAY 01  STRIKER"], (28, 214, 255)),
    "plate_bay_vanguard": (["BAY 02  VANGUARD"], (46, 230, 196)),
    "plate_bay_colossus": (["BAY 03  COLOSSUS"], (255, 90, 38)),
    "plate_btn_board":    (["1. BOARD MECH"], (28, 214, 255)),
    "plate_btn_weapons":  (["2. TEST WEAPONS"], (255, 184, 46)),
    "plate_btn_launch":   (["3. LAUNCH", "3-WAVE KAIJU BREACH"], (255, 90, 38)),
}

def fit(draw, lines, max_w, max_h):
    for size in range(116, 47, -2):
        f = ImageFont.truetype(FONT, size)
        ws = [draw.textlength(t, font=f) for t in lines]
        lh = int(size * 1.18)
        if max(ws) <= max_w and lh * len(lines) <= max_h:
            return f, lh
    return ImageFont.truetype(FONT, 48), 56

def make(name, lines, accent):
    img = Image.new("RGB", (W, H), SLATE)
    d = ImageDraw.Draw(img)
    for y in range(H):  # subtle vertical gradient
        k = int(10 * (1 - y / H))
        d.line([(0, y), (W, y)], fill=(SLATE[0] + k, SLATE[1] + k, SLATE[2] + k + 2))
    d.rectangle([0, 0, W - 1, H - 1], outline=accent, width=8)
    d.rectangle([20, 20, W - 21, H - 21], outline=tuple(int(c * 0.35) for c in accent), width=2)
    f, lh = fit(d, lines, W - 120, H - 70)
    total = lh * len(lines)
    y = (H - total) // 2
    for t in lines:
        w = d.textlength(t, font=f)
        d.text(((W - w) / 2, y), t, font=f, fill=(245, 250, 255))
        y += lh
    assert f.size >= 48, (name, f.size)
    img.save(os.path.join(OUT, name + ".png"), optimize=True)
    print(name, f.size)

os.makedirs(OUT, exist_ok=True)
for n, (l, a) in PLATES.items():
    make(n, l, a)

# 16:9 world card / og image
card = Image.new("RGB", (1280, 720), (10, 14, 22))
d = ImageDraw.Draw(card)
for y in range(720):
    d.line([(0, y), (1280, y)], fill=(10 + y // 40, 14 + y // 30, 22 + y // 18))
d.rectangle([40, 40, 1239, 679], outline=(28, 214, 255), width=6)
big = ImageFont.truetype(FONT, 128); mid = ImageFont.truetype(FONT, 48)
for t, f, y, c in [("IRONFALL ARENA", big, 230, (245, 250, 255)),
                   ("STRIKER  ·  VANGUARD  ·  COLOSSUS", mid, 400, (28, 214, 255)),
                   ("3-WAVE KAIJU BREACH", mid, 470, (255, 90, 38))]:
    d.text(((1280 - d.textlength(t, font=f)) / 2, y), t, font=f, fill=c)
webroot = os.path.join(os.path.dirname(__file__), "..", "Assets", "WebRoot")
card.save(os.path.join(webroot, "world-card-16x9.png"), optimize=True)
card.save(os.path.join(webroot, "wip-cover.png"), optimize=True)
