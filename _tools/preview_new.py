from pathlib import Path
from PIL import Image

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\reextracted")
out = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\previews\cutcheck")
files = [
    "icons/green/laptop.webp",
    "icons/green/bell.webp",
    "icons/black/laptop.webp",
    "icons/black/bell.webp",
    "animals/bear/green/pose-1.webp",
    "animals/fox/red/pose-1.webp",
    "animals/dragon/green/pose-1.webp",
    "animals/panda/blue/pose-1.webp",
]
for name in files:
    im = Image.open(root / name).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 0, 180, 255))
    Image.alpha_composite(bg, im).convert("RGB").save(out / ("final_" + name.replace("/", "_") + ".jpg"), quality=88)
    print(name, im.size)
