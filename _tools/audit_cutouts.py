"""Report sticker images whose subject touches the canvas edge."""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\assets")


def analyze(p: Path):
    im = Image.open(p).convert("RGBA")
    alpha = np.array(im)[:, :, 3]
    h, w = alpha.shape
    ys, xs = np.nonzero(alpha > 16)
    if len(xs) == 0:
        return "EMPTY"
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    touch = []
    if x0 <= 1:
        touch.append("L")
    if y0 <= 1:
        touch.append("T")
    if x1 >= w - 2:
        touch.append("R")
    if y1 >= h - 2:
        touch.append("B")
    semi = int(((alpha > 8) & (alpha < 200)).sum())
    return {
        "size": (w, h),
        "pad": (x0, y0, w - 1 - x1, h - 1 - y1),
        "touch": "".join(touch) or "-",
        "semi": semi,
    }


def preview(name: str):
    im = Image.open(ROOT / name).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 0, 180, 255))
    out = Image.alpha_composite(bg, im).convert("RGB")
    dest = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\previews\cutcheck")
    dest.mkdir(parents=True, exist_ok=True)
    safe = name.replace("/", "__").replace("\\", "__")
    out.save(dest / (safe + ".jpg"), quality=90)
    print("saved", safe)


def main():
    names = [
        "icons/green/bell.webp",
        "icons/green/laptop.webp",
        "icons/pink/bell.webp",
        "animals/bear/green/pose-1.webp",
    ]
    for name in names:
        print(name, analyze(ROOT / name))
        preview(name)


if __name__ == "__main__":
    main()
