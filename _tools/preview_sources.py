from pathlib import Path
from PIL import Image

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
out = root / "_tools" / "previews" / "cutcheck"
out.mkdir(parents=True, exist_ok=True)
files = [
    root / "assets" / "icons" / "Pastel Green Kawaii Icon Sticker Sheet.png",
    root / "assets" / "animals" / "teddy bear" / "Mint Green Teddy Bear Collection.png",
]
for p in files:
    im = Image.open(p)
    print(p.name, im.size, im.mode)
    im.thumbnail((900, 900))
    im.convert("RGB").save(out / (p.stem[:40] + ".jpg"), quality=85)
    print("saved", p.stem[:40])
