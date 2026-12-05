from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

p = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\assets\animals\teddy bear\Mint Green Teddy Bear Collection.png")
im = Image.open(p).convert("RGBA")
a = np.array(im)
h, w = a.shape[:2]
labeled, n = ndi.label(a[:, :, 3] > 24)
counts = np.bincount(labeled.ravel())
big = [(int(counts[i]), i) for i in range(1, n + 1) if counts[i] > 2000]
big.sort(reverse=True)
print("size", w, h, "components", n, "big", len(big))
for area, i in big[:12]:
    ys, xs = np.nonzero(labeled == i)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    touch = []
    if x0 <= 1: touch.append("L")
    if y0 <= 1: touch.append("T")
    if x1 >= w - 2: touch.append("R")
    if y1 >= h - 2: touch.append("B")
    print(f"  area {area} bbox {x0},{y0} {x1},{y1} touch {touch or '-'}")
