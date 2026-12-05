from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

p = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\assets\icons\Pastel Green Kawaii Icon Sticker Sheet.png")
im = Image.open(p).convert("RGBA")
a = np.array(im)
labeled, n = ndi.label(a[:, :, 3] > 24)
counts = np.bincount(labeled.ravel())
big = [(int(counts[i]), i) for i in range(1, n + 1) if counts[i] > 400]
big.sort(reverse=True)
print("components", n, "big", len(big))
for area, i in big[:25]:
    ys, xs = np.nonzero(labeled == i)
    print(f"  id {i} area {area} bbox {xs.min()},{ys.min()} {xs.max()},{ys.max()} size {xs.max()-xs.min()}x{ys.max()-ys.min()}")
