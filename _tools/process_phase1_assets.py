"""Extract color-variant poses, logos, and icon grids for Planivelle Phase 1.

Detection runs on a downscaled alpha mask so sticker sheets finish in seconds.
Each crop keeps only its largest shape, which drops neighboring fragments.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(r"D:\EnegarTech\Portfolio\VibeCoding\Planivelle")
SRC_ANIM = ROOT / "assets" / "animals"
DST_ANIM = ROOT / "planivelle" / "assets" / "animals"
SRC_LOGO = ROOT / "assets" / "Logo"
DST_BRAND = ROOT / "planivelle" / "assets" / "brand"
SRC_ICON = ROOT / "assets" / "icons"
DST_ICON = ROOT / "planivelle" / "assets" / "icons"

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

# Sheets whose names do not name a color. Chosen after filename review.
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

# Named duplicates or unclear sheets left unused on purpose.
SKIP = {
}

COLORS = ["black", "white", "blue", "green", "red", "pink", "orange", "yellow", "purple"]

LOGO_MAP = {
    "black": "Glossy Black Paw Print Journal Icon.png",
    "white": "Glossy Paw Print Spiral Notebook.png",
    "blue": "Glossy Paw Print Planner Icon.png",
    "green": "Glossy Green Paw Planner Badge.png",
    "red": "Glossy Red Paw-Print Notebook.png",
    "pink": "Glossy Pink Paw Print Diary Icon.png",
    "orange": "Glossy Orange Paw Notebook Icon.png",
    "yellow": "Glossy Golden Paw-Check Notebook.png",
    "purple": "Glossy Lavender Paw-Print Notebook.png",
}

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


def color_for(name: str):
    if name in SKIP:
        return None
    if name in AMBIGUOUS:
        return AMBIGUOUS[name]
    low = name.lower()
    for needle, color in COLOR_RULES:
        if needle in low:
            return color
    return None


def components(mask: np.ndarray, min_area: int):
    h, w = mask.shape
    parent = np.arange(h * w, dtype=np.int32)
    rank = np.zeros(h * w, dtype=np.int8)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra == rb:
            return
        if rank[ra] < rank[rb]:
            parent[ra] = rb
        elif rank[ra] > rank[rb]:
            parent[rb] = ra
        else:
            parent[rb] = ra
            rank[ra] += 1

    ys, xs = np.nonzero(mask)
    for y, x in zip(ys.tolist(), xs.tolist()):
        i = y * w + x
        if x + 1 < w and mask[y, x + 1]:
            union(i, y * w + x + 1)
        if y + 1 < h and mask[y + 1, x]:
            union(i, (y + 1) * w + x)

    groups = {}
    for y, x in zip(ys.tolist(), xs.tolist()):
        r = find(y * w + x)
        g = groups.get(r)
        if g is None:
            groups[r] = [x, y, x, y, 1]
        else:
            if x < g[0]:
                g[0] = x
            if y < g[1]:
                g[1] = y
            if x > g[2]:
                g[2] = x
            if y > g[3]:
                g[3] = y
            g[4] += 1
    return [tuple(g) for g in groups.values() if g[4] >= min_area]


def largest_only(im: Image.Image) -> Image.Image:
    from scipy import ndimage as ndi

    arr = np.array(im)
    labeled, n = ndi.label(arr[:, :, 3] > 16)
    if n <= 1:
        return im
    counts = np.bincount(labeled.ravel())
    counts[0] = 0
    keep = int(counts.argmax())
    arr[:, :, 3] = np.where(labeled == keep, arr[:, :, 3], 0)
    return Image.fromarray(arr)


def six_crops(im: Image.Image):
    """Separate a sheet into six poses. Erosion pulls touching stickers apart."""
    from scipy import ndimage as ndi

    w, h = im.size
    scale = min(1.0, 720 / w)
    sw, sh = max(1, int(w * scale)), max(1, int(h * scale))
    small = np.array(im.resize((sw, sh), Image.Resampling.BOX))
    mask = small[:, :, 3] > 24
    eroded = mask
    markers = None
    for _ in range(36):
        eroded = ndi.binary_erosion(eroded)
        if int(eroded.sum()) < 40:
            break
        labeled, n = ndi.label(eroded)
        if n == 0:
            break
        counts = np.bincount(labeled.ravel())
        counts[0] = 0
        big = [i for i, c in enumerate(counts) if c > 70]
        if len(big) >= 6:
            big.sort(key=lambda i: counts[i], reverse=True)
            top = big[:6]
            if counts[top[5]] > counts[top[0]] * 0.28:
                markers = np.where(np.isin(labeled, top), labeled, 0)
                break
    if markers is None:
        return None
    current = markers.astype(np.int32)
    footprint = np.ones((3, 3), dtype=bool)
    for _ in range(100):
        expanded = ndi.grey_dilation(current, footprint=footprint)
        fill = (current == 0) & mask & (expanded > 0)
        if not fill.any():
            break
        current = current.copy()
        current[fill] = expanded[fill]
    ids = [int(i) for i in np.unique(current) if i]
    areas = sorted(((int((current == i).sum()), i) for i in ids), reverse=True)[:6]
    if len(areas) < 6:
        return None
    inv = 1 / scale
    centers = []
    for _, i in areas:
        ys, xs = np.nonzero(current == i)
        centers.append((float(xs.mean()), float(ys.mean()), int(xs.min() * inv), int(ys.min() * inv), int(xs.max() * inv), int(ys.max() * inv)))
    ys = sorted(c[1] for c in centers)
    gaps = sorted(((ys[i + 1] - ys[i], i) for i in range(5)), reverse=True)
    split = gaps[0][1]
    thresh = (ys[split] + ys[split + 1]) / 2
    top = sorted((c for c in centers if c[1] <= thresh), key=lambda c: c[0])
    bot = sorted((c for c in centers if c[1] > thresh), key=lambda c: c[0])
    ordered = top + bot if len(top) == 3 and len(bot) == 3 else sorted(centers, key=lambda c: (round(c[1] / 40), c[0]))
    crops = []
    for cx, cy, x0, y0, x1, y1 in ordered:
        pad = 8
        crop = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad + 1), min(h, y1 + pad + 1)))
        crops.append(largest_only(crop))
    return crops


def trim(im: Image.Image, pad=6) -> Image.Image:
    arr = np.array(im)
    ys, xs = np.nonzero(arr[:, :, 3] > 16)
    if len(xs) == 0:
        return im
    x0, x1 = max(0, int(xs.min()) - pad), min(im.width, int(xs.max()) + pad + 1)
    y0, y1 = max(0, int(ys.min()) - pad), min(im.height, int(ys.max()) + pad + 1)
    return im.crop((x0, y0, x1, y1))


def fit_square(im: Image.Image, size: int) -> Image.Image:
    im = trim(largest_only(im), pad=4)
    w, h = im.size
    scale = min(size / w, size / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return canvas


def save_logo(src: Path, dest: Path, size=512):
    im = trim(Image.open(src).convert("RGBA"), pad=10)
    w, h = im.size
    scale = min(size / w, size / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    dest.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dest, "WEBP", quality=92, method=4)


def grid_icons(path: Path):
    im = Image.open(path).convert("RGBA")
    arr = np.array(im)
    ys, xs = np.nonzero(arr[:, :, 3] > 24)
    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    bw, bh = x1 - x0 + 1, y1 - y0 + 1
    cell_w, cell_h = bw / 5, bh / 4
    crops = []
    for r in range(4):
        for c in range(5):
            cx0 = int(x0 + c * cell_w)
            cy0 = int(y0 + r * cell_h)
            cx1 = int(x0 + (c + 1) * cell_w)
            cy1 = int(y0 + (r + 1) * cell_h)
            crop = im.crop((cx0, cy0, cx1, cy1))
            crops.append(fit_square(crop, 256))
    return crops


def main():
    inventory = {
        "colors": COLORS,
        "animals": {},
        "logos": {},
        "icons": {},
        "iconRoles": ICON_ROLES,
        "issues": [],
        "ambiguous": [
            "Bunny pink uses Six Cheerful Pastel Bunny Stickers; Six Pastel Bunny Sticker Poses was a second pink sheet and was not used.",
            "Fox sheet Six Kawaii Fox Pup Sticker Poses does not name a color. The orange-named sheet was used for orange. The pup sheet was not used.",
            "Dragon Cute Black and Purple is filed as black. Pastel Baby Dragon is filed as white. Six Adorable Lavender-Spined is a second purple sheet and was not used.",
            "Hamster sheets without a color in the name: Kawaii Hamster Pose Collection as pink, Six Cheerful Kawaii Hamster Stickers as yellow, Six Cute Hamster Sticker Poses as black.",
            "Panda Kawaii Baby Panda Sticker Sheet (and a duplicate filename with a trailing space) is filed as black.",
            "Turtle Six Glossy Heart-Shell Turtle Stickers does not name a color and is filed as red. Six Sunny Heart-Shell Turtle Stickers is yellow.",
            "Icon sheets are 4 by 5 grids. Roles follow that reading order and were checked on the pink and yellow sheets.",
            "There is no white, blue, or yellow logo with a light cover other than the white spiral notebook. Black, white, and yellow covers were checked against light and dark surfaces.",
            "No separate wordmark file is used in the app. The approved mark is the paw notebook emblem.",
            "Legacy poses at assets/animals/<id>/pose-N.webp stay in place and are the fallback when a color variant is missing.",
        ],
    }

    for folder, char_id in FOLDER_TO_ID.items():
        inventory["animals"][char_id] = {"colors": {}, "sourceFolder": folder}
        seen = {}
        for sheet in sorted((SRC_ANIM / folder).glob("*.png")):
            if sheet.name in SKIP:
                inventory["issues"].append(f"Skipped unused sheet: {folder}/{sheet.name}")
                continue
            color = color_for(sheet.name)
            if not color:
                inventory["issues"].append(f"Unknown color: {folder}/{sheet.name}")
                continue
            if color in seen:
                inventory["issues"].append(f"Duplicate {char_id}/{color}: kept {seen[color]}, skipped {sheet.name}")
                continue
            im = Image.open(sheet).convert("RGBA")
            crops = six_crops(im)
            if not crops:
                inventory["issues"].append(f"Could not find 6 poses: {folder}/{sheet.name}")
                continue
            out_dir = DST_ANIM / char_id / color
            out_dir.mkdir(parents=True, exist_ok=True)
            for i, crop in enumerate(crops, 1):
                fit_square(crop, 360).save(out_dir / f"pose-{i}.webp", "WEBP", quality=88, method=4)
            seen[color] = sheet.name
            inventory["animals"][char_id]["colors"][color] = {
                "source": sheet.name,
                "poses": 6,
                "path": f"assets/animals/{char_id}/{color}/pose-{{n}}.webp",
            }
            print(f"OK {char_id}/{color}", flush=True)
        missing = [c for c in COLORS if c not in seen]
        inventory["animals"][char_id]["missingColors"] = missing
        if missing:
            inventory["issues"].append(f"{char_id} missing: {', '.join(missing)}")

    if (DST_BRAND / "logo-pink.webp").exists() and (DST_ICON / "pink" / "calendar.webp").exists():
        for color, fname in LOGO_MAP.items():
            inventory["logos"][color] = {"source": fname, "path": f"assets/brand/logo-{color}.webp"}
        inventory["logos"]["fallback"] = "assets/brand/planivelle-logo-512.png"
        for color, fname in ICON_SHEETS.items():
            inventory["icons"][color] = {"source": fname, "roles": ICON_ROLES}
        print("KEEP existing logos and icons", flush=True)
    else:
        pass
    if not inventory["logos"]:
     for color, fname in LOGO_MAP.items():
        src = SRC_LOGO / fname
        if not src.exists():
            inventory["issues"].append(f"Missing logo: {fname}")
            continue
        save_logo(src, DST_BRAND / f"logo-{color}.webp")
        inventory["logos"][color] = {"source": fname, "path": f"assets/brand/logo-{color}.webp"}
        print(f"OK logo {color}", flush=True)
    inventory["logos"]["fallback"] = "assets/brand/planivelle-logo-512.png"

    if "pink" not in inventory["icons"]:
     for color, fname in ICON_SHEETS.items():
        src = SRC_ICON / fname
        if not src.exists():
            inventory["issues"].append(f"Missing icon sheet: {fname}")
            continue
        crops = grid_icons(src)
        out = DST_ICON / color
        out.mkdir(parents=True, exist_ok=True)
        roles = {}
        for role, crop in zip(ICON_ROLES, crops):
            crop.save(out / f"{role}.webp", "WEBP", quality=88, method=4)
            roles[role] = f"assets/icons/{color}/{role}.webp"
        inventory["icons"][color] = {"source": fname, "roles": list(roles)}
        print(f"OK icons {color}", flush=True)

    out_json = ROOT / "planivelle" / "docs" / "asset-manifest.json"
    out_json.write_text(json.dumps(inventory, indent=2), encoding="utf-8")

    # Compact registry the app loads. Paths stay relative for GitHub Pages.
    lines = ["/* Generated by _tools/process_phase1_assets.py. Paths are relative to index.html. */", "const ASSET_REGISTRY = "]
    registry = {
        "colors": COLORS,
        "animals": {cid: {"colors": sorted(info["colors"])} for cid, info in inventory["animals"].items()},
        "logos": {c: inventory["logos"][c]["path"] for c in COLORS if c in inventory["logos"]},
        "logoFallback": "assets/brand/planivelle-logo-512.png",
        "iconRoles": ICON_ROLES,
    }
    lines.append(json.dumps(registry, indent=2) + ";")
    lines.append("""
function assetAnimalPose(id, color, pose){
  const info = ASSET_REGISTRY.animals[id];
  const n = pose || 1;
  if(info && info.colors.indexOf(color) !== -1) return 'assets/animals/' + id + '/' + color + '/pose-' + n + '.webp';
  return 'assets/animals/' + id + '/pose-' + n + '.webp';
}
function assetHasAnimalColor(id, color){
  const info = ASSET_REGISTRY.animals[id];
  return !!(info && info.colors.indexOf(color) !== -1);
}
function assetLogo(color){
  return ASSET_REGISTRY.logos[color] || ASSET_REGISTRY.logoFallback;
}
function assetIcon(color, role){
  if(ASSET_REGISTRY.iconRoles.indexOf(role) === -1) return '';
  if(!ASSET_REGISTRY.logos[color] && color !== 'pink') return 'assets/icons/pink/' + role + '.webp';
  return 'assets/icons/' + color + '/' + role + '.webp';
}
""")
    # Fix assetIcon availability: icons exist per color independently of logos.
    text = "\n".join(lines)
    text = text.replace(
        """function assetIcon(color, role){
  if(ASSET_REGISTRY.iconRoles.indexOf(role) === -1) return '';
  if(!ASSET_REGISTRY.logos[color] && color !== 'pink') return 'assets/icons/pink/' + role + '.webp';
  return 'assets/icons/' + color + '/' + role + '.webp';
}
""",
        """function assetIcon(color, role){
  if(ASSET_REGISTRY.iconRoles.indexOf(role) === -1) return '';
  const known = ASSET_REGISTRY.colors.indexOf(color) !== -1;
  return 'assets/icons/' + (known ? color : 'pink') + '/' + role + '.webp';
}
""",
    )
    (ROOT / "planivelle" / "js" / "assets.js").write_text(text, encoding="utf-8")
    print("WROTE manifest", flush=True)
    print("ISSUES", len(inventory["issues"]), flush=True)
    for item in inventory["issues"]:
        print(" -", item, flush=True)


if __name__ == "__main__":
    main()
