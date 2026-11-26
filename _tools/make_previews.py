"""Create downscaled preview images for visual audit."""
from PIL import Image
from pathlib import Path

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
out = root / "_tools" / "previews"
out.mkdir(parents=True, exist_ok=True)

def save_preview(src: Path, dest: Path, max_side=900):
    im = Image.open(src).convert("RGBA")
    # composite on checker-like light gray so transparency visible
    bg = Image.new("RGBA", im.size, (240, 240, 245, 255))
    composed = Image.alpha_composite(bg, im)
    w, h = composed.size
    scale = min(1.0, max_side / max(w, h))
    if scale < 1:
        composed = composed.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    composed.convert("RGB").save(dest, "JPEG", quality=85)
    print(f"wrote {dest.name} from {src.name} ({im.size})")

# Logos
for p in sorted((root / "assets/Logo").glob("*.png")):
    name = "logo_" + "".join(c if c.isalnum() else "_" for c in p.stem)[:60] + ".jpg"
    save_preview(p, out / name, 512)

# Brand logos
for p in (root / "planivelle/assets/brand").glob("*.png"):
    save_preview(p, out / f"brand_{p.stem}.jpg", 512)

# One bunny sheet + existing poses
bunny_sheets = sorted((root / "assets/animals/bunny").glob("*.png"))
for p in bunny_sheets[:3]:
    name = "bunny_" + "".join(c if c.isalnum() else "_" for c in p.stem)[:50] + ".jpg"
    save_preview(p, out / name, 1000)

# Existing bunny poses
pose_row = Image.new("RGBA", (6 * 160, 160), (245, 245, 250, 255))
for i in range(1, 7):
    p = root / f"planivelle/assets/animals/bunny/pose-{i}.webp"
    im = Image.open(p).convert("RGBA")
    im = im.resize((150, 150), Image.Resampling.LANCZOS)
    pose_row.paste(im, ((i - 1) * 160 + 5, 5), im)
pose_row.convert("RGB").save(out / "bunny_existing_poses.jpg", "JPEG", quality=90)
print("wrote bunny_existing_poses.jpg")

# Icon sheets (first 3)
for p in sorted((root / "assets/icons").glob("*.png"))[:3]:
    name = "icon_" + "".join(c if c.isalnum() else "_" for c in p.stem)[:50] + ".jpg"
    save_preview(p, out / name, 1000)

# Sample other animals - pink/lavender sheets
samples = [
    "kitten/Six Kawaii Pink Kitten Stickers.png",
    "teddy bear/Six Pastel Blue Chibi Teddy Bears.png",
    "panda/Kawaii Pink Panda Sticker Sheet.png",
]
for rel in samples:
    p = root / "assets/animals" / rel
    if p.exists():
        name = "sample_" + "".join(c if c.isalnum() else "_" for c in p.stem)[:50] + ".jpg"
        save_preview(p, out / name, 1000)
