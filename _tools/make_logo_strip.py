"""Create a strip of all logos for color mapping."""
from PIL import Image
from pathlib import Path

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
out = root / "_tools" / "previews"
logos = sorted((root / "assets/Logo").glob("*.png"))
cell = 180
strip = Image.new("RGBA", (cell * len(logos), cell + 40), (245, 245, 250, 255))
for i, p in enumerate(logos):
    im = Image.open(p).convert("RGBA").resize((cell - 20, cell - 20), Image.Resampling.LANCZOS)
    strip.paste(im, (i * cell + 10, 10), im)
strip.convert("RGB").save(out / "all_logos_strip.jpg", "JPEG", quality=90)
print("logos:", [p.name for p in logos])

# All bunny sheets strip (downscaled)
sheets = sorted((root / "assets/animals/bunny").glob("*.png"))
cell2 = 320
h = 220
strip2 = Image.new("RGB", (cell2 * 3, h * 3), (245, 245, 250))
for i, p in enumerate(sheets):
    im = Image.open(p).convert("RGBA")
    bg = Image.new("RGBA", im.size, (245, 245, 250, 255))
    composed = Image.alpha_composite(bg, im).convert("RGB")
    composed = composed.resize((cell2 - 10, h - 10), Image.Resampling.LANCZOS)
    r, c = divmod(i, 3)
    strip2.paste(composed, (c * cell2 + 5, r * h + 5))
strip2.save(out / "all_bunny_sheets.jpg", "JPEG", quality=85)
print("bunny sheets:", [p.name for p in sheets])
