"""Re-cut sticker sheets without slicing icons that cross a grid line.

Cores are the solid pixels. Soft edges and nearby sparkles are kept by
assigning them to the nearest core, so a neighbor's fringe is not swallowed
and a laptop keyboard that crosses a cell line stays with the laptop.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")

ICON_SHEETS = {
    "black": "Luxury Black-and-Gold Icon Sticker Sheet.png",
    "white": "Glossy White, Gold & Green Icon Set.png",
    "blue": "Pastel Blue Kawaii Icon Grid.png",
    "green": "Pastel Green Kawaii Icon Sticker Sheet.png",
    "red": "Glossy Red and Gold Love Icon Sticker Sheet.png",
    "pink": "Glossy Pink Kawaii Icon Collection.png",
    "orange": "Glossy Peach Kawaii Icon Sticker Sheet.png",
    "yellow": "Buttery Yellow Kawaii Icon Collection.png",
    "purple": "Lavender Kawaii Sticker Icon Collection.png",
}
ICON_ROLES = [
    "tulip", "calendar", "envelope", "moon", "sun",
    "heart", "hourglass", "checklist", "coffee", "books",
    "laptop", "camera", "chart", "bell", "folder",
    "pencil", "notepad", "plant", "target", "gift",
]
FOLDER_TO_ID = {
    "bunny": "bunny",
    "puppy": "puppy",
    "kitten": "kitten",
    "penguin": "penguin",
    "panda": "panda",
    "fox": "fox",
    "parrot": "parrot",
    "chameleon": "chameleon",
    "dragon": "dragon",
    "turtle": "turtle",
    "hamster": "hamster",
    "teddy bear": "bear",
}
COLOR_RULES = [
    ("black", "black"), ("monochrome", "black"),
    ("white", "white"), ("pearl", "white"), ("snowy", "white"), ("fluffy white", "white"),
    ("pastel blue", "blue"), ("blue", "blue"),
    ("mint", "green"), ("green", "green"),
    ("scarlet", "red"), ("ruby", "red"), ("red", "red"),
    ("pink", "pink"),
    ("peachy", "orange"), ("peach", "orange"), ("orange", "orange"),
    ("golden", "yellow"), ("sunny", "yellow"), ("yellow", "yellow"), ("buttery", "yellow"),
    ("lavender", "purple"), ("purple", "purple"),
]
AMBIGUOUS = {
    "Six Cheerful Pastel Bunny Stickers.png": "red",
    "Six Pastel Bunny Sticker Poses.png": "pink",
    "Cute Black and Purple Dragon Sticker Sheet.png": "black",
    "Pastel Baby Dragon Sticker Sheet.png": "blue",
    "Six Adorable Lavender-Spined Baby Dragons.png": "white",
    "Six Kawaii Fox Pup Sticker Poses.png": "black",
    "Kawaii Hamster Pose Collection.png": "black",
    "Six Cheerful Kawaii Hamster Stickers.png": "yellow",
    "Six Cute Hamster Sticker Poses.png": "pink",
    "Kawaii Baby Panda Sticker Sheet.png": "black",
    "Kawaii Baby Panda Sticker Sheet\u00a0.png": "black",
    "Six Glossy Heart-Shell Turtle Stickers.png": "red",
    "Kawaii Red-and-White Puppy Sticker Sheet.png": "red",
    "Red-and-White Kawaii Kitten Sticker Sheet.png": "red",
    "Orange-and-White Kawaii Kitten Sticker Set.png": "orange",
}


def color_for(name: str):
    if name in AMBIGUOUS:
        return AMBIGUOUS[name]
    low = name.lower()
    for needle, color in COLOR_RULES:
        if needle in low:
            return color
    return None


def split_sheet(im: Image.Image, rows: int, cols: int, max_dist: int = 36):
    """Split a sticker sheet into a rows×cols grid without cutting a sticker on the line."""
    arr = np.array(im.convert("RGBA"))
    alpha = arr[:, :, 3]
    h, w = alpha.shape
    cell_w, cell_h = w / cols, h / rows
    mask = alpha > 40
    labeled = None
    buckets = None
    for _ in range(48):
        labeled, n = ndi.label(mask)
        counts = np.bincount(labeled.ravel())
        found = {(r, c): [] for r in range(rows) for c in range(cols)}
        for i in range(1, n + 1):
            if counts[i] < 80:
                continue
            ys, xs = np.nonzero(labeled == i)
            c = min(cols - 1, max(0, int(xs.mean() / cell_w)))
            r = min(rows - 1, max(0, int(ys.mean() / cell_h)))
            found[(r, c)].append(i)
        if all(found[key] for key in found):
            buckets = found
            break
        nxt = ndi.binary_erosion(mask)
        if int(nxt.sum()) < rows * cols * 30:
            break
        mask = nxt
    if buckets is None or labeled is None:
        return None
    markers = np.zeros((h, w), np.int32)
    slot = {}
    next_id = 1
    for key, ids in buckets.items():
        slot[key] = next_id
        for i in ids:
            markers[labeled == i] = next_id
        next_id += 1
    dist, (iy, ix) = ndi.distance_transform_edt(markers == 0, return_indices=True)
    nearest = markers[iy, ix]
    keep = ((alpha > 10) & (dist <= max_dist) & (nearest > 0)) | (markers > 0)
    labels = np.where(keep, nearest, 0)
    crops = []
    for r in range(rows):
        for c in range(cols):
            i = slot[(r, c)]
            ys, xs = np.nonzero(labels == i)
            if len(xs) == 0:
                return None
            x0, x1 = int(xs.min()), int(xs.max())
            y0, y1 = int(ys.min()), int(ys.max())
            pad = 4
            x0p, y0p = max(0, x0 - pad), max(0, y0 - pad)
            x1p, y1p = min(w, x1 + pad + 1), min(h, y1 + pad + 1)
            crop_arr = arr[y0p:y1p, x0p:x1p].copy()
            crop_labels = labels[y0p:y1p, x0p:x1p]
            crop_arr[:, :, 3] = np.where(crop_labels == i, crop_arr[:, :, 3], 0)
            crops.append(Image.fromarray(crop_arr))
    return crops


def order_by_grid(crops, centers, expect):
    cols = 5 if expect == 20 else 3
    rows = expect // cols
    ys = sorted(c[1] for c in centers)
    # split into `rows` bands using the largest row-1 gaps
    gaps = sorted(((ys[i + 1] - ys[i], i) for i in range(len(ys) - 1)), reverse=True)
    cuts = sorted(g[1] for g in gaps[: rows - 1])
    bands = []
    start = 0
    for cut in cuts:
        bands.append(ys[start : cut + 1])
        start = cut + 1
    bands.append(ys[start:])
    if any(len(b) != cols for b in bands):
        return None
    ordered = []
    for band in bands:
        lo, hi = min(band) - 1, max(band) + 1
        row = sorted((c for c in centers if lo <= c[1] <= hi), key=lambda c: c[0])
        if len(row) != cols:
            return None
        ordered.extend(row)
    return [crops[c[2]] for c in ordered]


def fit_square(im: Image.Image, size: int, margin: float = 0.08) -> Image.Image:
    arr = np.array(im)
    alpha = arr[:, :, 3]
    ys, xs = np.nonzero(alpha > 12)
    if len(xs) == 0:
        return Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    trimmed = im.crop((x0, y0, x1, y1))
    inner = int(size * (1 - margin * 2))
    w, h = trimmed.size
    scale = min(inner / w, inner / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    resized = trimmed.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return canvas


def split_by_seeds(im: Image.Image, rows: int, cols: int):
    """Last resort when two stickers overlap: grow from each body center through the pixels."""
    arr = np.array(im.convert("RGBA"))
    alpha = arr[:, :, 3]
    h, w = alpha.shape
    cell_w, cell_h = w / cols, h / rows
    thick = ndi.distance_transform_edt(alpha > 80)
    markers = np.zeros((h, w), np.int32)
    slot = 1
    for r in range(rows):
        for c in range(cols):
            y0, y1 = int(r * cell_h), int((r + 1) * cell_h)
            x0, x1 = int(c * cell_w), int((c + 1) * cell_w)
            region = thick[y0:y1, x0:x1]
            if region.max() < 2:
                return None
            ly, lx = np.unravel_index(int(region.argmax()), region.shape)
            markers[y0 + int(ly), x0 + int(lx)] = slot
            slot += 1
    mask = alpha > 12
    current = markers.copy()
    foot = np.ones((3, 3), dtype=bool)
    for _ in range(max(h, w)):
        expanded = ndi.grey_dilation(current, footprint=foot)
        fill = (current == 0) & mask & (expanded > 0)
        if not bool(fill.any()):
            break
        current = current.copy()
        current[fill] = expanded[fill]
    crops = []
    i = 1
    for _r in range(rows):
        for _c in range(cols):
            ys, xs = np.nonzero(current == i)
            if len(xs) == 0:
                return None
            x0, x1 = int(xs.min()), int(xs.max())
            y0, y1 = int(ys.min()), int(ys.max())
            crop_arr = arr[y0:y1 + 1, x0:x1 + 1].copy()
            sub = current[y0:y1 + 1, x0:x1 + 1]
            crop_arr[:, :, 3] = np.where(sub == i, crop_arr[:, :, 3], 0)
            crops.append(Image.fromarray(crop_arr))
            i += 1
    return crops


def save_webp(im: Image.Image, dest: Path, size: int):
    dest.parent.mkdir(parents=True, exist_ok=True)
    fit_square(im, size).save(dest, "WEBP", quality=90, method=4)


def write_all(dest_root: Path):
    failed = []
    for color, fname in ICON_SHEETS.items():
        src = ROOT / "assets" / "icons" / fname
        crops = split_sheet(Image.open(src), 4, 5, max_dist=56)
        if not crops:
            failed.append(f"icons/{color}")
            print("FAIL icons", color)
            continue
        for role, crop in zip(ICON_ROLES, crops):
            save_webp(crop, dest_root / "icons" / color / f"{role}.webp", 256)
        print("OK icons", color, flush=True)
    for folder, char_id in FOLDER_TO_ID.items():
        seen = {}
        for sheet in sorted((ROOT / "assets" / "animals" / folder).glob("*.png")):
            color = color_for(sheet.name)
            if not color or color in seen:
                continue
            opened = Image.open(sheet)
            crops = split_sheet(opened, 2, 3, max_dist=8)
            if not crops:
                crops = split_by_seeds(opened, 2, 3)
            if not crops:
                failed.append(f"{char_id}/{color} {sheet.name}")
                print("FAIL", char_id, color, sheet.name)
                continue
            for i, crop in enumerate(crops, 1):
                save_webp(crop, dest_root / "animals" / char_id / color / f"pose-{i}.webp", 360)
            seen[color] = sheet.name
            print("OK", char_id, color, flush=True)
    print("FAILED", len(failed))
    for item in failed:
        print(" -", item)


def preview():
    out = ROOT / "_tools" / "previews" / "cutcheck"
    sheet = Image.open(ROOT / "assets" / "icons" / ICON_SHEETS["green"])
    crops = split_sheet(sheet, 4, 5, max_dist=56)
    print("green icons", None if crops is None else len(crops))
    if crops:
        sheet_img = Image.new("RGB", (5 * 128, 4 * 128), (255, 0, 180))
        for i, crop in enumerate(crops):
            fitted = fit_square(crop, 256)
            thumb = fitted.resize((120, 120), Image.Resampling.LANCZOS)
            bg = Image.new("RGBA", thumb.size, (255, 0, 180, 255))
            thumb = Image.alpha_composite(bg, thumb).convert("RGB")
            sheet_img.paste(thumb, ((i % 5) * 128 + 4, (i // 5) * 128 + 4))
            if ICON_ROLES[i] in ("laptop", "bell"):
                bg2 = Image.new("RGBA", fitted.size, (255, 0, 180, 255))
                Image.alpha_composite(bg2, fitted).convert("RGB").save(out / f"new_{ICON_ROLES[i]}.jpg", quality=90)
        sheet_img.save(out / "new_icon_grid.jpg", quality=90)
        print(" wrote icon grid")
    bear = Image.open(ROOT / "assets" / "animals" / "teddy bear" / "Mint Green Teddy Bear Collection.png")
    poses = split_sheet(bear, 2, 3, max_dist=22)
    print("green bears", None if poses is None else len(poses))
    if poses:
        fitted = fit_square(poses[0], 360)
        bg = Image.new("RGBA", fitted.size, (255, 0, 180, 255))
        Image.alpha_composite(bg, fitted).convert("RGB").save(out / "new_bear1.jpg", quality=90)
        print(" wrote bear1")


def explain(path: Path, expect: int):
    im = Image.open(path)
    arr = np.array(im.convert("RGBA"))
    alpha = arr[:, :, 3]
    h, w = alpha.shape
    print("\n", path.name, im.size)
    for thresh in (210, 180, 150, 120, 90, 60, 36, 20):
        labeled, _n = ndi.label(alpha > thresh)
        counts = np.bincount(labeled.ravel())
        counts[0] = 0
        order = np.argsort(counts)[::-1]
        areas = [int(counts[i]) for i in order[:expect + 2]]
        print(f"  t{thresh} next {areas}")


if __name__ == "__main__":
    write_all(ROOT / "_tools" / "reextracted")
