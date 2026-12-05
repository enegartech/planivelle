from pathlib import Path
import numpy as np
from PIL import Image

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\reextracted")
bad = []
count = 0
for p in root.rglob("*.webp"):
    count += 1
    im = Image.open(p).convert("RGBA")
    a = np.array(im)[:, :, 3]
    h, w = a.shape
    ys, xs = np.nonzero(a > 16)
    if len(xs) == 0:
        bad.append((str(p.relative_to(root)), "empty"))
        continue
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    if x0 <= 1 or y0 <= 1 or x1 >= w - 2 or y1 >= h - 2:
        bad.append((str(p.relative_to(root)), (x0, y0, w - 1 - x1, h - 1 - y1)))
print("files", count, "touching", len(bad))
for item in bad[:40]:
    print(item)
