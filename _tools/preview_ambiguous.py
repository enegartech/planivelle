from PIL import Image
from pathlib import Path

ROOT = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
OUT = ROOT / "_tools" / "previews" / "ambiguous"
OUT.mkdir(parents=True, exist_ok=True)

files = [
    "bunny/Six Pastel Bunny Sticker Poses.png",
    "bunny/Six Cheerful Pastel Bunny Stickers.png",
    "bunny/Six Kawaii Black Bunny Stickers.png",
    "puppy/Kawaii Red-and-White Puppy Sticker Sheet.png",
    "puppy/Kawaii Black-and-White Puppy Sticker Set.png",
    "kitten/Orange-and-White Kawaii Kitten Sticker Set.png",
    "kitten/Red-and-White Kawaii Kitten Sticker Sheet.png",
    "panda/Kawaii Baby Panda Sticker Sheet.png",
    "fox/Six Kawaii Fox Pup Sticker Poses.png",
    "fox/Chibi Red Fox Sticker Collection.png",
    "dragon/Cute Black and Purple Dragon Sticker Sheet.png",
    "dragon/Six Adorable Lavender-Spined Baby Dragons.png",
    "dragon/Pastel Baby Dragon Sticker Sheet.png",
    "hamster/Kawaii Hamster Pose Collection.png",
    "hamster/Six Cheerful Kawaii Hamster Stickers.png",
    "hamster/Six Cute Hamster Sticker Poses.png",
    "hamster/Kawaii Red Hamster Sticker Sheet.png",
    "turtle/Six Glossy Heart-Shell Turtle Stickers.png",
    "chameleon/Six Kawaii Black Chameleon Stickers.png",
]

# also find panda duplicate with special space
panda_dir = ROOT / "assets/animals/panda"
for p in panda_dir.glob("Kawaii Baby Panda*"):
    rel = f"panda/{p.name}"
    if rel not in files:
        files.append(rel)

for rel in files:
    p = ROOT / "assets/animals" / rel
    if not p.exists():
        print("MISSING", rel)
        continue
    im = Image.open(p).convert("RGBA")
    bg = Image.new("RGBA", im.size, (240, 240, 245, 255))
    composed = Image.alpha_composite(bg, im).convert("RGB")
    composed = composed.resize((768, 512), Image.Resampling.LANCZOS)
    safe = "".join(c if c.isalnum() else "_" for c in rel)[:80]
    composed.save(OUT / f"{safe}.jpg", "JPEG", quality=85)
    print("wrote", safe)
