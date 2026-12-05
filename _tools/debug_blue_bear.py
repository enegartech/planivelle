from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

p = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\assets\animals\teddy bear\Six Pastel Blue Chibi Teddy Bears.png")
im = Image.open(p).convert("RGBA")
arr = np.array(im)
alpha = arr[:, :, 3]
h, w = alpha.shape
rows, cols = 2, 3
cell_w, cell_h = w / cols, h / rows
mask = alpha > 80
dist = ndi.distance_transform_edt(mask)
seeds = []
for r in range(rows):
    for c in range(cols):
        y0, y1 = int(r * cell_h), int((r + 1) * cell_h)
        x0, x1 = int(c * cell_w), int((c + 1) * cell_w)
        region = dist[y0:y1, x0:x1]
        if region.max() < 2:
            print("empty cell", r, c)
            continue
        ly, lx = np.unravel_index(region.argmax(), region.shape)
        seeds.append((y0 + int(ly), x0 + int(lx)))
        print("seed", r, c, seeds[-1], "thick", region.max())

markers = np.zeros((h, w), np.int32)
for i, (y, x) in enumerate(seeds, start=1):
    markers[y, x] = i
mask = alpha > 12
current = markers.copy()
foot = np.ones((3, 3), dtype=bool)
for _ in range(max(h, w)):
    expanded = ndi.grey_dilation(current, footprint=foot)
    fill = (current == 0) & mask & (expanded > 0)
    if not fill.any():
        break
    current = current.copy()
    current[fill] = expanded[fill]
labels = current
out = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\previews\cutcheck")
for i in range(1, len(seeds) + 1):
    ys, xs = np.nonzero(labels == i)
    crop = arr[ys.min():ys.max()+1, xs.min():xs.max()+1].copy()
    sub = labels[ys.min():ys.max()+1, xs.min():xs.max()+1]
    crop[:, :, 3] = np.where(sub == i, crop[:, :, 3], 0)
    pic = Image.fromarray(crop)
    pic.thumbnail((240, 240))
    bg = Image.new("RGBA", pic.size, (255, 0, 180, 255))
    Image.alpha_composite(bg, pic).convert("RGB").save(out / f"bluebear_{i}.jpg", quality=90)
print("saved", len(seeds))
