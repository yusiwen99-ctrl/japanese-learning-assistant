#!/usr/bin/env python3
"""Render the canonical 512x512 SVG into complete, square PWA PNG icons.

Pass the SVG's full 512x512 viewBox directly to CairoSVG and set only output
dimensions. Never use cover/thumbnail/crop/resize-to-fill.
"""
from pathlib import Path
import cairosvg
from PIL import Image
import io

ROOT = Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "icons" / "favicon.svg").read_bytes()
SIZES = {"icon-192.png": 192, "icon-512.png": 512, "apple-touch-icon.png": 180}
EXPECTED_CENTER = (24, 24, 24)  # #181818

for filename, size in SIZES.items():
    png = cairosvg.svg2png(bytestring=SOURCE, output_width=size, output_height=size)
    image = Image.open(io.BytesIO(png)).convert("RGB")
    if image.size != (size, size):
        raise RuntimeError(f"{filename}: unexpected dimensions {image.size}")
    center = image.getpixel((size // 2, size // 2))
    if center != EXPECTED_CENTER:
        raise RuntimeError(f"{filename}: center pixel {center} != #181818")
    image.save(ROOT / "icons" / filename, format="PNG", optimize=True)
    with Image.open(ROOT / "icons" / filename) as check:
        check.load()
        assert check.size == (size, size)
        assert check.convert("RGB").getpixel((size // 2, size // 2)) == EXPECTED_CENTER
    print(f"PASS {filename}: {size}x{size}; center={center} (#181818)")
