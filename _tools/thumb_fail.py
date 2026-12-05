from pathlib import Path
from PIL import Image

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
out = root / "_tools" / "previews" / "cutcheck"
files = [
    root / "assets/icons/Luxury Black-and-Gold Icon Sticker Sheet.png",
    root / "assets/animals/fox/Chibi Red Fox Sticker Collection.png",
    root / "assets/animals/teddy bear/Six Pastel Blue Chibi Teddy Bears.png",
]
for p in files:
    im = Image.open(p)
    im.thumbnail((900, 700))
    im.convert("RGB").save(out / ("fail_" + p.stem[:36] + ".jpg"), quality=85)
    print("saved", p.name, im.size)
