// Pokémon Zodiac reading engine. Pure functions, no network.
// Input: array of 6 National Dex numbers. Output: a reading object.

(function () {
  const P = window.POKEMON, DIMS = window.DIMS, TYPES = window.TYPES;
  const LINES = window.TRAIT_LINES, READS = window.READS || {}, COMBOS = window.COMBOS || [];
  const GEN = window.GEN_NAMES;
  const DIM_KEYS = Object.keys(DIMS);
  const byId = {};
  P.forEach((p) => (byId[p.id] = p));

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // Picks a variant per Pokémon; skips variants already used in this reading.
  let USED = new Set();
  const pick = (v, p, salt = 0) => {
    if (!Array.isArray(v)) return v;
    const start = (((p.id + salt * 131) * 2654435761) >>> 0) % v.length;
    for (let k = 0; k < v.length; k++) {
      const c = v[(start + k) % v.length];
      if (!USED.has(c)) { USED.add(c); return c; }
    }
    return v[start];
  };
  const article = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  const NUM = ["zero", "one", "two", "three", "four", "five", "six"];
  const num = (n) => NUM[n] || String(n);
  const fill = (t, p, extra = {}) =>
    pick(t, p, extra.salt || 0).replace(/\{name\}/g, p.name).replace(/\{genus\}/g, p.genus)
     .replace(/\{item\}/g, extra.item || "").replace(/\{stat\}/g, extra.stat ?? "");
  const add = (acc, dims, w = 1) => { for (const k in dims) acc[k] = (acc[k] || 0) + dims[k] * w; };
  const listJoin = (arr) => arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1];

  // ---- per-Pokémon traits, in priority order ----
  function traits(p) {
    const t = [];
    const tags = new Set(p.tags);
    if (p.mythical) t.push("mythical");
    if (p.legendary) t.push("legendary");
    if (tags.has("ultra-beast")) t.push("ultra");
    if (tags.has("paradox")) t.push("paradox");
    if (p.baby) t.push("baby");
    if (p.evo === "friendship") t.push("friendship");
    if (p.evo === "trade") t.push("trade");
    if (p.evo === "special") t.push("special");
    if (p.evo === "stone") t.push("stone");
    if (tags.has("pseudo")) t.push("pseudo");
    if (p.stage >= 2 && !p.final) t.push("middle");
    if (p.stage === 1 && !p.final && !p.baby) t.push("unevolved");
    if (tags.has("starter") && p.final) t.push("starter");
    if (tags.has("fossil")) t.push("fossil");
    if (p.final && !p.baby && p.bst <= 410 && !p.legendary && !p.mythical) t.push("underdog");
    if (p.line === 1 && !p.legendary && !p.mythical && !tags.has("ultra-beast") && !tags.has("paradox")) t.push("single");
    return t;
  }

  function statTrait(p) {
    const names = ["stat_hp", "stat_atk", "stat_def", "stat_spa", "stat_spd", "stat_spe"];
    const s = p.stats;
    let i = 0;
    s.forEach((v, j) => { if (v > s[i]) i = j; });
    const avg = p.bst / 6;
    if (s[i] >= 100 && s[i] >= avg * 1.35) return { key: names[i], stat: s[i] };
    if (p.weight >= 200) return { key: "heavy", stat: p.weight };
    if (p.weight > 0 && p.weight < 1) return { key: "tiny", stat: p.weight };
    return null;
  }

  function scorePick(p) {
    const acc = {};
    const w = p.types.length > 1 ? 0.75 : 1;
    p.types.forEach((t) => TYPES[t] && add(acc, TYPES[t].dims, w));
    traits(p).forEach((k) => add(acc, LINES[k].dims));
    const st = statTrait(p);
    if (st) add(acc, LINES[st.key].dims);
    if (READS[p.id]) add(acc, READS[p.id][1] || {}, 1.25);
    return acc;
  }

  function pickText(p) {
    if (READS[p.id]) return READS[p.id][0];
    const ts = traits(p);
    const st = statTrait(p);
    const out = [];
    const item = article((p.item || "stone").replace(/-/g, " "));
    if (ts[0]) out.push(fill(LINES[ts[0]].text, p, { item }));
    if (st) out.push(fill(LINES[st.key].text, p, { stat: st.stat, salt: 1 }));
    else if (ts[1] && ts[1] !== "single") out.push(fill(LINES[ts[1]].text, p, { item, salt: 1 }));
    if (out.length < 2) out.push(pick(TYPES[p.types[0]].line, p, 2));
    // the second sentence shouldn't repeat the name awkwardly
    if (out[1]) out[1] = out[1].replace(new RegExp("^" + p.name + " "), "It ").replace(/^It is /, "It's ");
    return out.join(" ");
  }

  // Baseline: average + spread of each dimension across all Pokémon, so common
  // traits (lots of Pokémon are unevolved, Bug, etc.) don't dominate every sign.
  const BASE = {};
  (function () {
    const all = P.map(scorePick);
    DIM_KEYS.forEach((k) => {
      const v = all.map((a) => a[k] || 0);
      const mean = v.reduce((x, y) => x + y, 0) / v.length;
      const sd = Math.sqrt(v.reduce((x, y) => x + (y - mean) ** 2, 0) / v.length) || 1;
      BASE[k] = { mean, sd };
    });
  })();

  // ---- team-level ----
  const STARTER_TRIOS = {
    1: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], 2: [[152, 153, 154], [155, 156, 157], [158, 159, 160]],
    3: [[252, 253, 254], [255, 256, 257], [258, 259, 260]], 4: [[387, 388, 389], [390, 391, 392], [393, 394, 395]],
    5: [[495, 496, 497], [498, 499, 500], [501, 502, 503]], 6: [[650, 651, 652], [653, 654, 655], [656, 657, 658]],
    7: [[722, 723, 724], [725, 726, 727], [728, 729, 730]], 8: [[810, 811, 812], [813, 814, 815], [816, 817, 818]],
    9: [[906, 907, 908], [909, 910, 911], [912, 913, 914]],
  };

  function combos(ids) {
    const set = new Set(ids);
    const out = [];
    COMBOS.forEach((c) => {
      const have = c.ids.filter((i) => set.has(i)).length;
      const need = c.min || c.ids.length;
      if (have >= need && (!c.requireAny || c.requireAny.some((i) => set.has(i)))) out.push(c.text);
    });
    for (const g in STARTER_TRIOS) {
      if (STARTER_TRIOS[g].every((fam) => fam.some((i) => set.has(i))))
        out.push(`The full ${GEN[g]} starter trio. You refused to choose, and honestly, respect.`);
    }
    // two or more from the same evolution family
    const fam = {};
    ids.forEach((i) => { const f = byId[i].family; (fam[f] = fam[f] || []).push(byId[i]); });
    Object.values(fam).filter((l) => l.length >= 2).forEach((l) => {
      const names = l.map((p) => p.name);
      if (!out.some((t) => names.every((n) => t.includes(n))))
        out.push(`${listJoin(names)} are the same family. You don't just pick a Pokémon, you adopt the whole bloodline.`);
    });
    return out;
  }

  function observations(team) {
    const obs = [];
    const n = (f) => team.filter(f).length;
    const legends = n((p) => p.legendary || p.mythical);
    const avgBst = team.reduce((a, p) => a + p.bst, 0) / team.length;
    const avgW = team.reduce((a, p) => a + p.weight, 0) / team.length;
    const middles = n((p) => p.stage >= 2 && !p.final);
    const unevolved = n((p) => !p.final && p.stage === 1);
    const friend = n((p) => p.evo === "friendship");
    const trade = n((p) => p.evo === "trade");
    const starters = n((p) => p.tags.includes("starter"));
    const pseudo = n((p) => p.tags.includes("pseudo"));

    const typeCount = {};
    team.forEach((p) => p.types.forEach((t) => (typeCount[t] = (typeCount[t] || 0) + 1)));
    const shared = Object.keys(typeCount).filter((t) => typeCount[t] === team.length);
    const dominant = Object.keys(typeCount).sort((a, b) => typeCount[b] - typeCount[a])[0];

    const colors = {};
    team.forEach((p) => (colors[p.color] = (colors[p.color] || 0) + 1));
    const topColor = Object.keys(colors).sort((a, b) => colors[b] - colors[a])[0];

    if (shared.length) obs.push(`A mono-${cap(shared[0])} team. You found your thing and you're not leaving it.`);
    else if (typeCount[dominant] >= 3) obs.push(`${cap(num(typeCount[dominant]))} ${cap(dominant)} types. ${pick(TYPES[dominant].line, { id: 0 })}`);
    if (legends === 0 && avgBst < 500) obs.push("No legendaries, no stat-padding. You win with what you raised.");
    if (legends >= 3) obs.push(`${cap(num(legends))} legendaries or mythicals. You want the box art, and you're not hiding it.`);
    if (friend >= 2) obs.push(`${cap(num(friend))} friendship evolutions. This team runs on trust.`);
    if (trade >= 2) obs.push(`${cap(num(trade))} trade evolutions. You needed other people to build this team, and you know it.`);
    if (middles >= 2) obs.push(`${cap(num(middles))} middle evolutions. You like things mid-journey.`);
    if (unevolved >= 3) obs.push("Mostly unevolved. You'd rather keep them the way you met them.");
    if (team.every((p) => p.final) && legends < 3) obs.push("Every pick is fully evolved. You finish what you start.");
    if (starters >= 3) obs.push(`${cap(num(starters))} starters. You'd restart the game just to pick again.`);
    if (pseudo >= 2) obs.push(`${cap(num(pseudo))} pseudo-legendaries. You don't mind a grind if the payoff is huge.`);
    if (avgBst < 420) obs.push("On paper this is an underdog squad. That's the point.");
    if (avgBst > 560) obs.push("This team is stacked. You came here to win.");
    if (colors[topColor] >= 4) obs.push(`${cap(num(colors[topColor]))} ${topColor} Pokémon. Whether you meant to or not, you have an aesthetic.`);
    if (avgW > 200) obs.push("This team averages over 200 kg per Pokémon. You like your units heavy.");
    return obs;
  }

  function vibeSentence(team) {
    const gens = [...new Set(team.map((p) => p.gen))].sort((a, b) => a - b);
    const lo = gens[0], hi = gens[gens.length - 1];
    let g;
    if (gens.length === 1) g = `all ${GEN[lo]}`;
    else if (gens.length >= 5) g = `spread across ${num(gens.length)} generations`;
    else if (hi <= 2) g = "all Gen 1–2";
    else if (lo >= 7) g = `all Gen ${lo} and up`;
    else g = `Gen ${lo} through ${hi}`;

    const legends = team.filter((p) => p.legendary || p.mythical).length;
    const l = legends === 0 ? "zero legendaries" : legends === 1 ? "one legendary" : `${num(legends)} legendaries`;

    const present = new Set(team.flatMap((p) => p.types));
    const missing = ["psychic", "electric", "dragon", "fairy", "steel", "water", "fire"]
      .filter((t) => !present.has(t)).slice(0, 3).map((t) => "no " + cap(t));
    return `It's ${g}, with ${listJoin([l, ...missing])}.`;
  }

  function read(ids) {
    USED = new Set();
    const team = ids.map((i) => byId[i]).filter(Boolean);
    const totals = {};
    DIM_KEYS.forEach((k) => (totals[k] = 0));
    const picks = team.map((p) => {
      const s = scorePick(p);
      add(totals, s);
      return { p, text: pickText(p), dims: s };
    });

    // z-score each dimension against a random team of the same size
    const z = {};
    DIM_KEYS.forEach((k) => {
      const n = team.length;
      z[k] = (totals[k] - BASE[k].mean * n) / (BASE[k].sd * Math.sqrt(n));
    });
    const ranked = DIM_KEYS.slice().sort((a, b) => z[b] - z[a] || DIM_KEYS.indexOf(a) - DIM_KEYS.indexOf(b));
    const [d1, d2, d3] = ranked.map((k) => DIMS[k]);
    const zmin = Math.min(...Object.values(z)), zmax = Math.max(...Object.values(z));
    const norm = (k) => (zmax === zmin ? 0.5 : 0.08 + 0.92 * (z[k] - zmin) / (zmax - zmin));

    return {
      sign: {
        key: ranked[0],
        title: `The ${d2.adj} ${d1.title}`,
        glyph: d1.glyph,
        color: d1.color,
        color2: d2.color,
      },
      headline: `You're the ${d1.headAdj} ${d2.headNoun}, with ${d3.with}.`,
      picks,
      combos: combos(ids),
      vibe: `${vibeSentence(team)} ${d1.teamLine}`,
      observations: observations(team).slice(0, 4),
      blend: `${d1.core} ${d2.mod} Rounding out your top three is the ${d3.title}, so ${d3.with} is part of the package too.`,
      top3: ranked.slice(0, 3).map((k) => ({ title: DIMS[k].title, glyph: DIMS[k].glyph, color: DIMS[k].color })),
      bestWith: `The ${DIMS[d1.best].adj} ${DIMS[d1.best].title}`,
      clashWith: `The ${DIMS[d1.clash].adj} ${DIMS[d1.clash].title}`,
      profile: ranked.map((k) => ({ key: k, label: DIMS[k].title, color: DIMS[k].color, value: norm(k) })),
    };
  }

  function toText(r) {
    return [
      `My Pokémon sign: ${r.sign.title} ${r.sign.glyph}`,
      r.headline,
      "",
      ...r.picks.map((x) => `${x.p.name}: ${x.text}`),
      "",
      "Team vibe: " + r.vibe,
    ].join("\n");
  }

  window.Zodiac = { read, toText, byId, traits, pickText };
})();
