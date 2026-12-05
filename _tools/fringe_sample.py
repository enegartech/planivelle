"""Sample the outermost opaque pixels of a few stickers."""
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")


def sample(path, label):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    alpha = a[:, :, 3]
    # outermost opaque ring: alpha>40 and a neighbor is transparent
    opaque = alpha > 40
    from scipy import ndimage as ndi

    edge = opaque & ~ndi.binary_erosion(opaque, iterations=1)
    cols = a[edge][:, :3]
    print(label, im.size, "edge px", int(edge.sum()), "mean rgb", cols.mean(axis=0).round(1) if len(cols) else None)
    # also a 3px-in ring
    inner = ndi.binary_erosion(opaque, iterations=4) 
    ring = opaque & ~inner & ~edge
    # just the pixels 2-4 in
    band = ndi.binary_erosion(opaque, iterations=3) & ~ndi.binary_erosion(opaque, iterations=5)
    cols2 = a[band][:, :3]
    print("  inner band mean", cols2.mean(axis=0).round(1) if len(cols2) else None, "n", int(band.sum()))


sample(root / "assets/icons/Pastel Green Kawaii Icon Sticker Sheet.png", "green icons")
sample(root / "assets/animals/teddy bear/Mint Green Teddy Bear Collection.png", "green bears")
sample(root / "assets/icons/green/laptop.webp", "laptop webp")
sample(root / "assets/animals/bear/green/pose-1.webp", "bear pose1")
sample(root / "assets/icons/green/bell.webp", "bell webp")
