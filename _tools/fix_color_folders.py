"""Extract the white-bodied dragon sheet into dragon/white."""
from pathlib import Path

from PIL import Image

from process_phase1_assets import fit_square, six_crops

ROOT = Path(r"D:\EnegarTech\Portfolio\VibeCoding\Planivelle")
src = ROOT / "assets" / "animals" / "dragon" / "Six Adorable Lavender-Spined Baby Dragons.png"
dest = ROOT / "planivelle" / "assets" / "animals" / "dragon" / "white"
dest.mkdir(parents=True, exist_ok=True)
crops = six_crops(Image.open(src).convert("RGBA"))
if not crops or len(crops) != 6:
    raise SystemExit(f"extract failed: {None if not crops else len(crops)}")
for i, crop in enumerate(crops, 1):
    fit_square(crop, 360).save(dest / f"pose-{i}.webp", "WEBP", quality=90, method=4)
    print("wrote", dest / f"pose-{i}.webp")
