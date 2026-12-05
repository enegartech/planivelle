from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

p = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\assets\animals\teddy bear\Mint Green Teddy Bear Collection.png")
im = Image.open(p).convert("RGBA")
a = np.array(im)
h, w = a.shape[:2]
mask = a[:, :, 3] > 200
labeled, n = ndi.label(mask)
counts = np.bincount(labeled.ravel())
big = [(int(counts[i]), i) for i in range(1, n + 1) if counts[i] > 20000]
big.sort(reverse=True)
print("big", len(big))
out = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\previews\cutcheck")
for rank, (area, i) in enumerate(big[:6], start=1):
    ys, xs = np.nonzero(labeled == i)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    touch = []
    if x0 <= 2: touch.append("L")
    if y0 <= 2: touch.append("T")
    if x1 >= w - 3: touch.append("R")
    if y1 >= h - 3: touch.append("B")
    print(rank, "area", area, "bbox", x0, y0, x1, y1, "touch", touch or "-")
    pad = 8
    crop = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad + 1), min(h, y1 + pad + 1)))
    # keep only this component's pixels (using the high-alpha mask expanded a little)
    crop.thumbnail((280, 280))
    bg = Image.new("RGBA", crop.size, (255, 0, 180, 255))
    Image.alpha_composite(bg, crop).convert("RGB").save(out / f"bear_fix_{rank}.jpg", quality=90)
