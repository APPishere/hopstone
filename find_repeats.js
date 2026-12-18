// OPEN SOURCE CREATED BY AI entrly for fun to find repeated words 
// use case: node find_repeats.js yes that easy appretnly
const fs = require("fs");
const os = require("os");
const path = require("path");
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");

const BANNED_HUBS = new Set([
  // English
  "water", "earth", "air", "energy", "life", "time", "space",
  "sound", "light", "heat", "cold", "hot", "human", "nature", "matter",
  "thing", "stuff", "object", "whole", "good", "bad",
  "world", "place", "person", "people", "way", "day", "make", "use",
  "work", "move", "change", "feel", "mind", "body", "power", "force",
  "a", "an", "the", "all", "also", "and", "or", "to", "of", "in", "is", "it", "this", "that",
  "something", "nothing", "everything", "word", "words", "item", "dictonary",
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

  // Portuguese
  "agua", "terra", "ar", "fogo", "energia", "vida", "tempo", "espaco",
  "som", "luz", "calor", "frio", "quente", "humano", "natureza", "materia",
  "coisa", "coisas", "objeto", "parte", "todo", "bom", "ruim",
  "mundo", "lugar", "pessoa", "pessoas", "jeito", "forma", "maneira", "dia", "fazer", "usar",
  "trabalho", "mover", "mudanca", "sentir", "mente", "corpo", "poder", "forca",
  "um", "uma", "o", "a", "os", "as", "todos", "tudo", "tambem", "e", "ou", "para", "de", "em", "isso", "isto", "aquilo",
  "algo", "nada", "palavra", "palavras",

  // Italian
  "acqua", "terra", "aria", "fuoco", "energia", "vita", "tempo", "spazio",
  "suono", "luce", "calore", "freddo", "caldo", "umano", "natura", "materia",
  "cosa", "cose", "roba", "oggetto", "parte", "tutto", "buono", "cattivo",
  "mondo", "posto", "luogo", "persona", "persone", "gente", "modo", "maniera", "giorno", "fare", "usare",
  "lavoro", "muovere", "cambio", "cambiamento", "sentire", "mente", "corpo", "potere", "forza",
  "un", "uno", "una", "il", "lo", "la", "i", "gli", "le", "tutti", "anche", "e", "o", "a", "di", "in", "questo", "quello",
  "qualcosa", "niente", "nulla", "parola", "parole",

  // Math slop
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

const PROFANE_WORDS = new Set([
  "slave", "slaves", "slavery", "enslave", "enslaved",
  "nazi", "nazis", "hitler", "holocaust", "genocide",
  "lynch", "lynching", "rape", "rapist", "racist", "racism",
  "suicide", "terrorist", "terrorism", "pedophile", "incest",
  "molest", "slur", "slurs", "kkk", "swastika", "strip", "app_here sucks",
  "naked", "aphelion sucks",
]);

const DAILY_PUZZLES = [
  { start: "ocean", end: "mountain", par: 3 },
  { start: "coffee", end: "galaxy", par: 4 },
  { start: "music", end: "forest", par: 4 },
  { start: "winter", end: "volcano", par: 4 },
  { start: "garden", end: "rocket", par: 4 },
  { start: "river", end: "castle", par: 4 },
  { start: "shadow", end: "diamond", par: 4 },
];

const DAILY_MID_FALLBACKS = [
  { start: "ocean", mid: "knight", end: "rocket", par: 6 },
  { start: "coffee", mid: "winter", end: "diamond", par: 6 },
  { start: "music", mid: "river", end: "volcano", par: 6 },
];

function isProfane(word) {
  const clean = word.trim().toLowerCase();
  if (!clean) return false;
  if (PROFANE_WORDS.has(clean)) return true;
  const parts = clean.split(/[^a-z0-9]+/);
  return parts.length > 1 && parts.some((p) => p && PROFANE_WORDS.has(p));
}

function getDayIndex() {
  const now = new Date();
  return Math.round(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
}

function formatDayIndex(dayIndex) {
  const d = new Date(dayIndex * 86400000);
  if (Number.isNaN(d.getTime())) {
    const approxYear = Math.floor(1970 + dayIndex / 365.2425);
    return `Year ~${approxYear.toLocaleString("en-US")}`;
  }
  return d.toISOString().slice(0, 10);
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function findDataFile(filename) {
  const candidates = [
    path.resolve(process.cwd(), filename),
    path.resolve(__dirname, filename),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function loadFastGraph() {
  const profPath = findDataFile("profanity_en.txt");
  if (profPath) {
    const lines = fs.readFileSync(profPath, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const w = lines[i].trim().toLowerCase();
      if (w) PROFANE_WORDS.add(w);
    }
  }

  const pairsPath = findDataFile("pairs.txt");
  if (!pairsPath) {
    console.error("Error: Could not find pairs.txt in the current folder or script folder.");
    process.exit(1);
  }

  let nextId = 0;
  const wordToId = new Map();
  const idToWord = [];
  const tempAdj = [];

  function getId(w) {
    let id = wordToId.get(w);
    if (id === undefined) {
      id = nextId++;
      wordToId.set(w, id);
      idToWord.push(w);
      tempAdj.push([]);
    }
    return id;
  }

  const lines = fs.readFileSync(pairsPath, "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const sep = line.indexOf("||");
    if (sep === -1) continue;
    const a = line.slice(0, sep).trim().toLowerCase();
    const b = line.slice(sep + 2).trim().toLowerCase();
    if (!a || !b || BANNED_HUBS.has(a) || BANNED_HUBS.has(b) || isProfane(a) || isProfane(b)) continue;
    const idA = getId(a);
    const idB = getId(b);
    tempAdj[idA].push(idB);
    tempAdj[idB].push(idA);
  }

  const V = nextId;
  const adj = tempAdj.map((arr) => Int32Array.from(arr));
  const validBfs = new Uint8Array(V);
  const candidateWords = [];

  for (let id = 0; id < V; id++) {
    const w = idToWord[id];
    if (!BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w)) {
      validBfs[id] = 1;
      if (adj[id].length >= 10) candidateWords.push(w);
    }
  }

  candidateWords.sort();
  const candIds = Int32Array.from(candidateWords, (w) => wordToId.get(w));

  return { V, adj, idToWord, wordToId, validBfs, candIds };
}

function createScanner(graph) {
  const { V, adj, idToWord, validBfs, candIds } = graph;
  const visitedStamp = new Uint32Array(V);
  const parentArr = new Int32Array(V);
  const qA = new Int32Array(V);
  const qB = new Int32Array(V);
  let stamp = 0;

  function pairKeyNum(a, b) {
    return a < b ? a * V + b : b * V + a;
  }

  function pairKeyStr(a, b) {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }

  function nextStamp() {
    if (++stamp >= 0xfffffffe) {
      visitedStamp.fill(0);
      stamp = 1;
    }
    return stamp;
  }

  function shortestPathLength(startId, endId, maxDepth) {
    if (startId === endId) return 0;
    const s = nextStamp();
    visitedStamp[startId] = s;
    let q = qA;
    let nq = qB;
    q[0] = startId;
    let qLen = 1;
    let depth = 0;
    while (qLen > 0 && depth < maxDepth) {
      depth++;
      let nqLen = 0;
      for (let i = 0; i < qLen; i++) {
        const neighbors = adj[q[i]];
        for (let j = 0; j < neighbors.length; j++) {
          const next = neighbors[j];
          if (next === endId) return depth;
          if (visitedStamp[next] !== s && validBfs[next]) {
            visitedStamp[next] = s;
            nq[nqLen++] = next;
          }
        }
      }
      const tmp = q;
      q = nq;
      nq = tmp;
      qLen = nqLen;
    }
    return -1;
  }

  function shortestPathRouteIds(startId, endId, maxDepth) {
    const s = nextStamp();
    visitedStamp[startId] = s;
    parentArr[startId] = -1;
    let q = qA;
    let nq = qB;
    q[0] = startId;
    let qLen = 1;
    for (let depth = 0; depth < maxDepth && qLen > 0; depth++) {
      let nqLen = 0;
      for (let i = 0; i < qLen; i++) {
        const cur = q[i];
        const neighbors = adj[cur];
        for (let j = 0; j < neighbors.length; j++) {
          const n = neighbors[j];
          if (visitedStamp[n] === s) continue;
          if (n !== endId && !validBfs[n]) continue;
          visitedStamp[n] = s;
          parentArr[n] = cur;
          if (n === endId) {
            const route = [];
            for (let w = endId; w !== -1; w = parentArr[w]) route.push(w);
            route.reverse();
            return route;
          }
          nq[nqLen++] = n;
        }
      }
      const tmp = q;
      q = nq;
      nq = tmp;
      qLen = nqLen;
    }
    return null;
  }

  function collectFrontierAtDepth(startId, targetDepth) {
    const s = nextStamp();
    visitedStamp[startId] = s;
    let q = qA;
    let nq = qB;
    q[0] = startId;
    let qLen = 1;
    for (let depth = 1; depth <= targetDepth && qLen > 0; depth++) {
      let nqLen = 0;
      for (let i = 0; i < qLen; i++) {
        const neighbors = adj[q[i]];
        for (let j = 0; j < neighbors.length; j++) {
          const next = neighbors[j];
          if (visitedStamp[next] === s || !validBfs[next]) continue;
          visitedStamp[next] = s;
          nq[nqLen++] = next;
        }
      }
      const tmp = q;
      q = nq;
      nq = tmp;
      qLen = nqLen;
    }
    return q.slice(0, qLen);
  }

  function pickSeededMidPuzzle(rng, usedPairs) {
    const candLen = candIds.length;
    for (let attempt = 0; attempt < 400; attempt++) {
      const startId = candIds[Math.floor(rng() * candLen)];
      const dist1 = rng() < 0.5 ? 3 : 4;
      const midFrontier = collectFrontierAtDepth(startId, dist1);
      if (midFrontier.length === 0) continue;
      const midId = midFrontier[Math.floor(rng() * midFrontier.length)];
      if (startId === midId || usedPairs.has(pairKeyNum(startId, midId))) continue;

      const dist2 = rng() < 0.5 ? 3 : 4;
      const endFrontier = collectFrontierAtDepth(midId, dist2);
      if (endFrontier.length === 0) continue;
      const route1 = shortestPathRouteIds(startId, midId, dist1);
      if (!route1) continue;
      const route1Set = new Set(route1);

      for (let k = 0; k < 12; k++) {
        const endId = endFrontier[Math.floor(rng() * endFrontier.length)];
        if (endId === startId || endId === midId || route1Set.has(endId)) continue;
        if (usedPairs.has(pairKeyNum(midId, endId)) || usedPairs.has(pairKeyNum(startId, endId))) continue;
        if (shortestPathLength(startId, endId, 2) !== -1) continue;
        const route2 = shortestPathRouteIds(midId, endId, dist2);
        if (!route2) continue;
        if (route2.some((w) => w !== midId && route1Set.has(w))) continue;
        usedPairs.add(pairKeyNum(startId, endId));
        usedPairs.add(pairKeyNum(startId, midId));
        usedPairs.add(pairKeyNum(midId, endId));
        return {
          start: idToWord[startId],
          mid: idToWord[midId],
          end: idToWord[endId],
          par: dist1 + dist2,
        };
      }
    }
    return null;
  }

  function scanDay(dayIndex, onlyIfThricePossible) {
    const candLen = candIds.length;
    const rawPuzzles = [];
    const usedPairs = new Set();

    if (candLen >= 2) {
      const rng = mulberry32(dayIndex >>> 0);
      for (let attempt = 0; attempt < 1200 && rawPuzzles.length < 2; attempt++) {
        const startId = candIds[Math.floor(rng() * candLen)];
        const endId = candIds[Math.floor(rng() * candLen)];
        if (startId === endId) continue;
        const pk = pairKeyNum(startId, endId);
        if (usedPairs.has(pk)) continue;
        const dist = shortestPathLength(startId, endId, 7);
        if (dist >= 4 && dist <= 7) {
          usedPairs.add(pk);
          rawPuzzles.push({ startId, endId, par: dist });
        }
      }

      if (onlyIfThricePossible && rawPuzzles.length === 2) {
        const p1 = rawPuzzles[0];
        const p2 = rawPuzzles[1];
        if (
          p1.startId !== p2.startId && p1.startId !== p2.endId &&
          p1.endId !== p2.startId && p1.endId !== p2.endId
        ) {
          return null;
        }
      }

      const puzzles = rawPuzzles.map((p) => ({
        start: idToWord[p.startId],
        end: idToWord[p.endId],
        par: p.par,
      }));

      if (puzzles.length === 2) {
        const midPuzzle = pickSeededMidPuzzle(rng, usedPairs);
        if (midPuzzle) puzzles.push(midPuzzle);
      }

      return finishWithFallbacks(dayIndex, puzzles);
    }

    return finishWithFallbacks(dayIndex, []);
  }

  function finishWithFallbacks(dayIndex, puzzles) {
    const usedStrPairs = new Set(puzzles.map((p) => pairKeyStr(p.start, p.end)));
    let offset = 0;
    while (puzzles.length < 2 && offset < DAILY_PUZZLES.length * 2) {
      const idx = (((dayIndex + offset) % DAILY_PUZZLES.length) + DAILY_PUZZLES.length) % DAILY_PUZZLES.length;
      const candidate = DAILY_PUZZLES[idx];
      const key = pairKeyStr(candidate.start, candidate.end);
      if (!usedStrPairs.has(key)) {
        usedStrPairs.add(key);
        puzzles.push({ start: candidate.start, end: candidate.end, par: candidate.par });
      }
      offset++;
    }
    if (puzzles.length < 3) {
      const midFb = DAILY_MID_FALLBACKS[((dayIndex % DAILY_MID_FALLBACKS.length) + DAILY_MID_FALLBACKS.length) % DAILY_MID_FALLBACKS.length];
      puzzles.push({ start: midFb.start, mid: midFb.mid, end: midFb.end, par: midFb.par });
    }
    return puzzles;
  }

  return { scanDay };
}

function getRepeatedWords(puzzles) {
  const counts = new Map();
  for (const p of puzzles) {
    const endpoints = p.mid ? [p.start, p.mid, p.end] : [p.start, p.end];
    for (const w of endpoints) {
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  const twice = [];
  const thrice = [];
  for (const [w, c] of counts) {
    if (c === 2) twice.push(w);
    else if (c >= 3) thrice.push(w);
  }
  return { twice, thrice };
}

function printMatch(label, dayIndex, repeatedWord, puzzles) {
  console.log(`\n=== ${label} ===`);
  console.log(`Date: ${formatDayIndex(dayIndex)} (dayIndex: ${dayIndex})`);
  console.log(`Repeated word: ${repeatedWord}`);
  puzzles.forEach((p, idx) => {
    const line = p.mid ? `${p.start} -> ${p.mid} -> ${p.end}` : `${p.start} -> ${p.end}`;
    console.log(`${idx + 1}: ${line} (par ${p.par})`);
  });
}

if (isMainThread) {
  const startDay = process.argv[2] !== undefined ? Number(process.argv[2]) : getDayIndex();
  const maxDays = process.argv[3] !== undefined ? Number(process.argv[3]) : 100_000_000;
  const startTime = Date.now();

  const graph = loadFastGraph();
  const scanner = createScanner(graph);
  console.log(`Loaded ${graph.candIds.length} hub candidates. Scanning from dayIndex ${startDay} (${formatDayIndex(startDay)})...`);

  let twiceHit = null;
  let thriceHit = null;

  const initialSpan = Math.min(10000, maxDays);
  for (let i = 0; i < initialSpan; i++) {
    const day = startDay + i;
    const puzzles = scanner.scanDay(day, Boolean(twiceHit));
    if (!puzzles) continue;
    const { twice, thrice } = getRepeatedWords(puzzles);
    if (!twiceHit && twice.length > 0) {
      twiceHit = { day, word: twice[0], puzzles };
      printMatch("SOONEST 2X REPEATED", twiceHit.day, twiceHit.word, twiceHit.puzzles);
    }
    if (!thriceHit && thrice.length > 0) {
      thriceHit = { day, word: thrice[0], puzzles };
      printMatch("SOONEST 3X REPEATED", thriceHit.day, thriceHit.word, thriceHit.puzzles);
      break;
    }
  }

  if ((twiceHit && thriceHit) || initialSpan >= maxDays) {
    if (!twiceHit) console.log(`\nNo 2x repeat found within ${maxDays} days.`);
    if (!thriceHit) console.log(`\nNo 3x repeat found within ${maxDays} days.`);
    process.exit(0);
  }

  const numWorkers = Math.max(1, Math.min(os.cpus().length || 4, 16));
  const CHUNK_SIZE = 5000;
  const endDay = startDay + maxDays;
  let nextChunkStart = startDay + initialSpan;
  let completedDays = initialSpan;
  let nextLogAt = 250000;
  let activeWorkers = 0;

  function assignChunk(worker) {
    if (nextChunkStart >= endDay) return false;
    if (twiceHit && thriceHit && nextChunkStart >= Math.max(twiceHit.day, thriceHit.day)) {
      return false;
    }
    const from = nextChunkStart;
    const to = Math.min(endDay, from + CHUNK_SIZE);
    nextChunkStart = to;
    worker.postMessage({ type: "chunk", from, to, needTwice: !twiceHit });
    return true;
  }

  for (let w = 0; w < numWorkers; w++) {
    const worker = new Worker(__filename, { workerData: {} });
    activeWorkers++;

    worker.on("message", (msg) => {
      if (msg.type === "ready") {
        if (!assignChunk(worker)) worker.postMessage({ type: "exit" });
        return;
      }

      if (msg.type === "done") {
        completedDays += msg.to - msg.from;

        if (msg.twice && (!twiceHit || msg.twice.day < twiceHit.day)) {
          twiceHit = msg.twice;
          printMatch("SOONEST 2X REPEATED", twiceHit.day, twiceHit.word, twiceHit.puzzles);
        }

        if (msg.thrice && (!thriceHit || msg.thrice.day < thriceHit.day)) {
          thriceHit = msg.thrice;
          const secs = ((Date.now() - startTime) / 1000).toFixed(1);
          printMatch(`SOONEST 3X REPEATED (found in ${secs}s)`, thriceHit.day, thriceHit.word, thriceHit.puzzles);
        }

        if (completedDays >= nextLogAt && !(twiceHit && thriceHit)) {
          const secs = Math.max(0.001, (Date.now() - startTime) / 1000);
          const rate = Math.round(completedDays / secs).toLocaleString("en-US");
          console.log(`Progress: ${completedDays.toLocaleString("en-US")} days scanned (${rate} days/sec)...`);
          nextLogAt += 250000;
        }

        if (!assignChunk(worker)) {
          worker.postMessage({ type: "exit" });
        }
      }
    });

    worker.on("exit", () => {
      activeWorkers--;
      if (activeWorkers === 0) {
        if (!twiceHit) console.log(`\nNo 2x repeat found within ${maxDays.toLocaleString("en-US")} days.`);
        if (!thriceHit) console.log(`\nNo 3x repeat found within ${maxDays.toLocaleString("en-US")} days.`);
      }
    });
  }
} else {
  const graph = loadFastGraph();
  const scanner = createScanner(graph);
  parentPort.postMessage({ type: "ready" });

  parentPort.on("message", (msg) => {
    if (msg.type === "exit") {
      process.exit(0);
    }
    if (msg.type === "chunk") {
      let twiceHit = null;
      let thriceHit = null;
      let needTwice = msg.needTwice;

      for (let day = msg.from; day < msg.to; day++) {
        const puzzles = scanner.scanDay(day, !needTwice);
        if (!puzzles) continue;
        const { twice, thrice } = getRepeatedWords(puzzles);
        if (needTwice && !twiceHit && twice.length > 0) {
          twiceHit = { day, word: twice[0], puzzles };
          needTwice = false;
        }
        if (!thriceHit && thrice.length > 0) {
          thriceHit = { day, word: thrice[0], puzzles };
          break;
        }
      }

      parentPort.postMessage({
        type: "done",
        from: msg.from,
        to: msg.to,
        twice: twiceHit,
        thrice: thriceHit,
      });
    }
  });
}