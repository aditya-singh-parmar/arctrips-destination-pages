"""Deletes photos in public/prototype/media/articles/ that no record or page points at. Run last, from the repo root."""
import glob, os, re

used = set()
for f in glob.glob("content/**/*.json", recursive=True) + glob.glob("app/**/*.ts*", recursive=True):
    if os.path.basename(f) not in ("_photos.json", "alt.json"):
        used |= set(re.findall(r"media/articles/([\w-]+\.webp)", open(f).read()))
gone = [f for f in glob.glob("public/prototype/media/articles/*.webp") if os.path.basename(f).replace("thumb-", "") not in used]
for f in gone:
    os.remove(f)
print(f"{len(used)} in use, {len(gone)} deleted")
