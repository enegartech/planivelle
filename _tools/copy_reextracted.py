import shutil
from pathlib import Path

src = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\_tools\reextracted")
dst = Path(r"d:\EnegarTech\Portfolio\VibeCoding\Planivelle\assets")
n = 0
for p in src.rglob("*.webp"):
    rel = p.relative_to(src)
    target = dst / rel
    if not target.parent.exists():
        raise SystemExit(f"missing folder {target.parent}")
    shutil.copyfile(p, target)
    n += 1
print("copied", n)
