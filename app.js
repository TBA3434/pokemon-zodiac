// ---------- CONFIG ----------
// Where your sprite images live. Default expects sprites/0001.jpg … sprites/1025.jpg
// (tools/rename_sprites.py makes that for you). Change the extension here if yours are .png/.webp.
const SPRITE = (id) => `sprites/${String(id).padStart(4, "0")}.jpg`;
const TEAM_SIZE = 6;
// ----------------------------

(function () {
  const P = window.POKEMON, TYPES = window.TYPES, GEN = window.GEN_NAMES, Z = window.Zodiac;
  const $ = (s) => document.querySelector(s);
  const grid = $("#grid"), slots = $("#slots"), readBtn = $("#readBtn");
  const picker = $("#picker"), result = $("#result");
  let team = [];
  const tiles = {};

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (id) => "#" + String(id).padStart(4, "0");
  const TRAIT_LABEL = {
    mythical: "Mythicals", legendary: "Legendaries", ultra: "Ultra Beasts", paradox: "Paradox Pokémon",
    baby: "Baby Pokémon", friendship: "Friendship evolutions", trade: "Trade evolutions", stone: "Stone evolutions",
    special: "Weird evolution methods", middle: "Middle evolutions", unevolved: "Unevolved picks",
    pseudo: "Pseudo-legendaries", starter: "Starters", fossil: "Fossils", underdog: "Low-stat underdogs",
    single: "Pokémon that never evolve", stat_atk: "High Attack", stat_def: "High Defense", stat_spa: "High Sp. Atk",
    stat_spd: "High Sp. Def", stat_spe: "High Speed", stat_hp: "High HP", heavy: "Heavyweights", tiny: "Tiny Pokémon",
  };
  const typeChip = (t) => `<span class="type" style="--c:${TYPES[t].color}">${t}</span>`;

  function sprite(p, cls = "") {
    const c = TYPES[p.types[0]].color;
    return `<span class="sprite ${cls}" style="--c:${c}">
      <img src="${SPRITE(p.id)}" alt="${esc(p.name)}" loading="lazy" decoding="async"
           onload="this.classList.add('ok')" onerror="this.remove()" />
      <span class="fallback" aria-hidden="true">${esc(p.name.slice(0, 2))}</span>
    </span>`;
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 1800);
  }

  // ---------- PICKER ----------
  function buildFilters() {
    Object.entries(GEN).forEach(([g, n]) => $("#genFilter").insertAdjacentHTML("beforeend", `<option value="${g}">Gen ${g} · ${n}</option>`));
    Object.keys(TYPES).forEach((t) => $("#typeFilter").insertAdjacentHTML("beforeend", `<option value="${t}">${t[0].toUpperCase() + t.slice(1)}</option>`));
  }

  function buildGrid() {
    const frag = document.createDocumentFragment();
    P.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.dataset.id = p.id;
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = `${sprite(p)}<span class="num">${num(p.id)}</span><span class="name">${esc(p.name)}</span>`;
      b.addEventListener("click", () => toggle(p.id));
      tiles[p.id] = b;
      frag.appendChild(b);
    });
    grid.appendChild(frag);
  }

  function applyFilters() {
    const q = $("#search").value.trim().toLowerCase().replace(/^#/, "");
    const g = $("#genFilter").value, t = $("#typeFilter").value;
    let shown = 0;
    P.forEach((p) => {
      const ok =
        (!q || p.name.toLowerCase().includes(q) || String(p.id) === q.replace(/^0+/, "")) &&
        (!g || p.gen === +g) &&
        (!t || p.types.includes(t));
      tiles[p.id].hidden = !ok;
      if (ok) shown++;
    });
    $("#count").textContent = `${shown} shown`;
  }

  function toggle(id) {
    const i = team.indexOf(id);
    if (i >= 0) team.splice(i, 1);
    else if (team.length >= TEAM_SIZE) return toast("Your team's full. Tap a slot to remove one.");
    else team.push(id);
    renderTeam();
  }

  function renderTeam() {
    slots.innerHTML = "";
    for (let i = 0; i < TEAM_SIZE; i++) {
      const id = team[i];
      const li = document.createElement("li");
      if (id) {
        const p = Z.byId[id];
        li.innerHTML = `<button type="button" class="slot filled" title="Remove ${esc(p.name)}">${sprite(p, "sm")}<span>${esc(p.name)}</span><span class="x" aria-hidden="true">×</span></button>`;
        li.firstChild.addEventListener("click", () => toggle(id));
      } else {
        li.innerHTML = `<span class="slot empty">${i + 1}</span>`;
      }
      slots.appendChild(li);
    }
    Object.values(tiles).forEach((t) => {
      const on = team.includes(+t.dataset.id);
      t.classList.toggle("picked", on);
      t.setAttribute("aria-pressed", on);
    });
    const left = TEAM_SIZE - team.length;
    readBtn.disabled = left > 0;
    readBtn.textContent = left > 0 ? `Pick ${left} more` : "Reveal my sign ✦";
  }

  // ---------- RESULT ----------
  function showResult(ids) {
    const r = Z.read(ids);
    const bar = (d, i) => {
      const D = window.DIMS[d.key];
      const types = Object.keys(TYPES).filter((t) => (TYPES[t].dims[d.key] || 0) >= 1).map((t) => typeChip(t)).join("");
      const traits = Object.keys(window.TRAIT_LINES).filter((t) => (window.TRAIT_LINES[t].dims[d.key] || 0) >= 1 && TRAIT_LABEL[t]).map((t) => TRAIT_LABEL[t]);
      const mine = r.picks.map((x) => ({ n: x.p.name, v: x.dims[d.key] || 0 })).filter((x) => x.v >= 1).sort((a, b) => b.v - a.v).slice(0, 3).map((x) => x.n);
      return `<details class="bar-item">
        <summary class="bar"><span class="bar-label">${D.glyph} ${d.label}</span><span class="bar-track"><span class="bar-fill" style="width:${Math.round(d.value * 100)}%;background:${d.color}"></span></span><span class="chev" aria-hidden="true">▾</span></summary>
        <div class="bar-body" style="--c:${d.color}">
          <p>${esc(D.desc)}</p>
          <p><strong>Strength:</strong> ${esc(D.strength)}<br><strong>Blind spot:</strong> ${esc(D.blind)}</p>
          ${types ? `<p class="small"><strong>Types that feed it:</strong></p><div class="types wrap">${types}</div>` : ""}
          ${traits.length ? `<p class="small"><strong>Traits that feed it:</strong> ${esc(traits.join(", "))}</p>` : ""}
          <p class="small"><strong>On your team:</strong> ${mine.length ? esc(mine.join(", ")) : "nobody leans hard this way"}</p>
        </div>
      </details>`;
    };

    result.innerHTML = `
      <section class="sign-card" style="--c1:${r.sign.color};--c2:${r.sign.color2}">
        <div class="sign-glyph">${r.sign.glyph}</div>
        <p class="eyebrow">Your trainer sign</p>
        <h1>${esc(r.sign.title)}</h1>
        <p class="headline">${esc(r.headline)}</p>
        <div class="team-row">${r.picks.map((x) => sprite(x.p, "md")).join("")}</div>
      </section>

      <section class="panel">
        <h2>Your picks</h2>
        <div class="picks">
          ${r.picks.map((x) => `
            <article class="pick">
              ${sprite(x.p, "md")}
              <div>
                <h3>${esc(x.p.name)} <span class="num">${num(x.p.id)}</span></h3>
                <div class="types">${x.p.types.map(typeChip).join("")}</div>
                <p>${esc(x.text)}</p>
              </div>
            </article>`).join("")}
        </div>
      </section>

      ${r.combos.length ? `<section class="panel combos"><h2>Hidden combos</h2>${r.combos.map((c) => `<p>✦ ${esc(c)}</p>`).join("")}</section>` : ""}

      <section class="panel">
        <h2>Team vibe</h2>
        <p class="vibe">${esc(r.vibe)}</p>
        ${r.observations.length ? `<ul class="obs">${r.observations.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
      </section>

      <section class="panel two-col">
        <div>
          <h2>${esc(r.sign.title)}</h2>
          <div class="top3">${r.top3.map((t, i) => `<span class="pill" style="--c:${t.color}"><b>${i + 1}</b> ${t.glyph} ${esc(t.title)}</span>`).join("")}</div>
          <p>${esc(r.blend)}</p>
          <p><strong>Best battle buddy:</strong> ${esc(r.bestWith)}<br><strong>Natural rival:</strong> ${esc(r.clashWith)}</p>
        </div>
        <div>
          <h2>Your chart</h2>
          <p class="small muted">Tap a sign to see what it means.</p><div class="bars">${r.profile.map(bar).join("")}</div>
        </div>
      </section>

      <section class="share">
        <button class="btn primary" id="copyLink" type="button">Copy link to my sign</button>
        <button class="btn" id="copyText" type="button">Copy as text</button>
        <button class="btn ghost" id="again" type="button">Pick a new team</button>
      </section>`;

    picker.hidden = true;
    result.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });

    $("#copyLink").onclick = () => copy(location.href, "Link copied");
    $("#copyText").onclick = () => copy(Z.toText(r) + "\n\n" + location.href, "Reading copied");
    $("#again").onclick = () => { history.pushState("", "", location.pathname); route(); };
  }

  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { prompt("Copy this:", text); }
  }

  // ---------- ROUTING (shareable #t=1-2-3-4-5-6) ----------
  function parseHash() {
    const m = location.hash.match(/t=([\d-]+)/);
    if (!m) return null;
    const ids = m[1].split("-").map(Number).filter((n) => Z.byId[n]);
    return ids.length === TEAM_SIZE && new Set(ids).size === TEAM_SIZE ? ids : null;
  }

  function route() {
    const ids = parseHash();
    if (ids) { team = ids.slice(); renderTeam(); showResult(ids); }
    else { result.hidden = true; picker.hidden = false; }
  }

  readBtn.addEventListener("click", () => {
    if (team.length !== TEAM_SIZE) return;
    location.hash = "t=" + team.join("-");
  });
  $("#clearBtn").addEventListener("click", () => { team = []; renderTeam(); });
  ["#search", "#genFilter", "#typeFilter"].forEach((s) => $(s).addEventListener("input", applyFilters));
  window.addEventListener("hashchange", route);
  window.addEventListener("popstate", route);

  buildFilters();
  buildGrid();
  applyFilters();
  renderTeam();
  route();
})();
