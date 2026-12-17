#!/usr/bin/env python3
"""
Download every Pokémon sprite from https://pokemondb.net/pokedex/national
into a folder, then zip it up.

Usage:
    python3 pokedex_images.py              # saves to ./pokemon_images + pokemon_images.zip
    python3 pokedex_images.py --out sprites --no-zip
    python3 pokedex_images.py --delay 0.5  # slower, gentler on the site

Standard library only - nothing to pip install.
Re-running skips images you already have, so it's safe to stop and resume.
"""

import argparse
import re
import shutil
import sys
import time
import urllib.request
from pathlib import Path
from urllib.error import HTTPError, URLError

PAGE_URL = "https://pokemondb.net/pokedex/national"
HEADERS = {"User-Agent": "Mozilla/5.0 (personal sprite downloader)"}

# Matches sprite URLs anywhere in the HTML (src, data-src, srcset...)
SPRITE_RE = re.compile(
    r"https://img\.pokemondb\.net/sprites/home/normal/[^\"'\s)>,]+\.(?:png|jpg|jpeg|webp|avif)",
    re.IGNORECASE,
)


def fetch(url: str, retries: int = 3) -> bytes:
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except (HTTPError, URLError, TimeoutError) as e:
            if attempt == retries:
                raise
            print(f"  retry {attempt} for {url} ({e})")
            time.sleep(2 * attempt)


def get_sprite_urls() -> list[str]:
    print(f"Fetching {PAGE_URL} ...")
    html = fetch(PAGE_URL).decode("utf-8", errors="replace")
    urls = SPRITE_RE.findall(html)

    # Prefer the 2x (larger) version when both sizes appear; dedupe by name.
    best: dict[str, str] = {}
    for u in urls:
        name = u.rsplit("/", 1)[-1].rsplit(".", 1)[0]
        if name not in best or "/2x/" in u:
            best[name] = u
    return list(best.values())  # dicts keep page order = Pokédex order


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="pokemon_images", help="output folder (default: pokemon_images)")
    ap.add_argument("--delay", type=float, default=0.2, help="seconds between downloads (default: 0.2)")
    ap.add_argument("--no-zip", action="store_true", help="don't create a .zip at the end")
    args = ap.parse_args()

    urls = get_sprite_urls()
    if not urls:
        sys.exit("No sprite URLs found - the page layout may have changed. "
                 "Open the page, right-click a sprite > Inspect, and check the image URL.")
    print(f"Found {len(urls)} sprites.\n")

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    ok = skipped = failed = 0
    for i, url in enumerate(urls, start=1):
        filename = url.rsplit("/", 1)[-1]
        dest = out / f"{i:04d}-{filename}"  # e.g. 0025-pikachu.jpg

        if dest.exists() and dest.stat().st_size > 0:
            skipped += 1
            continue

        try:
            dest.write_bytes(fetch(url))
            ok += 1
            print(f"[{i}/{len(urls)}] {dest.name}")
        except Exception as e:
            failed += 1
            print(f"[{i}/{len(urls)}] FAILED {url}: {e}")
        time.sleep(args.delay)

    print(f"\nDone: {ok} downloaded, {skipped} already had, {failed} failed.")
    print(f"Images are in: {out.resolve()}")

    if not args.no_zip:
        zip_path = shutil.make_archive(str(out), "zip", root_dir=out)
        print(f"Zipped to:     {Path(zip_path).resolve()}")


if __name__ == "__main__":
    main()