"""
Extract six individual poses from animal sticker sheets.
Uses alpha-connected components, sorted top-to-bottom / left-to-right.
Verifies count == 6 before writing.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
SRC = ROOT / "assets" / "animals"
DST = ROOT / "planivelle" / "assets" / "animals"
PREV = ROOT / "_tools" / "previews" / "extract_verify"
PREV.mkdir(parents=True, exist_ok=True)

# Map source folder → app character id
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

# Filename heuristics → theme color. Verified visually where ambiguous.
# Order matters: more specific keywords first.
COLOR_RULES = [
    ("black", "black"),
    ("monochrome", "black"),
    ("white", "white"),
    ("pearl", "white"),
    ("snowy", "white"),
    ("fluffy white", "white"),
    ("pastel blue", "blue"),
    ("blue", "blue"),
    ("mint", "green"),
    ("green", "green"),
    ("scarlet", "red"),
    ("ruby", "red"),
    ("red", "red"),
    ("pink", "pink"),
    ("peachy", "orange"),
    ("peach", "orange"),
    ("orange", "orange"),
    ("golden", "yellow"),
    ("sunny", "yellow"),
    ("yellow", "yellow"),
    ("buttery", "yellow"),
    ("lavender", "purple"),
    ("purple", "purple"),
]

# Known ambiguous / special filenames that heuristics alone may mis-map
FILENAME_COLOR_OVERRIDES = {
    # fox: "Six Kawaii Fox Pup Sticker Poses" — need visual; often natural orange/default
    # panda duplicate sheet
}


def detect_color(filename: str) -> str | None:
    low = filename.lower()
    if filename in FILENAME_COLOR_OVERRIDES:
        return FILENAME_COLOR_OVERRIDES[filename]
    for needle, color in COLOR_RULES:
        if needle in low:
            return color
    return None


def find_components(alpha: np.ndarray, thresh: int = 24, min_area: int = 2500):
    """Union-find connected components on alpha mask."""
    h, w = alpha.shape
    mask = alpha > thresh
    parent = np.arange(h * w, dtype=np.int32)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    idx = np.nonzero(mask)
    if len(idx[0]) == 0:
        return []

    # horizontal + vertical neighbors
    for y, x in zip(*idx):
        i = y * w + x
        if x + 1 < w and mask[y, x + 1]:
            union(i, y * w + (x + 1))
        if y + 1 < h and mask[y + 1, x]:
            union(i, (y + 1) * w + x)

    groups: dict[int, list[tuple[int, int]]] = {}
    for y, x in zip(*idx):
        r = find(y * w + x)
        groups.setdefault(r, []).append((x, y))

    boxes = []
    for pts in groups.values():
        if len(pts) < min_area:
            continue
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        x0, x1 = min(xs), max(xs)
        y0, y1 = min(ys), max(ys)
        bw, bh = x1 - x0 + 1, y1 - y0 + 1
        # reject sheet-wide / tiny noise
        if bw * bh < min_area:
            continue
        if bw > w * 0.85 and bh > h * 0.85:
            continue
        boxes.append((x0, y0, x1, y1, len(pts)))
    return boxes


def extract_six(path: Path, pad: int = 8):
    im = Image.open(path).convert("RGBA")
    arr = np.array(im)
    alpha = arr[:, :, 3]
    boxes = find_components(alpha)
    if len(boxes) < 6:
        # lower threshold / smaller min area retry
        boxes = find_components(alpha, thresh=16, min_area=1200)
    if len(boxes) > 6:
        # keep the 6 largest by area
        boxes = sorted(boxes, key=lambda b: (b[2] - b[0] + 1) * (b[3] - b[1] + 1), reverse=True)[:6]
    if len(boxes) != 6:
        return None, f"found {len(boxes)} components"

    # sort by row then column: cluster into 2 rows by y-center
    centers = [((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b) for b in boxes]
    ys = sorted(c[1] for c in centers)
    # split at largest gap in y
    gaps = [(ys[i + 1] - ys[i], i) for i in range(5)]
    gaps.sort(reverse=True)
    split_i = gaps[0][1]
    row_thresh = (ys[split_i] + ys[split_i + 1]) / 2
    top = [c for c in centers if c[1] <= row_thresh]
    bot = [c for c in centers if c[1] > row_thresh]
    if len(top) != 3 or len(bot) != 3:
        # fallback: sort by y then x in reading order with row tolerance
        centers.sort(key=lambda c: (round(c[1] / 80), c[0]))
        ordered = [c[2] for c in centers]
    else:
        top.sort(key=lambda c: c[0])
        bot.sort(key=lambda c: c[0])
        ordered = [c[2] for c in top + bot]

    crops = []
    w, h = im.size
    for x0, y0, x1, y1, _ in ordered:
        x0 = max(0, x0 - pad)
        y0 = max(0, y0 - pad)
        x1 = min(w - 1, x1 + pad)
        y1 = min(h - 1, y1 + pad)
        crops.append(im.crop((x0, y0, x1 + 1, y1 + 1)))
    return crops, "ok"


def trim_transparent(im: Image.Image, pad: int = 6) -> Image.Image:
    arr = np.array(im)
    a = arr[:, :, 3]
    ys, xs = np.nonzero(a > 16)
    if len(xs) == 0:
        return im
    x0, x1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad + 1)
    y0, y1 = max(0, ys.min() - pad), min(im.height, ys.max() + pad + 1)
    return im.crop((x0, y0, x1, y1))


def fit_square(im: Image.Image, size: int = 360) -> Image.Image:
    im = trim_transparent(im)
    # letterbox into square keeping aspect
    w, h = im.size
    scale = min(size / w, size / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return canvas


def main(verify_only=False):
    try:
        import numpy  # noqa: F401
    except ImportError:
        pass

    inventory = {"animals": {}, "issues": []}
    # First: verify bunny pink vs existing poses
    bunny_pink = SRC / "bunny" / "Six Pastel Bunny Sticker Poses.png"
    # try several pink candidates
    pink_candidates = [
        "Six Pastel Bunny Sticker Poses.png",
        "Peachy Kawaii Bunny Sticker Sheet.png",
        "Six Cheerful Pastel Bunny Stickers.png",
    ]
    for name in pink_candidates:
        p = SRC / "bunny" / name
        crops, msg = extract_six(p)
        print(f"VERIFY {name}: {msg}")
        if crops:
            # save comparison strip with existing
            strip = Image.new("RGBA", (6 * 150, 300), (245, 245, 250, 255))
            for i, crop in enumerate(crops):
                c = fit_square(crop, 140)
                strip.paste(c, (i * 150 + 5, 5), c)
                existing = Image.open(DST / "bunny" / f"pose-{i+1}.webp").convert("RGBA")
                existing = existing.resize((140, 140), Image.Resampling.LANCZOS)
                strip.paste(existing, (i * 150 + 5, 155), existing)
            strip.convert("RGB").save(PREV / f"verify_{Path(name).stem[:40]}.jpg", "JPEG", quality=90)

    if verify_only:
        return

    # Full extraction
    for folder, char_id in FOLDER_TO_ID.items():
        src_dir = SRC / folder
        sheets = sorted(src_dir.glob("*.png"))
        inventory["animals"][char_id] = {"colors": {}, "sourceFolder": folder}
        seen_colors = {}
        for sheet in sheets:
            color = detect_color(sheet.name)
            if not color:
                inventory["issues"].append(f"Unknown color for {folder}/{sheet.name}")
                continue
            if color in seen_colors:
                inventory["issues"].append(
                    f"Duplicate color '{color}' for {char_id}: keeping {seen_colors[color]}, skipping {sheet.name}"
                )
                continue
            crops, msg = extract_six(sheet)
            if not crops:
                inventory["issues"].append(f"Extract failed ({msg}): {folder}/{sheet.name}")
                continue
            out_dir = DST / char_id / color
            out_dir.mkdir(parents=True, exist_ok=True)
            for i, crop in enumerate(crops, 1):
                fitted = fit_square(crop, 360)
                fitted.save(out_dir / f"pose-{i}.webp", "WEBP", quality=90, method=4)
            seen_colors[color] = sheet.name
            inventory["animals"][char_id]["colors"][color] = {
                "source": sheet.name,
                "poses": 6,
                "path": f"assets/animals/{char_id}/{color}/pose-{{n}}.webp",
            }
            print(f"OK {char_id}/{color} <- {sheet.name}")
        # ensure default/pink fallback: also keep legacy poses at char_id/pose-N.webp as 'legacy'
        legacy = list((DST / char_id).glob("pose-*.webp"))
        inventory["animals"][char_id]["legacyPoses"] = len(legacy)

    out_json = ROOT / "planivelle" / "docs" / "asset-inventory.json"
    out_json.write_text(json.dumps(inventory, indent=2), encoding="utf-8")
    print("\nWrote", out_json)
    print("Issues:", len(inventory["issues"]))
    for i in inventory["issues"]:
        print(" -", i)


if __name__ == "__main__":
    import sys

    main(verify_only="--verify" in sys.argv)
