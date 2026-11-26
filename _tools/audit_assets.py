from PIL import Image
from pathlib import Path

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")

print("=== LOGOS ===")
for p in sorted((root / "assets/Logo").glob("*.png")):
    im = Image.open(p)
    im2 = im.convert("RGBA")
    corners = [
        im2.getpixel((0, 0)),
        im2.getpixel((im2.width - 1, 0)),
        im2.getpixel((0, im2.height - 1)),
        im2.getpixel((im2.width - 1, im2.height - 1)),
    ]
    print(f"{p.name}: {im.size} mode={im.mode} corner_alpha={[c[3] for c in corners]}")

print("\n=== ICONS ===")
for p in sorted((root / "assets/icons").glob("*.png")):
    im = Image.open(p)
    print(f"{p.name}: {im.size} mode={im.mode}")

print("\n=== EXISTING WEBP (bunny) ===")
for p in sorted((root / "planivelle/assets/animals/bunny").glob("*.webp")):
    im = Image.open(p)
    print(f"{p.name}: {im.size} mode={im.mode}")

print("\n=== BUNNY SOURCE SHEETS ===")
for p in sorted((root / "assets/animals/bunny").glob("*.png")):
    im = Image.open(p)
    print(f"{p.name}: {im.size} mode={im.mode}")

print("\n=== BRAND LOGO ===")
for p in (root / "planivelle/assets/brand").glob("*"):
    im = Image.open(p)
    print(f"{p.name}: {im.size} mode={im.mode}")

print("\n=== ALL ANIMALS SHEET COUNTS ===")
for d in sorted((root / "assets/animals").iterdir()):
    if d.is_dir():
        sheets = list(d.glob("*.png"))
        sizes = {Image.open(p).size for p in sheets}
        print(f"{d.name}: {len(sheets)} sheets, sizes={sizes}")
