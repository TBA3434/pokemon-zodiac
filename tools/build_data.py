#!/usr/bin/env python3
"""
Builds data/pokemon.js from PokéAPI's public CSV files.

You only need to run this if you want to regenerate the data (for example after a
new generation comes out). The site itself never calls any API.

Usage:
    python3 tools/build_data.py                 # downloads CSVs from GitHub
    python3 tools/build_data.py --csv ./raw     # use CSVs you already downloaded
"""

import argparse
import csv
import io
import json
import urllib.request
from collections import defaultdict
from pathlib import Path

BASE = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/"
FILES = ["pokemon_species", "pokemon_species_names", "pokemon_types", "types",
         "pokemon_evolution", "pokemon", "pokemon_colors", "pokemon_habitats",
         "pokemon_shapes", "pokemon_stats", "items"]
ENGLISH = "9"
MAX_ID = 1025

# Hand-maintained groups the CSVs don't label
STARTERS = [*range(1, 10), *range(152, 161), *range(252, 261), *range(387, 396),
            *range(495, 504), *range(650, 659), *range(722, 731), *range(810, 819),
            *range(906, 915)]
PSEUDO = [147, 148, 149, 246, 247, 248, 371, 372, 373, 374, 375, 376, 443, 444, 445,
          633, 634, 635, 704, 705, 706, 782, 783, 784, 885, 886, 887, 996, 997, 998]
ULTRA_BEASTS = [*range(793, 800), *range(803, 807)]
PARADOX = [*range(984, 996), 1005, 1006, 1009, 1010, *range(1020, 1024)]
FOSSILS = [*range(138, 143), *range(345, 349), *range(408, 412), *range(564, 568),
           *range(696, 700), *range(880, 884)]


def load(name, csv_dir):
    if csv_dir:
        text = (Path(csv_dir) / f"{name}.csv").read_text(encoding="utf-8")
    else:
        print(f"downloading {name}.csv")
        with urllib.request.urlopen(BASE + name + ".csv", timeout=60) as r:
            text = r.read().decode("utf-8")
    return list(csv.DictReader(io.StringIO(text)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", help="folder with already-downloaded PokéAPI CSVs")
    ap.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "data" / "pokemon.js"))
    args = ap.parse_args()

    d = {f: load(f, args.csv) for f in FILES}

    lookup = lambda rows: {r["id"]: r["identifier"] for r in rows}
    types, colors = lookup(d["types"]), lookup(d["pokemon_colors"])
    habitats, shapes, items = lookup(d["pokemon_habitats"]), lookup(d["pokemon_shapes"]), lookup(d["items"])

    names, genus = {}, {}
    for r in d["pokemon_species_names"]:
        if r["local_language_id"] == ENGLISH:
            names[r["pokemon_species_id"]] = r["name"]
            genus[r["pokemon_species_id"]] = r["genus"]

    species = {r["id"]: r for r in d["pokemon_species"] if int(r["id"]) <= MAX_ID}

    # Default form of each species (pokemon.id == species id for the base form)
    pk = {r["species_id"]: r for r in d["pokemon"] if r["is_default"] == "1"}
    ptypes = defaultdict(list)
    for r in sorted(d["pokemon_types"], key=lambda r: int(r["slot"])):
        ptypes[r["pokemon_id"]].append(types[r["type_id"]])
    stats = defaultdict(dict)
    for r in d["pokemon_stats"]:
        stats[r["pokemon_id"]][int(r["stat_id"])] = int(r["base_stat"])

    children = defaultdict(list)
    for sid, s in species.items():
        if s["evolves_from_species_id"]:
            children[s["evolves_from_species_id"]].append(sid)

    def stage(sid):
        n, cur = 1, species[sid]
        while cur["evolves_from_species_id"]:
            n += 1
            cur = species[cur["evolves_from_species_id"]]
        return n

    def root(sid):
        cur = sid
        while species[cur]["evolves_from_species_id"]:
            cur = species[cur]["evolves_from_species_id"]
        return cur

    def line_length(r):
        return 1 + max((line_length(c) for c in children[r]), default=0)

    evo_rows = defaultdict(list)
    for r in d["pokemon_evolution"]:
        evo_rows[r["evolved_species_id"]].append(r)

    def evo_method(sid):
        rows = evo_rows.get(sid)
        if not species[sid]["evolves_from_species_id"] or not rows:
            return None, None
        if any(r["minimum_happiness"] or r["minimum_affection"] for r in rows):
            return "friendship", None
        r = rows[0]
        trig = r["evolution_trigger_id"]
        if trig == "2":
            return "trade", None
        if trig == "3":
            return "stone", items.get(r["trigger_item_id"], "item")
        if trig == "1":
            if r["minimum_level"] and not (r["time_of_day"] or r["location_id"] or r["known_move_id"]
                                           or r["held_item_id"] or r["gender_id"] or r["party_species_id"]):
                return "level", None
            return "special", None
        return "special", None

    out = []
    for sid in sorted(species, key=int):
        s, i = species[sid], int(sid)
        p = pk[sid]
        st = stats[p["id"]]
        base = [st.get(k, 0) for k in (1, 2, 3, 4, 5, 6)]  # hp atk def spa spd spe
        method, item = evo_method(sid)
        parent = s["evolves_from_species_id"]
        tags = []
        if i in STARTERS: tags.append("starter")
        if i in PSEUDO: tags.append("pseudo")
        if i in ULTRA_BEASTS: tags.append("ultra-beast")
        if i in PARADOX: tags.append("paradox")
        if i in FOSSILS: tags.append("fossil")
        if parent and len(children[parent]) > 1: tags.append("branch")
        if len(children[sid]) > 1: tags.append("branches")
        if s["has_gender_differences"] == "1": tags.append("gendered")
        if s["forms_switchable"] == "1": tags.append("form-shifter")
        if s["gender_rate"] == "-1": tags.append("genderless")

        out.append({
            "id": i,
            "name": names[sid],
            "slug": s["identifier"],
            "genus": genus.get(sid, ""),
            "types": ptypes[p["id"]],
            "gen": int(s["generation_id"]),
            "stage": stage(sid),
            "line": line_length(root(sid)),
            "final": not children[sid],
            "evo": method,              # how it evolved INTO this: level/friendship/trade/stone/special/None
            "item": item,
            "legendary": s["is_legendary"] == "1",
            "mythical": s["is_mythical"] == "1",
            "baby": s["is_baby"] == "1",
            "color": colors.get(s["color_id"]),
            "shape": shapes.get(s["shape_id"]),
            "habitat": habitats.get(s["habitat_id"]),
            "height": int(p["height"]) / 10,   # meters
            "weight": int(p["weight"]) / 10,   # kg
            "stats": base,
            "bst": sum(base),
            "capture": int(s["capture_rate"]),
            "family": int(root(sid)),
            "tags": tags,
        })

    js = ("// Generated by tools/build_data.py from PokéAPI CSV data. Do not edit by hand;\n"
          "// put hand-written content in data/reads.js instead.\n"
          "// stats order: [hp, attack, defense, sp.attack, sp.defense, speed]\n"
          "window.POKEMON = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    Path(args.out).write_text(js, encoding="utf-8")
    print(f"wrote {len(out)} Pokémon to {args.out}")


if __name__ == "__main__":
    main()
