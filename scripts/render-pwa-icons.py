#!/usr/bin/env python3
"""Render the full canonical SVG at 4x, then downsample with LANCZOS."""
from pathlib import Path
from io import BytesIO
import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SVG = (ROOT / "icons" / "favicon.svg").read_bytes()
SUPERSAMPLE = 2048
SIZES = {"apple-touch-icon.png": 180, "icon-192.png": 192, "icon-512.png": 512}
EXPECTED_CENTER = (24, 24, 24)  # #181818

# Rasterize the entire 512x512 SVG viewBox to a 2048x2048 square canvas.
hi_res_png = cairosvg.svg2png(bytestring=SVG, output_width=SUPERSAMPLE, output_height=SUPERSAMPLE)
with Image.open(BytesIO(hi_res_png)) as rendered:
    high_res = rendered.convert("RGB")
assert high_res.size == (SUPERSAMPLE, SUPERSAMPLE)

for filename, size in SIZES.items():
    # LANCZOS produces coverage-weighted edge pixels instead of jagged hard edges.
    output = high_res.resize((size, size), resample=Image.Resampling.LANCZOS)
    center = output.getpixel((size // 2, size // 2))
    if center != EXPECTED_CENTER:
        raise RuntimeError(f"{filename}: center pixel {center} != #181818")
    # Ensure antialiasing is present: edge pixels must include blended RGB values.
    colors = output.getcolors(maxcolors=size * size)
    if not colors or len(colors) <= 4:
        raise RuntimeError(f"{filename}: expected antialiased edge colors, found {0 if colors is None else len(colors)} colors")
    output.save(ROOT / "icons" / filename, format="PNG", optimize=True)
    with Image.open(ROOT / "icons" / filename) as check:
        check.load()
        assert check.size == (size, size)
        assert check.convert("RGB").getpixel((size // 2, size // 2)) == EXPECTED_CENTER
    print(f"PASS {filename}: {size}x{size}; center={center} (#181818); colors={len(colors)}")
