import re
import pathlib
root = pathlib.Path(r"D:\EnegarTech\Portfolio\VibeCoding\Planivelle\js\locales")

def keys(p):
    text = p.read_text(encoding="utf-8")
    return set(re.findall(r"'([a-zA-Z0-9_.]+)'\s*:", text))

en = keys(root / "en.js")
print("en", len(en))
for p in sorted(root.glob("*.js")):
    if p.name == "en.js":
        continue
    k = keys(p)
    miss = sorted(en - k)
    extra = sorted(k - en)
    print(p.name, "keys", len(k), "missing", len(miss), "extra", len(extra))
    if miss:
        print("  miss", miss)
    if extra:
        print("  extra", extra)
