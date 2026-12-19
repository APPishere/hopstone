//this file contains some data but in reality is just clickbait
const DAY_NIGHT_THEMES = {
  morning: {
    skyTop: "#a8dcf2",
    skyBottom: "#9ed9f5",
    waterTop: "#3895d3",
    waterBottom: "#2065a0",
    tintTop: "rgba(56, 149, 211, 0.25)",
    tintBottom: "rgba(16, 68, 118, 0.58)",
    ripple: "#4ea9e3",
    hudText: "#142433",
    isNight: false,
  },
  day: {
    skyTop: "#87CEEB",
    skyBottom: "#87CEEB",
    waterTop: "#2b7bb9",
    waterBottom: "#19568e",
    tintTop: "rgba(43, 123, 185, 0.30)",
    tintBottom: "rgba(12, 52, 96, 0.65)",
    ripple: "#3b92cf",
    hudText: "#142433",
    isNight: false,
  },
  night: {
    skyTop: "#0b1528",
    skyBottom: "#132644",
    waterTop: "#113157",
    waterBottom: "#07162c",
    tintTop: "rgba(17, 49, 87, 0.38)",
    tintBottom: "rgba(5, 16, 34, 0.78)",
    ripple: "#1e4d7b",
    hudText: "#f4f8fb",
    isNight: true,
  },
};

const MOON_PHASE_IMGS = [
  loadImg("assets/nomoon.png"),
  loadImg("assets/waxing_cresent.png"),
  loadImg("assets/first_quarter.png"),
  loadImg("assets/waxing_gibbous.png"),
  loadImg("assets/full moon.png"),
  loadImg("assets/waning_gibbous.png"),
  loadImg("assets/third_quarter.png"),
  loadImg("assets/waning_crecent.png"),
];

function getMoonPhaseIndex(date = new Date()) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2026, 11, 9, 0, 52);
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const cycle = (((daysSince / synodicMonth) % 1) + 1) % 1;
  return Math.floor(cycle * 8 + 0.5) % 8;
}

let nightStars = null;
let lastSyncedPhase = "";

function getSkyPhase() {
  const mode = typeof saveData !== "undefined" ? saveData.dayNightMode : "auto";
  if (mode === "morning" || mode === "day" || mode === "night") return mode;
  const h = new Date().getHours();
  if (h >= 5 && h <= 10) return "morning";
  if (h >= 11 && h <= 18) return "day";
  return "night";
}

function getSkyTheme() {
  return DAY_NIGHT_THEMES[getSkyPhase()] || DAY_NIGHT_THEMES.day;
}

function getNightStars() {
  if (nightStars) return nightStars;
  const rng = mulberry32(918273);
  nightStars = [];
  for (let i = 0; i < 48; i++) {
    nightStars.push({
      nx: rng(),
      ny: 0.04 + rng() * 0.82,
      size: rng() > 0.72 ? 3 : 2,
      phase: rng() * Math.PI * 2,
      speed: 1.2 + rng() * 2.4,
    });
  }
  return nightStars;
}

function loadImg(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const CHARACTERS = [
  {
    name: "Jeff",
    rarity: "Common",
    rarityClass: "rarity-common",
    odds: 70,
    color: "#2b7bb9",
    accent: "#8ecae6",
    idle: loadImg("assets/character1jeff.png"),
    jump: loadImg("assets/jeffjumpsprite.png"),
  },
    {
    name: "Jill",
    rarity: "Common",
    rarityClass: "rarity-common",
    odds: 70,
    color: "#2b7bb9",
    accent: "#8ecae6",
    idle: loadImg("assets/Jill.png"),
    jump: loadImg("assets/Jilljumpsprite.png"),
  },
  {
    name: "Intern",
    rarity: "Common",
    rarityClass: "rarity-common",
    odds: 70,
    color: "#2b7bb9",
    accent: "#8ecae6",
    idle: loadImg("assets/intern.png"),
    jump: loadImg("assets/internjumpsprite.png"),
    win: loadImg("assets/internwin.png"),
  },
  {
    name: "Business Man",
    rarity: "Rare",
    rarityClass: "rarity-rare",
    odds: 20,
    color: "#7e22ce",
    accent: "#c084fc",
    idle: loadImg("assets/character2.png"),
    jump: loadImg("assets/character2jump.png"),
    win: loadImg("assets/businesswin.png"),
  },
  {
    name: "Soldier",
    rarity: "Rare",
    rarityClass: "rarity-rare",
    odds: 20,
    color: "#7e22ce",
    accent: "#c084fc",
    idle: loadImg("assets/soldier.png"),
    jump: loadImg("assets/soldierjump.png"),
    win: loadImg("assets/soldierwin.png"),
  },
  {
    name: "Ninja",
    rarity: "Rare",
    rarityClass: "rarity-rare",
    odds: 20,
    color: "#7e22ce",
    accent: "#c084fc",
    idle: loadImg("assets/ninja.png"),
    jump: loadImg("assets/ninjajumpsprite.png"),
  },
  {
    name: "Musician",
    rarity: "Epic",
    rarityClass: "rarity-epic",
    odds: 10,
    color: "#ea580c",
    accent: "#ffd166",
    idle: loadImg("assets/musician.png"),
    jump: loadImg("assets/musicianjumpsprite.png"),
    win: loadImg("assets/musicmanwin.png")
  },
  {
    name: "Female Scientist",
    rarity: "Epic",
    rarityClass: "rarity-epic",
    odds: 10,
    color: "#ea580c",
    accent: "#ffd166",
    idle: loadImg("assets/ScienceWoman.png"),
    jump: loadImg("assets/scienewomanjump.png"),
    win: loadImg("assets/scientistwin.png"),
  },
  {
    name: "Sherlock Smokes",
    rarity: "Epic",
    rarityClass: "rarity-epic",
    odds: 10,
    color: "#ea580c",
    accent: "#ffd166",
    idle: loadImg("assets/sherlocksmokes.png"),
    jump: loadImg("assets/detectivejumpsprite.png"),
  },
  {
    name: "Martial Artist",
    rarity: "Common",
    rarityClass: "rarity-common",
    odds: 70,
    color: "#2b7bb9",
    accent: "#8ecae6",
    idle: loadImg("assets/martialarts.png"),
    jump: loadImg("assets/martialartsjump.png"),
  },
  {
    name: "Mechanic",
    rarity: "Rare",
    rarityClass: "rarity-rare",
    odds: 20,
    color: "#7e22ce",
    accent: "#c084fc",
    idle: loadImg("assets/mechanic.png"),
    jump: loadImg("assets/mechanicjumpsprite.png"),
    win: loadImg("assets/mechanicwin.png"),
  },
  {
    name: "Jill Croft",
    rarity: "Epic",
    rarityClass: "rarity-epic",
    odds: 10,
    color: "#ea580c",
    accent: "#ffd166",
    idle: loadImg("assets/jillcroft.png"),
    jump: loadImg("assets/jillcroftjump.png"),
    win: loadImg("assets/jillcroftwin.png"),
  },
  {
    name: "APP_here",
    rarity: "Mythic",
    rarityClass: "rarity-mythic",
    odds: 0.1,
    color: "#eab308",
    accent: "#fef08a",
    idle: loadImg("assets/OCcharacter.png"),
    jump: loadImg("assets/OCjumpsprite.png"),
    win: loadImg("assets/OCcharacterwin.png"),
    dome: loadImg("assets/domeanimation.png"),
  },
  {
    name: "Rip_n00b", 
    rarity: "Mythic",
    rarityClass: "rarity-mythic",
    odds: 0.1,
    color: "#eab308",
    accent: "#fef08a",
    idle: loadImg("assets/rip_n00b.png"),     
    jump: loadImg("assets/rip_n00bjump.png"),  
    win: loadImg("assets/rip_n00b.png"),
  },
  {
    name: "Fox_but_better",
    rarity: "Mythic",
    rarityClass: "rarity-mythic",
    odds: 0.1,
    color: "#eab308",
    accent: "#fef08a",
    idle: loadImg("assets/fox_better.png"),
    jump: loadImg("assets/fox_betterjump.png"),
    win: loadImg("assets/foxbighead.png"),
    winAnim: loadImg("assets/winanimfoxbetter.png"),
  },
];
const startIslandImg = loadImg("assets/startingisland.png");
const midIslandImg = loadImg("assets/midisland.png");
const endIslandImg = loadImg("assets/endisland.png");
const rockImgs = [
  loadImg("assets/ROCK.png"),
  loadImg("assets/ROCK2.png"),
  loadImg("assets/rock3.png"),
  loadImg("assets/rock4.png"),
];
const fishImg = loadImg("assets/fish.png");
const coralReef = loadImg("assets/coralreef.png");
const starImg = loadImg("assets/star.png");
const emptyStarImg = loadImg("assets/emptystar.png");
const musicNoteImg = loadImg("assets/musicnote.png");
const redXImg = loadImg("assets/redX.png");
const openXImg = loadImg("assets/openX.png");
const timerSpriteImg = loadImg("assets/timersprite.png");

function isReady(img) {
  return img.complete && img.naturalWidth > 0;
}

const BANNED_HUBS = new Set([
  //English
  "water", "earth", "air", "energy", "life", "time", "space",
  "sound", "light", "heat", "cold", "hot", "human", "nature", "matter",
  "thing", "stuff", "object", "whole", "good", "bad",
  "world", "place", "person", "people", "way", "day", "make", "use",
  "work", "move", "change", "feel", "mind", "power", "force",
  "a", "an", "the", "all", "also", "and", "or", "to", "of", "in", "is", "it", "this", "that",
  "something", "nothing", "everything", "word", "words","item","dictonary",
  "piece", "doohickey", "whatchamacallit", "somewhat", "fairly", "rather", "quite", "moderately",

  // Spanish 
  "agua", "tierra", "aire", "fuego", "energia", "vida", "tiempo", "espacio",
  "sonido", "luz", "calor", "frio", "caliente", "humano", "naturaleza", "materia",
  "cosa", "cosas", "objeto", "parte", "todo", "bueno", "malo",
  "mundo", "lugar", "persona", "gente", "manera", "forma", "dia", "hacer", "usar",
  "trabajo", "mover", "cambio", "sentir", "mente", "cuerpo", "poder", "fuerza",
  "un", "una", "el", "la", "los", "las", "todos", "tambien", "y", "o", "a", "de", "en", "es", "lo", "esto", "eso",
  "algo", "nada", "palabra", "palabras",

  // French
  "eau", "terre", "air", "feu", "energie", "vie", "temps", "espace",
  "son", "lumiere", "chaleur", "froid", "chaud", "humain", "nature", "matiere",
  "chose", "choses", "truc", "objet", "partie", "tout", "bon", "mauvais",
  "monde", "lieu", "personne", "gens", "facon", "maniere", "jour", "faire", "utiliser",
  "travail", "bouger", "changement", "sentir", "esprit", "corps", "pouvoir", "force",
  "un", "une", "le", "la", "les", "tous", "aussi", "et", "ou", "a", "de", "en", "dans", "est", "il", "ce", "ca", "cela",
  "quelque", "rien", "mot", "mots",

  // German
  "wasser", "erde", "luft", "feuer", "energie", "leben", "zeit", "raum",
  "klang", "licht", "warme", "kalte", "heiss", "heiß", "mensch", "natur", "materie",
  "ding", "dinge", "zeug", "objekt", "teil", "ganze", "gut", "schlecht",
  "welt", "ort", "person", "leute", "weg", "weise", "tag", "machen", "benutzen",
  "arbeit", "bewegen", "veranderung", "fuhlen", "geist", "verstand", "korper", "macht", "kraft",
  "ein", "eine", "der", "die", "das", "alle", "alles", "auch", "und", "oder", "zu", "von", "in", "ist", "es", "dies",
  "etwas", "nichts", "wort", "worter",

  //Portuguse 
  "agua", "terra", "ar", "fogo", "energia", "vida", "tempo", "espaco",
  "som", "luz", "calor", "frio", "quente", "humano", "natureza", "materia",
  "coisa", "coisas", "objeto", "parte", "todo", "bom", "ruim",
  "mundo", "lugar", "pessoa", "pessoas", "jeito", "forma", "maneira", "dia", "fazer", "usar",
  "trabalho", "mover", "mudanca", "sentir", "mente", "corpo", "poder", "forca",
  "um", "uma", "o", "a", "os", "as", "todos", "tudo", "tambem", "e", "ou", "para", "de", "em", "isso", "isto", "aquilo",
  "algo", "nada", "palavra", "palavras",

  //italian
  "acqua", "terra", "aria", "fuoco", "energia", "vita", "tempo", "spazio",
  "suono", "luce", "calore", "freddo", "caldo", "umano", "natura", "materia",
  "cosa", "cose", "roba", "oggetto", "parte", "tutto", "buono", "cattivo",
  "mondo", "posto", "luogo", "persona", "persone", "gente", "modo", "maniera", "giorno", "fare", "usare",
  "lavoro", "muovere", "cambio", "cambiamento", "sentire", "mente", "corpo", "potere", "forza",
  "un", "uno", "una", "il", "lo", "la", "i", "gli", "le", "tutti", "anche", "e", "o", "a", "di", "in", "questo", "quello",
  "qualcosa", "niente", "nulla", "parola", "parole",

  //math slop (gross)
  "math", "maths", "mathematics", "arithmetic", "algebra", "calculus", "trigonometry", "geometry",
  "add", "adding", "addition", "plus", "sum", "subtract", "subtracting", "subtraction", "minus",
  "multiply", "multiplying", "multiplication", "times", "divide", "dividing", "division",
  "quotient", "modulo", "equals", "equation", "formula", "calculate", "calculating",
  "calculation", "calculator", "compute", "exponent", "factorial", "fraction", "decimal",
  "percent", "percentage", "squared", "cubed",
  "matematicas", "aritmetica", "sumar", "suma", "mas", "restar", "resta", "menos",
  "multiplicar", "multiplicacion", "por", "dividir", "division", "igual", "ecuacion", "calcular", "calculadora",
  "mathematiques", "arithmetique", "ajouter", "soustraire", "soustraction", "multiplier",
  "fois", "diviser", "egal", "calculer", "calculatrice",
  "mathematik", "mathe", "arithmetik", "addieren", "summe", "subtrahieren", "subtraktion",
  "multiplizieren", "multiplikation", "mal", "dividieren", "gleich", "gleichung", "rechnen", "taschenrechner",
  "matematica", "somar", "soma", "adicao", "mais", "subtrair", "subtracao", "vezes", "equacao",
  "sommare", "somma", "addizione", "piu", "sottrarre", "sottrazione", "moltiplicare",
  "moltiplicazione", "per", "dividere", "uguale", "equazione", "calcolare", "calcolatrice",
]);
// stuff not allowed to be used as words for the game
// ignore this if your a player
const PROFANE_WORDS = new Set([
  "slave", "slaves", "slavery", "enslave", "enslaved",
  "nazi", "nazis", "hitler", "holocaust", "genocide",
  "lynch", "lynching", "rape", "rapist", "racist", "racism",
  "suicide", "terrorist", "terrorism", "pedophile", "incest",
  "molest", "slur", "slurs", "kkk", "swastika", "strip", "app_here sucks",
  "naked", "aphelion sucks"
]);
// no really ignore it.

const POLYGLOT_MODS = [
  { id: "en", label: "English Only", short: "EN", file: "pairs.txt", desc: "Only English Words" },
  { id: "es", label: "Spanish Only", short: "ES", file: "pairs_es.txt", desc: "Only Spanish Words" },
  { id: "fr", label: "French Only", short: "FR", file: "pairs_fr.txt", desc: "Only French Words" },
  { id: "de", label: "German Only", short: "DE", file: "pairs_de.txt", desc: "Only German Words" },
  { id: "it", label: "Italian Only", short: "IT", file: "pairs_it.txt", desc: "Only Italian Words" },
  { id: "pt", label: "Portuguese Only", short: "PT", file: "pairs_pt.txt", desc: "Only Portuguese Words" },
  { id: "random", label: "Truly Random", short: "RND", file: null, desc: "Any Language..." },
];

function getPolyglotModObj(id) {
  return POLYGLOT_MODS.find((m) => m.id === id) || POLYGLOT_MODS[0];
}

const TIDE_MODS = [
  { id: "calm", label: "Calm Waters", time: 35, desc: "35s per stone" },
  { id: "standard", label: "Standard", time: 25, desc: "25s per stone" },
  { id: "fog", label: "Fog", time: 5, desc: "5s per stone, Reward for 3 stars: 2 coins" },
];

function getTideModObj(id) {
  return TIDE_MODS.find((m) => m.id === id) || TIDE_MODS[1];
}

function getLuckyWeekendInfo(date = new Date()) {
  const dow = date.getDay();
  const active = dow === 5 || dow === 6 || dow === 0;
  if (!active) return { active: false, daysLeft: 0, dateLabel: "" };
  const daysLeft = dow === 5 ? 3 : dow === 6 ? 2 : 1;
  const dateLabel = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  return { active: true, daysLeft, dateLabel };
}

function normalizeForHub(word) {
  return word.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function isBannedHub(word) {
  const clean = normalizeForHub(word);
  if (BANNED_HUBS.has(clean)) return true;
  const tokens = clean.split(/[^\p{L}]+/u).filter(Boolean);
  return tokens.length > 0 && tokens.every((t) => BANNED_HUBS.has(t));
}

function isProfane(word) {
  const clean = word.trim().toLowerCase();
  if (!clean) return false;
  if (PROFANE_WORDS.has(clean)) return true;
  const parts = clean.split(/[^a-z0-9]+/);
  return parts.length > 1 && parts.some((p) => p && PROFANE_WORDS.has(p));
}

const profanityReady = (async () => {
  try {
    const res = await fetch("profanity_en.txt");
    if (!res.ok) return;
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const w = lines[i].trim().toLowerCase();
      if (w) PROFANE_WORDS.add(w);
    }
  } catch {}
})();

const DAILY_PUZZLES = [
  { start: "ocean", end: "mountain", par: 3, route: ["ocean", "island", "valley", "mountain"] },
  { start: "coffee", end: "galaxy", par: 4, route: ["coffee", "morning", "sunrise", "star", "galaxy"] },
  { start: "music", end: "forest", par: 4, route: ["music", "flute", "wood", "tree", "forest"] },
  { start: "winter", end: "volcano", par: 4, route: ["winter", "ice", "steam", "lava", "volcano"] },
  { start: "garden", end: "rocket", par: 4, route: ["garden", "sky", "cloud", "orbit", "rocket"] },
  { start: "river", end: "castle", par: 4, route: ["river", "bridge", "moat", "knight", "castle"] },
  { start: "shadow", end: "diamond", par: 4, route: ["shadow", "dark", "coal", "crystal", "diamond"] },
];

function getDayIndex() {
  const now = new Date();
  return Math.round(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shortestPathLength(start, end, adj, maxDepth) {
  if (BANNED_HUBS.has(start) || BANNED_HUBS.has(end)) return -1;
  if (start === end) return 0;
  const visited = new Set([start]);
  let queue = [start];
  let depth = 0;
  while (queue.length > 0 && depth < maxDepth) {
    depth++;
    const nextQueue = [];
    for (let i = 0; i < queue.length; i++) {
      const neighbors = adj.get(queue[i]);
      if (!neighbors) continue;
      for (let j = 0; j < neighbors.length; j++) {
        const next = neighbors[j];
        if (next === end) return depth;
        if (!visited.has(next) && !BANNED_HUBS.has(next) && !isProfane(next) && /^[a-z]+$/.test(next)) {
          visited.add(next);
          nextQueue.push(next);
        }
      }
    }
    queue = nextQueue;
  }
  return -1;
}
function shortestPathRoute(start, end, adj, maxDepth) {
  if (BANNED_HUBS.has(start) || BANNED_HUBS.has(end)) return null;
  const parent = new Map([[start, null]]);
  let queue = [start];
  for (let depth = 0; depth < maxDepth && queue.length > 0; depth++) {
    const next = [];
    for (const word of queue) {
      for (const n of adj.get(word) || []) {
        if (parent.has(n)) continue;
        if (n !== end && (BANNED_HUBS.has(n) || isProfane(n) || !/^[a-z]+$/.test(n))) continue;
        parent.set(n, word);
        if (n === end) {
          const route = [];
          for (let w = end; w !== null; w = parent.get(w)) route.unshift(w);
          return route;
        }
        next.push(n);
      }
    }
    queue = next;
  }
  return null;
}
const DAILY_MID_FALLBACKS = [
  { start: "ocean", mid: "knight", end: "rocket", par: 6, route: ["ocean", "ship", "castle", "knight", "armor", "metal", "rocket"] },
  { start: "coffee", mid: "winter", end: "diamond", par: 6, route: ["coffee", "morning", "frost", "winter", "ice", "crystal", "diamond"] },
  { start: "music", mid: "river", end: "volcano", par: 6, route: ["music", "flute", "reed", "river", "steam", "lava", "volcano"] },
];

function collectFrontierAtDepth(start, adj, targetDepth) {
  const visited = new Set([start]);
  let queue = [start];
  for (let depth = 1; depth <= targetDepth && queue.length > 0; depth++) {
    const nextQueue = [];
    for (let i = 0; i < queue.length; i++) {
      const neighbors = adj.get(queue[i]);
      if (!neighbors) continue;
      for (let j = 0; j < neighbors.length; j++) {
        const next = neighbors[j];
        if (visited.has(next) || BANNED_HUBS.has(next) || isProfane(next) || !/^[a-z]+$/.test(next)) continue;
        visited.add(next);
        nextQueue.push(next);
      }
    }
    queue = nextQueue;
  }
  return queue;
}

function pickSeededMidPuzzle(rng, candidates, adj, usedPairs) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const start = candidates[Math.floor(rng() * candidates.length)];
    const dist1 = rng() < 0.5 ? 3 : 4;
    const midFrontier = collectFrontierAtDepth(start, adj, dist1);
    if (midFrontier.length === 0) continue;
    const mid = midFrontier[Math.floor(rng() * midFrontier.length)];
    if (start === mid || usedPairs.has(makePairKey(start, mid))) continue;

    const dist2 = rng() < 0.5 ? 3 : 4;
    const endFrontier = collectFrontierAtDepth(mid, adj, dist2);
    if (endFrontier.length === 0) continue;
    const route1 = shortestPathRoute(start, mid, adj, dist1);
    if (!route1) continue;
    const route1Set = new Set(route1);

    for (let k = 0; k < 12; k++) {
      const end = endFrontier[Math.floor(rng() * endFrontier.length)];
      if (end === start || end === mid || route1Set.has(end)) continue;
      if (usedPairs.has(makePairKey(mid, end)) || usedPairs.has(makePairKey(start, end))) continue;
      if (shortestPathLength(start, end, adj, 2) !== -1) continue;
      const route2 = shortestPathRoute(mid, end, adj, dist2);
      if (!route2) continue;
      if (route2.some((w) => w !== mid && route1Set.has(w))) continue;
      usedPairs.add(makePairKey(start, end));
      usedPairs.add(makePairKey(start, mid));
      usedPairs.add(makePairKey(mid, end));
      return {
        start,
        mid,
        end,
        par: dist1 + dist2,
        route: [...route1, ...route2.slice(1)],
      };
    }
  }
  return null;
}

function pickSeededDailyPuzzles(dayIndex, adj, count = 3) {
  const candidates = Array.from(adj.keys())
    .filter((w) => !BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w) && adj.get(w).length >= 10)
    .sort();
  if (candidates.length < 2) return [];

  const puzzles = [];
  const usedPairs = new Set();
  const rng = mulberry32(dayIndex >>> 0);
  const normalCount = Math.max(0, count - 1);
  for (let attempt = 0; attempt < 1200 && puzzles.length < normalCount; attempt++) {
    const start = candidates[Math.floor(rng() * candidates.length)];
    const end = candidates[Math.floor(rng() * candidates.length)];
    if (start === end) continue;
    const pairKey = makePairKey(start, end);
    if (usedPairs.has(pairKey)) continue;
    const dist = shortestPathLength(start, end, adj, 7);
    if (dist >= 4 && dist <= 7) {
      const route = shortestPathRoute(start, end, adj, 7);
      if (!route) continue;
      usedPairs.add(pairKey);
      puzzles.push({ start, end, par: dist, route });
    }
  }
  if (puzzles.length === normalCount && count >= 3) {
    const midPuzzle = pickSeededMidPuzzle(rng, candidates, adj, usedPairs);
    if (midPuzzle) puzzles.push(midPuzzle);
  }
  return puzzles;
}

const knownWords = new Set();
const dictWords = new Set();
const dictByLength = new Map();
let bypassedAutocorrectWord = "";

function makePairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function damerauLevenshtein(a, b) {
  const la = a.length;
  const lb = b.length;
  const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[la][lb];
}

async function loadDictionary() {
  try {
    const res = await fetch("words_alpha.txt");
    if (!res.ok) return;
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const w = lines[i].trim().toLowerCase();
      if (w) {
        dictWords.add(w);
        let bucket = dictByLength.get(w.length);
        if (!bucket) {
          bucket = [];
          dictByLength.set(w.length, bucket);
        }
        bucket.push(w);
      }
    }
  } catch {}
}
loadDictionary();

function wordMask(s) {
  let m = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i) - 97;
    if (c >= 0 && c < 26) m |= 1 << c;
  }
  return m;
}

function popcount32(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function findClosestInSet(word, wordGroups, maxDist) {
  const targetMask = wordMask(word);
  const maxMaskDiff = maxDist * 2;
  let bestWord = null;
  let bestDist = maxDist + 1;
  let bestSameStart = false;
  let bestLenDiff = Infinity;
  for (const group of wordGroups) {
    for (const candidate of group) {
      if (!/^[a-z]+$/.test(candidate) || BANNED_HUBS.has(candidate) || isProfane(candidate)) continue;
      const lenDiff = Math.abs(candidate.length - word.length);
      if (lenDiff > maxDist) continue;
      if (popcount32(targetMask ^ wordMask(candidate)) > maxMaskDiff) continue;
      const dist = damerauLevenshtein(word, candidate);
      if (dist > maxDist) continue;
      const sameStart = candidate[0] === word[0];
      if (
        dist < bestDist ||
        (dist === bestDist && sameStart && !bestSameStart) ||
        (dist === bestDist && sameStart === bestSameStart && lenDiff < bestLenDiff)
      ) {
        bestWord = candidate;
        bestDist = dist;
        bestSameStart = sameStart;
        bestLenDiff = lenDiff;
      }
    }
  }
  return bestWord;
}

function maybeAutocorrect(word) {
  if (gameMode === "polyglot" && polyglotMod !== "en") return null;
  if (!/^[a-z]+$/.test(word) || word.length < 3) return null;
  if (isProfane(word)) return null;
  if (word === daily.start || word === daily.mid || word === daily.end || knownWords.has(word)) return null;
  if (dictWords.size > 0 && dictWords.has(word)) return null;
  const maxDist = dictWords.size > 0 ? (word.length <= 4 ? 1 : 2) : 1;
  const fromKnown = findClosestInSet(word, [knownWords], maxDist);
  if (fromKnown) return fromKnown;
  if (dictWords.size > 0) {
    const groups = [];
    for (let len = Math.max(1, word.length - maxDist); len <= word.length + maxDist; len++) {
      const bucket = dictByLength.get(len);
      if (bucket) groups.push(bucket);
    }
    const fromDict = findClosestInSet(word, groups, maxDist);
    if (fromDict) return fromDict;
    return "__UNKNOWN__";
  }
  return null;
}

const SAVE_KEY = "hopstone_save_v1";
const APH_KEY = new Uint8Array([
  0x7a, 0x3f, 0xc2, 0x19, 0x84, 0x5d, 0xe1, 0x26,
  0x9b, 0x48, 0x0f, 0xd3, 0x62, 0xb7, 0x1c, 0xa5,
]);

const APH_SBOX = (() => {
  const box = new Uint8Array(256);
  for (let i = 0; i < 256; i++) box[i] = i;
  const rng = mulberry32(0x41504845);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = box[i];
    box[i] = box[j];
    box[j] = tmp;
  }
  return box;
})();

const APH_INV_SBOX = (() => {
  const inv = new Uint8Array(256);
  for (let i = 0; i < 256; i++) inv[APH_SBOX[i]] = i;
  return inv;
})();

function lzwCompress(bytes) {
  if (bytes.length === 0) return new Uint8Array(0);
  const dict = new Map();
  for (let i = 0; i < 256; i++) dict.set(String.fromCharCode(i), i);
  let nextCode = 256;
  let bits = 9;
  let bitBuf = 0;
  let bitCount = 0;
  const out = [];

  function writeCode(code) {
    bitBuf = (bitBuf << bits) | code;
    bitCount += bits;
    while (bitCount >= 8) {
      bitCount -= 8;
      out.push((bitBuf >> bitCount) & 0xff);
      bitBuf &= (1 << bitCount) - 1;
    }
  }

  let w = String.fromCharCode(bytes[0]);
  for (let i = 1; i < bytes.length; i++) {
    const ch = String.fromCharCode(bytes[i]);
    const wc = w + ch;
    if (dict.has(wc)) {
      w = wc;
    } else {
      writeCode(dict.get(w));
      if (nextCode < 4096) {
        dict.set(wc, nextCode);
        nextCode++;
        if (nextCode > (1 << bits) && bits < 12) bits++;
      }
      w = ch;
    }
  }
  writeCode(dict.get(w));
  if (bitCount > 0) {
    out.push((bitBuf << (8 - bitCount)) & 0xff);
  }
  return new Uint8Array(out);
}

function lzwDecompress(bytes) {
  if (bytes.length === 0) return new Uint8Array(0);
  const dict = new Map();
  for (let i = 0; i < 256; i++) dict.set(i, [i]);
  let nextCode = 256;
  let bits = 9;
  let bitBuf = 0;
  let bitCount = 0;
  let idx = 0;

  function readCode() {
    while (bitCount < bits) {
      if (idx >= bytes.length) return null;
      bitBuf = (bitBuf << 8) | bytes[idx++];
      bitCount += 8;
    }
    bitCount -= bits;
    const code = (bitBuf >> bitCount) & ((1 << bits) - 1);
    bitBuf &= (1 << bitCount) - 1;
    return code;
  }

  const first = readCode();
  if (first === null || !dict.has(first)) throw new Error("lzw");
  let w = dict.get(first);
  const out = [...w];

  while (true) {
    const code = readCode();
    if (code === null) break;
    let entry;
    if (dict.has(code)) {
      entry = dict.get(code);
    } else if (code === nextCode) {
      entry = w.concat(w[0]);
    } else {
      throw new Error("lzw");
    }
    for (let i = 0; i < entry.length; i++) out.push(entry[i]);
    if (nextCode < 4096) {
      dict.set(nextCode, w.concat(entry[0]));
      nextCode++;
      if (nextCode >= (1 << bits) && bits < 12) bits++;
    }
    w = entry;
  }
  return new Uint8Array(out);
}

function fletcher16(bytes) {
  let sum1 = 0;
  let sum2 = 0;
  for (let i = 0; i < bytes.length; i++) {
    sum1 = (sum1 + bytes[i]) % 255;
    sum2 = (sum2 + sum1) % 255;
  }
  return (sum2 << 8) | sum1;
}

function aphleionEncode(obj) {
  const rawBytes = new TextEncoder().encode(JSON.stringify(obj));
  const packed = lzwCompress(rawBytes);
  const cs = fletcher16(packed);
  const framed = new Uint8Array(packed.length + 2);
  framed[0] = (cs >> 8) & 0xff;
  framed[1] = cs & 0xff;
  framed.set(packed, 2);

  for (let i = 0; i < framed.length; i++) {
    let b = APH_SBOX[framed[i]];
    b ^= APH_KEY[i % APH_KEY.length];
    b ^= 0xff;
    b = (b + ((i * 17 + 31) & 0xff)) & 0xff;
    framed[i] = b;
  }

  let bin = "";
  for (let i = 0; i < framed.length; i++) bin += String.fromCharCode(framed[i]);
  return "APH_" + btoa(bin);
}

function aphleionDecode(str) {
  try {
    if (typeof str !== "string" || !str.startsWith("APH_")) return null;
    const bin = atob(str.slice(4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      let b = bin.charCodeAt(i) & 0xff;
      b = (b - ((i * 17 + 31) & 0xff) + 256) & 0xff;
      b ^= 0xff;
      b ^= APH_KEY[i % APH_KEY.length];
      bytes[i] = APH_INV_SBOX[b];
    }
    if (bytes.length < 2) return null;
    const expectedCs = (bytes[0] << 8) | bytes[1];
    const payload = bytes.slice(2);
    if (fletcher16(payload) !== expectedCs) return null;
    const decompressed = lzwDecompress(payload);
    const json = new TextDecoder().decode(decompressed);
    const parsed = JSON.parse(json);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.day !== "number" ||
      typeof parsed.puzzleIdx !== "number" ||
      !Array.isArray(parsed.results) ||
      parsed.results.length !== 3 ||
      typeof parsed.streak !== "number"
    ) {
      return null;
    }
    if (typeof parsed.skin !== "number") parsed.skin = 0;
    if (typeof parsed.coins !== "number") parsed.coins = 0;
    if (typeof parsed.polyglotMod !== "string") {
      parsed.polyglotMod = typeof parsed.sandboxMod === "string"
        ? parsed.sandboxMod
        : (typeof parsed.endlessMod === "string" ? parsed.endlessMod : "en");
    }
    delete parsed.sandboxMod;
    delete parsed.endlessMod;
    if (typeof parsed.tideMod !== "string") {
      parsed.tideMod = "standard";
    }
    if (typeof parsed.endlessBest !== "number") parsed.endlessBest = 0;
    if (typeof parsed.momentumBest !== "number") parsed.momentumBest = 0;
    if (typeof parsed.tutorialDone !== "boolean") {
      parsed.tutorialDone =
        parsed.results.some(Boolean) ||
        parsed.streak > 0 ||
        parsed.coins > 0 ||
        (Array.isArray(parsed.unlocked) && parsed.unlocked.some((u, idx) => idx > 0 && u));
    }
    if (!Array.isArray(parsed.unlocked)) {
      parsed.unlocked = CHARACTERS.map((_, i) => i === 0);
    }
    while (parsed.unlocked.length < CHARACTERS.length) {
      parsed.unlocked.push(false);
    }
    parsed.unlocked[0] = true;
    if (!Array.isArray(parsed.jackpots)) parsed.jackpots = [];
    if (!Array.isArray(parsed.momentumJackpotBlacklist)) parsed.momentumJackpotBlacklist = [];
    parsed.momentumJackpotBlacklist = parsed.momentumJackpotBlacklist
      .filter((x) => typeof x === "string")
      .slice(-MOMENTUM_BLACKLIST_MAX);
    if (typeof parsed.dailyJackpots !== "number") parsed.dailyJackpots = 0;
    if (typeof parsed.dailyFogCoins !== "number") parsed.dailyFogCoins = 0;
    if (typeof parsed.dailyMomentumCoins !== "number") parsed.dailyMomentumCoins = 0;
    if (typeof parsed.momentumJackpotWeek !== "number") parsed.momentumJackpotWeek = null;
    if (typeof parsed.momentumJackpotResetDay !== "number") parsed.momentumJackpotResetDay = null;
    if (typeof parsed.masterVolume !== "number") parsed.masterVolume = 1;
    parsed.masterVolume = Math.max(0, Math.min(1, parsed.masterVolume));
    if (typeof parsed.volume !== "number") parsed.volume = 1;
    parsed.volume = Math.max(0, Math.min(1, parsed.volume));
    if (!["auto", "morning", "day", "night"].includes(parsed.dayNightMode)) {
      parsed.dayNightMode = "auto";
    }
    if (!parsed.midCheckpoint || typeof parsed.midCheckpoint !== "object") {
      parsed.midCheckpoint = null;
    }
    if (typeof parsed.lastSharedDay !== "number") parsed.lastSharedDay = null;
    if (!Array.isArray(parsed.dailySharedActions)) parsed.dailySharedActions = [];
    if (typeof parsed.mythicPityCoins !== "number") parsed.mythicPityCoins = 0;
    parsed.mythicPityCoins = Math.max(0, Math.min(1000, parsed.mythicPityCoins));
    return parsed;
  } catch {
    return null;
  }
}

function createDefaultSave(dayIndex) {
  return {
    day: dayIndex,
    puzzleIdx: 0,
    results: [null, null, null],
    streak: 0,
    lastCompletedDay: null,
    skin: 0,
    coins: 0,
    unlocked: CHARACTERS.map((_, i) => i === 0),
    polyglotMod: "en",
    tideMod: "standard",
    endlessBest: 0,
    momentumBest: 0,
    tutorialDone: false,
    jackpots: [],
    momentumJackpotBlacklist: [],
    dailyJackpots: 0,
    dailyFogCoins: 0,
    dailyMomentumCoins: 0,
    momentumJackpotWeek: null,
    momentumJackpotResetDay: null,
    masterVolume: 1,
    volume: 1,
    dayNightMode: "auto",
    midCheckpoint: null,
    lastSharedDay: null,
    dailySharedActions: [],
    mythicPityCoins: 0,
  };
}

function makeJackpotKey(a, b) {
  const wa = a.trim().toLowerCase();
  const wb = b.trim().toLowerCase();
  return wa < wb ? `${wa}||${wb}` : `${wb}||${wa}`;
}

function hasClaimedJackpot(a, b) {
  return Array.isArray(saveData.jackpots) && saveData.jackpots.includes(makeJackpotKey(a, b));
}

const MOMENTUM_BLACKLIST_MAX = 15;

function isMomentumPairBlacklisted(a, b) {
  return Array.isArray(saveData.momentumJackpotBlacklist) &&
    saveData.momentumJackpotBlacklist.includes(makeJackpotKey(a, b));
}

function addMomentumBlacklistPair(a, b) {
  if (!Array.isArray(saveData.momentumJackpotBlacklist)) {
    saveData.momentumJackpotBlacklist = [];
  }
  const key = makeJackpotKey(a, b);
  const idx = saveData.momentumJackpotBlacklist.indexOf(key);
  if (idx !== -1) {
    saveData.momentumJackpotBlacklist.splice(idx, 1);
  }
  saveData.momentumJackpotBlacklist.push(key);
  if (saveData.momentumJackpotBlacklist.length > MOMENTUM_BLACKLIST_MAX) {
    saveData.momentumJackpotBlacklist = saveData.momentumJackpotBlacklist.slice(-MOMENTUM_BLACKLIST_MAX);
  }
}

function claimJackpot(a, b) {
  if (!Array.isArray(saveData.jackpots)) saveData.jackpots = [];
  const key = makeJackpotKey(a, b);
  if (!saveData.jackpots.includes(key)) {
    saveData.jackpots.push(key);
  }
  saveData.dailyJackpots = (saveData.dailyJackpots || 0) + 1;
  jackpotCoinBefore = saveData.coins;
  saveData.coins += 5;
  jackpotCoinAfter = saveData.coins;
  persistSaveData();
  updateStartMenuUI();
}

function persistSaveData() {
  try {
    localStorage.setItem(SAVE_KEY, aphleionEncode(saveData));
  } catch {}
}

function loadSaveData(today) {
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return createDefaultSave(today);
  }
  if (!raw) {
    const fresh = createDefaultSave(today);
    try {
      localStorage.setItem(SAVE_KEY, aphleionEncode(fresh));
    } catch {}
    return fresh;
  }
  const decoded = aphleionDecode(raw);
  if (!decoded) {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
    const fresh = createDefaultSave(today);
    try {
      localStorage.setItem(SAVE_KEY, aphleionEncode(fresh));
    } catch {}
    return fresh;
  }
  if (decoded.day !== today) {
    const keepStreak = decoded.lastCompletedDay === today - 1 ? decoded.streak : 0;
    const rolled = {
      ...createDefaultSave(today),
      ...decoded,
      day: today,
      puzzleIdx: 0,
      results: [null, null, null],
      streak: keepStreak,
      dailyJackpots: 0,
      dailyFogCoins: 0,
      dailyMomentumCoins: 0,
      dailySharedActions: [],
      midCheckpoint: null,
    };
    try {
      localStorage.setItem(SAVE_KEY, aphleionEncode(rolled));
    } catch {}
    return rolled;
  }
  decoded.puzzleIdx = Math.max(0, Math.min(2, decoded.puzzleIdx));
  return decoded;
}

let englishAdj = new Map();

async function loadDailyPuzzles() {
  await profanityReady;
  const adj = new Map();
  englishAdj = adj;
  try {
    const res = await fetch("pairs.txt").catch(() => null);
    const text = res && res.ok ? await res.text() : "";
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const sep = line.indexOf("||");
      if (sep === -1) continue;
      const a = line.slice(0, sep).trim().toLowerCase();
      const b = line.slice(sep + 2).trim().toLowerCase();
      if (!a || !b || BANNED_HUBS.has(a) || BANNED_HUBS.has(b) || isProfane(a) || isProfane(b)) continue;
      knownWords.add(a);
      knownWords.add(b);
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b);
      adj.get(b).push(a);
    }
  } catch {}

  const dayIndex = getDayIndex();
  const puzzles = pickSeededDailyPuzzles(dayIndex, adj, 3);
  const usedPairs = new Set(puzzles.map((p) => makePairKey(p.start, p.end)));
  let offset = 0;
  while (puzzles.length < 2 && offset < DAILY_PUZZLES.length * 2) {
    const idx = (((dayIndex + offset) % DAILY_PUZZLES.length) + DAILY_PUZZLES.length) % DAILY_PUZZLES.length;
    const candidate = DAILY_PUZZLES[idx];
    const key = makePairKey(candidate.start, candidate.end);
    if (!usedPairs.has(key)) {
      usedPairs.add(key);
      puzzles.push(candidate);
    }
    offset++;
  }
  if (puzzles.length < 3) {
    const midFb = DAILY_MID_FALLBACKS[((dayIndex % DAILY_MID_FALLBACKS.length) + DAILY_MID_FALLBACKS.length) % DAILY_MID_FALLBACKS.length];
    puzzles.push(midFb);
  }
  return puzzles;
}

const todayIndex = getDayIndex();
let saveData = loadSaveData(todayIndex);
let dailyPuzzles = DAILY_PUZZLES.slice(0, 3);
let currentPuzzleIndex = saveData.results.every(Boolean) ? 2 : saveData.puzzleIdx;
let daily = dailyPuzzles[currentPuzzleIndex];
let isReplaying = Boolean(saveData.results[currentPuzzleIndex]);