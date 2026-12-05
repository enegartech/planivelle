from pathlib import Path
from PIL import Image

root = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
out = root / "_tools" / "previews" / "cutcheck"

icons = Image.open(root / "assets" / "icons" / "Pastel Green Kawaii Icon Sticker Sheet.png")
w, h = icons.size
print("icons", w, h)
# 5 x 4 grid
cw, ch = w / 5, h / 4
# laptop is row 2 (0-based), col 0
for name, r, c in (("laptop", 2, 0), ("bell", 2, 3), ("heart", 1, 0), ("plant", 3, 2)):
    box = (int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch))
    cell = icons.crop(box)
    cell.save(out / f"cell_{name}.png")
    print(name, box, cell.size)

bears = Image.open(root / "assets" / "animals" / "teddy bear" / "Mint Green Teddy Bear Collection.png")
bw, bh = bears.size
print("bears", bw, bh)
# 3 x 2
cw, ch = bw / 3, bh / 2
for i, (r, c) in enumerate(((0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2)), start=1):
    box = (int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch))
    cell = bears.crop(box)
    cell.thumbnail((480, 480))
    cell.save(out / f"bear_cell_{i}.png")
    print("bear", i, box)
