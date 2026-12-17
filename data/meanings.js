// What every trait MEANS. All of this is hand-editable.
// The engine scores each pick across 8 "dimensions", then the top two
// decide your sign: "The {adj of #2} {title of #1}", e.g. "The Loyal Brawler".

window.DIMS = {
  loyal: {
    title: "Companion", adj: "Loyal", glyph: "∞", color: "#4cc38a",
    headAdj: "loyal", headNoun: "ride-or-die", with: "a soft spot for strays",
    desc: "You pick the partner, not the trophy. You raised these Pokémon from the start, and you'd rather lose with them than win with strangers.",
    strength: "People trust you, because you've never dropped anyone who didn't deserve it.",
    blind: "You keep things around long after they stopped working for you.",
    best: "heart", clash: "ambition",
    teamLine: "A ride-or-die squad you would never put in the box.",
  },
  fire: {
    title: "Brawler", adj: "Hot-Blooded", glyph: "▲", color: "#ff6b4a",
    headAdj: "fired-up", headNoun: "brawler", with: "a temper",
    desc: "You run hot. You fight first, solve the problem in the middle of the fight, and apologize later if it was actually your fault.",
    strength: "You never freeze. When something's unfair, you're already moving.",
    blind: "Your fuse is short, and not every fight is yours to fight.",
    best: "loyal", clash: "mind",
    teamLine: "A team that hits first and asks questions later.",
  },
  rebel: {
    title: "Contrarian", adj: "Underdog", glyph: "✕", color: "#b47cff",
    headAdj: "contrarian", headNoun: "underdog", with: "a contrarian streak",
    desc: "You skip the meta on purpose. You like the weird pick, the in-between form, the Pokémon everyone else boxed. If it's popular, you're already suspicious of it.",
    strength: "You find value nobody else sees, and you'll defend it to the death.",
    blind: "Sometimes the popular thing is popular because it's good.",
    best: "wild", clash: "ambition",
    teamLine: "A team built out of everyone else's bench.",
  },
  ambition: {
    title: "Champion", adj: "Relentless", glyph: "♛", color: "#f5c542",
    headAdj: "ambitious", headNoun: "closer", with: "something to prove",
    desc: "You build to win. Big stats, big names, big energy. You're not shy about wanting the best, and you'll put in the hours to get it.",
    strength: "You finish. Your team is built to go all the way, and it usually does.",
    blind: "Not everything is a ladder. Some things are just for fun.",
    best: "mind", clash: "rebel",
    teamLine: "A team built to go all the way.",
  },
  heart: {
    title: "Guardian", adj: "Tender", glyph: "❤", color: "#ff8fb8",
    headAdj: "big-hearted", headNoun: "softie", with: "feelings you keep under armor",
    desc: "You pick with your heart. Sad lore, cute faces, Pokémon that take care of others: they all land with you, and you protect what you love.",
    strength: "You make people feel safe. You notice who's left out.",
    blind: "You carry other people's weight and don't say when it's too much.",
    best: "loyal", clash: "fire",
    teamLine: "A team that takes care of its own.",
  },
  mind: {
    title: "Strategist", adj: "Calculated", glyph: "◈", color: "#5aa9ff",
    headAdj: "calculating", headNoun: "strategist", with: "a plan for everything",
    desc: "You think three turns ahead. Psychic power, clever designs, Pokémon that win with their heads: you like outsmarting people more than overpowering them.",
    strength: "You read people and situations fast, and you're usually right.",
    blind: "You can overthink a simple thing into a complicated one.",
    best: "ambition", clash: "wild",
    teamLine: "A team that wins on the planning screen.",
  },
  wild: {
    title: "Wildcard", adj: "Chaotic", glyph: "ϟ", color: "#36d6e7",
    headAdj: "restless", headNoun: "wildcard", with: "zero chill",
    desc: "You're fast, unpredictable and a little electric. You like speed, surprises and Pokémon that feel like they might go off at any second.",
    strength: "You make things happen. Boredom doesn't stand a chance around you.",
    blind: "Starting is your favorite part, and finishing is your least.",
    best: "rebel", clash: "grounded",
    teamLine: "A team that might win, and will definitely be loud about it.",
  },
  grounded: {
    title: "Anchor", adj: "Steadfast", glyph: "■", color: "#c49a6c",
    headAdj: "steady", headNoun: "anchor", with: "a stubborn streak",
    desc: "You're built like a wall. Rock, ground, big defenses: you'd rather outlast a problem than outrun it, and you're the calm one when things go sideways.",
    strength: "Unshakeable. People lean on you without even noticing.",
    blind: "Change is hard for you, even when it's good.",
    best: "heart", clash: "wild",
    teamLine: "A team that simply does not move.",
  },
};

// How each type pushes the dimensions, plus lines used when a Pokémon
// has no hand-written read. Any "line"/"text" can be a string or an array of
// variants; the engine picks one per Pokémon so teams don't read the same.
window.TYPES = {
  normal:   { dims: { loyal: 1, grounded: 0.5 }, color: "#a8a77a", line: ["Normal type: you don't need a gimmick. You like things honest and reliable.", "Normal type: the people who look plain are usually the most dependable in the room."] },
  fire:     { dims: { fire: 1.5 }, color: "#ee8130", line: ["Fire type: you run hot, and you like it that way.", "Fire type: you bring the heat, whether the room asked for it or not."] },
  water:    { dims: { heart: 1, loyal: 0.5 }, color: "#6390f0", line: ["Water type: you go with the flow until you become the current.", "Water type: calm on the surface, with a lot going on underneath."] },
  grass:    { dims: { grounded: 1, heart: 0.5 }, color: "#7ac74c", line: ["Grass type: you grow slow and steady, and you don't need to rush.", "Grass type: you need sunlight, snacks and a little patience from people."] },
  electric: { dims: { wild: 1.5, mind: 0.5 }, color: "#f7d02c", line: ["Electric type: you've got energy to spare and zero patience for slow.", "Electric type: you're the jolt a group chat needs at 1 a.m."] },
  ice:      { dims: { mind: 0.5, rebel: 0.5, heart: 0.5 }, color: "#96d9d6", line: ["Ice type: cool on the outside. People who get past that are lucky.", "Ice type: you picked one of the hardest types to use, and you like that about it."] },
  fighting: { dims: { fire: 1.5, loyal: 0.5 }, color: "#c22e28", line: ["Fighting type: you settle things directly.", "Fighting type: discipline, sweat and a little bit of showing off."] },
  poison:   { dims: { rebel: 1.5 }, color: "#a33ea1", line: ["Poison type: a little toxic, a lot misunderstood.", "Poison type: you're an acquired taste, and the people who acquire it stay."] },
  ground:   { dims: { grounded: 1.5 }, color: "#e2bf65", line: ["Ground type: you're the one standing still when everything shakes.", "Ground type: you keep your feet planted and your opinions firmer."] },
  flying:   { dims: { wild: 1.5 }, color: "#a98ff3", line: ["Flying type: you need room to move, or you get restless.", "Flying type: you like the view from a little above it all."] },
  psychic:  { dims: { mind: 1.5 }, color: "#f95587", line: ["Psychic type: you're in your head a lot, and it's a good head.", "Psychic type: you read the room before anyone else has walked in."] },
  bug:      { dims: { rebel: 1, grounded: 0.5 }, color: "#a6b91a", line: ["Bug type: underrated, everywhere, and tougher than people give you credit for.", "Bug type: you were the kid flipping over rocks to see what was under there."] },
  rock:     { dims: { grounded: 1.5, fire: 0.5 }, color: "#b6a136", line: ["Rock type: stubborn, and proud of it.", "Rock type: you'd rather take the hit than move out of the way."] },
  ghost:    { dims: { rebel: 1, heart: 0.5 }, color: "#735797", line: ["Ghost type: you've got a dark sense of humor and a soft spot underneath it.", "Ghost type: you like the stories people tell in the dark."] },
  dragon:   { dims: { ambition: 1.5, fire: 0.5 }, color: "#6f35fc", line: ["Dragon type: you want the power fantasy, and that's fair.", "Dragon type: you aim high and you don't apologize for it."] },
  dark:     { dims: { rebel: 1, fire: 0.5, mind: 0.5 }, color: "#705746", line: ["Dark type: you play by your own rules, and you play smart.", "Dark type: you know what a cheap shot is, and you use it sparingly."] },
  steel:    { dims: { grounded: 1, ambition: 0.5, mind: 0.5 }, color: "#b7b7ce", line: ["Steel type: built to last, and hard to dent.", "Steel type: you resist almost everything, including advice."] },
  fairy:    { dims: { heart: 1.5, wild: 0.5 }, color: "#d685ad", line: ["Fairy type: soft-looking, and secretly one of the toughest types in the game.", "Fairy type: cute is a strategy, and you know it."] },
};

// Trait sentences used to build a read for any Pokémon without a hand-written one.
// {name}, {item}, {stat} and {genus} get filled in. {item} already includes "a"/"an".
window.TRAIT_LINES = {
  mythical:   { dims: { wild: 1, mind: 1 }, text: ["{name} is a Mythical. Most people never saw one in-game. You want the thing that isn't on the menu.", "{name} is a Mythical, usually locked behind an event. You like being in the know."] },
  legendary:  { dims: { ambition: 2 }, text: ["{name} is a legendary, pure box-art energy. You pick to win, and you're not shy about it.", "{name} is a legendary. You go big or you don't go.", "You picked {name}, a legendary. You like a Pokémon with its own cutscene."] },
  ultra:      { dims: { wild: 1.5, rebel: 0.5 }, text: ["{name} is an Ultra Beast from another dimension. You've always felt a little like you came from somewhere else.", "{name} is an Ultra Beast, and nobody really knows what it wants. People say that about you too."] },
  paradox:    { dims: { wild: 1, ambition: 0.5 }, text: ["{name} is a Paradox Pokémon, a version of something that shouldn't exist yet. You're either ahead of your time or stuck in the past, on purpose.", "{name} is a Paradox Pokémon pulled from another time. You don't fit neatly into this one either."] },
  baby:       { dims: { heart: 1.5 }, text: ["{name} is a baby Pokémon. You picked it before it became anything, which says you love potential more than polish.", "{name} is a baby. You're the one who holds the door and remembers birthdays."] },
  friendship: { dims: { loyal: 2 }, text: ["{name} only evolves through friendship. You're slow to trust, and once you're in, you're all the way in.", "{name} evolves through friendship. You don't level people up, you bond with them."] },
  trade:      { dims: { loyal: 0.5, rebel: 0.5 }, text: ["{name} only evolves by trading. You know some growth needs someone else, and you're not too proud to hand yourself over.", "{name} needs a trade to evolve. You do your best work when someone else is in the loop."] },
  stone:      { dims: { ambition: 0.5, wild: 0.5 }, text: ["{name} evolves with {item}. You like a clean, decisive upgrade over a long grind.", "{name} skipped the grind and evolved with {item}. You know a shortcut when you see one."] },
  special:    { dims: { rebel: 1, mind: 0.5 }, text: ["{name} has one of those weird evolution conditions nobody remembers. You like things with a secret handshake.", "{name} evolves in a way you have to look up. You're into the obscure stuff."] },
  middle:     { dims: { rebel: 1.5 }, text: ["{name} is a middle evolution, and you picked it over the final form. You're more comfortable growing than arriving.", "{name} is the middle of its line. You like the awkward in-between phase more than the finished product.", "You stopped at {name} instead of evolving it. You like things mid-journey."] },
  unevolved:  { dims: { heart: 0.5, rebel: 1 }, text: ["{name} can still evolve, and you picked it anyway. You'd rather keep the original than chase the upgrade.", "You kept {name} unevolved. You like people as they are, not as they could be.", "{name} is the first form of its line. You're loyal to beginnings."] },
  pseudo:     { dims: { ambition: 1.5 }, text: ["{name} is part of a pseudo-legendary line: a slow grind with a huge payoff. You'll put in the work if the ceiling is high.", "{name} is part of a pseudo-legendary line. You play the long game for the big finish."] },
  starter:    { dims: { loyal: 1 }, text: ["{name} is a starter, the partner you were handed on day one. You stay loyal to where you started.", "{name} is a fully evolved starter. You remember who was with you from the beginning."] },
  fossil:     { dims: { grounded: 0.5, mind: 0.5 }, text: ["{name} was revived from a fossil. You're an old soul with a thing for history.", "{name} came back from a fossil. You love things everyone thought were gone."] },
  underdog:   { dims: { rebel: 1.5, loyal: 0.5 }, text: ["{name} is, on paper, one of the weaker Pokémon out there. You don't care. You pick what you like, not what the stat sheet says.", "Nobody's putting {name} on a tournament team. You picked it anyway, because you like it.", "{name} has low stats, and you don't care. You root for the underdog every time."] },
  single:     { dims: { grounded: 0.5, rebel: 0.5 }, text: ["{name} never evolves. It's exactly what it is, and so are you.", "{name} has no evolutions. One and done, no upgrades needed.", "{name} stands alone with no evolution line. You don't need a family tree to know who you are."] },
  stat_atk:   { dims: { fire: 1 }, text: ["{name} is all offense ({stat} Attack). You'd rather hit first than plan.", "With {stat} Attack, {name} hits hard. You don't do half-measures."] },
  stat_def:   { dims: { grounded: 1 }, text: ["{name} is built like a wall ({stat} Defense). You absorb a lot before you react.", "{name} has {stat} Defense. You're hard to rattle."] },
  stat_spa:   { dims: { mind: 1 }, text: ["{name} fights with its head ({stat} Sp. Atk). You win arguments, not fistfights.", "{name} packs {stat} Sp. Atk. Your words land harder than your fists."] },
  stat_spd:   { dims: { heart: 0.5, grounded: 0.5 }, text: ["{name} shrugs off special attacks ({stat} Sp. Def). Mean words don't land on you the way people hope.", "{name} has {stat} Sp. Def. Criticism rolls right off you."] },
  stat_spe:   { dims: { wild: 1 }, text: ["{name} is fast ({stat} Speed). You decide quickly and fix things on the fly.", "With {stat} Speed, {name} moves first. So do you."] },
  stat_hp:    { dims: { heart: 1 }, text: ["{name} has a huge HP pool ({stat}). You can take a beating and keep showing up.", "{name} has {stat} HP. You're the one still standing at the end of the night."] },
  heavy:      { dims: { grounded: 0.5 }, text: ["{name} weighs {stat} kg. You have presence. People feel it when you walk in."] },
  tiny:       { dims: { wild: 0.5 }, text: ["{name} weighs under a kilogram. Small and bold is a whole personality."] },
};

// Special combos: picking several of these together unlocks a line.
// "min" = how many of the ids you need (defaults to all of them).
window.COMBOS = [
  { ids: [144, 145, 146], text: "All three legendary birds. You collect sets, and you can't leave one behind." },
  { ids: [243, 244, 245], min: 2, text: "Legendary beasts: you chased the roaming ones across the map. That's patience or obsession, and probably both." },
  { ids: [377, 378, 379, 486, 894, 895], min: 2, text: "Multiple Regis. You respect a puzzle, and you read the braille." },
  { ids: [380, 381], text: "Latias and Latios together. You don't split up a duo." },
  { ids: [382, 383, 384], min: 2, text: "Weather trio: you like big forces that keep each other in check." },
  { ids: [483, 484, 487], min: 2, text: "Creation trio. You think about time, space and the rules underneath everything." },
  { ids: [480, 481, 482], min: 2, text: "Lake guardians: knowledge, emotion and willpower. You want all three in balance." },
  { ids: [638, 639, 640, 647], min: 2, text: "Swords of Justice. You have a strong sense of right and wrong, and you'll act on it." },
  { ids: [785, 786, 787, 788], min: 2, text: "Multiple Tapus. You're protective of your island, whatever your island is." },
  { ids: [791, 792], text: "Solgaleo and Lunala: sun and moon. You see both sides of things." },
  { ids: [888, 889], text: "Zacian and Zamazenta: sword and shield. Offense and defense, and you won't pick." },
  { ids: [1007, 1008], text: "Koraidon and Miraidon: past and future in the same garage." },
  { ids: [641, 642, 645], min: 2, text: "Forces of Nature. You like your weather dramatic." },
  { ids: [643, 644, 646], min: 2, text: "Truth and ideals in one team. You argue both sides in your head." },
  { ids: [133, 134, 135, 136, 196, 197, 470, 471, 700], min: 2, text: "Multiple Eeveelutions. You can't commit to one future, so you took several." },
  { ids: [106, 107, 237], min: 2, text: "Hitmon squad. You settle things with a fair fight." },
  { ids: [311, 312], text: "Plusle and Minun. You're a cheerleader for your people." },
  { ids: [52, 24, 110, 202], min: 2, text: "Team Rocket's lineup. You root for the villains who never win, and honestly, same." },
  { ids: [25, 1, 6, 7, 12, 18, 57, 99, 89, 128, 143, 131], min: 3, text: "That's a lot of Ash's Kanto crew. You grew up on the anime, and it shows." },
  { ids: [104, 105, 115], min: 2, requireAny: [115], text: "Kangaskhan next to Cubone's line. There's a mom-shaped theme in this team, and you know it." },
  { ids: [25, 26, 172, 311, 312, 417, 587, 702, 777, 877, 921, 922, 923], min: 3, text: "Electric rodent collector. You know they're all Pikachu clones and you love every one of them." },
  { ids: [35, 36, 39, 40, 173, 174], min: 2, text: "Pink and round, twice. You're softer than your team lets on." },
  { ids: [92, 93, 94, 200, 429, 302, 353, 354, 355, 356, 477, 425, 426], min: 3, text: "A haunted house of a team. You like a little spooky." },
  { ids: [129, 130], text: "Magikarp and Gyarados. Before and after, side by side. You like to remember where something came from." },
  { ids: [143, 446], text: "Snorlax and Munchlax. The whole family's napping, and you respect it." },
];

// Words for gens
window.GEN_NAMES = { 1: "Kanto", 2: "Johto", 3: "Hoenn", 4: "Sinnoh", 5: "Unova", 6: "Kalos", 7: "Alola", 8: "Galar", 9: "Paldea" };
