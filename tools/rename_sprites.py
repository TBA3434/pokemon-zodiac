#!/usr/bin/env python3
"""
Copies your downloaded sprites into sprites/ with the names the site expects:
    sprites/0001.jpg, sprites/0002.jpg, ... sprites/1025.jpg

It matches files by Pokémon NAME (e.g. "0025-pikachu.jpg" or "pikachu.png"),
so it doesn't matter what order or numbering your downloader used.

Usage:
    python3 tools/rename_sprites.py ~/pokemon/pokemon_images
"""

import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}


def load_pokemon():
    js = (ROOT / "data" / "pokemon.js").read_text(encoding="utf-8")
    start = js.index("window.POKEMON = ") + len("window.POKEMON = ")
    return json.loads(js[start: js.rindex("]") + 1])


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1]).expanduser()
    if not src.is_dir():
        sys.exit(f"Not a folder: {src}")
    out = ROOT / "sprites"
    out.mkdir(exist_ok=True)

    mons = load_pokemon()
    by_slug = {p["slug"]: p["id"] for p in mons}
    by_norm = {norm(p["slug"]): p["id"] for p in mons}
    by_norm.update({norm(p["name"]): p["id"] for p in mons})

    found, unmatched, exts = {}, [], set()
    for f in sorted(src.iterdir()):
        if f.suffix.lower() not in EXTS:
            continue
        stem = re.sub(r"^\d+[-_ ]*", "", f.stem.lower())  # drop "0025-" prefix
        pid = by_slug.get(stem) or by_norm.get(norm(stem))
        if not pid:  # forms like "deoxys-normal" -> "deoxys"
            for slug, i in sorted(by_slug.items(), key=lambda kv: -len(kv[0])):
                if stem.startswith(slug + "-"):
                    pid = i
                    break
        if not pid:
            unmatched.append(f.name)
            continue
        if pid in found:  # keep the first (base form) only
            continue
        found[pid] = f
        exts.add(f.suffix.lower())

    for pid, f in found.items():
        shutil.copy2(f, out / f"{pid:04d}{f.suffix.lower()}")

    missing = [p for p in mons if p["id"] not in found]
    print(f"Copied {len(found)} of {len(mons)} sprites into {out}")
    if unmatched:
        print(f"\nCouldn't match {len(unmatched)} files (rename them to NNNN.ext by hand):")
        for n in unmatched[:40]:
            print("  ", n)
    if missing:
        print(f"\nNo sprite for {len(missing)} Pokémon (the site shows a placeholder for these):")
        print("  ", ", ".join(f"#{p['id']} {p['name']}" for p in missing[:40]), "…" if len(missing) > 40 else "")
    if exts and exts != {".jpg"}:
        ext = sorted(exts)[0]
        print(f"\nYour sprites are {', '.join(sorted(exts))}. In app.js, change the SPRITE line to end in \"{ext}\".")


if __name__ == "__main__":
    main()
