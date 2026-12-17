# Pokémon Zodiac

Pick your top 6 Pokémon and get a "trainer sign" with a read on each pick, hidden
combos, a team vibe and a personality chart.

It's a static site: plain HTML/CSS/JS with all traits and readings hard-coded in
`data/`. There's no server, no database and no API calls. It's free to host on Render.

## Folder layout

```
index.html        page shell
style.css         all styling
app.js            picker UI, result page, share links  (SPRITE path is at the top)
engine.js         reading logic: scores picks, picks the sign, builds text
data/pokemon.js   generated traits for all 1,025 Pokémon (don't edit by hand)
data/meanings.js  what every trait means: the 8 dimensions, type lines, trait lines, combos
data/reads.js     hand-written reads for specific Pokémon (add as many as you want)
sprites/          your images go here as 0001.jpg … 1025.jpg
tools/            build_data.py (regenerate pokemon.js), rename_sprites.py
render.yaml       optional Render blueprint
```

## 1. Add your sprites

If you used `pokedex_images.py`, point the rename tool at that folder:

```bash
python3 tools/rename_sprites.py ~/pokemon/pokemon_images
```

It matches files by name (so `0025-pikachu.jpg` becomes `sprites/0025.jpg`) and lists
anything it couldn't match. If your images aren't `.jpg`, change the `SPRITE` line at
the top of `app.js`. A Pokémon with no image shows a colored placeholder.

## 2. Run it locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## 3. Deploy on Render (free static site)

1. Push this folder to a GitHub repo.
2. In Render: **New → Static Site**, then connect the repo.
3. Leave **Build Command** empty and set **Publish Directory** to `.`
4. Click **Deploy**. You'll get a `*.onrender.com` URL, and you can add a custom domain later.

Every push to the branch redeploys automatically. (You can also use **New → Blueprint**,
which reads `render.yaml`.)

## How the reading works

1. Each Pokémon gets points across 8 dimensions (loyal, fire, rebel, ambition, heart,
   mind, wild, grounded), from:
   - its type(s) → `TYPES` in `meanings.js`
   - its traits (friendship/trade/stone evolution, middle evolution, baby, legendary,
     starter, underdog stats, stat shape…) → `TRAIT_LINES`
   - its hand-written entry, if it has one → `READS`
2. Team totals are compared with an average random team, so common traits don't win every time.
3. Top dimension = your sign's title, #2 = its adjective → "The Loyal Brawler".
   The headline uses the top 3 dimensions.
4. Each pick's read is its hand-written entry. Without one, the engine builds a read from
   its most distinctive traits plus a type line, using variants so a team never repeats.
5. `COMBOS` add hidden-combo lines (birds trio, Eeveelutions, Team Rocket, starter trios,
   same evolution family…).

Share links look like `/#t=2-169-57-105-99-219`, so a reading never needs a server.

## Editing

- **Add or change a Pokémon's read:** `data/reads.js`.
  `id: ["text", { loyal: 1, fire: 0.5 }]`
- **Change what a sign says:** `DIMS` in `data/meanings.js`.
- **New combo:** add `{ ids: [...], min: 2, text: "..." }` to `COMBOS`.
- **Regenerate base data** (e.g. after a new gen): `python3 tools/build_data.py`,
  then bump `MAX_ID` in that script.

Hand-written reads currently cover all of Gen 1 plus about 90 fan favorites and starters
from later gens. Everything else gets trait-based reads.

## Note on images

Pokémon artwork is owned by The Pokémon Company. Fan sites commonly use it, but hosting it
publicly carries some takedown risk. Keep the fan-project footer.
