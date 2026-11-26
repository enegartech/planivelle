"""Sample dominant hue of each animal sheet to resolve ambiguous filenames."""
from __future__ import annotations

import colorsys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle")
SRC = ROOT / "assets" / "animals"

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
    ("pastel blue", "blue"),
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
    ("lavender", "purple"),
    ("purple", "purple"),
]


def name_hint(filename: str) -> str | None:
    low = filename.lower()
    for needle, color in COLOR_RULES:
        if needle in low:
            return color
    return None


def sample_color(path: Path) -> tuple[str, dict]:
    im = Image.open(path).convert("RGBA")
    # downscale for speed
    im = im.resize((384, 256), Image.Resampling.BILINEAR)
    arr = np.array(im)
    a = arr[:, :, 3]
    mask = a > 40
    rgb = arr[:, :, :3][mask].astype(np.float32) / 255.0
    if len(rgb) < 100:
        return "unknown", {}

    # exclude near-white / near-black background-ish pixels that are part of stickers' white fur:
    # classify by HSV
    hues = []
    saturations = []
    values = []
    for r, g, b in rgb[::3]:  # subsample
        h, s, v = colorsys.rgb_to_hsv(float(r), float(g), float(b))
        saturations.append(s)
        values.append(v)
        if s < 0.12:
            if v > 0.85:
                hues.append("whiteish")
            elif v < 0.25:
                hues.append("blackish")
            else:
                hues.append("grayish")
        else:
            deg = h * 360
            if deg < 15 or deg >= 345:
                hues.append("red")
            elif deg < 40:
                hues.append("orange")
            elif deg < 70:
                hues.append("yellow")
            elif deg < 160:
                hues.append("green")
            elif deg < 210:
                hues.append("blue")
            elif deg < 275:
                hues.append("purple")
            elif deg < 330:
                hues.append("pink")
            else:
                hues.append("red")

    counts = Counter(hues)
    total = sum(counts.values())
    pct = {k: round(v / total, 3) for k, v in counts.most_common()}
    mean_s = float(np.mean(saturations))
    mean_v = float(np.mean(values))

    # Decision for ambiguous sheets
    chromatic = {k: v for k, v in pct.items() if k not in ("whiteish", "blackish", "grayish")}
    white_p = pct.get("whiteish", 0)
    black_p = pct.get("blackish", 0)

    if black_p > 0.35 and (not chromatic or max(chromatic.values(), default=0) < 0.2):
        guess = "black"
    elif white_p > 0.45 and mean_s < 0.2:
        guess = "white"
    elif chromatic:
        top = max(chromatic, key=chromatic.get)
        guess = top
    else:
        guess = "unknown"

    return guess, {"pct": pct, "mean_s": round(mean_s, 3), "mean_v": round(mean_v, 3)}


def main():
    rows = []
    for folder, char_id in FOLDER_TO_ID.items():
        for sheet in sorted((SRC / folder).glob("*.png")):
            hint = name_hint(sheet.name)
            guess, meta = sample_color(sheet)
            final = hint or guess
            flag = ""
            if hint and hint != guess and guess not in ("unknown",):
                # allow pink/red confusion, purple/pink, orange/yellow
                close = {
                    ("pink", "red"), ("red", "pink"),
                    ("orange", "yellow"), ("yellow", "orange"),
                    ("purple", "pink"), ("pink", "purple"),
                    ("blue", "purple"), ("green", "blue"),
                    ("white", "yellow"), ("yellow", "white"),
                }
                if (hint, guess) not in close and hint != guess:
                    flag = f"MISMATCH hint={hint} sample={guess}"
            elif not hint:
                flag = f"NO_HINT sample={guess}"
            rows.append((char_id, sheet.name, hint, guess, final, flag, meta))
            print(f"{char_id:10} | {final:7} | hint={str(hint):7} sample={guess:7} | {sheet.name} {flag}")

    # Check completeness: each animal should have 9 unique colors
    print("\n=== COVERAGE ===")
    needed = {"black", "white", "blue", "green", "red", "pink", "orange", "yellow", "purple"}
    by = {}
    for char_id, name, hint, guess, final, flag, meta in rows:
        by.setdefault(char_id, []).append((final, name, flag))
    for char_id, items in by.items():
        colors = [c for c, _, _ in items]
        missing = needed - set(colors)
        dupes = [c for c in colors if colors.count(c) > 1]
        print(f"{char_id}: {len(items)} sheets, missing={sorted(missing) or '-'}, dupes={sorted(set(dupes)) or '-'}")
        for c, n, f in items:
            if f:
                print(f"   !! {c}: {n} ({f})")


if __name__ == "__main__":
    main()
