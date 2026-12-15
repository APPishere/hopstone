//©2026 Team Aphelion
import { pipeline, env, cos_sim } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

env.allowLocalModels = false;
env.allowRemoteModels = true;
if (typeof caches === "undefined") {
  env.useBrowserCache = false;
}
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const ort = env.backends.onnx;
const ortVer = (ort && ort.versions && ort.versions.web) || "1.21.0";
const dist = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ortVer}/dist/`;
ort.wasm.wasmPaths = {
  mjs: `${dist}ort-wasm-simd-threaded.mjs`,
  wasm: `${dist}ort-wasm-simd-threaded.wasm`,
};
if (!self.crossOriginIsolated || isSafari) {
  ort.wasm.numThreads = 1;
}
ort.wasm.proxy = false;
// shout out to lara croft for the idea of jill craft
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const inputBar = document.getElementById("input-bar");
const input = document.getElementById("wordInput");
const linkBtn = document.getElementById("linkBtn");
const centerCamBtn = document.getElementById("center-cam-btn");
const gameMenuBtn = document.getElementById("game-menu-btn");
const hintWrap = document.getElementById("hint-wrap");
const hintBtn = document.getElementById("hint-btn");
const hintBox = document.getElementById("hint-box");
const recapModal = document.getElementById("recap-modal");
const recapGrid = document.getElementById("recap-grid");
const recapShare = document.getElementById("recap-share");
const recapClose = document.getElementById("recap-close");
const shareModal = document.getElementById("share-modal");
const shareClose = document.getElementById("share-close");
const sharePreview = document.getElementById("share-preview");
const shareStatus = document.getElementById("share-status");
const shareCopyBtn = document.getElementById("share-copy-btn");
const shareNativeBtn = document.getElementById("share-native-btn");
const shareImageBtn = document.getElementById("share-image-btn");
const shareDownloadBtn = document.getElementById("share-download-btn");
const skipBtn = document.getElementById("skip-btn");
const startMenu = document.getElementById("start-menu");
const startProgress = document.getElementById("start-progress");
const startStreak = document.getElementById("start-streak");
const startCoinsVal = document.getElementById("start-coins-val");
const shopBtn = document.getElementById("shop-btn");
const shopBtnSub = document.getElementById("shop-btn-sub");
const charsBtn = document.getElementById("chars-btn");
const charsBtnIcon = document.getElementById("chars-btn-icon");
const charsBtnCtx = charsBtnIcon.getContext("2d");
const charsBtnSub = document.getElementById("chars-btn-sub");
const startPlayBtn = document.getElementById("start-play-btn");
const startModeToggle = document.getElementById("start-mode-toggle");
const modeDropup = document.getElementById("mode-dropup");
const modeChainBtn = document.getElementById("mode-chain-btn");
const modeChainSub = document.getElementById("mode-chain-sub");
const modeBoomerangBtn = document.getElementById("mode-boomerang-btn");
const modeBoomerangSub = document.getElementById("mode-boomerang-sub");
const modeMomentumBtn = document.getElementById("mode-momentum-btn");
const modeMomentumSub = document.getElementById("mode-momentum-sub");
const modeTideBtn = document.getElementById("mode-tide-btn");
const modeTideSub = document.getElementById("mode-tide-sub");
const modeSandboxBtn = document.getElementById("mode-endless-btn");
const modeSandboxSub = document.getElementById("mode-endless-sub");
const endlessModal = document.getElementById("endless-modal");
const endlessGrid = document.getElementById("endless-grid");
const endlessClose = document.getElementById("endless-close");
const endlessPlayBtn = document.getElementById("endless-play-btn");
const tideModal = document.getElementById("tide-modal");
const tideGrid = document.getElementById("tide-grid");
const tideClose = document.getElementById("tide-close");
const tidePlayBtn = document.getElementById("tide-play-btn");
const luckyModal = document.getElementById("lucky-modal");
const luckyTitle = document.getElementById("lucky-title");
const luckyText = document.getElementById("lucky-text");
const luckyOkBtn = document.getElementById("lucky-ok-btn");
const shopModal = document.getElementById("shop-modal");
const shopCoinsVal = document.getElementById("shop-coins-val");
const shopClose = document.getElementById("shop-close");
const wheelCanvas = document.getElementById("wheel-canvas");
const wheelCtx = wheelCanvas.getContext("2d");
const wheelTicker = document.getElementById("wheel-ticker");
const spinBtn = document.getElementById("spin-btn");
const wheelResult = document.getElementById("wheel-result");
const wheelWinSprite = document.getElementById("wheel-win-sprite");
const wheelWinCtx = wheelWinSprite.getContext("2d");
const wheelWinRarity = document.getElementById("wheel-win-rarity");
const wheelWinName = document.getElementById("wheel-win-name");
const wheelWinStatus = document.getElementById("wheel-win-status");
const wheelWinOk = document.getElementById("wheel-win-ok");
const charsModal = document.getElementById("chars-modal");
const charsGrid = document.getElementById("chars-grid");
const charsClose = document.getElementById("chars-close");
const recapMenu = document.getElementById("recap-menu");
const confirmQuitModal = document.getElementById("confirm-quit-modal");
const confirmQuitYesBtn = document.getElementById("confirm-quit-yes-btn");
const confirmQuitNoBtn = document.getElementById("confirm-quit-no-btn");
const confirmSkipModal = document.getElementById("confirm-skip-modal");
const confirmSkipYesBtn = document.getElementById("confirm-skip-yes-btn");
const confirmSkipNoBtn = document.getElementById("confirm-skip-no-btn");
const tutorialPromptModal = document.getElementById("tutorial-prompt-modal");
const tutorialYesBtn = document.getElementById("tutorial-yes-btn");
const tutorialNoBtn = document.getElementById("tutorial-no-btn");
const tutorialOverlay = document.getElementById("tutorial-overlay");
const tutorialSpotlight = document.getElementById("tutorial-spotlight");
const tutorialCard = document.getElementById("tutorial-card");
const tutorialText = document.getElementById("tutorial-text");
const tutorialHint = document.getElementById("tutorial-hint");
const settingsBtn = document.getElementById("settings-btn");
const settingsModal = document.getElementById("settings-modal");
const settingsClose = document.getElementById("settings-close");
const masterVolumeSlider = document.getElementById("master-volume-slider");
const masterVolumeValue = document.getElementById("master-volume-value");
const volumeSlider = document.getElementById("volume-slider");
const volumeValue = document.getElementById("volume-value");
const dayNightGrid = document.getElementById("daynight-grid");

const startMenuMusic = new Audio("assets/hopstonestartmusic.mp3");
startMenuMusic.loop = true;

const beachSound = new Audio("assets/beachsound.mp3");
beachSound.loop = true;

const seagulSfx = new Audio("assets/seagulsfx.mp3");
let seagulTimer = 10 + Math.random() * 25;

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

function drawNightSky(waterScreenY) {
  const skyH = Math.max(0, waterScreenY);
  if (skyH <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, skyH);
  ctx.clip();

  const stars = getNightStars();
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const alpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(menuAnimTime * s.speed + s.phase));
    ctx.fillStyle = `rgba(244, 248, 251, ${alpha.toFixed(2)})`;
    const sx = Math.round(s.nx * canvas.width);
    const sy = Math.round(s.ny * skyH);
    ctx.fillRect(sx, sy, s.size, s.size);
  }

  const moonImg = MOON_PHASE_IMGS[getMoonPhaseIndex()];
  if (isReady(moonImg)) {
    const moonW = moonImg.naturalWidth * 3;
    const moonH = moonImg.naturalHeight * 3;
    const moonX = Math.min(canvas.width - moonW - 12, Math.round(canvas.width * 0.82 - moonW / 2));
    const moonY = Math.min(skyH - moonH - 4, Math.max(92, Math.round(skyH * 0.24)));
    if (moonY > 10) {
      ctx.drawImage(moonImg, moonX, moonY, moonW, moonH);
    }
  }
  ctx.restore();
}

let audioCtx = null;
let musicGainNode = null;
let sfxGainNode = null;
let audioGraphReady = false;

function ensureAudioGraph() {
  if (audioGraphReady) {
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return;
  }
  if (location.protocol === "file:") return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    audioCtx = new AudioCtx();
    musicGainNode = audioCtx.createGain();
    sfxGainNode = audioCtx.createGain();
    musicGainNode.connect(audioCtx.destination);
    sfxGainNode.connect(audioCtx.destination);
    audioCtx.createMediaElementSource(startMenuMusic).connect(musicGainNode);
    audioCtx.createMediaElementSource(beachSound).connect(sfxGainNode);
    audioCtx.createMediaElementSource(seagulSfx).connect(sfxGainNode);
    audioGraphReady = true;
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    applyAudioVolume();
  } catch {
    audioGraphReady = false;
  }
}

function applyAudioVolume() {
  const master = typeof saveData !== "undefined" ? Math.max(0, Math.min(1, saveData.masterVolume ?? 1)) : 1;
  const music = typeof saveData !== "undefined" ? Math.max(0, Math.min(1, saveData.volume ?? 1)) : 1;
  const musicEffective = master * music;
  if (audioGraphReady && musicGainNode && sfxGainNode) {
    musicGainNode.gain.value = musicEffective;
    sfxGainNode.gain.value = master;
    startMenuMusic.volume = 1;
    beachSound.volume = 1;
    seagulSfx.volume = 1;
  } else {
    startMenuMusic.volume = musicEffective;
    beachSound.volume = master;
    seagulSfx.volume = master;
  }
  startMenuMusic.muted = musicEffective <= 0.001;
  beachSound.muted = master <= 0.001;
  seagulSfx.muted = master <= 0.001;
  const media = document.querySelectorAll("audio, video");
  for (const el of media) {
    if ("volume" in el) el.volume = master;
  }
}

function syncDayNightUI() {
  const phase = getSkyPhase();
  if (phase !== lastSyncedPhase) {
    lastSyncedPhase = phase;
    startMenu.classList.toggle("night-mode", phase === "night");
  }
}

function updateSettingsBtn() {
  if (!settingsBtn) return;
  const showMenu = state === "menu" && !tutorialActive;
  const showWin = (state === "won" || state === "gameover") && winLanded && gameMode !== "tutorial" && !tutorialActive;
  const show = showMenu || showWin;
  settingsBtn.classList.toggle("hidden", !show);
  settingsBtn.classList.toggle("on-menu", showMenu);
  settingsBtn.classList.toggle("on-win", showWin);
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

function isMobileDevice() {
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  );
}

let keyboardOffset = 0;
let safeTop = 0;

function resize() {
  window.scrollTo(0, 0);
  safeTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 0;
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  ctx.imageSmoothingEnabled = false;

  if (window.visualViewport) {
    const vv = window.visualViewport;
    keyboardOffset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
  } else {
    keyboardOffset = 0;
  }

  if (inputBar) {
    inputBar.style.bottom = `${keyboardOffset > 0 ? keyboardOffset + 12 : 58}px`;
  }
  if (centerCamBtn) {
    centerCamBtn.style.bottom = `${keyboardOffset > 0 ? keyboardOffset + 74 : 120}px`;
  }
  if (tutorialOverlay && !tutorialOverlay.classList.contains("hidden")) {
    updateTutorialSpotlight();
  }
}
window.addEventListener("resize", resize);
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", resize);
  window.visualViewport.addEventListener("scroll", () => {
    window.scrollTo(0, 0);
    resize();
  });
}
input.addEventListener("focus", () => {
  setTimeout(resize, 60);
  setTimeout(resize, 260);
});
input.addEventListener("blur", () => {
  window.scrollTo(0, 0);
  setTimeout(resize, 60);
});
resize();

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

const SANDBOX_MODS = [
  { id: "en", label: "English Only", short: "EN", file: "pairs.txt", desc: "Only English Words" },
  { id: "es", label: "Spanish Only", short: "ES", file: "pairs_es.txt", desc: "Only Spanish Words" },
  { id: "fr", label: "French Only", short: "FR", file: "pairs_fr.txt", desc: "Only French Words" },
  { id: "de", label: "German Only", short: "DE", file: "pairs_de.txt", desc: "Only German Words" },
  { id: "it", label: "Italian Only", short: "IT", file: "pairs_it.txt", desc: "Only Italian Words" },
  { id: "pt", label: "Portuguese Only", short: "PT", file: "pairs_pt.txt", desc: "Only Portuguese Words" },
  { id: "random", label: "Truly Random", short: "RND", file: null, desc: "Any Language..." },
];

function getSandboxModObj(id) {
  return SANDBOX_MODS.find((m) => m.id === id) || SANDBOX_MODS[0];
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
  if (gameMode === "sandbox" && sandboxMod !== "en") return null;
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
    if (typeof parsed.sandboxMod !== "string") {
      parsed.sandboxMod = typeof parsed.endlessMod === "string" ? parsed.endlessMod : "en";
    }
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
    sandboxMod: "en",
    tideMod: "standard",
    endlessBest: 0,
    momentumBest: 0,
    tutorialDone: false,
    jackpots: [],
    dailyJackpots: 0,
    dailyFogCoins: 0,
    dailyMomentumCoins: 0,
    momentumJackpotWeek: null,
    momentumJackpotResetDay: null,
    masterVolume: 1,
    volume: 1,
    dayNightMode: "auto",
    midCheckpoint: null,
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
      day: today,
      puzzleIdx: 0,
      results: [null, null, null],
      streak: keepStreak,
      lastCompletedDay: decoded.lastCompletedDay,
      skin: typeof decoded.skin === "number" ? decoded.skin : 0,
      coins: typeof decoded.coins === "number" ? decoded.coins : 0,
      unlocked: Array.isArray(decoded.unlocked) ? decoded.unlocked : CHARACTERS.map((_, i) => i === 0),
      sandboxMod: typeof decoded.sandboxMod === "string"
        ? decoded.sandboxMod
        : (typeof decoded.endlessMod === "string" ? decoded.endlessMod : "en"),
      tideMod: typeof decoded.tideMod === "string" ? decoded.tideMod : "standard",
      endlessBest: typeof decoded.endlessBest === "number" ? decoded.endlessBest : 0,
      momentumBest: typeof decoded.momentumBest === "number" ? decoded.momentumBest : 0,
      tutorialDone: Boolean(decoded.tutorialDone),
      jackpots: Array.isArray(decoded.jackpots) ? decoded.jackpots : [],
      dailyJackpots: 0,
      dailyFogCoins: 0,
      dailyMomentumCoins: 0,
      momentumJackpotWeek: typeof decoded.momentumJackpotWeek === "number" ? decoded.momentumJackpotWeek : null,
      momentumJackpotResetDay: typeof decoded.momentumJackpotResetDay === "number" ? decoded.momentumJackpotResetDay : null,
      masterVolume: typeof decoded.masterVolume === "number" ? Math.max(0, Math.min(1, decoded.masterVolume)) : 1,
      volume: typeof decoded.volume === "number" ? Math.max(0, Math.min(1, decoded.volume)) : 1,
      dayNightMode: ["auto", "morning", "day", "night"].includes(decoded.dayNightMode)
        ? decoded.dayNightMode
        : "auto",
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
applyAudioVolume();
syncDayNightUI();
const dailyPuzzles = await loadDailyPuzzles();
let resultsChanged = false;
for (let i = 0; i < dailyPuzzles.length; i++) {
  const res = saveData.results[i];
  if (res && (res.start !== dailyPuzzles[i].start || res.end !== dailyPuzzles[i].end || (res.mid || null) !== (dailyPuzzles[i].mid || null))) {
    saveData.results[i] = null;
    resultsChanged = true;
  }
}
if (resultsChanged) {
  const firstIncomplete = saveData.results.indexOf(null);
  saveData.puzzleIdx = firstIncomplete === -1 ? 2 : firstIncomplete;
  persistSaveData();
}
let currentPuzzleIndex = saveData.results.every(Boolean) ? 2 : saveData.puzzleIdx;
let daily = dailyPuzzles[currentPuzzleIndex];
let isReplaying = Boolean(saveData.results[currentPuzzleIndex]);
let gameMode = "daily";
let sandboxMod = getSandboxModObj(saveData.sandboxMod).id;
let tideMod = getTideModObj(saveData.tideMod).id;
let sandboxSolved = 0;
let boomerangSolved = 0;
let momentumSolved = 0;
let risingTidesRound = 0;
let risingTidesSolved = 0;
let risingTidesBonusThisRun = 0;
let startingRisingTides = false;
let startingSandbox = false;
let startingBoomerang = false;
function getWeekIndex() {
  return Math.floor((getDayIndex() + 4) / 7);
}

const MOMENTUM_JACKPOT_EPOCH_DAY = 20777;

function getMomentumJackpotAmount() {
  const baseDay = typeof saveData.momentumJackpotResetDay === "number"
    ? saveData.momentumJackpotResetDay
    : MOMENTUM_JACKPOT_EPOCH_DAY;
  const weeks = Math.max(0, Math.floor((getDayIndex() - baseDay) / 7));
  return 100 + weeks * 10;
}

const MOMENTUM_GAP = 1500;
const MOMENTUM_NORMAL_M = 200;
const MOMENTUM_MAX_M = 10000;
const MOMENTUM_DAILY_COIN_CAP = 14;
let momentumDist = 0;
let momentumSim = null;
let momentumGrade = "F";
let momentumFullClear = false;
let momentumOverMax = false;
let momentumWasOk = false;
let momentumWord = "";
let momentumInPairs = false;
let momentumAiFallback = false;
let momentumBonusCoins = 0;
let lastLinkScore = null;
let lastLinkInPairs = false;
let lastLinkAiFailed = false;
let lastLinkMultiplier = 1;
let lastLinkHasApi = false;
let endlessStrikes = 0;
let strikePopTimers = [0, 0, 0];
const langGraphCache = new Map();

async function loadLangGraph(langId) {
  if (langGraphCache.has(langId)) return langGraphCache.get(langId);
  const mod = getSandboxModObj(langId);
  if (!mod.file) return { words: [], adj: new Map() };
  if (langId === "en" && englishAdj.size > 0) {
    const words = Array.from(englishAdj.keys()).filter(
      (w) => /^\p{L}+$/u.test(w) && !isBannedHub(w) && !isProfane(w)
    );
    const data = { words, adj: englishAdj };
    langGraphCache.set("en", data);
    return data;
  }
  const adj = new Map();
  try {
    await Promise.race([profanityReady, new Promise((resolve) => setTimeout(resolve, 1500))]);
    const res = await fetch(mod.file);
    if (res.ok) {
      const text = await res.text();
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const sep = line.indexOf("||");
        if (sep === -1) continue;
        const a = line.slice(0, sep).trim().toLowerCase();
        const b = line.slice(sep + 2).trim().toLowerCase();
        if (
          !a || !b ||
          !/^\p{L}+$/u.test(a) || !/^\p{L}+$/u.test(b) ||
          isBannedHub(a) || isBannedHub(b) ||
          isProfane(a) || isProfane(b)
        ) continue;
        if (!adj.has(a)) adj.set(a, []);
        if (!adj.has(b)) adj.set(b, []);
        adj.get(a).push(b);
        adj.get(b).push(a);
      }
    }
  } catch {}
  const words = Array.from(adj.keys());
  const data = { words, adj };
  if (words.length > 0) langGraphCache.set(langId, data);
  return data;
}

async function pickBfsPair(langId) {
  const { words, adj } = await loadLangGraph(langId);
  if (words.length < 2) return null;
  const hubs = words.filter((w) => (adj.get(w)?.length || 0) >= 5);
  const startPool = hubs.length >= 10 ? hubs : words;

  for (let minDepth = 4; minDepth >= 2; minDepth -= 2) {
    for (let attempt = 0; attempt < 25; attempt++) {
      const start = startPool[Math.floor(Math.random() * startPool.length)];
      const targetDepth = minDepth === 4 ? 4 + Math.floor(Math.random() * 2) : 4;
      const visited = new Set([start]);
      let queue = [start];
      let bestFrontier = [];
      let bestDepth = 0;

      for (let depth = 1; depth <= targetDepth && queue.length > 0; depth++) {
        const nextQueue = [];
        for (let i = 0; i < queue.length; i++) {
          const neighbors = adj.get(queue[i]);
          if (!neighbors) continue;
          for (let j = 0; j < neighbors.length; j++) {
            const next = neighbors[j];
            if (visited.has(next) || isBannedHub(next) || isProfane(next) || !/^\p{L}+$/u.test(next)) continue;
            visited.add(next);
            nextQueue.push(next);
          }
        }
        if (nextQueue.length === 0) break;
        queue = nextQueue;
        if (depth >= minDepth) {
          bestFrontier = queue;
          bestDepth = depth;
        }
      }

      if (bestFrontier.length > 0) {
        const end = bestFrontier[Math.floor(Math.random() * bestFrontier.length)];
        return { start, end, par: bestDepth, startLang: langId, endLang: langId };
      }
    }
  }

  const start = words[Math.floor(Math.random() * words.length)];
  let end = words[Math.floor(Math.random() * words.length)];
  for (let i = 0; i < 20 && end === start; i++) {
    end = words[Math.floor(Math.random() * words.length)];
  }
  return start !== end ? { start, end, par: 0, startLang: langId, endLang: langId } : null;
}

async function pickSandboxPair() {
  const langs = SANDBOX_MODS.filter((m) => m.file);
  if (sandboxMod === "random") {
    const langA = langs[Math.floor(Math.random() * langs.length)];
    const langB = langs[Math.floor(Math.random() * langs.length)];
    const [dataA, dataB] = await Promise.all([loadLangGraph(langA.id), loadLangGraph(langB.id)]);
    if (dataA.words.length > 0 && dataB.words.length > 0) {
      const start = dataA.words[Math.floor(Math.random() * dataA.words.length)];
      let end = dataB.words[Math.floor(Math.random() * dataB.words.length)];
      for (let i = 0; i < 20 && end === start && dataB.words.length > 1; i++) {
        end = dataB.words[Math.floor(Math.random() * dataB.words.length)];
      }
      if (end !== start) return { start, end, par: 0, startLang: langA.id, endLang: langB.id };
    }
  } else {
    if (sandboxMod === "en" && Math.random() < 0.1) {
      const { words, adj } = await loadLangGraph("en");
      if (words.length >= 10) {
        const hubs = words.filter((w) => !BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w) && (adj.get(w)?.length || 0) >= 8);
        const pool = hubs.length >= 10 ? hubs : words;
        const midSandbox = pickSeededMidPuzzle(Math.random, pool, adj, new Set());
        if (midSandbox) {
          return {
            start: midSandbox.start,
            mid: midSandbox.mid,
            end: midSandbox.end,
            par: midSandbox.par,
            startLang: "en",
            endLang: "en",
          };
        }
      }
    }
    const pair = await pickBfsPair(sandboxMod);
    if (pair) return pair;
  }
  const enPair = await pickBfsPair("en");
  if (enPair) return enPair;
  const fb = DAILY_PUZZLES[Math.floor(Math.random() * DAILY_PUZZLES.length)];
  return { start: fb.start, end: fb.end, par: fb.par, startLang: "en", endLang: "en" };
}

async function pickRisingTidesPair(requireMid) {
  if (requireMid) {
    const { words, adj } = await loadLangGraph("en");
    if (words.length >= 10) {
      const hubs = words.filter(
        (w) => !BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w) && (adj.get(w)?.length || 0) >= 8
      );
      const pool = hubs.length >= 10 ? hubs : words;
      for (let i = 0; i < 8; i++) {
        const midPuzzle = pickSeededMidPuzzle(Math.random, pool, adj, new Set());
        if (midPuzzle) {
          return {
            start: midPuzzle.start,
            mid: midPuzzle.mid,
            end: midPuzzle.end,
            par: midPuzzle.par,
            startLang: "en",
            endLang: "en",
          };
        }
      }
    }
    const midFb = DAILY_MID_FALLBACKS[Math.floor(Math.random() * DAILY_MID_FALLBACKS.length)];
    return {
      start: midFb.start,
      mid: midFb.mid,
      end: midFb.end,
      par: midFb.par,
      startLang: "en",
      endLang: "en",
    };
  }
  const enPair = await pickBfsPair("en");
  if (enPair) return enPair;
  const fb = DAILY_PUZZLES[Math.floor(Math.random() * DAILY_PUZZLES.length)];
  return { start: fb.start, end: fb.end, par: fb.par, startLang: "en", endLang: "en" };
}

const meaningCache = new Map();
async function lookupMeaning(word, preferredLang = "en") {
  const cacheKey = `${preferredLang}|${word}`;
  if (meaningCache.has(cacheKey)) return meaningCache.get(cacheKey);
  const tries = [word, word.charAt(0).toUpperCase() + word.slice(1)];
  let fallback = null;

  for (const term of tries) {
    try {
      const res = await fetch(
        `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(term)}`
      );
      if (!res.ok) continue;
      const data = await res.json();
      const langs = Object.keys(data);
      if (langs.length === 0) continue;

      const wanted = data[preferredLang] ? preferredLang : data.en ? "en" : null;
      if (wanted) {
        const entry = data[wanted]?.[0];
        const rawDef = entry?.definitions?.[0]?.definition;
        if (rawDef) {
          const text = rawDef.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
          const result = `${text} (${entry.language})`;
          meaningCache.set(cacheKey, result);
          return result;
        }
      } else if (!fallback) {
        const entry = data[langs[0]]?.[0];
        const rawDef = entry?.definitions?.[0]?.definition;
        if (rawDef) {
          const text = rawDef.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
          fallback = `${text} (${entry.language})`;
        }
      }
    } catch {}
  }

  const finalResult = fallback || "Dictionary doesn't contain this word, feel free to search it up!";
  meaningCache.set(cacheKey, finalResult);
  return finalResult;
}

function renderHintRows(startWord, startText, endWord, endText) {
  hintBox.replaceChildren();
  const pairs = [
    [startWord, startText],
    [endWord, endText],
  ];
  for (const [w, def] of pairs) {
    const line = document.createElement("div");
    line.className = "hint-line";
    const wordSpan = document.createElement("span");
    wordSpan.className = "hint-word";
    wordSpan.textContent = `${w}: `;
    const defSpan = document.createElement("span");
    defSpan.className = "hint-def";
    defSpan.textContent = def;
    line.appendChild(wordSpan);
    line.appendChild(defSpan);
    hintBox.appendChild(line);
  }
}

async function loadHintMeanings() {
  if (gameMode === "endless" || gameMode === "momentum") {
    const cWord = gameMode === "momentum" ? daily.end : currentWord;
    hintBox.replaceChildren();
    const loadingLine = document.createElement("div");
    loadingLine.className = "hint-line";
    const ws = document.createElement("span");
    ws.className = "hint-word";
    ws.textContent = `${cWord}: `;
    const ds = document.createElement("span");
    ds.className = "hint-def";
    ds.textContent = "Loading...";
    loadingLine.appendChild(ws);
    loadingLine.appendChild(ds);
    hintBox.appendChild(loadingLine);
    const def = await lookupMeaning(cWord, "en");
    if (
      (gameMode === "endless" && currentWord === cWord) ||
      (gameMode === "momentum" && daily.end === cWord)
    ) {
      ds.textContent = def;
    }
    return;
  }
  const sWord = daily.mid && midReached ? daily.mid : daily.start;
  const eWord = daily.mid && !midReached ? daily.mid : daily.end;
  const sLang = daily.mid && midReached ? "en" : (daily.startLang || "en");
  const eLang = daily.mid && !midReached ? "en" : (daily.endLang || "en");
  renderHintRows(sWord, "Loading...", eWord, "Loading...");
  const [sDef, eDef] = await Promise.all([
    lookupMeaning(sWord, sLang),
    lookupMeaning(eWord, eLang),
  ]);
  const curS = daily.mid && midReached ? daily.mid : daily.start;
  const curE = daily.mid && !midReached ? daily.mid : daily.end;
  if (curS === sWord && curE === eWord) {
    renderHintRows(sWord, sDef, eWord, eDef);
  }
}

hintWrap.addEventListener("pointerenter", (e) => {
  if (e.pointerType === "mouse") hintWrap.classList.add("hover-open");
});
hintWrap.addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") hintWrap.classList.remove("hover-open");
});
hintBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  resetAfk();
  hintWrap.classList.toggle("click-open");
});
document.addEventListener("click", (e) => {
  if (!hintWrap.contains(e.target)) {
    hintWrap.classList.remove("click-open");
    hintWrap.classList.remove("hover-open");
  }
});
loadHintMeanings();

const AI_MODEL_EN = "Xenova/bge-small-en-v1.5";
const AI_MODEL_MULTI = "Xenova/paraphrase-multilingual-MiniLM-L12-v2";
const BGE_MEAN_KEY = "hopstone_bge_mean_v1";
const BGE_QUERY_PREFIX = "Represent this sentence for searching relevant passages: ";
const BGE_ANCHOR_WORDS = [
  "apple", "ocean", "mountain", "coffee", "music", "knight", "doctor", "hammer",
  "forest", "rocket", "window", "shadow", "river", "winter", "diamond", "garden",
  "bridge", "castle", "desert", "engine", "feather", "galaxy", "harbor", "island",
  "jacket", "kitchen", "lantern", "mirror", "needle", "orange", "palace", "quartz",
  "ribbon", "saddle", "temple", "umbrella", "valley", "whale", "yellow", "zebra",
  "anchor", "bakery", "candle", "dragon", "emerald", "falcon", "glacier", "helmet",
  "insect", "jungle", "kettle", "lizard", "magnet", "nectar", "orchard", "penguin",
  "quiver", "radish", "silver", "thunder", "uniform", "velvet", "walnut", "xylophone",
  "horizon", "sleep", "run", "build", "bright", "heavy", "silent", "ancient"
];
let aiState = "loading";
let bgeMeanVec = null;
let bgeMeanPromise = null;
const classifierPromises = new Map();

function needsMultilingualModel() {
  return gameMode === "sandbox" && sandboxMod !== "en";
}

function getActiveAiModel() {
  return needsMultilingualModel() ? AI_MODEL_MULTI : AI_MODEL_EN;
}

function centerAndNormalize(vec, meanVec) {
  const out = new Float32Array(vec.length);
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) {
    const d = vec[i] - meanVec[i];
    out[i] = d;
    normSq += d * d;
  }
  const invNorm = 1 / Math.sqrt(normSq || 1);
  for (let i = 0; i < out.length; i++) {
    out[i] *= invNorm;
  }
  return out;
}

async function getBgeMeanVec(extractor) {
  if (bgeMeanVec) return bgeMeanVec;
  if (bgeMeanPromise) return bgeMeanPromise;
  bgeMeanPromise = (async () => {
    try {
      const raw = localStorage.getItem(BGE_MEAN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every((n) => typeof n === "number" && Number.isFinite(n))
        ) {
          bgeMeanVec = new Float32Array(parsed);
          return bgeMeanVec;
        }
      }
    } catch {}
    try {
      let sum = null;
      let count = 0;
      for (let i = 0; i < BGE_ANCHOR_WORDS.length; i += 24) {
        const batch = BGE_ANCHOR_WORDS.slice(i, i + 24);
        const output = await extractor(batch, { pooling: "cls", normalize: true });
        const dim = output.dims[output.dims.length - 1];
        if (!sum) sum = new Float32Array(dim);
        for (let r = 0; r < batch.length; r++) {
          const offset = r * dim;
          for (let d = 0; d < dim; d++) {
            sum[d] += output.data[offset + d];
          }
          count++;
        }
      }
      if (sum && count > 0) {
        for (let d = 0; d < sum.length; d++) {
          sum[d] /= count;
        }
        bgeMeanVec = sum;
        try {
          localStorage.setItem(BGE_MEAN_KEY, JSON.stringify(Array.from(sum)));
        } catch {}
        return bgeMeanVec;
      }
    } catch {}
    bgeMeanPromise = null;
    return null;
  })();
  return bgeMeanPromise;
}

async function loadPipelineWithFallback(modelId) {
  const opts = {
    device: "wasm",
    dtype: "q8",
    session_options: {
      enableCpuMemArena: false,
      enableMemPattern: false,
    },
  };
  try {
    return await pipeline("feature-extraction", modelId, opts);
  } catch {
    env.useBrowserCache = false;
    return await pipeline("feature-extraction", modelId, opts);
  }
}

function getClassifier(modelId = getActiveAiModel()) {
  if (!classifierPromises.has(modelId)) {
    aiState = "loading";
    const p = loadPipelineWithFallback(modelId)
      .then(async (ex) => {
        if (modelId === AI_MODEL_EN) {
          await getBgeMeanVec(ex);
        }
        aiState = "ready";
        console.log(`AI ready (${modelId})`);
        return ex;
      })
      .catch((err) => {
        aiState = "error";
        classifierPromises.delete(modelId);
        throw err;
      });
    classifierPromises.set(modelId, p);
  }
  return classifierPromises.get(modelId);
}
getClassifier(AI_MODEL_EN).catch(() => {});

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

const wikiArticleCache = new Map();
async function getWikiData(word, lang = "en", timeoutMs = 1800) {
  const wikiLimit = getLuckyWeekendInfo().active ? 1000 : 400;
  const key = `${lang}|${wikiLimit}|${word}`;
  if (wikiArticleCache.has(key)) return wikiArticleCache.get(key);
  const empty = { text: "", fullText: "", links: [] };
  try {
    const url =
      `https://${lang}.wikipedia.org/w/api.php?action=query&origin=*&format=json&redirects=1` +
      `&prop=extracts|pageprops&exintro=1&explaintext=1&ppprop=disambiguation&titles=${encodeURIComponent(word)}`;
    const res = await fetchWithTimeout(url, timeoutMs);
    if (!res.ok) return empty;
    const data = await res.json();
    const pages = data?.query?.pages;
    const page = pages ? Object.values(pages)[0] : null;
    const titleLower = (page?.title || "").toLowerCase();
    if (
      !page ||
      page.missing !== undefined ||
      page.pageprops?.disambiguation !== undefined ||
      titleLower.includes("(disambiguation)") ||
      titleLower.startsWith("list of ")
    ) {
      wikiArticleCache.set(key, empty);
      return empty;
    }
    const extract = page.extract || "";
    const result = {
      text: `${titleLower}\n${extract.slice(0, wikiLimit)}`.toLowerCase(),
      fullText: `${titleLower}\n${extract.slice(0, 1600)}`.toLowerCase(),
      links: [],
    };
    wikiArticleCache.set(key, result);
    return result;
  } catch {
    return empty;
  }
}

const wiktTextCache = new Map();
const wiktDefLinesCache = new Map();
async function getWiktDefs(word, lang = "en", timeoutMs = 1500) {
  const key = `${lang}|${word}`;
  if (wiktTextCache.has(key)) return wiktTextCache.get(key);
  try {
    const res = await fetchWithTimeout(
      `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`,
      timeoutMs
    );
    if (res.status === 404) {
      wiktTextCache.set(key, "");
      wiktDefLinesCache.set(key, []);
      return "";
    }
    if (!res.ok) return "";
    const data = await res.json();
    const chunks = [];
    for (const k of [lang, "en"]) {
      for (const entry of data[k] || []) {
        for (const d of entry.definitions || []) {
          if (d.definition) chunks.push(d.definition.replace(/<[^>]*>/g, " "));
        }
      }
    }
    const defLines = chunks.map((c) => c.replace(/\s+/g, " ").trim().toLowerCase()).filter(Boolean);
    const text = defLines.join(" ");
    wiktDefLinesCache.set(key, defLines);
    wiktTextCache.set(key, text);
    return text;
  } catch {
    return "";
  }
}

const datamuseCache = new Map();
async function getDatamuseWords(word, lang = "en", timeoutMs = 1500) {
  const empty = new Set();
  if (lang !== "en" && lang !== "es") return empty;
  const key = `${lang}|${word}`;
  if (datamuseCache.has(key)) return datamuseCache.get(key);
  const set = new Set();
  const vParam = lang === "es" ? "&v=es" : "";
  const urls = lang === "en"
    ? [
        `https://api.datamuse.com/words?ml=${encodeURIComponent(word)}&max=60`,
        `https://api.datamuse.com/words?rel_trg=${encodeURIComponent(word)}&max=60`,
        `https://api.datamuse.com/words?rel_bga=${encodeURIComponent(word)}&max=30`,
        `https://api.datamuse.com/words?rel_bgb=${encodeURIComponent(word)}&max=30`,
        `https://api.datamuse.com/words?rel_spc=${encodeURIComponent(word)}&max=25`,
        `https://api.datamuse.com/words?rel_par=${encodeURIComponent(word)}&max=25`,
      ]
    : [
        `https://api.datamuse.com/words?ml=${encodeURIComponent(word)}&max=80${vParam}`,
        `https://api.datamuse.com/words?rel_trg=${encodeURIComponent(word)}&max=80${vParam}`,
      ];
  try {
    const responses = await Promise.all(
      urls.map((u) => fetchWithTimeout(u, timeoutMs).catch(() => null))
    );
    let allOk = true;
    for (let idx = 0; idx < responses.length; idx++) {
      const res = responses[idx];
      if (!res || !res.ok) {
        allOk = false;
        continue;
      }
      const items = await res.json();
      for (let j = 0; j < items.length; j++) {
        const w = items[j]?.word?.toLowerCase();
        if (w) set.add(w);
      }
    }
    if (allOk) datamuseCache.set(key, set);
  } catch {}
  return set;
}

function mentionsWord(text, target) {
  if (!text || !target || target.length < 3) return false;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`(^|[^\\p{L}])${esc(target)}(s|es|ed|ing|er|ers|y|ey|ly|lly|n|an|ian|ians)?([^\\p{L}]|$)`, "iu").test(text)) {
    return true;
  }
  if (target.length >= 3) {
    const last = target[target.length - 1];
    if (last === "e" && target.length >= 4) {
      if (new RegExp(`(^|[^\\p{L}])${esc(target.slice(0, -1))}y([^\\p{L}]|$)`, "iu").test(text)) {
        return true;
      }
    } else if (/^[bcdfghjklmnpqrstvwxyz]$/i.test(last)) {
      if (new RegExp(`(^|[^\\p{L}])${esc(target + last)}y([^\\p{L}]|$)`, "iu").test(text)) {
        return true;
      }
    }
  }
  if (target.length >= 7 && /(?:tion|sion|ment|ness)$/.test(target)) {
    const stem = target.slice(0, -4);
    if (stem.length >= 4) {
      return new RegExp(`(^|[^\\p{L}])${esc(stem)}\\p{L}*([^\\p{L}]|$)`, "iu").test(text);
    }
  }
  return false;
}

const datamuseSynCache = new Map();
const datamuseRelCache = new Map();
async function getMomentumDatamuseSet(word, mode, timeoutMs = 1500) {
  const cache = mode === "syn" ? datamuseSynCache : datamuseRelCache;
  if (cache.has(word)) return cache.get(word);
  const set = new Set();
  const urls = mode === "syn"
    ? [`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(word)}&max=60`]
    : [
        `https://api.datamuse.com/words?ml=${encodeURIComponent(word)}&max=60`,
        `https://api.datamuse.com/words?rel_trg=${encodeURIComponent(word)}&max=60`,
      ];
  try {
    const responses = await Promise.all(
      urls.map((u) => fetchWithTimeout(u, timeoutMs).catch(() => null))
    );
    let allOk = true;
    for (let idx = 0; idx < responses.length; idx++) {
      const res = responses[idx];
      if (!res || !res.ok) {
        allOk = false;
        continue;
      }
      const items = await res.json();
      for (let j = 0; j < items.length; j++) {
        const w = items[j]?.word?.toLowerCase();
        if (w) set.add(w);
      }
    }
    if (allOk) cache.set(word, set);
  } catch {}
  return set;
}

function isExactWiktMatch(defLines, target) {
  if (!Array.isArray(defLines) || defLines.length === 0 || !target) return false;
  const targets = getWordForms(target);
  for (let i = 0; i < defLines.length; i++) {
    const clean = defLines[i]
      .replace(/^\([^)]*\)\s*/g, "")
      .replace(/[.,;:!?]+$/g, "")
      .trim();
    for (let j = 0; j < targets.length; j++) {
      const t = targets[j];
      if (
        clean === t ||
        clean === `to ${t}` ||
        clean === `a ${t}` ||
        clean === `an ${t}` ||
        clean === `the ${t}` ||
        clean === `synonym of ${t}`
      ) {
        return true;
      }
    }
  }
  return false;
}

function matchesWiki(wiki, target, useFull = false) {
  const body = useFull ? (wiki.fullText || wiki.text) : wiki.text;
  return mentionsWord(body, target) || wiki.links.some((t) => mentionsWord(t, target));
}

const embeddingCache = new Map();
const passageVecCache = new Map();

function getWordForms(word) {
  const forms = [word];
  if (!/^[a-z]+$/.test(word) || word.length < 4) return forms;
  if (word.endsWith("ies") && word.length > 4) {
    forms.push(word.slice(0, -3) + "y");
  }
  if (/(?:ches|shes|xes|zes|sses|oes)$/.test(word) && word.length > 4) {
    forms.push(word.slice(0, -2));
  }
  if (word.endsWith("s") && !/(?:ss|us|is|as|os)$/.test(word) && word.length > 3) {
    forms.push(word.slice(0, -1));
  }
  return forms;
}

function hasGraphLink(fromWord, toWord) {
  const fromForms = getWordForms(fromWord);
  const toForms = getWordForms(toWord);
  for (const ff of fromForms) {
    const enNeighbors = englishAdj.get(ff);
    if (enNeighbors && toForms.some((tf) => enNeighbors.includes(tf))) {
      return true;
    }
    for (const data of langGraphCache.values()) {
      const neighbors = data.adj.get(ff);
      if (neighbors && toForms.some((tf) => neighbors.includes(tf))) {
        return true;
      }
    }
  }
  return false;
}

async function getEmbedding(word, modelId = getActiveAiModel()) {
  const key = `${modelId}|${word}`;
  if (embeddingCache.has(key)) return embeddingCache.get(key);
  const extractor = await getClassifier(modelId);
  const pooling = modelId === AI_MODEL_EN ? "cls" : "mean";
  const output = await extractor([word], { pooling, normalize: true });
  let vec = output.data.slice();
  if (modelId === AI_MODEL_EN) {
    const meanVec = await getBgeMeanVec(extractor);
    if (meanVec) {
      vec = centerAndNormalize(vec, meanVec);
    }
  }
  embeddingCache.set(key, vec);
  return vec;
}

async function textPassageSim(queryWord, passageText, modelId, timeoutMs) {
  if (!passageText || aiState !== "ready" || timeoutMs <= 100) return 0;
  try {
    const extractor = await getClassifier(modelId);
    const pooling = modelId === AI_MODEL_EN ? "cls" : "mean";
    const queryInput = modelId === AI_MODEL_EN ? BGE_QUERY_PREFIX + queryWord : queryWord;
    const passageInput = passageText.slice(0, 420);
    const qKey = `q|${modelId}|${queryInput}`;
    const pKey = `p|${modelId}|${passageInput}`;
    const tasks = Promise.all([
      passageVecCache.has(qKey)
        ? Promise.resolve(passageVecCache.get(qKey))
        : extractor([queryInput], { pooling, normalize: true }).then((out) => {
            const v = out.data.slice();
            passageVecCache.set(qKey, v);
            return v;
          }),
      passageVecCache.has(pKey)
        ? Promise.resolve(passageVecCache.get(pKey))
        : extractor([passageInput], { pooling, normalize: true }).then((out) => {
            const v = out.data.slice();
            passageVecCache.set(pKey, v);
            return v;
          }),
    ]);
    const [qVec, pVec] = await Promise.race([
      tasks,
      new Promise((_, reject) => setTimeout(() => reject(new Error("passage_timeout")), timeoutMs)),
    ]);
    return cos_sim(qVec, pVec);
  } catch {
    return 0;
  }
}

async function textPassageMatches(queryWord, passageText, modelId, thresh, timeoutMs) {
  return (await textPassageSim(queryWord, passageText, modelId, timeoutMs)) >= thresh;
}

const WIKI_GENERIC_WORDS = new Set([
  "year", "years", "century", "million", "species", "example", "form", "type",
  "group", "part", "state", "united", "north", "south", "east", "west",
  "first", "second", "early", "late", "modern", "large", "small", "long",
  "short", "high", "low", "many", "most", "some", "other", "same", "such",
  "different", "several", "various", "known", "called", "used", "made",
  "found", "including", "area", "region", "name", "term", "system", "number"
]);
const wikiSearchCache = new Map();

async function wikiBodyQuery(titleWord, otherWord, lang, timeoutMs) {
  if (timeoutMs <= 100) return false;
  try {
    const q = `intitle:${titleWord} "${otherWord}"`;
    const url =
      `https://${lang}.wikipedia.org/w/api.php?action=query&origin=*&format=json` +
      `&list=search&srlimit=3&srsearch=${encodeURIComponent(q)}`;
    const res = await fetchWithTimeout(url, timeoutMs);
    if (!res.ok) return false;
    const data = await res.json();
    const hits = data?.query?.search || [];
    for (let i = 0; i < hits.length; i++) {
      const titleLower = (hits[i].title || "").toLowerCase();
      if (
        !titleLower ||
        titleLower.includes("(disambiguation)") ||
        titleLower.startsWith("list of ")
      ) {
        continue;
      }
      const titleTokens = titleLower.split(/[\s\-()]+/).filter(Boolean);
      const titleForms = getWordForms(titleWord);
      if (titleTokens.length > 3 || !titleForms.some((f) => titleTokens.includes(f))) {
        continue;
      }
      const snippet = (hits[i].snippet || "").replace(/<[^>]*>/g, "").toLowerCase();
      if (mentionsWord(snippet, otherWord)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

async function wikiBodyMatches(fromWord, toWord, lang, timeoutMs) {
  if (
    fromWord.length < 4 ||
    toWord.length < 4 ||
    WIKI_GENERIC_WORDS.has(fromWord) ||
    WIKI_GENERIC_WORDS.has(toWord) ||
    timeoutMs <= 100
  ) {
    return false;
  }
  const key = `${lang}|${makePairKey(fromWord, toWord)}`;
  if (wikiSearchCache.has(key)) return wikiSearchCache.get(key);
  const [a, b] = await Promise.all([
    wikiBodyQuery(fromWord, toWord, lang, timeoutMs),
    wikiBodyQuery(toWord, fromWord, lang, timeoutMs),
  ]);
  const hit = a || b;
  wikiSearchCache.set(key, hit);
  return hit;
}

async function checkApisSequential(fromWord, toWord, lang, deadline, allowWiki, allowBodySearch, modelId) {
  if (lang === "en" || lang === "es") {
    const t1 = Math.min(1500, deadline - Date.now());
    if (t1 <= 100) return "unverified";
    const [fromDm, toDm] = await Promise.all([
      getDatamuseWords(fromWord, lang, t1),
      getDatamuseWords(toWord, lang, t1),
    ]);
    if (fromDm.has(toWord) || toDm.has(fromWord)) {
      console.log(`${fromWord} -> ${toWord}: Matched via Datamuse!`);
      return true;
    }
  }

  const t2 = Math.min(1500, deadline - Date.now());
  if (t2 <= 100) return "unverified";
  const [fromWikt, toWikt] = await Promise.all([
    getWiktDefs(fromWord, lang, t2),
    getWiktDefs(toWord, lang, t2),
  ]);
  if (mentionsWord(fromWikt, toWord) || mentionsWord(toWikt, fromWord)) {
    console.log(`${fromWord} -> ${toWord}: Matched via Wiktionary!`);
    return true;
  }
  const wiktAiTime = Math.min(1200, deadline - Date.now());
  if (wiktAiTime > 120 && aiState === "ready") {
    const wiktThresh = modelId === AI_MODEL_EN ? 0.61 : 0.56;
    const [wHitA, wHitB] = await Promise.all([
      textPassageMatches(toWord, fromWikt, modelId, wiktThresh, wiktAiTime),
      textPassageMatches(fromWord, toWikt, modelId, wiktThresh, wiktAiTime),
    ]);
    if (wHitA || wHitB) {
      console.log(`${fromWord} -> ${toWord}: Matched via Wiktionary AI!`);
      return true;
    }
  }

  if (!allowWiki) return false;

  const t3 = Math.min(1800, deadline - Date.now());
  if (t3 <= 100) return "unverified";
  const [fromWiki, toWiki] = await Promise.all([
    getWikiData(fromWord, lang, t3),
    getWikiData(toWord, lang, t3),
  ]);
  if (matchesWiki(fromWiki, toWord) || matchesWiki(toWiki, fromWord)) {
    console.log(`${fromWord} -> ${toWord}: Matched via Wikipedia!`);
    return "jackpot";
  }
  if (matchesWiki(fromWiki, toWord, true) || matchesWiki(toWiki, fromWord, true)) {
    console.log(`${fromWord} -> ${toWord}: Matched via Wikipedia Intro!`);
    return true;
  }
  const wikiAiTime = Math.min(1200, deadline - Date.now());
  if (wikiAiTime > 120 && aiState === "ready") {
    const wikiThresh = modelId === AI_MODEL_EN ? 0.60 : 0.55;
    const [kHitA, kHitB] = await Promise.all([
      textPassageMatches(toWord, fromWiki.fullText || fromWiki.text, modelId, wikiThresh, wikiAiTime),
      textPassageMatches(fromWord, toWiki.fullText || toWiki.text, modelId, wikiThresh, wikiAiTime),
    ]);
    if (kHitA || kHitB) {
      console.log(`${fromWord} -> ${toWord}: Matched via Wikipedia AI!`);
      return true;
    }
  }

  if (allowBodySearch) {
    const t4 = Math.min(1200, deadline - Date.now());
    if (await wikiBodyMatches(fromWord, toWord, lang, t4)) {
      console.log(`${fromWord} -> ${toWord}: Matched via Wikipedia Search!`);
      return true;
    }
  }

  if (Date.now() >= deadline) return "unverified";
  return false;
}

async function checkMomentumApis(fromWord, toWord, inPairs, modelId) {
  let mult = 1;
  let hasApi = false;
  if (inPairs) {
    mult = Math.max(mult, 1.10);
    hasApi = true;
  }

  const fromForms = getWordForms(fromWord);
  const toForms = getWordForms(toWord);
  const hasWordMatch = (set, forms) => forms.some((f) => set.has(f));

  const [
    fromSyn,
    toSyn,
    fromRel,
    toRel,
    fromWikt,
    toWikt,
    fromWiki,
    toWiki,
  ] = await Promise.all([
    getMomentumDatamuseSet(fromWord, "syn", 1800),
    getMomentumDatamuseSet(toWord, "syn", 1800),
    getMomentumDatamuseSet(fromWord, "rel", 1800),
    getMomentumDatamuseSet(toWord, "rel", 1800),
    getWiktDefs(fromWord, "en", 1800),
    getWiktDefs(toWord, "en", 1800),
    getWikiData(fromWord, "en", 1800),
    getWikiData(toWord, "en", 1800),
  ]);

  if (hasWordMatch(fromSyn, toForms) || hasWordMatch(toSyn, fromForms)) {
    mult = Math.max(mult, 1.35);
    hasApi = true;
  } else if (hasWordMatch(fromRel, toForms) || hasWordMatch(toRel, fromForms)) {
    mult = Math.max(mult, 1.10);
    hasApi = true;
  }

  const fromWiktLines = wiktDefLinesCache.get(`en|${fromWord}`) || [];
  const toWiktLines = wiktDefLinesCache.get(`en|${toWord}`) || [];
  if (isExactWiktMatch(fromWiktLines, toWord) || isExactWiktMatch(toWiktLines, fromWord)) {
    mult = Math.max(mult, 1.35);
    hasApi = true;
  } else {
    const wiktMention = mentionsWord(fromWikt, toWord) || mentionsWord(toWikt, fromWord);
    let wiktSimMax = 0;
    if (mult < 1.35 && aiState === "ready" && (fromWikt || toWikt)) {
      const [wsA, wsB] = await Promise.all([
        textPassageSim(toWord, fromWikt, modelId, 1200),
        textPassageSim(fromWord, toWikt, modelId, 1200),
      ]);
      wiktSimMax = Math.max(wsA, wsB);
    }
    if (wiktSimMax >= 0.72) {
      mult = Math.max(mult, 1.35);
      hasApi = true;
    } else if (wiktMention || wiktSimMax >= 0.61) {
      mult = Math.max(mult, 1.15);
      hasApi = true;
    }
  }

  let wikiMatched = matchesWiki(fromWiki, toWord, true) || matchesWiki(toWiki, fromWord, true);
  if (!wikiMatched && mult < 1.10 && aiState === "ready" && (fromWiki.fullText || toWiki.fullText)) {
    const [ksA, ksB] = await Promise.all([
      textPassageSim(toWord, fromWiki.fullText || fromWiki.text, modelId, 1200),
      textPassageSim(fromWord, toWiki.fullText || toWiki.text, modelId, 1200),
    ]);
    if (Math.max(ksA, ksB) >= 0.60) wikiMatched = true;
  }
  if (!wikiMatched && mult < 1.10) {
    wikiMatched = await wikiBodyMatches(fromWord, toWord, "en", 1200);
  }
  if (wikiMatched) {
    mult = Math.max(mult, 1.10);
    hasApi = true;
  }

  return { mult, hasApi };
}

async function isLinked(fromWord, toWord) {
  lastLinkScore = null;
  lastLinkInPairs = false;
  lastLinkAiFailed = false;
  lastLinkMultiplier = 1;
  lastLinkHasApi = false;
  if (gameMode === "tutorial" && TUTORIAL_PAIRS.has(makePairKey(fromWord, toWord))) {
    return true;
  }

  const lang = gameMode === "sandbox" && sandboxMod !== "random"
    ? sandboxMod
    : (daily.endLang || "en");
  const modelId = getActiveAiModel();

  const inPairs = hasGraphLink(fromWord, toWord);
  if (gameMode !== "momentum" && inPairs) {
    return true;
  }

  const highThresh = modelId === AI_MODEL_EN ? 0.34 : 0.52;
  const lowThresh = modelId === AI_MODEL_EN ? 0.02 : 0.26;
  const bodySearchThresh = modelId === AI_MODEL_EN ? 0.06 : 0.26;
  const jackpotMaxScore = modelId === AI_MODEL_EN ? 0.20 : 0.33;

  let score = null;
  let aiUnavailable = false;
  try {
    const aiWaitMs = aiState === "ready" ? 4500 : aiState === "error" ? 2500 : 12000;
    const vecPair = await Promise.race([
      Promise.all([getEmbedding(fromWord, modelId), getEmbedding(toWord, modelId)]),
      new Promise((_, reject) => setTimeout(() => reject(new Error("ai_timeout")), aiWaitMs)),
    ]);
    score = cos_sim(vecPair[0], vecPair[1]);
    lastLinkScore = score;
    console.log(`${fromWord} -> ${toWord}: Similarity = ${score.toFixed(3)}`);
  } catch {
    aiUnavailable = true;
  }

  if (gameMode === "momentum") {
    lastLinkInPairs = inPairs;
    const { mult, hasApi } = await checkMomentumApis(fromWord, toWord, inPairs, modelId);
    lastLinkMultiplier = mult;
    lastLinkHasApi = hasApi;
    if (aiUnavailable || score === null) {
      if (hasApi) {
        lastLinkAiFailed = true;
        return true;
      }
      return aiState === "loading" ? "unverified" : false;
    }
    if (!hasApi && score <= 0.08) {
      return false;
    }
    return true;
  }

  if (score !== null && score >= highThresh) return true;

  const allowWiki = aiUnavailable || score >= lowThresh;
  const allowBodySearch = aiUnavailable || score >= bodySearchThresh;
  const apiRes = await checkApisSequential(fromWord, toWord, lang, Date.now() + 6000, allowWiki, allowBodySearch, modelId);
  if (apiRes === "jackpot") {
    const notDailyReplay =
      gameMode !== "daily" ||
      (!isReplaying && !saveData.results[currentPuzzleIndex]);
    const maxDailyJackpots = getLuckyWeekendInfo().active ? 8 : 5;
    const eligible =
      gameMode !== "tutorial" &&
      notDailyReplay &&
      score !== null &&
      score >= lowThresh &&
      score < jackpotMaxScore &&
      (saveData.dailyJackpots || 0) < maxDailyJackpots &&
      !hasClaimedJackpot(fromWord, toWord);
    return eligible ? "jackpot" : true;
  }
  if (aiUnavailable && !apiRes) {
    return aiState === "loading" ? "unverified" : false;
  }
  return apiRes;
}

const ISLAND_W = 288;
const ISLAND_H = 192;
const START_ISLAND_X = 0;
const ISLAND_Y = -172;

const ROCK_W = 144;
const ROCK_H = 72;
const ROCK_TARGET_Y = -44;
function getTideRockTime() {
  return getTideModObj(tideMod).time;
}
let tideTimer = getTideRockTime();
let tideSinking = false;
let tideSinkTimer = 0;
const ROCK_SPACING = 230;
const FIRST_ROCK_X = START_ISLAND_X + ISLAND_W + 90;

const JEFF_W = 96;
const JEFF_H = 96;
const JEFF_START_X = 85;
const JEFF_START_Y = -88;

function pickRandomRock() {
  return rockImgs[Math.floor(Math.random() * rockImgs.length)];
}

let selectedSkin = Math.max(0, Math.min(CHARACTERS.length - 1, saveData.skin || 0));
let state = "menu";
let cutsceneTimer = 0;
let cutscenePhase = 0;
let checkingWord = false;
let checkingLabel = "waiting on ai...";

const rocks = [
  { x: FIRST_ROCK_X, y: 45, targetY: ROCK_TARGET_Y, img: pickRandomRock(), word: "", gold: false },
];
let currentRockIndex = -1;
const usedWords = new Set([daily.start]);
let currentWord = daily.start;

const MID_ISLAND_W = 420;
function getMidIslandH() {
  return isReady(midIslandImg)
    ? Math.round(MID_ISLAND_W * (midIslandImg.naturalHeight / midIslandImg.naturalWidth))
    : 168;
}
function getMidIslandY() {
  return 20 - getMidIslandH();
}
function getMidStandY() {
  return -96;
}
function getPlayZoom() {
  const minPlayZoom = Math.min(1.05, (canvas.width - 36) / (ROCK_SPACING + ROCK_W));
  return Math.min(1.45, Math.max(minPlayZoom, canvas.width / 820));
}

let midIslandX = null;
let midReached = false;
let midJackpot = false;
let midCutscenePhase = 0;
let midCutsceneTimer = 0;
let midWalkStartX = 0;
let midWalkEndX = 0;
let midLeg2RockIdx = -1;
let endIslandX = Math.max(FIRST_ROCK_X + ROCK_SPACING * 1.5, Math.ceil(canvas.width * 1.18) - ISLAND_W);

const jeff = {
  x: JEFF_START_X,
  y: JEFF_START_Y,
  jumping: false,
  jumpT: 0,
  fromX: JEFF_START_X,
  fromY: JEFF_START_Y,
  toX: JEFF_START_X,
  toY: JEFF_START_Y,
};

let hops = 0;
let elapsedSeconds = 0;
let playerRoute = [daily.start];
let penaltyFlashTimer = 0;
let noticeText = "";
let noticeColor = "#ff8080";
let noticeTimer = 0;
let winLanded = false;
let winAnimTimer = 0;
let winStarPopped = [false, false, false];
let winParticles = [];
let winBgParticles = [];
let winNinjaPoofed = false;
let winSmokeTimer = 0;
let winEffectTimer = 0;
let winNextShotTime = 0.32;
let winRecoil = 0;
let replayBtnRect = null;
let menuBtnRect = null;
let sandboxWinModRect = null;
let wonUnderParThisRun = false;
let dailyPayoutThisRun = 0;
let afkSeconds = 0;
let jackpotPending = false;
let jackpotActive = false;
let jackpotTimer = 0;
const JACKPOT_DURATION = 3.8;
let jackpotSavedZoom = 1;
let jackpotSavedCamX = 0;
let jackpotSavedCamY = -45;
let jackpotLandNotice = false;
let goalJackpot = false;
let jackpotCoinBefore = 0;
let jackpotCoinAfter = 0;
let jackpotCoinAnim = {
  active: false,
  timer: 0,
  shownCoins: 0,
  targetCoins: 0,
  plusPop: 0,
  coins: [],
  sparks: [],
};

function getCoinPillPos() {
  return {
    x: canvas.width / 2,
    y: canvas.width < 600 ? 98 : 28,
  };
}

function startJackpotCoinBurst() {
  const pill = getCoinPillPos();
  const sx = canvas.width / 2 + (jeff.x + JEFF_W / 2 - camX) * zoom;
  const sy = canvas.height / 2 + (jeff.y + JEFF_H * 0.35 - camY) * zoom;
  const totalGain = Math.max(0, jackpotCoinAfter - jackpotCoinBefore);
  const coinCount = totalGain <= 0 ? 0 : Math.min(10, totalGain);
  const baseVal = coinCount > 0 ? Math.floor(totalGain / coinCount) : 0;
  const extra = coinCount > 0 ? totalGain % coinCount : 0;
  const coins = [];
  for (let i = 0; i < coinCount; i++) {
    const offset = i - (coinCount - 1) / 2;
    const spreadX = offset * 14;
    const ctrlX = (sx + pill.x) / 2 + offset * 28;
    const ctrlY = Math.min(sy, pill.y) - 55 - Math.abs(offset) * 12;
    coins.push({
      delay: 0.08 + i * 0.075,
      dur: 0.56,
      fromX: sx + spreadX,
      fromY: sy + (i % 2 === 0 ? -6 : 6),
      ctrlX,
      ctrlY,
      value: baseVal + (i < extra ? 1 : 0),
      done: false,
      sparkTimer: 0,
    });
  }
  jackpotCoinAnim = {
    active: true,
    timer: 0,
    shownCoins: jackpotCoinBefore,
    targetCoins: jackpotCoinAfter,
    bonus: totalGain,
    plusPop: 0,
    coins,
    sparks: [],
  };
}

function updateJackpotCoinAnim(dt) {
  if (!jackpotCoinAnim.active) return;
  jackpotCoinAnim.timer += dt;
  if (jackpotCoinAnim.plusPop > 0) {
    jackpotCoinAnim.plusPop = Math.max(0, jackpotCoinAnim.plusPop - dt * 5.5);
  }
  const pill = getCoinPillPos();
  for (let i = 0; i < jackpotCoinAnim.coins.length; i++) {
    const c = jackpotCoinAnim.coins[i];
    if (c.done) continue;
    const elapsed = jackpotCoinAnim.timer - c.delay;
    if (elapsed < 0) continue;
    const p = Math.min(1, elapsed / c.dur);
    const inv = 1 - p;
    const cx = inv * inv * c.fromX + 2 * inv * p * c.ctrlX + p * p * pill.x;
    const cy = inv * inv * c.fromY + 2 * inv * p * c.ctrlY + p * p * pill.y;
    c.sparkTimer += dt;
    if (c.sparkTimer >= 0.05) {
      c.sparkTimer = 0;
      jackpotCoinAnim.sparks.push({
        x: cx + (Math.random() - 0.5) * 6,
        y: cy + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 28,
        size: 4,
        color: Math.random() < 0.5 ? "#ffd166" : "#fff3b0",
        life: 0.25,
        maxLife: 0.25,
      });
    }
    if (p >= 1) {
      c.done = true;
      jackpotCoinAnim.shownCoins = Math.min(
        jackpotCoinAnim.targetCoins,
        jackpotCoinAnim.shownCoins + (c.value || 1)
      );
      jackpotCoinAnim.plusPop = 1;
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI * 2 * k) / 6 + Math.random() * 0.3;
        const spd = 45 + Math.random() * 65;
        jackpotCoinAnim.sparks.push({
          x: pill.x,
          y: pill.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 4 + (k % 2),
          color: k % 2 === 0 ? "#ffd166" : "#ffffff",
          life: 0.35,
          maxLife: 0.35,
        });
      }
    }
  }
  for (let i = jackpotCoinAnim.sparks.length - 1; i >= 0; i--) {
    const s = jackpotCoinAnim.sparks[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.life <= 0) jackpotCoinAnim.sparks.splice(i, 1);
  }
  if (jackpotCoinAnim.timer >= 2.65) {
    jackpotCoinAnim.active = false;
  }
}

function drawJackpotCoinAnim() {
  if (!jackpotCoinAnim.active) return;
  const pill = getCoinPillPos();
  const t = jackpotCoinAnim.timer;
  const inP = Math.min(1, t / 0.22);
  const outP = t > 2.3 ? Math.min(1, (t - 2.3) / 0.35) : 0;
  const slideOffset = (1 - easeOutBack(inP)) * -24 + outP * -28;
  const alpha = Math.max(0, 1 - outP);
  const scale = 1 + jackpotCoinAnim.plusPop * 0.14;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(pill.x, pill.y + slideOffset);
  ctx.scale(scale, scale);

  const countStr = `${jackpotCoinAnim.shownCoins}`;
  const bonusStr = `+${jackpotCoinAnim.bonus ?? 5}`;
  ctx.font = "bold 16px monospace";
  const countW = ctx.measureText(countStr).width;
  const bonusW = ctx.measureText(bonusStr).width;
  const pillW = 30 + countW + 10 + bonusW + 16;
  const pillH = 34;

  ctx.fillStyle = "rgba(20, 36, 51, 0.96)";
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
  ctx.fill();
  ctx.stroke();

  const dotX = -pillW / 2 + 17;
  ctx.fillStyle = "#ffd166";
  ctx.strokeStyle = "#090d12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(dotX, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f4f8fb";
  ctx.fillText(countStr, dotX + 13, 1);

  ctx.fillStyle = "#ffd166";
  ctx.fillText(bonusStr, dotX + 13 + countW + 10, 1);
  ctx.restore();

  for (let i = 0; i < jackpotCoinAnim.coins.length; i++) {
    const c = jackpotCoinAnim.coins[i];
    if (c.done) continue;
    const elapsed = t - c.delay;
    if (elapsed < 0) continue;
    const p = Math.min(1, elapsed / c.dur);
    const inv = 1 - p;
    const cx = inv * inv * c.fromX + 2 * inv * p * c.ctrlX + p * p * pill.x;
    const cy = inv * inv * c.fromY + 2 * inv * p * c.ctrlY + p * p * (pill.y + slideOffset);
    const rX = Math.max(3, Math.abs(Math.cos(t * 14 + i)) * 9);
    const rY = 9;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#090d12";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-rX, -rY, rX * 2, rY * 2, Math.min(rX, rY));
    ctx.fill();
    ctx.stroke();

    if (rX > 4.5) {
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(-1.5, -rY + 3, 3, rY * 2 - 6);
    }
    ctx.restore();
  }

  for (let i = 0; i < jackpotCoinAnim.sparks.length; i++) {
    const s = jackpotCoinAnim.sparks[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life / s.maxLife));
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

const introTotalW = endIslandX + ISLAND_W;
let zoom = canvas.width / introTotalW;
let targetZoom = zoom;
let camX = introTotalW / 2;
let targetCamX = camX;
let camY = -45;
let targetCamY = camY;
let camPanOffset = 0;
let isDraggingCam = false;
let dragPointerId = null;
let dragStartX = 0;
let dragStartPanOffset = 0;

function getMinCamPanOffset() {
  const halfViewW = (canvas.width / 2) / Math.max(0.1, zoom);
  const minCamX = Math.min(targetCamX, START_ISLAND_X + halfViewW);
  return Math.min(0, minCamX - targetCamX);
}

function clampCamPanOffset() {
  const minPan = getMinCamPanOffset();
  camPanOffset = Math.max(minPan, Math.min(0, camPanOffset));
}

let lastCenterCamVisible = false;

function updateCenterCamBtn() {
  if (!centerCamBtn) return;
  const show = state === "playing" && camPanOffset < -18;
  if (show === lastCenterCamVisible) return;
  lastCenterCamVisible = show;
  centerCamBtn.classList.toggle("hidden", !show);
}

function updateCamera(dt) {
  const prevCamX = camX;
  const ease = 1 - Math.pow(0.0015, dt);
  zoom += (targetZoom - zoom) * ease;

  if (state === "playing") {
    clampCamPanOffset();
  } else {
    camPanOffset = 0;
  }

  const desiredCamX = targetCamX + camPanOffset;
  if (isDraggingCam) {
    camX = desiredCamX;
  } else {
    camX += (desiredCamX - camX) * ease;
  }

  const effectiveCamY = state === "playing" && keyboardOffset > 0
    ? targetCamY + (keyboardOffset * 0.52) / Math.max(0.5, zoom)
    : targetCamY;
  camY += (effectiveCamY - camY) * ease;
  const dCamX = camX - prevCamX;
  for (const f of fishes) {
    f.x -= dCamX * zoom;
    while (f.x < -80) f.x += canvas.width + 160;
    while (f.x > canvas.width + 80) f.x -= canvas.width + 160;
  }
  updateCenterCamBtn();
}

function applyCamera() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);
  ctx.imageSmoothingEnabled = false;
}


function drawWordTag(word, centerX, topY, isGold = false, isFogged = false) {
  if (!word) return;
  ctx.save();
  ctx.translate(centerX, topY);
  const maxScale = (state === "won" || state === "gameover") ? Math.max(1, Math.min(1.6, 0.45 / zoom)) : 0.75 / zoom;
  const tagScale = zoom < 0.75 ? maxScale : 1;
  ctx.scale(tagScale, tagScale);

  ctx.font = "bold 16px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const padX = 10;
  const boxW = Math.max(56, ctx.measureText(word).width + padX * 2);
  const boxH = 26;
  const x = -boxW / 2;
  const y = -boxH;

  ctx.fillStyle = isFogged
    ? "rgba(10, 17, 24, 0.96)"
    : isGold
      ? "rgba(42, 30, 6, 0.95)"
      : "rgba(20, 36, 51, 0.9)";
  ctx.strokeStyle = isFogged ? "#1a2836" : isGold ? "#ffd166" : "#090d12";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 6);
  ctx.fill();
  ctx.stroke();

  if (isFogged) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, boxW - 4, boxH - 4, 4);
    ctx.clip();
    if ("filter" in ctx) {
      ctx.filter = "blur(4px)";
    }
    ctx.fillStyle = "#2c3d4f";
    ctx.fillText(word, 0, y + boxH / 2 + 1);
    ctx.filter = "none";
    ctx.fillStyle = "rgba(12, 20, 29, 0.58)";
    ctx.fillRect(x, y, boxW, boxH);
    ctx.restore();
  } else {
    ctx.fillStyle = isGold ? "#ffd166" : "#f4f8fb";
    ctx.fillText(word, 0, y + boxH / 2 + 1);
  }
  ctx.restore();
}

const fishes = [
  { x: 180, yOffset: 95, speed: 38, dir: 1 },
  { x: 760, yOffset: 155, speed: 26, dir: -1 },
  { x: 460, yOffset: 195, speed: 46, dir: 1 },
];

function spawnNextRock() {
  const prev = rocks[rocks.length - 1];
  const x = prev ? prev.x + ROCK_SPACING : FIRST_ROCK_X;
  rocks.push({
    x,
    y: 45,
    targetY: ROCK_TARGET_Y,
    img: pickRandomRock(),
    word: "",
    gold: false,
  });
}

function startJumpTo(targetX, targetY, duration = 0.555) {
  jeff.jumping = true;
  jeff.jumpT = 0;
  jeff.jumpDur = duration;
  jeff.fromX = jeff.x;
  jeff.fromY = jeff.y;
  jeff.toX = targetX;
  jeff.toY = targetY;
}

function showNotice(msg, color = "#ff8080") {
  noticeText = msg;
  noticeColor = color;
  noticeTimer = 2.2;
}

function shouldPlayStartMusic() {
  return (
    !document.hidden &&
    state === "menu" &&
    !startMenu.classList.contains("hidden") &&
    tutorialPromptModal.classList.contains("hidden") &&
    recapModal.classList.contains("hidden") &&
    shareModal.classList.contains("hidden") &&
    shopModal.classList.contains("hidden") &&
    charsModal.classList.contains("hidden") &&
    endlessModal.classList.contains("hidden") &&
    (!tideModal || tideModal.classList.contains("hidden")) &&
    (!luckyModal || luckyModal.classList.contains("hidden"))
  );
}

function shouldPlayBeachSound() {
  return (
    !document.hidden &&
    !jackpotActive &&
    (state === "cutscene" || state === "midcutscene" || state === "playing" || state === "momentumjump" || state === "won" || state === "gameover")
  );
}

function syncGameAudio() {
  try {
    if (audioGraphReady && audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    applyAudioVolume();
    if (shouldPlayBeachSound()) {
      if (beachSound.paused) {
        beachSound.play().catch(() => {});
      }
    } else {
      if (!beachSound.paused) {
        beachSound.pause();
      }
      if (state === "menu") {
        beachSound.currentTime = 0;
      }
    }

    if (document.hidden || jackpotActive || state !== "playing") {
      if (!seagulSfx.paused) {
        seagulSfx.pause();
        seagulSfx.currentTime = 0;
      }
    }
  } catch {}
}

function syncStartMusic(e) {
  try {
    if (e && (e.type === "pointerdown" || e.type === "keydown")) {
      ensureAudioGraph();
    } else if (audioGraphReady && audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    applyAudioVolume();
    if (shouldPlayStartMusic()) {
      if (startMenuMusic.paused) {
        startMenuMusic.play().catch(() => {});
      }
    } else {
      if (!startMenuMusic.paused) {
        startMenuMusic.pause();
      }
      if (state !== "menu") {
        startMenuMusic.currentTime = 0;
      }
    }
    syncGameAudio();
  } catch {}
}

function stopAllMusic() {
  try {
    startMenuMusic.pause();
    beachSound.pause();
    seagulSfx.pause();
    seagulSfx.currentTime = 0;
    const media = document.querySelectorAll("audio, video");
    for (const el of media) {
      if (typeof el.pause === "function") el.pause();
    }
    if (window.bgMusic && typeof window.bgMusic.pause === "function") {
      window.bgMusic.pause();
    }
    if (window.musicAudio && typeof window.musicAudio.pause === "function") {
      window.musicAudio.pause();
    }
  } catch {}
}

function updateSkipBtn() {
  if (!skipBtn) return;
  const show =
    state === "playing" &&
    gameMode !== "tutorial" &&
    gameMode !== "endless" &&
    gameMode !== "risingtides" &&
    gameMode !== "boomerang" &&
    gameMode !== "momentum" &&
    !tutorialActive &&
    !checkingWord &&
    !jeff.jumping &&
    !jackpotActive &&
    !anyModalOpen() &&
    saveData.coins >= 5 &&
    afkSeconds >= 10;
  skipBtn.classList.toggle("hidden", !show);
}

function startTideSink() {
  if (tideSinking) return;
  tideSinking = true;
  tideSinkTimer = 0;
  input.disabled = true;
  if (isMobileDevice()) input.blur();
  if (currentRockIndex >= 0) {
    rocks[currentRockIndex].targetY = 34;
  }
  const wx = canvas.width / 2 + (jeff.x + JEFF_W / 2 - camX) * zoom;
  const wy = canvas.height / 2 + (0 - camY) * zoom;
  for (let i = 0; i < 18; i++) {
    winParticles.push({
      x: wx + (Math.random() - 0.5) * 36,
      y: wy,
      vx: (Math.random() - 0.5) * 180,
      vy: -90 - Math.random() * 140,
      size: 4 + Math.floor(Math.random() * 4),
      color: i % 2 === 0 ? "#f4f8fb" : "#8ecae6",
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
    });
  }
}

function triggerTideGameOver() {
  state = "gameover";
  winLanded = true;
  winAnimTimer = 0;
  winParticles = [];
  winBgParticles = [];
  winNinjaPoofed = false;
  winSmokeTimer = 0;
  winEffectTimer = 0;
  winNextShotTime = 0.32;
  winRecoil = 0;
  replayBtnRect = null;
  menuBtnRect = null;
  sandboxWinModRect = null;
  if (isMobileDevice()) input.blur();
  input.style.display = "none";
  linkBtn.style.display = "none";
  hintWrap.style.display = "none";
  if (gameMenuBtn) gameMenuBtn.style.display = "none";
  hintWrap.classList.remove("click-open");
  hintWrap.classList.remove("hover-open");
  updateSkipBtn();
  updateSettingsBtn();
  syncGameAudio();
}

function getEndlessMinLength(stoneCount) {
  if (stoneCount >= 40) return 7;
  if (stoneCount >= 30) return 6;
  if (stoneCount >= 20) return 5;
  if (stoneCount >= 10) return 4;
  return 0;
}

function getEndlessMaxLength(stoneCount) {
  if (stoneCount >= 35) return 9;
  if (stoneCount >= 25) return 10;
  if (stoneCount >= 15) return 11;
  return 12;
}

function triggerEndlessGameOver() {
  state = "gameover";
  winLanded = true;
  winAnimTimer = 0;
  winParticles = [];
  winBgParticles = [];
  winNinjaPoofed = false;
  winSmokeTimer = 0;
  winEffectTimer = 0;
  winNextShotTime = 0.32;
  winRecoil = 0;
  replayBtnRect = null;
  menuBtnRect = null;
  sandboxWinModRect = null;
  if (isMobileDevice()) input.blur();
  input.style.display = "none";
  linkBtn.style.display = "none";
  hintWrap.style.display = "none";
  if (gameMenuBtn) gameMenuBtn.style.display = "none";
  hintWrap.classList.remove("click-open");
  hintWrap.classList.remove("hover-open");
  if (hops > (saveData.endlessBest || 0)) {
    saveData.endlessBest = hops;
    persistSaveData();
    updateStartMenuUI();
  }
  updateSkipBtn();
  updateSettingsBtn();
  syncGameAudio();
}

function getMomentumResult(ok, score, inPairs, aiFailed, mult = 1, hasApi = false) {
  let distMeters = MOMENTUM_NORMAL_M;
  let effectiveSim = 0;
  if (ok) {
    if (aiFailed && (inPairs || hasApi)) {
      distMeters = 4500;
      effectiveSim = 0.45;
    } else {
      const raw = typeof score === "number" && Number.isFinite(score) ? Math.min(1, Math.max(0, score)) : 0.35;
      effectiveSim = raw * mult;
      distMeters = Math.max(MOMENTUM_NORMAL_M, Math.round((effectiveSim / 0.78) * MOMENTUM_MAX_M));
    }
  }
  const fullClear = distMeters >= MOMENTUM_MAX_M;
  const overMax = distMeters > MOMENTUM_MAX_M;
  let grade = "F";
  if (overMax) grade = "S+";
  else if (fullClear) grade = "S";
  else if (distMeters >= 8000) grade = "A";
  else if (distMeters >= 6000) grade = "B";
  else if (distMeters >= 4000) grade = "C";
  else if (distMeters >= 2000) grade = "D";
  return { distMeters, effectiveSim, fullClear, overMax, grade };
}

function resetAfk() {
  afkSeconds = 0;
  updateSkipBtn();
}

function hasSubstrExploit(word) {
  if (knownWords.has(word)) return false;
  if ((gameMode !== "sandbox" || sandboxMod === "en") && dictWords.size > 0 && dictWords.has(word)) {
    return false;
  }
  if (gameMode === "sandbox" && sandboxMod !== "en") {
    for (const data of langGraphCache.values()) {
      if (data.adj.has(word)) return false;
    }
  }
  const targets = [currentWord, daily.mid, daily.end].filter((t) => t && t.length >= 3);
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    if (word !== t && (word.includes(t) || (word.length >= 5 && t.includes(word)))) {
      return true;
    }
  }
  if (currentWord.length >= 5 && damerauLevenshtein(word, currentWord) <= 2) {
    return true;
  }
  return false;
}

async function isRecognizedEnglishWord(word) {
  if (knownWords.has(word) || dictWords.has(word)) return true;
  if (word === daily.start || word === daily.mid || word === daily.end) return true;
  if (dictWords.size === 0) return true;
  if (word.includes(" ")) {
    const parts = word.split(" ").filter(Boolean);
    if (parts.length > 1 && parts.every((p) => knownWords.has(p) || dictWords.has(p))) {
      return true;
    }
  }
  const [wikt, wiki] = await Promise.all([
    getWiktDefs(word, "en", 1500),
    getWikiData(word, "en", 1500),
  ]);
  return Boolean(wikt || wiki.text);
}

async function submitWord() {
  if (state !== "playing" || jeff.jumping || checkingWord || jackpotActive || tideSinking) return;
  resetAfk();
  const rawInput = input.value.trim().toLowerCase().replace(/\s+/g, " ");
  if (!rawInput) return;
  const word = rawInput.replace(/[^\p{L} ]/gu, "");
  if (!word || word !== rawInput) {
    input.value = word;
    showNotice("Letters and spaces only! No numbers or special characters.");
    return;
  }
  if (word.length > 32) {
    input.value = word.slice(0, 32);
    showNotice("Word is too long!");
    return;
  }

  if (tutorialActive && tutorialStep && tutorialStep !== "playing_free") {
    const def = TUTORIAL_STEPS[tutorialStep];
    if (!def || def.mode !== "input") return;
    if (word !== def.expected) {
      showNotice(`For the tutorial, type ${def.expected}!`, "#8ecae6");
      if (!isMobileDevice()) input.focus();
      return;
    }
  }

  if (tutorialActive && tutorialStep !== "playing_free") {
    bypassedAutocorrectWord = "";
  } else if (word === bypassedAutocorrectWord) {
    bypassedAutocorrectWord = "";
  } else {
    const suggestion = maybeAutocorrect(word);
    if (suggestion === "__UNKNOWN__") {
      bypassedAutocorrectWord = word;
      showNotice("Auto correct does not know this word, press Enter again to try anyway", "#8ecae6");
      input.focus();
      return;
    }
    if (suggestion && suggestion !== word) {
      bypassedAutocorrectWord = word;
      input.value = suggestion;
      showNotice(`Did you mean ${suggestion}? Retype to keep yours`, "#8ecae6");
      input.focus();
      return;
    }
    bypassedAutocorrectWord = "";
  }

  input.value = "";
  if (isMobileDevice()) input.blur();
  window.scrollTo(0, 0);

  if (gameMode !== "momentum" && isBannedHub(word)) {
    showNotice("Too broad try a more specific word!");
    if (tutorialActive && tutorialStep === "try_water") {
      setTutorialStep("explain_banned");
    }
    return;
  }

  const hasMidIsland = gameMode !== "endless" && gameMode !== "momentum" && Boolean(daily.mid);
  const isFinalGoalCheck =
    gameMode !== "endless" &&
    gameMode !== "momentum" &&
    (!hasMidIsland || midReached) &&
    (word === daily.end ||
      (gameMode === "sandbox" && normalizeForHub(word) === normalizeForHub(daily.end)));

  if (!isFinalGoalCheck && usedWords.has(word)) {
    showNotice(gameMode === "boomerang" && midReached ? "Already used (burned!)" : "Already used");
    return;
  }

  const currentTokens = currentWord.split(/\s+/);
  if (!isFinalGoalCheck && word.split(/\s+/).some((t) => currentTokens.includes(t))) {
    showNotice("Can't reuse current word");
    return;
  }

  if (gameMode === "endless") {
    const minLen = getEndlessMinLength(hops);
    const maxLen = getEndlessMaxLength(hops);
    if (minLen > 0 && word.length < minLen) {
      showNotice(`Rule: ${minLen}-${maxLen} letter words required!`, "#ffd166");
      return;
    }
    if (word.length > maxLen) {
      showNotice(`Rule: Max ${maxLen} letters allowed!`, "#ffd166");
      return;
    }
  }

  if (gameMode === "momentum") {
    const goalForms = getWordForms(daily.end);
    const wordForms = getWordForms(word);
    if (
      word === daily.end ||
      wordForms.some((f) => goalForms.includes(f)) ||
      word.includes(daily.end) ||
      (word.length >= 4 && daily.end.includes(word))
    ) {
      showNotice("Pick a linked word, not the goal word itself!");
      return;
    }
  }

  if (gameMode !== "tutorial" && !isFinalGoalCheck && hasSubstrExploit(word)) {
    showNotice("Not a recognized word!");
    return;
  }

  const PROFANE_ROASTS = [
    "So its like that huh?",
    "Watch your language!",
    "Really? On a wholesome word game?",
  ];
  const profaneRoast = isProfane(word)
    ? PROFANE_ROASTS[Math.floor(Math.random() * PROFANE_ROASTS.length)]
    : "";

  noticeTimer = 0;
  checkingLabel = profaneRoast || (aiState === "loading" ? "loading ai model..." : "waiting on ai...");
  checkingWord = true;
  let ok = false;
  try {
    const isEnglishMode = gameMode !== "sandbox" || sandboxMod === "en";
    if (gameMode !== "tutorial" && !isFinalGoalCheck && isEnglishMode) {
      const realWord = await isRecognizedEnglishWord(word);
      if (!realWord) {
        ok = "unrecognized";
      }
    }
    if (ok !== "unrecognized") {
      const timeoutMs = aiState === "ready" ? 8000 : 18000;
      ok = await Promise.race([
        isLinked(currentWord, word),
        new Promise((resolve) => setTimeout(() => resolve("unverified"), timeoutMs)),
      ]);
    }
  } catch {
    ok = "failed";
  } finally {
    checkingWord = false;
  }

  if (ok === "unrecognized") {
    showNotice("Not a recognized word!");
    return;
  }

  if (ok === "failed") {
    showNotice("AI failed to load on this browser (try turning off Blockers)");
    return;
  }

  if (ok === "unverified") {
    showNotice(
      aiState === "loading"
        ? "AI model is still loading, try again in a few seconds"
        : "Couldn't verify that link in time, try another word"
    );
    return;
  }

  if (!ok) {
    if (gameMode === "risingtides") {
      tideTimer = Math.max(0, tideTimer - 4);
      penaltyFlashTimer = 1.1;
      if (currentRockIndex >= 0) {
        const sinkP = 1 - Math.max(0, tideTimer / getTideRockTime());
        rocks[currentRockIndex].targetY = ROCK_TARGET_Y + sinkP * 58;
      }
      if (tideTimer <= 0) {
        startTideSink();
        return;
      }
      showNotice(
        profaneRoast
          ? `${profaneRoast} (-4s!)`
          : `${word} doesn't correlate with ${currentWord} (-4s!)`
      );
      return;
    }
    if (gameMode === "endless") {
      endlessStrikes++;
      if (endlessStrikes >= 1 && endlessStrikes <= 3) {
        strikePopTimers[endlessStrikes - 1] = 0.001;
      }
      penaltyFlashTimer = 1.1;
      if (endlessStrikes >= 3) {
        triggerEndlessGameOver();
        return;
      }
      showNotice(
        profaneRoast
          ? `${profaneRoast} (Strike ${endlessStrikes}/3!)`
          : `${word} doesn't correlate with ${currentWord} (Strike ${endlessStrikes}/3)`
      );
      return;
    }
    if (gameMode !== "momentum") {
      elapsedSeconds += 5;
      penaltyFlashTimer = 1.1;
      showNotice(profaneRoast ? `${profaneRoast} (no link!)` : `${word} doesn't correlate with ${currentWord}`);
      return;
    }
  }

  const isJackpot = ok === "jackpot";
  if (isJackpot) {
    claimJackpot(currentWord, word);
  } else if (profaneRoast) {
    showNotice(profaneRoast, "#ffd166");
  }

  usedWords.add(word);
  playerRoute.push(word);
  currentWord = word;
  hops++;
  camPanOffset = 0;
  isDraggingCam = false;
  dragPointerId = null;
  updateCenterCamBtn();

  if (gameMode === "momentum") {
    const res = getMomentumResult(ok, lastLinkScore, lastLinkInPairs, lastLinkAiFailed, lastLinkMultiplier, lastLinkHasApi);
    momentumDist = res.distMeters;
    momentumSim = ok ? res.effectiveSim : 0;
    momentumGrade = res.grade;
    momentumFullClear = res.fullClear;
    momentumOverMax = res.overMax;
    momentumWasOk = Boolean(ok);
    momentumWord = word;
    momentumInPairs = lastLinkInPairs;
    momentumAiFallback = lastLinkAiFailed;
    momentumBonusCoins = 0;
    if (res.distMeters > (saveData.momentumBest || 0)) {
      saveData.momentumBest = res.distMeters;
      persistSaveData();
      updateStartMenuUI();
    }

    winLanded = false;
    winAnimTimer = 0;
    winStarPopped = [false, false, false];
    winParticles = [];
    winBgParticles = [];
    winNinjaPoofed = false;
    winSmokeTimer = 0;
    winEffectTimer = 0;
    winNextShotTime = 0.32;
    winRecoil = 0;
    replayBtnRect = null;
    menuBtnRect = null;
    sandboxWinModRect = null;
    if (isMobileDevice()) input.blur();
    input.disabled = true;
    input.style.display = "none";
    linkBtn.style.display = "none";
    hintWrap.style.display = "none";
    if (gameMenuBtn) gameMenuBtn.style.display = "none";
    hintWrap.classList.remove("click-open");
    hintWrap.classList.remove("hover-open");
    updateSkipBtn();

    const jumpDur = Math.max(0.58, (res.distMeters / MOMENTUM_MAX_M) * 10.0);

    if (res.fullClear) {
      const targetJumpX = res.overMax
        ? endIslandX + ISLAND_W - JEFF_W - 24
        : endIslandX + 28;
      const curWeek = getWeekIndex();
      if (!res.overMax && saveData.momentumJackpotWeek !== curWeek) {
        const jackpotAward = getMomentumJackpotAmount();
        saveData.momentumJackpotWeek = curWeek;
        saveData.momentumJackpotResetDay = getDayIndex();
        jackpotCoinBefore = saveData.coins;
        saveData.coins += jackpotAward;
        jackpotCoinAfter = saveData.coins;
        momentumBonusCoins = jackpotAward;
        persistSaveData();
        updateStartMenuUI();
        goalJackpot = true;
        jackpotPending = true;
        jackpotLandNotice = true;
      } else {
        const rem = Math.max(0, MOMENTUM_DAILY_COIN_CAP - (saveData.dailyMomentumCoins || 0));
        const award = Math.min(5, rem);
        momentumBonusCoins = award;
        if (award > 0) {
          jackpotCoinBefore = saveData.coins;
          saveData.dailyMomentumCoins = (saveData.dailyMomentumCoins || 0) + award;
          saveData.coins += award;
          jackpotCoinAfter = saveData.coins;
          persistSaveData();
          updateStartMenuUI();
          jackpotLandNotice = true;
        } else {
          jackpotLandNotice = false;
        }
        goalJackpot = false;
        jackpotPending = false;
      }
      startJumpTo(targetJumpX, -127, jumpDur);
      jackpotActive = false;
      jackpotTimer = 0;
      state = "won";
      momentumSolved++;
      syncGameAudio();
      return;
    }

    const frac = Math.max(0, Math.min(1, (res.distMeters - MOMENTUM_NORMAL_M) / (MOMENTUM_MAX_M - MOMENTUM_NORMAL_M)));
    const minRockX = FIRST_ROCK_X + ROCK_SPACING;
    const maxRockX = endIslandX - ROCK_W - 24;
    const rockX = Math.round(minRockX + frac * (maxRockX - minRockX));
    rocks.push({
      x: rockX,
      y: 45,
      targetY: ROCK_TARGET_Y,
      img: pickRandomRock(),
      word,
      gold: false,
    });
    currentRockIndex = 1;
    startJumpTo(rockX + 24, ROCK_TARGET_Y - 84, jumpDur);
    state = "momentumjump";
    syncGameAudio();
    return;
  }

  const reachedMid =
    hasMidIsland &&
    !midReached &&
    (word === daily.mid ||
      (gameMode === "sandbox" && normalizeForHub(word) === normalizeForHub(daily.mid)));

  if (reachedMid) {
    midJackpot = isJackpot;
    jackpotPending = isJackpot;
    jackpotActive = false;
    jackpotTimer = 0;
    jackpotLandNotice = isJackpot;
    const lastRock = rocks[currentRockIndex];
    midIslandX = lastRock.x + ROCK_SPACING;
    rocks.pop();
    midWalkStartX = midIslandX + 36;
    midWalkEndX = midIslandX + MID_ISLAND_W - JEFF_W - 28;
    startJumpTo(midWalkStartX, getMidStandY());
    state = "midcutscene";
    midCutscenePhase = 0;
    midCutsceneTimer = 0;
    if (isMobileDevice()) input.blur();
    input.disabled = true;
    hintWrap.classList.remove("click-open");
    hintWrap.classList.remove("hover-open");
    updateSkipBtn();
    targetZoom = getPlayZoom();
    targetCamX = midIslandX + MID_ISLAND_W * 0.35;
    targetCamY = -45;
    canvas.style.cursor = "default";
    if (gameMode === "daily" && currentPuzzleIndex === 2 && !isReplaying) {
      saveData.midCheckpoint = {
        start: daily.start,
        mid: daily.mid,
        end: daily.end,
        hops,
        elapsedSeconds: Number(elapsedSeconds.toFixed(1)),
        usedWords: Array.from(usedWords),
        playerRoute: [...playerRoute],
        rocks: rocks.map((r) => ({ x: r.x, word: r.word, gold: Boolean(r.gold) })),
        midIslandX,
        midJackpot: Boolean(midJackpot),
      };
      persistSaveData();
    }
    syncGameAudio();
    return;
  }

  const reachedGoal =
    gameMode !== "endless" &&
    gameMode !== "momentum" &&
    (!hasMidIsland || midReached) &&
    (word === daily.end ||
      (gameMode === "sandbox" && normalizeForHub(word) === normalizeForHub(daily.end)));

  if (reachedGoal) {
    goalJackpot = isJackpot;
    jackpotPending = isJackpot;
    jackpotActive = false;
    jackpotTimer = 0;
    jackpotLandNotice = isJackpot;
    const lastRock = rocks[currentRockIndex];
    endIslandX = lastRock.x + ROCK_SPACING;
    rocks.pop();
    const goalJeffX = gameMode === "boomerang" ? endIslandX + ISLAND_W - JEFF_START_X - JEFF_W : endIslandX + 28;
    const goalJeffY = gameMode === "boomerang" ? JEFF_START_Y : -127;
    startJumpTo(goalJeffX, goalJeffY);
    state = "won";
    winLanded = false;
    winAnimTimer = 0;
    winStarPopped = [false, false, false];
    winParticles = [];
    winBgParticles = [];
    winNinjaPoofed = false;
    winSmokeTimer = 0;
    winEffectTimer = 0;
    winNextShotTime = 0.32;
    winRecoil = 0;
    replayBtnRect = null;
    menuBtnRect = null;
    if (isMobileDevice()) input.blur();
    input.style.display = "none";
    linkBtn.style.display = "none";
    hintWrap.style.display = "none";
    if (gameMenuBtn) gameMenuBtn.style.display = "none";
    hintWrap.classList.remove("click-open");
    hintWrap.classList.remove("hover-open");

    if (gameMode === "tutorial") {
      if (!saveData.tutorialDone) {
        saveData.coins += 10;
        saveData.tutorialDone = true;
        persistSaveData();
      }
      tutorialWaitJump = null;
      setTutorialStep(null);
    } else if (gameMode === "sandbox") {
      sandboxSolved++;
    } else if (gameMode === "boomerang") {
      boomerangSolved++;
    } else if (gameMode === "risingtides") {
      risingTidesSolved++;
      if (tideMod === "fog" && hops <= daily.par) {
        const fogRemaining = Math.max(0, 14 - (saveData.dailyFogCoins || 0));
        const fogAward = Math.min(2, fogRemaining);
        risingTidesBonusThisRun = fogAward;
        if (fogAward > 0) {
          saveData.dailyFogCoins = (saveData.dailyFogCoins || 0) + fogAward;
          saveData.coins += fogAward;
          persistSaveData();
          updateStartMenuUI();
        }
      }
    } else {
      const earned = getEarnedStars();
      const prev = saveData.results[currentPuzzleIndex];
      const alreadyGotBonus = Boolean(prev && prev.underPar);
      const gainedThreeStar = !alreadyGotBonus && earned === 3;
      const keepUnderPar = alreadyGotBonus || gainedThreeStar;
      wonUnderParThisRun = gainedThreeStar;
      if (!prev || earned > prev.stars || (earned === prev.stars && elapsedSeconds < prev.time)) {
        saveData.results[currentPuzzleIndex] = {
          start: daily.start,
          mid: daily.mid || null,
          end: daily.end,
          stars: earned,
          hops,
          time: Number(elapsedSeconds.toFixed(1)),
          underPar: keepUnderPar,
          playerRoute: [...playerRoute],
        };
      } else if (prev) {
        prev.start = daily.start;
        prev.mid = daily.mid || null;
        prev.end = daily.end;
        prev.underPar = keepUnderPar;
        if (!Array.isArray(prev.playerRoute) || prev.playerRoute.length === 0) {
          prev.playerRoute = [...playerRoute];
        }
      }
      const today = getDayIndex();
      if (
        saveData.results.every(Boolean) &&
        !saveData.results.some((r) => r && r.skipped) &&
        saveData.lastCompletedDay !== today
      ) {
        saveData.streak = saveData.lastCompletedDay === today - 1 ? saveData.streak + 1 : 1;
        saveData.lastCompletedDay = today;
        const underParBonus = saveData.results.filter((r) => r && r.underPar).length * 2;
        dailyPayoutThisRun = 10 + underParBonus;
        saveData.coins += dailyPayoutThisRun;
      } else if (
        saveData.lastCompletedDay === today &&
        !saveData.results.some((r) => r && r.skipped) &&
        gainedThreeStar
      ) {
        dailyPayoutThisRun = 2;
        saveData.coins += 2;
      }
      if (!isReplaying && currentPuzzleIndex === 2) {
        saveData.midCheckpoint = null;
      }
      if (!isReplaying && currentPuzzleIndex < 2 && !saveData.results[currentPuzzleIndex + 1]) {
        saveData.puzzleIdx = currentPuzzleIndex + 1;
      }
      persistSaveData();
    }

    const totalW = endIslandX + ISLAND_W;
    targetZoom = canvas.width / totalW;
    targetCamX = totalW / 2;
    targetCamY = -45;
    syncGameAudio();
    return;
  }

  rocks[currentRockIndex].word = word;
  rocks[currentRockIndex].gold = isJackpot;
  currentRockIndex++;
  const landedRock = rocks[currentRockIndex];
  tideTimer = getTideRockTime();
  jackpotPending = isJackpot;
  jackpotActive = false;
  jackpotTimer = 0;
  jackpotLandNotice = isJackpot;
  startJumpTo(landedRock.x + 24, landedRock.targetY - 84);

  spawnNextRock();
  const nextRock = rocks[currentRockIndex + 1];
  targetCamX = (landedRock.x + ROCK_W / 2 + nextRock.x + ROCK_W / 2) / 2;

  if (gameMode === "endless") {
    loadHintMeanings();
    const prevMin = getEndlessMinLength(hops - 1);
    const nextMin = getEndlessMinLength(hops);
    const prevMax = getEndlessMaxLength(hops - 1);
    const nextMax = getEndlessMaxLength(hops);
    if (!isJackpot && !profaneRoast && (nextMin > prevMin || nextMax < prevMax)) {
      if (nextMin > 0) {
        showNotice(`Escalating Rule: ${nextMin}-${nextMax} letter words!`, "#ffd166");
      } else {
        showNotice(`Escalating Rule: Max ${nextMax} letters!`, "#ffd166");
      }
    }
  }

  if (tutorialActive) {
    if (tutorialStep === "try_sea") {
      tutorialWaitJump = "try_land";
      setTutorialStep(null);
    } else if (tutorialStep === "try_land") {
      tutorialWaitJump = "try_mineral";
      setTutorialStep(null);
    } else if (tutorialStep === "try_mineral") {
      tutorialWaitJump = "free_play";
      setTutorialStep(null);
    }
  }
}

function getEarnedStars() {
  if (hops <= daily.par) return 3;
  if (hops === daily.par + 1) return 2;
  return 1;
}

function easeOutBack(t) {
  const c1 = 2.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function spawnWinConfetti() {
  const colors = ["#ffd166", "#ff5c5c", "#4ecdc4", "#8ecae6", "#a8e6cf", "#f4f8fb"];
  for (let i = 0; i < 55; i++) {
    winParticles.push({
      x: canvas.width * (0.15 + Math.random() * 0.7),
      y: canvas.height * 0.45 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 320,
      vy: -220 - Math.random() * 280,
      size: 5 + Math.floor(Math.random() * 6),
      color: colors[i % colors.length],
      life: 2.2 + Math.random() * 1.2,
      maxLife: 3.4,
    });
  }
}

function getWinCardLayout() {
  const isSandbox = gameMode === "sandbox";
  const isEndless = gameMode === "endless";
  const isRisingTides = gameMode === "risingtides";
  const isBoomerang = gameMode === "boomerang";
  const isMomentum = gameMode === "momentum";
  const isTutorialWin = gameMode === "tutorial";
  const allDone = !isSandbox && !isEndless && !isRisingTides && !isBoomerang && !isMomentum && !isTutorialWin && saveData.results.every(Boolean);
  const showMenuBtn = !isTutorialWin && (isSandbox || isEndless || isRisingTides || isBoomerang || isMomentum || !(currentPuzzleIndex < 2 && !allDone));
  const cardW = Math.min(350, canvas.width - 32);
  const cardH = isSandbox || isRisingTides ? 306 : isEndless || isBoomerang || isMomentum ? 300 : showMenuBtn ? 388 : 338;
  const cardX = (canvas.width - cardW) / 2;
  const cardY = Math.max(64, (canvas.height - cardH) / 2 - 10);
  const sideSpace = cardX >= 140;
  const charSize = sideSpace
    ? Math.min(320, Math.max(200, canvas.height * 0.46))
    : Math.min(230, Math.max(175, canvas.width * 0.50));
  const charCx = sideSpace
    ? Math.max(charSize * 0.46, cardX - charSize * 0.44)
    : cardX + charSize * 0.36;
  const charCy = sideSpace
    ? cardY + cardH * 0.54
    : Math.max(charSize * 0.46, cardY - charSize * 0.05);
  const rot = sideSpace ? -0.16 : -0.14;
  return {
    isSandbox,
    isEndless,
    isRisingTides,
    isBoomerang,
    isMomentum,
    isTutorialWin,
    allDone,
    showMenuBtn,
    cardW,
    cardH,
    cardX,
    cardY,
    charSize,
    charCx,
    charCy,
    rot,
  };
}

function spawnNinjaPoof(x, y, charSize) {
  const colors = ["#f8fafc", "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b"];
  for (let i = 0; i < 32; i++) {
    const angle = (Math.PI * 2 * i) / 32 + (Math.random() - 0.5) * 0.25;
    const speed = 45 + Math.random() * 145;
    winBgParticles.push({
      x: x + (Math.random() - 0.5) * charSize * 0.28,
      y: y + (Math.random() - 0.5) * charSize * 0.38,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 24,
      drag: 0.94,
      gravity: -18,
      size: 12 + Math.floor(Math.random() * 18),
      grow: 16,
      color: colors[i % colors.length],
      life: 0.55 + Math.random() * 0.45,
      maxLife: 1.0,
    });
  }
}

function getWinSpritePoint(layout, nx, ny, charBob) {
  const lx = (nx - 0.5) * layout.charSize;
  const ly = (ny - 0.5) * layout.charSize;
  const cosR = Math.cos(layout.rot);
  const sinR = Math.sin(layout.rot);
  return {
    x: layout.charCx + lx * cosR - ly * sinR,
    y: layout.charCy + charBob + lx * sinR + ly * cosR,
  };
}

function spawnCigarSmoke(x, y) {
  const colors = ["#f8fafc", "#e2e8f0", "#cbd5e1", "#94a3b8"];
  winBgParticles.push({
    x: x + (Math.random() - 0.5) * 4,
    y: y + (Math.random() - 0.5) * 4,
    vx: 10 + Math.random() * 18,
    vy: -42 - Math.random() * 26,
    drag: 0.985,
    gravity: -14,
    size: 6 + Math.floor(Math.random() * 5),
    grow: 12,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0.9 + Math.random() * 0.5,
    maxLife: 1.4,
  });
}

function spawnScienceBubble(x, y, charSize) {
  const colors = ["#4ade80", "#86efac", "#22d3ee", "#a78bfa", "#facc15"];
  const baseSize = Math.max(5, Math.round(charSize * 0.032));
  winBgParticles.push({
    x: x + (Math.random() - 0.5) * charSize * 0.09,
    y: y + (Math.random() - 0.5) * 4,
    vx: (Math.random() - 0.5) * 28,
    vy: -55 - Math.random() * 45,
    drag: 0.99,
    gravity: -18,
    size: baseSize + Math.floor(Math.random() * Math.max(4, baseSize * 0.7)),
    grow: 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0.8 + Math.random() * 0.55,
    maxLife: 1.35,
  });
}

function spawnCoffeeSteam(x, y, charSize) {
  const colors = ["#6f4e37", "#8b5a2b", "#a67b5b", "#c49a6c", "#d9b99b"];
  const baseSize = Math.max(5, Math.round(charSize * 0.028));
  winBgParticles.push({
    x: x + (Math.random() - 0.5) * charSize * 0.08,
    y: y + (Math.random() - 0.5) * 4,
    vx: (Math.random() - 0.5) * 18 + 6,
    vy: -44 - Math.random() * 28,
    drag: 0.985,
    gravity: -14,
    size: baseSize + Math.floor(Math.random() * 4),
    grow: 8,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0.9 + Math.random() * 0.5,
    maxLife: 1.4,
  });
}

const noteTintCache = new Map();

function getTintedNote(color) {
  if (noteTintCache.has(color)) return noteTintCache.get(color);
  if (!isReady(musicNoteImg)) return null;
  const w = musicNoteImg.naturalWidth;
  const h = musicNoteImg.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const cctx = c.getContext("2d");
  cctx.imageSmoothingEnabled = false;
  cctx.drawImage(musicNoteImg, 0, 0, w, h);
  cctx.globalCompositeOperation = "source-in";
  cctx.fillStyle = color;
  cctx.fillRect(0, 0, w, h);
  noteTintCache.set(color, c);
  return c;
}

function spawnMusicNote(x, y, charSize) {
  const colors = ["#38bdf8", "#fb7185", "#4ade80", "#ffd166", "#c084fc"];
  const size = Math.max(16, Math.round(charSize * 0.1));
  winBgParticles.push({
    isNote: true,
    x: x + (Math.random() - 0.5) * 8,
    y: y + (Math.random() - 0.5) * 8,
    vx: (Math.random() - 0.5) * 36 + 12,
    vy: -54 - Math.random() * 34,
    drag: 0.99,
    gravity: -12,
    size,
    grow: 0,
    spin: (Math.random() - 0.5) * 1.4,
    angle: (Math.random() - 0.5) * 0.35,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1.1 + Math.random() * 0.55,
    maxLife: 1.65,
  });
}

function spawnCashBill(x, y, charSize) {
  const colors = ["#22c55e", "#4ade80", "#16a34a", "#86efac"];
  const w = Math.max(10, Math.round(charSize * 0.058));
  const h = Math.max(6, Math.round(charSize * 0.032));
  winBgParticles.push({
    x: x + (Math.random() - 0.5) * charSize * 0.08,
    y: y + (Math.random() - 0.5) * charSize * 0.08,
    vx: -24 + Math.random() * 44,
    vy: -78 - Math.random() * 48,
    drag: 0.975,
    gravity: 135,
    size: w,
    h,
    grow: 0,
    spin: (Math.random() - 0.5) * 6,
    angle: (Math.random() - 0.5) * 0.8,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1.15 + Math.random() * 0.55,
    maxLife: 1.7,
  });
}

function spawnWrenchSpark(x, y, charSize) {
  const colors = ["#fef08a", "#fde047", "#facc15", "#fb923c", "#ffffff"];
  const baseSize = Math.max(4, Math.round(charSize * 0.025));
  const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
  const speed = 70 + Math.random() * 125;
  winBgParticles.push({
    x: x + (Math.random() - 0.5) * charSize * 0.1,
    y: y + (Math.random() - 0.5) * charSize * 0.06,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 20,
    drag: 0.96,
    gravity: 220,
    size: baseSize + Math.floor(Math.random() * 3),
    grow: -2,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0.35 + Math.random() * 0.35,
    maxLife: 0.7,
  });
}

function getJillCroftPullY(t, charCy, charSize) {
  if (t < 1.05) return 0;
  if (t < 1.15) {
    const tug = (t - 1.05) / 0.1;
    return Math.sin(tug * Math.PI) * charSize * 0.045;
  }
  const p = Math.min(1.25, (t - 1.15) / 0.68);
  return -p * p * (charCy + charSize + 80);
}

function spawnRopeDust(x, y, charSize) {
  const colors = ["#d6b384", "#b08456", "#8f563b", "#fde68a"];
  const baseSize = Math.max(4, Math.round(charSize * 0.028));
  winBgParticles.push({
    x: x + (Math.random() - 0.5) * charSize * 0.08,
    y: y + (Math.random() - 0.5) * charSize * 0.08,
    vx: (Math.random() - 0.5) * 55,
    vy: 30 + Math.random() * 55,
    drag: 0.95,
    gravity: 80,
    size: baseSize + Math.floor(Math.random() * 4),
    grow: 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0.45 + Math.random() * 0.3,
    maxLife: 0.75,
  });
}

function spawnStarSparkles(x, y) {
  const colors = ["#ffd166", "#fff3b0", "#ffffff"];
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.2;
    const speed = 90 + Math.random() * 140;
    winParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 4 + Math.floor(Math.random() * 4),
      color: colors[i % colors.length],
      life: 0.7 + Math.random() * 0.35,
      maxLife: 1.05,
    });
  }
}

function resetGame() {
  checkingWord = false;
  momentumDist = 0;
  momentumSim = null;
  momentumGrade = "F";
  momentumFullClear = false;
  momentumOverMax = false;
  momentumWasOk = false;
  momentumWord = "";
  momentumInPairs = false;
  momentumAiFallback = false;
  momentumBonusCoins = 0;
  endlessStrikes = 0;
  strikePopTimers = [0, 0, 0];
  tideTimer = getTideRockTime();
  tideSinking = false;
  risingTidesBonusThisRun = 0;
  tideSinkTimer = 0;
  penaltyFlashTimer = 0;
  noticeText = "";
  noticeTimer = 0;
  winLanded = false;
  winAnimTimer = 0;
  winStarPopped = [false, false, false];
  winParticles = [];
  winBgParticles = [];
  winNinjaPoofed = false;
  winSmokeTimer = 0;
  winEffectTimer = 0;
  winNextShotTime = 0.32;
  winRecoil = 0;
  replayBtnRect = null;
  menuBtnRect = null;
  wonUnderParThisRun = false;
  dailyPayoutThisRun = 0;
  afkSeconds = 0;
  seagulTimer = 10 + Math.random() * 25;
  jackpotPending = false;
  jackpotActive = false;
  jackpotTimer = 0;
  jackpotLandNotice = false;
  goalJackpot = false;
  jackpotCoinAnim.active = false;
  if (confirmSkipModal) confirmSkipModal.classList.add("hidden");

  const cp = gameMode === "daily" && currentPuzzleIndex === 2 && !isReplaying && !saveData.results[2]
    ? saveData.midCheckpoint
    : null;
  const validCp =
    cp &&
    daily.mid &&
    cp.start === daily.start &&
    cp.mid === daily.mid &&
    cp.end === daily.end &&
    Array.isArray(cp.rocks) &&
    Array.isArray(cp.usedWords) &&
    Array.isArray(cp.playerRoute) &&
    typeof cp.midIslandX === "number";

  if (validCp) {
    rocks.length = 0;
    for (let i = 0; i < cp.rocks.length; i++) {
      const cr = cp.rocks[i];
      rocks.push({
        x: cr.x,
        y: ROCK_TARGET_Y,
        targetY: ROCK_TARGET_Y,
        img: pickRandomRock(),
        word: cr.word || "",
        gold: Boolean(cr.gold),
      });
    }
    usedWords.clear();
    for (const uw of cp.usedWords) usedWords.add(uw);
    playerRoute = [...cp.playerRoute];
    currentWord = daily.mid;
    hops = cp.hops || 0;
    elapsedSeconds = cp.elapsedSeconds || 0;
    midReached = true;
    midJackpot = Boolean(cp.midJackpot);
    midIslandX = cp.midIslandX;
    rocks.push({
      x: midIslandX + MID_ISLAND_W + 90,
      y: 45,
      targetY: ROCK_TARGET_Y,
      img: pickRandomRock(),
      word: "",
      gold: false,
    });
    midLeg2RockIdx = rocks.length - 1;
    currentRockIndex = midLeg2RockIdx - 1;
    endIslandX = Math.max(
      rocks[midLeg2RockIdx].x + ROCK_SPACING * 1.5,
      midIslandX + Math.ceil(canvas.width * 1.18) - ISLAND_W
    );
    midWalkStartX = midIslandX + 36;
    midWalkEndX = midIslandX + MID_ISLAND_W - JEFF_W - 28;
    jeff.x = midWalkEndX;
    jeff.y = getMidStandY();
    jeff.jumping = false;
    jeff.jumpT = 0;
    jeff.fromX = jeff.x;
    jeff.fromY = jeff.y;
    jeff.toX = jeff.x;
    jeff.toY = jeff.y;
    state = "midcutscene";
    midCutscenePhase = 2;
    midCutsceneTimer = 0;
    const leg2Span = endIslandX + ISLAND_W - midIslandX;
    zoom = canvas.width / leg2Span;
    targetZoom = zoom;
    camX = midIslandX + leg2Span / 2;
    targetCamX = camX;
    camY = -45;
    targetCamY = camY;
  } else {
    state = "cutscene";
    cutsceneTimer = 0;
    cutscenePhase = 0;
    rocks.length = 0;
    rocks.push({
      x: FIRST_ROCK_X,
      y: 45,
      targetY: ROCK_TARGET_Y,
      img: pickRandomRock(),
      word: "",
      gold: false,
    });
    currentRockIndex = -1;
    usedWords.clear();
    if (daily.start) usedWords.add(daily.start);
    currentWord = gameMode === "momentum" ? daily.end : daily.start;
    playerRoute = gameMode === "momentum" ? [] : [daily.start];
    hops = 0;
    elapsedSeconds = 0;
    midReached = false;
    midJackpot = false;
    midCutscenePhase = 0;
    midCutsceneTimer = 0;
    midLeg2RockIdx = -1;
    midIslandX = daily.mid
      ? Math.max(FIRST_ROCK_X + ROCK_SPACING * 1.5, Math.ceil(canvas.width * 1.18) - MID_ISLAND_W)
      : null;
    endIslandX = gameMode === "endless" || daily.mid
      ? null
      : gameMode === "momentum"
        ? FIRST_ROCK_X + MOMENTUM_GAP
        : Math.max(FIRST_ROCK_X + ROCK_SPACING * 1.5, Math.ceil(canvas.width * 1.18) - ISLAND_W);

    jeff.x = JEFF_START_X;
    jeff.y = JEFF_START_Y;
    jeff.jumping = false;
    jeff.jumpT = 0;
    jeff.fromX = JEFF_START_X;
    jeff.fromY = JEFF_START_Y;
    jeff.toX = JEFF_START_X;
    jeff.toY = JEFF_START_Y;

    const totalW = endIslandX !== null
      ? endIslandX + ISLAND_W
      : midIslandX !== null
        ? midIslandX + MID_ISLAND_W
        : FIRST_ROCK_X + ROCK_SPACING * 2.2;
    zoom = canvas.width / totalW;
    targetZoom = zoom;
    camX = totalW / 2;
    targetCamX = camX;
    camY = -45;
    targetCamY = camY;
  }
  updateSkipBtn();

  input.value = "";
  input.disabled = true;
  input.style.display = "";
  linkBtn.style.display = "";
  hintWrap.style.display = "";
  if (gameMenuBtn) gameMenuBtn.style.display = "";
  updateSettingsBtn();
  sandboxWinModRect = null;
  camPanOffset = 0;
  isDraggingCam = false;
  dragPointerId = null;
  updateCenterCamBtn();
  hintWrap.classList.remove("click-open");
  hintWrap.classList.remove("hover-open");
  canvas.style.cursor = "default";
  syncStartMusic();
}

function startPuzzle(index, replayFlag) {
  currentPuzzleIndex = index;
  daily = dailyPuzzles[currentPuzzleIndex];
  isReplaying = replayFlag;
  saveData.puzzleIdx = currentPuzzleIndex;
  persistSaveData();
  closeRecapModal();
  resetGame();
  loadHintMeanings();
}

function closeRecapModal() {
  recapModal.classList.add("hidden");
  syncStartMusic();
}

function openRecapModal() {
  recapGrid.replaceChildren();
  for (let i = 0; i < dailyPuzzles.length; i++) {
    const p = dailyPuzzles[i];
    const res = saveData.results[i];
    const card = document.createElement("div");
    card.className = "recap-card";

    const pairEl = document.createElement("div");
    pairEl.className = "recap-pair";
    pairEl.textContent = p.mid ? `${p.start} -> ${p.mid} -> ${p.end}` : `${p.start} -> ${p.end}`;
    card.appendChild(pairEl);

    const starsWrap = document.createElement("div");
    starsWrap.className = "recap-stars";
    const earned = res ? res.stars : 0;
    for (let s = 0; s < 3; s++) {
      const img = document.createElement("img");
      img.className = res ? "recap-star" : "recap-star dim";
      img.src = s < earned ? "assets/star.png" : "assets/emptystar.png";
      img.alt = "";
      starsWrap.appendChild(img);
    }
    card.appendChild(starsWrap);

    if (res) {
      const replayBtn = document.createElement("button");
      replayBtn.type = "button";
      replayBtn.className = "recap-replay-btn";
      replayBtn.textContent = "Replay";
      replayBtn.addEventListener("click", () => startPuzzle(i, true));
      card.appendChild(replayBtn);

      const revealBtn = document.createElement("button");
      revealBtn.type = "button";
      revealBtn.className = "recap-reveal-btn";
      revealBtn.textContent = "Reveal Answer";
      const answerBox = document.createElement("div");
      answerBox.className = "recap-answer";
      answerBox.style.display = "none";
      const sampleLine = document.createElement("div");
      sampleLine.textContent = `Sample: ${p.route ? p.route.join(" -> ") : "No route found"}`;
      answerBox.appendChild(sampleLine);
      if (Array.isArray(res.playerRoute) && res.playerRoute.length > 1) {
        const yoursLine = document.createElement("div");
        yoursLine.textContent = `Yours: ${res.playerRoute.join(" -> ")}`;
        answerBox.appendChild(yoursLine);
      } else if (res.skipped) {
        const yoursLine = document.createElement("div");
        yoursLine.textContent = "Yours: Skipped";
        answerBox.appendChild(yoursLine);
      }
      revealBtn.addEventListener("click", () => {
        const shown = answerBox.style.display !== "none";
        answerBox.style.display = shown ? "none" : "block";
        revealBtn.textContent = shown ? "Reveal Answer" : "Hide Answer";
      });
      card.appendChild(revealBtn);
      card.appendChild(answerBox);
    } else if (i === 0 || saveData.results[i - 1]) {
      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "recap-replay-btn";
      playBtn.textContent = `Play Puzzle ${i + 1}`;
      playBtn.addEventListener("click", () => startPuzzle(i, false));
      card.appendChild(playBtn);
    } else {
      const lockedEl = document.createElement("div");
      lockedEl.className = "recap-locked";
      lockedEl.textContent = `Puzzle ${i + 1} Locked`;
      card.appendChild(lockedEl);
    }

    recapGrid.appendChild(card);
  }
  recapShare.classList.toggle("hidden", !saveData.results.every(Boolean));
  recapModal.classList.remove("hidden");
  syncStartMusic();
}

function buildDailyShareText() {
  const dayNum = Math.max(1, getDayIndex() - 20783);
  const lines = [`Hopstone Daily #${dayNum}`];
  for (let i = 0; i < dailyPuzzles.length; i++) {
    const p = dailyPuzzles[i];
    const res = saveData.results[i];
    const stars = res ? res.stars : 0;
    const starEmojis = "⭐".repeat(stars) + "☆".repeat(Math.max(0, 3 - stars));
    const hopInfo = res ? `${res.hops}/${p.par} hops` : "0 hops";
    const pairLabel = p.mid ? `${p.start} -> ${p.mid} -> ${p.end}` : `${p.start} -> ${p.end}`;
    lines.push(`${i + 1}. ${pairLabel} ${starEmojis} (${hopInfo})`);
  }
  lines.push(`Streak: ${saveData.streak}`);
  lines.push(window.location.href);
  return lines.join("\n");
}

async function copyShareText() {
  const text = buildDailyShareText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    shareStatus.textContent = "Copied to clipboard!";
    return true;
  } catch {
    shareStatus.textContent = "Copy failed. Please select and copy the text above.";
    return false;
  }
}

async function shareNativeText() {
  const text = buildDailyShareText();
  if (navigator.share) {
    try {
      await navigator.share({ text });
      shareStatus.textContent = "Shared!";
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  await copyShareText();
}

function drawVectorStar(c, cx, cy, r, filled) {
  c.save();
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  c.fillStyle = filled ? "#ffd166" : "#1e293b";
  c.fill();
  c.strokeStyle = "#090d12";
  c.lineWidth = 2;
  c.stroke();
  c.restore();
}

function drawRecapScreenshotCanvas(useSpriteImgs) {
  const w = 960;
  const h = 500;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const c = off.getContext("2d");

  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#87CEEB");
  sky.addColorStop(0.58, "#87CEEB");
  sky.addColorStop(0.58, "#2b7bb9");
  sky.addColorStop(1, "#123460");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  const px = 28;
  const py = 28;
  const pw = w - 56;
  const ph = h - 56;
  c.fillStyle = "rgba(20, 36, 51, 0.96)";
  c.strokeStyle = "#090d12";
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(px, py, pw, ph, 16);
  c.fill();
  c.stroke();

  c.font = "bold 28px monospace";
  c.fillStyle = "#f4f8fb";
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText("HOPSTONE DAILY RECAP", px + 26, py + 42);

  c.font = "bold 22px monospace";
  c.fillStyle = "#ffd166";
  c.textAlign = "right";
  c.fillText(`Streak: ${saveData.streak}`, px + pw - 26, py + 42);

  const gap = 16;
  const cardW = (pw - 52 - gap * 2) / 3;
  const cardH = 290;
  const cardY = py + 84;

  for (let i = 0; i < dailyPuzzles.length; i++) {
    const p = dailyPuzzles[i];
    const res = saveData.results[i];
    const cx = px + 26 + i * (cardW + gap);

    c.fillStyle = "rgba(14, 26, 38, 0.95)";
    c.strokeStyle = "#090d12";
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(cx, cardY, cardW, cardH, 12);
    c.fill();
    c.stroke();

    c.textAlign = "center";
    c.font = "bold 17px monospace";
    c.fillStyle = "#94a3b8";
    c.fillText(`PUZZLE ${i + 1}`, cx + cardW / 2, cardY + 34);

    const shotLabel = p.mid ? `${p.start} -> ${p.mid} -> ${p.end}` : `${p.start} -> ${p.end}`;
    c.font = p.mid ? "bold 15px monospace" : "bold 20px monospace";
    c.fillStyle = "#8ecae6";
    c.fillText(shotLabel, cx + cardW / 2, cardY + 74);

    const stars = res ? res.stars : 0;
    const starY = cardY + 148;
    const starSize = 42;
    for (let s = 0; s < 3; s++) {
      const sx = cx + cardW / 2 + (s - 1) * 54;
      const img = s < stars ? starImg : emptyStarImg;
      if (useSpriteImgs && isReady(img)) {
        c.imageSmoothingEnabled = false;
        c.drawImage(img, sx - starSize / 2, starY - starSize / 2, starSize, starSize);
      } else {
        drawVectorStar(c, sx, starY, starSize * 0.45, s < stars);
      }
    }

    c.font = "bold 18px monospace";
    c.fillStyle = "#f4f8fb";
    c.fillText(res ? `Hops: ${res.hops} / ${p.par}` : "Not Played", cx + cardW / 2, cardY + 218);

    c.font = "bold 16px monospace";
    c.fillStyle = res && res.underPar ? "#ffd166" : "#94a3b8";
    c.fillText(res ? `Time: ${res.time}s` : "", cx + cardW / 2, cardY + 250);
  }

  c.textAlign = "center";
  c.font = "bold 15px monospace";
  c.fillStyle = "#8ecae6";
  c.fillText(window.location.href, w / 2, py + ph - 26);

  return off;
}

function renderRecapScreenshotBlob() {
  return new Promise((resolve) => {
    try {
      const c1 = drawRecapScreenshotCanvas(true);
      c1.toBlob((blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        const c2 = drawRecapScreenshotCanvas(false);
        c2.toBlob((b2) => resolve(b2), "image/png");
      }, "image/png");
    } catch {
      try {
        const c2 = drawRecapScreenshotCanvas(false);
        c2.toBlob((b2) => resolve(b2), "image/png");
      } catch {
        resolve(null);
      }
    }
  });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareRecapImage() {
  const blob = await renderRecapScreenshotBlob();
  if (!blob) {
    shareStatus.textContent = "Could not create image.";
    return;
  }
  const file = new File([blob], "hopstone-recap.png", { type: "image/png" });
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: buildDailyShareText() });
      shareStatus.textContent = "Image shared!";
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  if (navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      shareStatus.textContent = "Image copied to clipboard!";
      return;
    } catch {}
  }
  downloadBlob(blob, "hopstone-recap.png");
  shareStatus.textContent = "Image downloaded! Attach it to your post.";
}

async function downloadRecapImage() {
  const blob = await renderRecapScreenshotBlob();
  if (!blob) {
    shareStatus.textContent = "Could not create image.";
    return;
  }
  downloadBlob(blob, "hopstone-recap.png");
  shareStatus.textContent = "Saved hopstone-recap.png!";
}

function openShareModal() {
  if (!saveData.results.every(Boolean)) return;
  sharePreview.textContent = buildDailyShareText();
  shareStatus.textContent = "";
  shareModal.classList.remove("hidden");
}

function closeShareModal() {
  shareModal.classList.add("hidden");
}

recapShare.addEventListener("click", openShareModal);
shareClose.addEventListener("click", closeShareModal);
shareModal.addEventListener("click", (e) => {
  if (e.target === shareModal) closeShareModal();
});
shareCopyBtn.addEventListener("click", copyShareText);
shareNativeBtn.addEventListener("click", shareNativeText);
shareImageBtn.addEventListener("click", shareRecapImage);
shareDownloadBtn.addEventListener("click", downloadRecapImage);

recapClose.addEventListener("click", closeRecapModal);
recapModal.addEventListener("click", (e) => {
  if (e.target === recapModal) closeRecapModal();
}); 

function isInsideRect(targetRect, clientX, clientY) {
  if (!targetRect) return false;
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  return (
    x >= targetRect.x &&
    x <= targetRect.x + targetRect.w &&
    y >= targetRect.y &&
    y <= targetRect.y + targetRect.h
  );
}

function pickEndlessStartWord() {
  const candidates = Array.from(englishAdj.keys()).filter(
    (w) => !BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w) && (englishAdj.get(w)?.length || 0) >= 8
  );
  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  return DAILY_PUZZLES[Math.floor(Math.random() * DAILY_PUZZLES.length)].start;
}

function shortestPathDisjointRoute(start, end, adj, blocked, maxDepth) {
  if (BANNED_HUBS.has(start) || BANNED_HUBS.has(end)) return null;
  const parent = new Map([[start, null]]);
  let queue = [start];
  for (let depth = 0; depth < maxDepth && queue.length > 0; depth++) {
    const next = [];
    for (const word of queue) {
      for (const n of adj.get(word) || []) {
        if (parent.has(n)) continue;
        if (n !== end && (blocked.has(n) || BANNED_HUBS.has(n) || isProfane(n) || !/^[a-z]+$/.test(n))) continue;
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

const BOOMERANG_FALLBACKS = [
  { start: "ocean", mid: "forest", end: "ocean", par: 6, startLang: "en", endLang: "en" },
  { start: "coffee", mid: "winter", end: "coffee", par: 6, startLang: "en", endLang: "en" },
  { start: "music", mid: "castle", end: "music", par: 6, startLang: "en", endLang: "en" },
];

async function pickBoomerangPair() {
  const { words, adj } = await loadLangGraph("en");
  if (words.length >= 10) {
    const hubs = words.filter(
      (w) => !BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w) && (adj.get(w)?.length || 0) >= 8
    );
    const pool = hubs.length >= 10 ? hubs : words;
    for (let attempt = 0; attempt < 250; attempt++) {
      const start = pool[Math.floor(Math.random() * pool.length)];
      const dist1 = Math.random() < 0.5 ? 3 : 4;
      const midFrontier = collectFrontierAtDepth(start, adj, dist1);
      if (midFrontier.length === 0) continue;
      const mid = midFrontier[Math.floor(Math.random() * midFrontier.length)];
      if (mid === start) continue;
      const route1 = shortestPathRoute(start, mid, adj, dist1);
      if (!route1 || route1.length < 3) continue;
      const blocked = new Set(route1.slice(1));
      const route2 = shortestPathDisjointRoute(mid, start, adj, blocked, 6);
      if (!route2) continue;
      return {
        start,
        mid,
        end: start,
        par: (route1.length - 1) + (route2.length - 1),
        startLang: "en",
        endLang: "en",
      };
    }
  }
  return BOOMERANG_FALLBACKS[Math.floor(Math.random() * BOOMERANG_FALLBACKS.length)];
}

async function startBoomerangRound() {
  if (startingBoomerang) return;
  startingBoomerang = true;
  gameMode = "boomerang";
  try {
    daily = await pickBoomerangPair();
    resetGame();
    loadHintMeanings();
  } finally {
    startingBoomerang = false;
  }
}

function startMomentumRound() {
  gameMode = "momentum";
  const goalWord = pickEndlessStartWord();
  daily = { start: "", end: goalWord, par: 0, startLang: "en", endLang: "en" };
  resetGame();
  loadHintMeanings();
}

function startEndlessRound() {
  gameMode = "endless";
  const startWord = pickEndlessStartWord();
  daily = { start: startWord, end: "", par: 0, startLang: "en", endLang: "en" };
  resetGame();
  loadHintMeanings();
}

async function startSandboxRound() {
  if (startingSandbox) return;
  startingSandbox = true;
  gameMode = "sandbox";
  try {
    daily = await pickSandboxPair();
    resetGame();
    loadHintMeanings();
  } finally {
    startingSandbox = false;
  }
}

async function startRisingTidesRound() {
  if (startingRisingTides) return;
  startingRisingTides = true;
  gameMode = "risingtides";
  try {
    const requireMid = risingTidesRound > 0 && risingTidesRound % 3 === 0;
    daily = await pickRisingTidesPair(requireMid);
    resetGame();
    loadHintMeanings();
  } finally {
    startingRisingTides = false;
  }
}

function goToMenu() {
  closeRecapModal();
  closeShareModal();
  if (confirmQuitModal) confirmQuitModal.classList.add("hidden");
  if (confirmSkipModal) confirmSkipModal.classList.add("hidden");
  endlessModal.classList.add("hidden");
  if (tideModal) tideModal.classList.add("hidden");
  afkSeconds = 0;
  jackpotPending = false;
  jackpotActive = false;
  jackpotTimer = 0;
  jackpotCoinAnim.active = false;
  updateSkipBtn();
  state = "menu";
  midIslandX = null;
  midReached = false;
  midJackpot = false;
  camPanOffset = 0;
  isDraggingCam = false;
  dragPointerId = null;
  endIslandX = Math.max(FIRST_ROCK_X + ROCK_SPACING * 1.5, Math.ceil(canvas.width * 1.18) - ISLAND_W);
  const totalW = endIslandX + ISLAND_W;
  targetZoom = canvas.width / totalW;
  targetCamX = totalW / 2;
  targetCamY = -45;
  updateCenterCamBtn();
  input.style.display = "none";
  linkBtn.style.display = "none";
  hintWrap.style.display = "none";
  if (gameMenuBtn) gameMenuBtn.style.display = "none";
  if (settingsModal) settingsModal.classList.add("hidden");
  updateStartMenuUI();
  startMenu.classList.remove("hidden");
  syncStartMusic();
}

if (gameMenuBtn) {
  gameMenuBtn.addEventListener("click", () => {
    if (state === "playing" || state === "cutscene" || state === "midcutscene") {
      if (isMobileDevice() && document.activeElement === input) input.blur();
      const quitTextEl = document.getElementById("confirm-quit-text");
      if (quitTextEl) {
        quitTextEl.textContent = "Are you sure? Your current progression will not save once you exit.";
      }
      if (confirmQuitModal) confirmQuitModal.classList.remove("hidden");
    }
  });
}

if (confirmQuitNoBtn) {
  confirmQuitNoBtn.addEventListener("click", () => {
    if (confirmQuitModal) confirmQuitModal.classList.add("hidden");
  });
}

if (confirmQuitYesBtn) {
  confirmQuitYesBtn.addEventListener("click", () => {
    if (confirmQuitModal) confirmQuitModal.classList.add("hidden");
    if (gameMode === "daily" && currentPuzzleIndex === 2 && !isReplaying && saveData.midCheckpoint) {
      saveData.midCheckpoint = null;
      persistSaveData();
    }
    goToMenu();
  });
}

if (confirmQuitModal) {
  confirmQuitModal.addEventListener("click", (e) => {
    if (e.target === confirmQuitModal) {
      confirmQuitModal.classList.add("hidden");
    }
  });
}

canvas.addEventListener("click", (e) => {
  if (state !== "won" && state !== "gameover") return;
  if (isInsideRect(replayBtnRect, e.clientX, e.clientY)) {
    if (gameMode === "tutorial") {
      goToMenu();
      if (tutorialActive) setTutorialStep("open_shop");
    } else if (gameMode === "endless") {
      startEndlessRound();
    } else if (gameMode === "sandbox") {
      startSandboxRound();
    } else if (gameMode === "boomerang") {
      startBoomerangRound();
    } else if (gameMode === "momentum") {
      startMomentumRound();
    } else if (gameMode === "risingtides") {
      if (state === "gameover") {
        risingTidesRound = 1;
        risingTidesSolved = 0;
      } else {
        risingTidesRound++;
      }
      startRisingTidesRound();
    } else {
      const allDone = saveData.results.every(Boolean);
      if (currentPuzzleIndex < 2 && !allDone) {
        startPuzzle(currentPuzzleIndex + 1, false);
      } else {
        openRecapModal();
      }
    }
  } else if (isInsideRect(sandboxWinModRect, e.clientX, e.clientY)) {
    if (gameMode === "risingtides") {
      renderTideModal();
      tideModal.classList.remove("hidden");
    } else {
      renderSandboxModal();
      endlessModal.classList.remove("hidden");
    }
  } else if (isInsideRect(menuBtnRect, e.clientX, e.clientY)) {
    goToMenu();
  }
});

function anyModalOpen() {
  return (
    !recapModal.classList.contains("hidden") ||
    !shareModal.classList.contains("hidden") ||
    !shopModal.classList.contains("hidden") ||
    !charsModal.classList.contains("hidden") ||
    !endlessModal.classList.contains("hidden") ||
    (tideModal && !tideModal.classList.contains("hidden")) ||
    (luckyModal && !luckyModal.classList.contains("hidden")) ||
    (settingsModal && !settingsModal.classList.contains("hidden")) ||
    (confirmQuitModal && !confirmQuitModal.classList.contains("hidden")) ||
    (confirmSkipModal && !confirmSkipModal.classList.contains("hidden"))
  );
}

function skipCurrentPuzzle() {
  if (state !== "playing" || checkingWord || jeff.jumping || jackpotActive) return;
  if (gameMode === "tutorial" || saveData.coins < 5) return;
  saveData.coins -= 5;
  dailyPayoutThisRun = 0;
  wonUnderParThisRun = false;
  if (gameMode === "sandbox") {
    persistSaveData();
    updateStartMenuUI();
    resetAfk();
    startSandboxRound();
    return;
  }
  const prev = saveData.results[currentPuzzleIndex];
  if (!prev) {
    saveData.results[currentPuzzleIndex] = {
      start: daily.start,
      mid: daily.mid || null,
      end: daily.end,
      stars: 0,
      hops,
      time: Number(elapsedSeconds.toFixed(1)),
      underPar: false,
      skipped: true,
    };
  }
  if (currentPuzzleIndex === 2) {
    saveData.midCheckpoint = null;
  }
  if (currentPuzzleIndex < 2 && !saveData.results[currentPuzzleIndex + 1]) {
    saveData.puzzleIdx = currentPuzzleIndex + 1;
  }
  persistSaveData();
  updateStartMenuUI();
  resetAfk();
  const allDone = saveData.results.every(Boolean);
  if (currentPuzzleIndex < 2 && !allDone) {
    startPuzzle(currentPuzzleIndex + 1, false);
  } else {
    showCompletedDailyScreen();
    openRecapModal();
  }
}

skipBtn.addEventListener("click", () => {
  if (state !== "playing" || checkingWord || jeff.jumping || jackpotActive) return;
  if (gameMode === "tutorial" || saveData.coins < 5) return;
  if (isMobileDevice() && document.activeElement === input) input.blur();
  if (confirmSkipModal) confirmSkipModal.classList.remove("hidden");
  updateSkipBtn();
});

if (confirmSkipNoBtn) {
  confirmSkipNoBtn.addEventListener("click", () => {
    if (confirmSkipModal) confirmSkipModal.classList.add("hidden");
    resetAfk();
  });
}

if (confirmSkipYesBtn) {
  confirmSkipYesBtn.addEventListener("click", () => {
    if (confirmSkipModal) confirmSkipModal.classList.add("hidden");
    skipCurrentPuzzle();
  });
}

if (confirmSkipModal) {
  confirmSkipModal.addEventListener("click", (e) => {
    if (e.target === confirmSkipModal) {
      confirmSkipModal.classList.add("hidden");
      resetAfk();
    }
  });
}

canvas.addEventListener("pointerdown", (e) => {
  if (state !== "playing" || anyModalOpen() || jackpotActive || jackpotPending) return;
  if (tutorialActive && tutorialStep !== "playing_free") return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  resetAfk();
  if (isMobileDevice() && document.activeElement === input) input.blur();
  isDraggingCam = true;
  dragPointerId = e.pointerId;
  dragStartX = e.clientX;
  dragStartPanOffset = camPanOffset;
  canvas.style.cursor = "grabbing";
});

window.addEventListener("pointermove", (e) => {
  if (!isDraggingCam || e.pointerId !== dragPointerId) return;
  const dx = e.clientX - dragStartX;
  if (Math.abs(dx) < 4 && dragStartPanOffset === 0) return;
  camPanOffset = dragStartPanOffset - dx / Math.max(0.1, zoom);
  clampCamPanOffset();
  updateCenterCamBtn();
});

function stopCamDrag(e) {
  if (!isDraggingCam || e.pointerId !== dragPointerId) return;
  isDraggingCam = false;
  dragPointerId = null;
  if (camPanOffset > -10) camPanOffset = 0;
  canvas.style.cursor = state === "playing" ? "grab" : "default";
  updateCenterCamBtn();
}

window.addEventListener("pointerup", stopCamDrag);
window.addEventListener("pointercancel", stopCamDrag);

centerCamBtn.addEventListener("click", () => {
  camPanOffset = 0;
  isDraggingCam = false;
  dragPointerId = null;
  updateCenterCamBtn();
});

canvas.addEventListener("mousemove", (e) => {
  if (
    (state === "won" || state === "gameover") &&
    (isInsideRect(replayBtnRect, e.clientX, e.clientY) ||
      isInsideRect(sandboxWinModRect, e.clientX, e.clientY) ||
      isInsideRect(menuBtnRect, e.clientX, e.clientY))
  ) {
    canvas.style.cursor = "pointer";
  } else if (state === "playing") {
    canvas.style.cursor = isDraggingCam ? "grabbing" : "grab";
  } else {
    canvas.style.cursor = "default";
  }
});

for (const evtName of ["paste", "copy", "cut", "drop", "dragover", "contextmenu"]) {
  input.addEventListener(evtName, (e) => {
    e.preventDefault();
  });
}

input.addEventListener("beforeinput", (e) => {
  if (
    !e.isTrusted ||
    e.inputType === "insertFromPaste" ||
    e.inputType === "insertFromPasteAsQuotation" ||
    e.inputType === "insertFromDrop"
  ) {
    e.preventDefault();
    return;
  }
  if (e.isComposing) return;
  if (e.data && /[^\p{L} ]/u.test(e.data)) {
    e.preventDefault();
  }
});

input.addEventListener("input", (e) => {
  if (!e.isTrusted) {
    input.value = "";
    return;
  }
  resetAfk();
  if (e.isComposing) return;
  const cleaned = input.value.replace(/[^\p{L} ]/gu, "").replace(/ {2,}/g, " ").trimStart().slice(0, 32);
  if (cleaned !== input.value) {
    input.value = cleaned;
  }
});

input.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && ["v", "c", "x"].includes(e.key.toLowerCase())) {
    e.preventDefault();
    return;
  }
  resetAfk();
  if (e.key === "Enter") {
    submitWord();
  }
});
linkBtn.addEventListener("click", () => {
  submitWord();
});

function update(dt, rawDt) {
  const worldDt = jackpotActive ? dt * 0.05 : dt;
  for (const f of fishes) {
    f.x += f.speed * f.dir * worldDt;
    if (f.dir === 1 && f.x > canvas.width + 80) f.x = -80;
    if (f.dir === -1 && f.x < -80) f.x = canvas.width + 80;
  }

  for (const r of rocks) {
    r.y += (r.targetY - r.y) * Math.min(1, worldDt * 6);
  }

  if (penaltyFlashTimer > 0) penaltyFlashTimer = Math.max(0, penaltyFlashTimer - dt);
  if (noticeTimer > 0) noticeTimer = Math.max(0, noticeTimer - dt);
  for (let i = 0; i < 3; i++) {
    if (strikePopTimers[i] > 0 && strikePopTimers[i] < 1) {
      strikePopTimers[i] = Math.min(1, strikePopTimers[i] + dt * 4);
    }
  }

  if (jeff.jumping) {
    const jumpArcH = 85 + Math.max(0, (Math.abs(jeff.toX - jeff.fromX) - ROCK_SPACING) * 0.16);
    if (jackpotActive) {
      jackpotTimer += dt;
      jeff.jumpT = Math.min(0.54, jeff.jumpT + dt * 0.01);
      const t = jeff.jumpT;
      jeff.x = jeff.fromX + (jeff.toX - jeff.fromX) * t;
      jeff.y = jeff.fromY + (jeff.toY - jeff.fromY) * t - Math.sin(t * Math.PI) * jumpArcH;
      targetCamX = jeff.x + JEFF_W / 2;
      targetCamY = jeff.y + JEFF_H / 2 - 12;
      if (jackpotTimer >= JACKPOT_DURATION) {
        jackpotActive = false;
        targetZoom = jackpotSavedZoom;
        targetCamX = jackpotSavedCamX;
        targetCamY = jackpotSavedCamY;
        syncGameAudio();
      }
    } else {
      const dur = jeff.jumpDur || 0.555;
      jeff.jumpT = Math.min(1, jeff.jumpT + dt / dur);
      if (jackpotPending && jeff.jumpT >= 0.5) {
        jackpotPending = false;
        jackpotActive = true;
        jackpotTimer = 0;
        jeff.jumpT = 0.5;
        jackpotSavedZoom = targetZoom;
        jackpotSavedCamX = targetCamX;
        jackpotSavedCamY = targetCamY;
        camPanOffset = 0;
        stopAllMusic();
        targetZoom = Math.min(2.65, Math.max(1.85, canvas.width / 300));
        const tMid = jeff.jumpT;
        jeff.x = jeff.fromX + (jeff.toX - jeff.fromX) * tMid;
        jeff.y = jeff.fromY + (jeff.toY - jeff.fromY) * tMid - Math.sin(tMid * Math.PI) * jumpArcH;
        targetCamX = jeff.x + JEFF_W / 2;
        targetCamY = jeff.y + JEFF_H / 2 - 12;
      } else {
        const t = jeff.jumpT;
        jeff.x = jeff.fromX + (jeff.toX - jeff.fromX) * t;
        jeff.y = jeff.fromY + (jeff.toY - jeff.fromY) * t - Math.sin(t * Math.PI) * jumpArcH;
        if (gameMode === "momentum" && (state === "momentumjump" || state === "won") && t < 1) {
          const playZoom = getPlayZoom();
          const jumpOutZoom = Math.min(1.05, Math.max(0.55, playZoom * 0.78));
          const zoomBlend = Math.min(1, t / 0.35);
          const nextZoom = playZoom + (jumpOutZoom - playZoom) * zoomBlend;
          const halfViewW = (canvas.width / 2) / nextZoom;
          const minCamX = START_ISLAND_X + halfViewW;
          const maxCamX = Math.max(minCamX, endIslandX + ISLAND_W - halfViewW);
          const playCamX = rocks[0].x + ROCK_W / 2 + 120;
          const followCamX = Math.max(playCamX, jeff.x + JEFF_W / 2 + 120);
          targetZoom = nextZoom;
          targetCamX = Math.max(minCamX, Math.min(maxCamX, followCamX));
          targetCamY = -45 - Math.max(0, -(jeff.y + 88)) * 0.25;
        }
        if (t >= 1) {
          jeff.jumping = false;
          jeff.x = jeff.toX;
          jeff.y = jeff.toY;
          if (gameMode === "momentum" && (state === "momentumjump" || state === "won")) {
            const totalW = endIslandX + ISLAND_W;
            targetZoom = canvas.width / totalW;
            targetCamX = totalW / 2;
            targetCamY = -45;
            if (state === "momentumjump") {
              state = "gameover";
              winLanded = false;
              winAnimTimer = 0;
            }
          }
          if (jackpotLandNotice) {
            jackpotLandNotice = false;
            startJackpotCoinBurst();
          }
          if (tutorialActive && tutorialWaitJump) {
            const nextStep = tutorialWaitJump;
            tutorialWaitJump = null;
            setTutorialStep(nextStep);
          }
        }
      }
    }
  }

  menuAnimTime += dt;
  syncDayNightUI();
  if (menuJumpCooldown > 0) menuJumpCooldown -= dt;
  if (state === "menu" && menuJumpCooldown <= 0) {
    menuJumpTimer += dt * 1.4;
    if (menuJumpTimer >= 1) {
      menuJumpTimer = 0;
      menuJumpCooldown = 2.8;
    }
  }

  if (!shopModal.classList.contains("hidden")) {
    updateWheel(dt);
  }

  if (state === "cutscene") {
    cutsceneTimer += dt;
    if (cutscenePhase === 0 && cutsceneTimer > 0.9) {
      cutscenePhase = 1;
      currentRockIndex = 0;
      startJumpTo(rocks[0].x + 24, rocks[0].targetY - 84);
    } else if (cutscenePhase === 1 && !jeff.jumping) {
      cutscenePhase = 2;
      targetZoom = getPlayZoom();
      if (gameMode === "momentum") {
        targetCamX = rocks[0].x + ROCK_W / 2 + 120;
      } else {
        spawnNextRock();
        targetCamX = (rocks[0].x + ROCK_W / 2 + rocks[1].x + ROCK_W / 2) / 2;
      }
      targetCamY = -45;
    } else if (cutscenePhase === 2 && cutsceneTimer > 2.6) {
      if (daily.mid && !midReached) {
        midIslandX = null;
      }
      state = "playing";
      canvas.style.cursor = "grab";
      if (gameMode === "tutorial" && tutorialActive) {
        input.disabled = true;
        setTutorialStep("hud_goal");
      } else {
        input.disabled = false;
        if (!isMobileDevice()) input.focus();
      }
    }
  } else if (state === "midcutscene") {
    if (midCutscenePhase === 0) {
      if (!jeff.jumping && !jackpotActive) {
        midCutscenePhase = 1;
        midCutsceneTimer = 0;
        targetZoom = getPlayZoom();
        targetCamX = jeff.x + JEFF_W / 2;
        targetCamY = -45;
      }
    } else if (midCutscenePhase === 1) {
      midCutsceneTimer += dt;
      const walkDur = 1.35;
      const wp = Math.min(1, midCutsceneTimer / walkDur);
      jeff.x = midWalkStartX + (midWalkEndX - midWalkStartX) * wp;
      jeff.y = getMidStandY() - Math.abs(Math.sin(wp * Math.PI * 5)) * 5;
      targetZoom = getPlayZoom();
      targetCamX = jeff.x + JEFF_W / 2;
      targetCamY = -45;
      if (wp >= 1) {
        jeff.x = midWalkEndX;
        jeff.y = getMidStandY();
        midReached = true;
        loadHintMeanings();
        rocks.push({
          x: midIslandX + MID_ISLAND_W + 90,
          y: 45,
          targetY: ROCK_TARGET_Y,
          img: pickRandomRock(),
          word: "",
          gold: false,
        });
        midLeg2RockIdx = rocks.length - 1;
        endIslandX = Math.max(
          rocks[midLeg2RockIdx].x + ROCK_SPACING * 1.5,
          midIslandX + Math.ceil(canvas.width * 1.18) - ISLAND_W
        );
        const leg2Span = endIslandX + ISLAND_W - midIslandX;
        targetZoom = canvas.width / leg2Span;
        targetCamX = midIslandX + leg2Span / 2;
        targetCamY = -45;
        midCutscenePhase = 2;
        midCutsceneTimer = 0;
      }
    } else if (midCutscenePhase === 2) {
      midCutsceneTimer += dt;
      if (midCutsceneTimer > 0.9) {
        midCutscenePhase = 3;
        currentRockIndex = midLeg2RockIdx;
        startJumpTo(rocks[currentRockIndex].x + 24, rocks[currentRockIndex].targetY - 84);
      }
    } else if (midCutscenePhase === 3) {
      if (!jeff.jumping) {
        midCutscenePhase = 4;
        midCutsceneTimer = 0;
        spawnNextRock();
        targetZoom = getPlayZoom();
        targetCamX = (rocks[currentRockIndex].x + ROCK_W / 2 + rocks[currentRockIndex + 1].x + ROCK_W / 2) / 2;
        targetCamY = -45;
      }
    } else if (midCutscenePhase === 4) {
      midCutsceneTimer += dt;
      if (midCutsceneTimer > 0.75) {
        endIslandX = null;
        tideTimer = getTideRockTime();
        state = "playing";
        canvas.style.cursor = "grab";
        input.disabled = false;
        if (!isMobileDevice()) input.focus();
      }
    }
  } else if (state === "playing") {
    if (!document.hidden && !jackpotActive) {
      seagulTimer -= rawDt;
      if (seagulTimer <= 0) {
        seagulTimer = 10 + Math.random() * 25;
        seagulSfx.currentTime = 0;
        seagulSfx.play().catch(() => {});
      }
    }
    if (!checkingWord) {
      if (!jackpotActive && !tideSinking) {
        elapsedSeconds += rawDt;
      }
      if (gameMode === "risingtides") {
        if (tideSinking) {
          tideSinkTimer += rawDt;
          if (currentRockIndex >= 0) {
            rocks[currentRockIndex].targetY = 34;
            jeff.y = rocks[currentRockIndex].y - 84;
          }
          if (tideSinkTimer >= 0.5) {
            tideSinking = false;
            triggerTideGameOver();
          }
        } else if (!jeff.jumping && !jackpotActive && !anyModalOpen() && currentRockIndex >= 0) {
          tideTimer = Math.max(0, tideTimer - rawDt);
          const sinkP = 1 - Math.max(0, tideTimer / getTideRockTime());
          rocks[currentRockIndex].targetY = ROCK_TARGET_Y + sinkP * 58;
          jeff.y = rocks[currentRockIndex].y - 84;
          if (tideTimer <= 0) {
            startTideSink();
          }
        }
      }
      if (!jeff.jumping && !jackpotActive && !anyModalOpen() && gameMode !== "tutorial" && !tutorialActive) {
        afkSeconds += rawDt;
      }
      updateSkipBtn();
    }
  } else if (state === "won" || state === "gameover") {
    if (!jeff.jumping) {
      if (!winLanded) {
        winLanded = true;
        if (state === "won") spawnWinConfetti();
        updateSettingsBtn();
      }
      winAnimTimer += dt;
      const activeChar = CHARACTERS[selectedSkin] || CHARACTERS[0];
      const layout = getWinCardLayout();
      const charBob = Math.sin(winAnimTimer * 3.2) * 4;
      if (activeChar.name === "Ninja" && !winNinjaPoofed && winAnimTimer >= 0.3) {
        winNinjaPoofed = true;
        spawnNinjaPoof(layout.charCx, layout.charCy + charBob, layout.charSize);
      }
      if (activeChar.name === "Sherlock Smokes" && winAnimTimer >= 0.16) {
        winSmokeTimer += dt;
        if (winSmokeTimer >= 0.11) {
          winSmokeTimer = 0;
          const tip = getWinSpritePoint(layout, 0.766, 0.266, charBob);
          spawnCigarSmoke(tip.x, tip.y);
        }
      }
      if (activeChar.name === "Soldier") {
        if (winAnimTimer >= winNextShotTime) {
          winNextShotTime += 3.0;
          winRecoil = 1;
          const tip = getWinSpritePoint(layout, 0.828, 0.245, charBob);
          for (let s = 0; s < 5; s++) {
            spawnCigarSmoke(
              tip.x + (Math.random() - 0.5) * 8,
              tip.y + (Math.random() - 0.5) * 8
            );
          }
        }
        if (winRecoil > 0) {
          winRecoil = Math.max(0, winRecoil - dt * 4.5);
        }
      }
      if (activeChar.name === "Female Scientist" && winAnimTimer >= 0.16) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.13) {
          winEffectTimer = 0;
          const rim = getWinSpritePoint(layout, 0.89, 0.515, charBob);
          spawnScienceBubble(rim.x, rim.y, layout.charSize);
        }
      }
      if (activeChar.name === "Intern" && winAnimTimer >= 0.16) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.14) {
          winEffectTimer = 0;
          const rim = getWinSpritePoint(layout, 0.89, 0.47, charBob);
          spawnCoffeeSteam(rim.x, rim.y, layout.charSize);
        }
      }
      if (activeChar.name === "Musician" && winAnimTimer >= 0.16) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.24) {
          winEffectTimer = 0;
          const fluteTip = getWinSpritePoint(layout, 0.84, 0.3, charBob);
          spawnMusicNote(fluteTip.x, fluteTip.y, layout.charSize);
        }
      }
      if (activeChar.name === "Business Man" && winAnimTimer >= 0.16) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.16) {
          winEffectTimer = 0;
          const casePt = getWinSpritePoint(layout, 0.875, 0.59, charBob);
          spawnCashBill(casePt.x, casePt.y, layout.charSize);
        }
      }
      if (activeChar.name === "Mechanic" && winAnimTimer >= 0.16) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.11) {
          winEffectTimer = 0;
          const jawPt = getWinSpritePoint(layout, 0.844, 0.281, charBob);
          spawnWrenchSpark(jawPt.x, jawPt.y, layout.charSize);
        }
      }
      if (activeChar.name === "Jill Croft" && winAnimTimer >= 1.12 && winAnimTimer <= 1.65) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.07) {
          winEffectTimer = 0;
          const pullY = getJillCroftPullY(winAnimTimer, layout.charCy, layout.charSize);
          const handX = layout.charCx + (26 / 32 - 0.5) * layout.charSize;
          const handY = layout.charCy + charBob + pullY + (17 / 32 - 0.5) * layout.charSize;
          spawnRopeDust(handX, handY, layout.charSize);
        }
      }
      if (
        gameMode === "tutorial" &&
        tutorialActive &&
        tutorialStep === null &&
        winAnimTimer > 0.85 &&
        replayBtnRect
      ) {
        setTutorialStep("win_continue");
      }
    }
  }

  for (let i = winParticles.length - 1; i >= 0; i--) {
    const p = winParticles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    p.life -= dt;
    if (p.life <= 0) winParticles.splice(i, 1);
  }

  for (let i = winBgParticles.length - 1; i >= 0; i--) {
    const p = winBgParticles[i];
    const damp = Math.pow(p.drag || 1, dt * 60);
    p.vx *= damp;
    p.vy *= damp;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.gravity || 0) * dt;
    p.size += (p.grow || 0) * dt;
    if (p.spin) p.angle = (p.angle || 0) + p.spin * dt;
    p.life -= dt;
    if (p.life <= 0) winBgParticles.splice(i, 1);
  }

  updateJackpotCoinAnim(dt);
  updateCamera(dt);
}

function drawNoticeBanner(text, color) {
  const fontSize = Math.max(12, Math.min(16, Math.floor(canvas.width / 26)));
  const lineH = fontSize + 5;
  const maxW = Math.min(440, canvas.width - 32);
  ctx.font = `bold ${fontSize}px monospace`;
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = words[i];
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  let widest = 0;
  for (let i = 0; i < lines.length; i++) {
    widest = Math.max(widest, ctx.measureText(lines[i]).width);
  }
  const padX = 12;
  const padY = 7;
  const boxW = widest + padX * 2;
  const boxH = lines.length * lineH + padY * 2 - 4;
  const bottomAnchor = keyboardOffset > 0
    ? canvas.height - keyboardOffset - 72
    : canvas.height - 10;
  const boxY = Math.max(80, bottomAnchor - boxH);
  const boxX = (canvas.width - boxW) / 2;

  ctx.fillStyle = "rgba(20, 36, 51, 0.92)";
  ctx.strokeStyle = "#090d12";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], canvas.width / 2, boxY + padY + lineH * i + fontSize / 2);
  }
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;

  const waterScreenY = canvas.height / 2 + (0 - camY) * zoom;
  const theme = getSkyTheme();

  const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(1, waterScreenY));
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, Math.max(0, waterScreenY));

  if (theme.isNight && waterScreenY > 0) {
    drawNightSky(waterScreenY);
  }

  const waterGrad = ctx.createLinearGradient(0, waterScreenY, 0, waterScreenY + 90);
  waterGrad.addColorStop(0, theme.waterTop);
  waterGrad.addColorStop(1, theme.waterBottom);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterScreenY, canvas.width, canvas.height - waterScreenY);

  if (waterScreenY < canvas.height) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, waterScreenY, canvas.width, canvas.height - waterScreenY);
    ctx.clip();

    if (isReady(coralReef)) {
      const tileW = coralReef.naturalWidth * 3;
      const tileH = coralReef.naturalHeight * 3;
      const scrollX = ((camX * zoom) % tileW + tileW) % tileW;
      for (let x = -scrollX; x < canvas.width; x += tileW) {
        ctx.drawImage(coralReef, x, canvas.height - tileH, tileW, tileH);
      }
    }

    if (isReady(fishImg)) {
      const fw = fishImg.naturalWidth * 3;
      const fh = fishImg.naturalHeight * 3;
      for (const f of fishes) {
        const fy = waterScreenY + Math.min(f.yOffset, Math.max(24, (canvas.height - waterScreenY) * 0.65));
        ctx.save();
        ctx.translate(f.x, fy);
        if (f.dir === -1) ctx.scale(-1, 1);
        ctx.drawImage(fishImg, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  const underwaterTint = ctx.createLinearGradient(0, waterScreenY, 0, canvas.height);
  underwaterTint.addColorStop(0, theme.tintTop);
  underwaterTint.addColorStop(1, theme.tintBottom);
  ctx.fillStyle = underwaterTint;
  ctx.fillRect(0, waterScreenY, canvas.width, canvas.height - waterScreenY);

  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, waterScreenY, canvas.width, 3);

  const activeChar = CHARACTERS[selectedSkin] || CHARACTERS[0];

  if (state === "menu") {
    const isLandscape = canvas.width >= 720 && canvas.width > canvas.height;
    const centerX = isLandscape ? canvas.width * 0.64 : canvas.width * 0.5;
    const giantSize = isLandscape
      ? Math.min(250, Math.max(165, Math.floor(canvas.height * 0.34)))
      : Math.min(185, Math.max(125, Math.floor(canvas.height * 0.24)));
    const rockW = giantSize * 1.45;
    const rockH = rockW * 0.5;
    const rockX = centerX - rockW / 2;
    const rockY = waterScreenY - rockH * 0.58;

    if (isReady(rockImgs[0])) {
      ctx.drawImage(rockImgs[0], rockX, rockY, rockW, rockH);
      const rippleH = Math.max(3, Math.round(rockH * 0.04));
      ctx.fillStyle = theme.ripple;
      ctx.fillRect(rockX + rockW * 0.22, rockY + rockH - rippleH, rockW * 0.56, rippleH);
    }

    const decoRock = rockImgs[1];
    if (isReady(decoRock)) {
      const drW = rockW * 0.48;
      const drH = drW * 0.5;
      const drX = isLandscape ? canvas.width * 0.85 : canvas.width * 0.82;
      const drY = waterScreenY - drH * 0.58;
      ctx.drawImage(decoRock, drX, drY, drW, drH);
      ctx.fillStyle = theme.ripple;
      ctx.fillRect(drX + drW * 0.22, drY + drH - 3, drW * 0.56, 3);
    }

    const jumpingNow = menuJumpTimer > 0;
    const jumpArc = jumpingNow ? Math.sin(menuJumpTimer * Math.PI) * (giantSize * 0.42) : 0;
    const bob = jumpingNow ? 0 : Math.sin(menuAnimTime * 2.5) * 4;
    const charX = centerX - giantSize / 2;
    const charY = rockY - giantSize * 0.82 - jumpArc + bob;

    if (jumpingNow && isReady(activeChar.jump)) {
      const frame = Math.min(3, Math.floor(menuJumpTimer * 4));
      const fw = activeChar.jump.naturalWidth / 4;
      const fh = activeChar.jump.naturalHeight;
      ctx.drawImage(activeChar.jump, frame * fw, 0, fw, fh, charX, charY, giantSize, giantSize);
    } else if (isReady(activeChar.idle)) {
      ctx.drawImage(activeChar.idle, charX, charY, giantSize, giantSize);
    } else if (isReady(activeChar.jump)) {
      const fw = activeChar.jump.naturalWidth / 4;
      const fh = activeChar.jump.naturalHeight;
      ctx.drawImage(activeChar.jump, 0, 0, fw, fh, charX, charY, giantSize, giantSize);
    }
  } else {
    const fogActive =
      gameMode === "risingtides" &&
      tideMod === "fog" &&
      (state === "playing" || state === "cutscene" || state === "midcutscene");

    applyCamera();
    drawWordTag(
      daily.start,
      START_ISLAND_X + ISLAND_W / 2,
      ISLAND_Y + 14,
      false,
      fogActive && currentRockIndex >= 1
    );

    if (isReady(startIslandImg)) {
      ctx.drawImage(startIslandImg, START_ISLAND_X, ISLAND_Y, ISLAND_W, ISLAND_H);
    }

    if (midIslandX !== null && isReady(midIslandImg)) {
      const mh = getMidIslandH();
      const my = getMidIslandY();
      ctx.drawImage(midIslandImg, midIslandX, my, MID_ISLAND_W, mh);
      drawWordTag(
        daily.mid,
        midIslandX + MID_ISLAND_W / 2,
        my - 8,
        midJackpot,
        fogActive && midReached && currentRockIndex >= midLeg2RockIdx + 1
      );
    }

    if ((state !== "playing" || gameMode === "momentum") && endIslandX !== null && isReady(endIslandImg)) {
      if (gameMode === "boomerang" && isReady(startIslandImg)) {
        ctx.save();
        ctx.translate(endIslandX + ISLAND_W, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(startIslandImg, 0, ISLAND_Y, ISLAND_W, ISLAND_H);
        ctx.restore();
        drawWordTag(daily.end, endIslandX + ISLAND_W / 2, ISLAND_Y + 14, goalJackpot);
      } else {
        ctx.drawImage(endIslandImg, endIslandX, ISLAND_Y, ISLAND_W, ISLAND_H);
        drawWordTag(daily.end, endIslandX + ISLAND_W * 0.55, ISLAND_Y + 106, goalJackpot);
      }
    }

    for (let i = 0; i < rocks.length; i++) {
      const r = rocks[i];
      if (isReady(r.img)) {
        ctx.drawImage(r.img, r.x, r.y, ROCK_W, ROCK_H);
        if (r.y <= ROCK_TARGET_Y + 10) {
          ctx.fillStyle = theme.ripple;
          ctx.fillRect(r.x + 32, r.y + ROCK_H - 3, 80, 3);
        }
        drawWordTag(
          r.word,
          r.x + ROCK_W / 2,
          r.y + ROCK_H + 6,
          Boolean(r.gold),
          fogActive && i <= currentRockIndex - 2
        );
      }
    }

    if (jeff.jumping && isReady(activeChar.jump)) {
      const jt = jeff.jumpT;
      const frame = jt < 0.14 ? 0 : jt < 0.35 ? 1 : jt < 0.65 ? 2 : 3;
      const fw = activeChar.jump.naturalWidth / 4;
      const fh = activeChar.jump.naturalHeight;
      ctx.drawImage(activeChar.jump, frame * fw, 0, fw, fh, jeff.x, jeff.y, JEFF_W, JEFF_H);
    } else if (isReady(activeChar.idle)) {
      ctx.drawImage(activeChar.idle, jeff.x, jeff.y, JEFF_W, JEFF_H);
    } else if (isReady(activeChar.jump)) {
      const fw = activeChar.jump.naturalWidth / 4;
      const fh = activeChar.jump.naturalHeight;
      ctx.drawImage(activeChar.jump, 0, 0, fw, fh, jeff.x, jeff.y, JEFF_W, JEFF_H);
    }
  }

  if (penaltyFlashTimer > 0) {
    ctx.font = "bold 24px monospace";
    ctx.fillStyle = "#ff5c5c";
    ctx.textAlign = "center";
    ctx.fillText(
      gameMode === "endless" ? `STRIKE ${endlessStrikes}/3!` : gameMode === "risingtides" ? "-4s!" : "+5s!",
      jeff.x + JEFF_W / 2,
      jeff.y - 10 - (1 - penaltyFlashTimer) * 28
    );
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (state !== "menu") {
    const hudFont = canvas.width < 480 ? 18 : 22;
    ctx.font = `bold ${hudFont}px monospace`;
    ctx.fillStyle = theme.hudText;
    ctx.textAlign = "left";
    const hudY = 38 + safeTop;
    if (gameMode === "endless") {
      ctx.fillText(`Stones: ${hops}`, 20, hudY);
      const minLen = getEndlessMinLength(hops);
      const maxLen = getEndlessMaxLength(hops);
      ctx.font = `bold ${canvas.width < 480 ? 15 : 18}px monospace`;
      if (minLen > 0) {
        ctx.fillStyle = "#ffd166";
        ctx.fillText(`Rule: ${minLen}-${maxLen} letters`, 20, hudY + hudFont + 6);
      } else {
        ctx.fillText(`Best: ${saveData.endlessBest || 0} (Max ${maxLen})`, 20, hudY + hudFont + 6);
      }

      const narrow = canvas.width < 760;
      const xSize = narrow ? 66 : 84;
      const xGap = narrow ? 12 : 24;
      const centerX = canvas.width / 2;
      const xY = narrow ? 124 : 54;
      for (let i = 0; i < 3; i++) {
        const sx = centerX + (i - 1) * (xSize + xGap);
        const struck = i < endlessStrikes;
        const img = struck ? redXImg : openXImg;
        let pop = 1;
        if (struck && strikePopTimers[i] > 0 && strikePopTimers[i] < 1) {
          pop = easeOutBack(strikePopTimers[i]);
        }
        if (isReady(img)) {
          ctx.save();
          ctx.translate(sx, xY);
          ctx.scale(pop, pop);
          ctx.drawImage(img, -xSize / 2, -xSize / 2, xSize, xSize);
          ctx.restore();
        }
      }
    } else {
      if (gameMode === "momentum") {
        const liveDist = hops === 0
          ? 0
          : jeff.jumping
            ? Math.round(momentumDist * jeff.jumpT)
            : momentumDist;
        ctx.fillText(hops === 0 ? "Closest Synonyms" : `Dist: ${liveDist}m`, 20, hudY);
        ctx.fillText(`Reach: ${daily.end}`, 20, hudY + hudFont + 8);
      } else {
        if (gameMode === "sandbox" && !daily.par) {
          ctx.fillText(`Hops: ${hops}  Polyglot`, 20, hudY);
        } else {
          ctx.fillText(`Hops: ${hops}  Target: ${daily.par}`, 20, hudY);
        }
        const activeGoal = daily.mid && !midReached ? daily.mid : daily.end;
        const suffix = gameMode === "boomerang" && midReached ? "" : "";
        ctx.fillText(`Reach: ${activeGoal}${suffix}`, 20, hudY + hudFont + 8);
      }
    }

    ctx.font = `bold ${hudFont}px monospace`;
    ctx.fillStyle = penaltyFlashTimer > 0 ? "#ff6b6b" : theme.hudText;
    ctx.textAlign = "right";
    ctx.fillText(`${elapsedSeconds.toFixed(1)}s`, canvas.width - 24, hudY);

    if (gameMode === "risingtides" && (state === "playing" || state === "cutscene" || state === "midcutscene")) {
      const spriteSize = isReady(timerSpriteImg) ? timerSpriteImg.naturalWidth * 3 : 96;
      const barRect = inputBar ? inputBar.getBoundingClientRect() : null;
      const canPlaceLeft = barRect && barRect.width > 0 && barRect.left >= spriteSize + 22;
      const tx = canPlaceLeft ? barRect.left - spriteSize / 2 - 14 : canvas.width / 2;
      const ty = canPlaceLeft ? barRect.top + barRect.height / 2 : 124;

      if (isReady(timerSpriteImg)) {
        ctx.save();
        if (checkingWord) ctx.globalAlpha = 0.72;
        ctx.drawImage(timerSpriteImg, tx - spriteSize / 2, ty - spriteSize / 2, spriteSize, spriteSize);
        ctx.restore();
      }

      const secsLeft = Math.max(0, Math.ceil(tideTimer));
      ctx.font = "bold 28px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#090d12";
      ctx.strokeText(`${secsLeft}`, tx, ty + 1);
      ctx.fillStyle = checkingWord ? "#8ecae6" : secsLeft <= 5 ? "#ff5c5c" : "#f4f8fb";
      ctx.fillText(`${secsLeft}`, tx, ty + 1);
      ctx.textBaseline = "alphabetic";
    }
  }

  if (jackpotActive) {
    const jeffScreenX = canvas.width / 2 + (jeff.x + JEFF_W / 2 - camX) * zoom;
    const jeffScreenY = canvas.height / 2 + (jeff.y + JEFF_H / 2 - camY) * zoom;
    const spotR = Math.max(54, JEFF_W * 0.82 * zoom);
    const fadeIn = Math.min(1, jackpotTimer / 0.45);
    const fadeOut = jackpotTimer > JACKPOT_DURATION - 0.45
      ? Math.max(0, (JACKPOT_DURATION - jackpotTimer) / 0.45)
      : 1;
    const jpAlpha = Math.min(fadeIn, fadeOut);

    ctx.save();
    ctx.fillStyle = `rgba(5, 9, 15, ${0.78 * jpAlpha})`;
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.arc(jeffScreenX, jeffScreenY, spotR, 0, Math.PI * 2, true);
    ctx.fill("evenodd");

    const glow = ctx.createRadialGradient(
      jeffScreenX,
      jeffScreenY,
      spotR * 0.2,
      jeffScreenX,
      jeffScreenY,
      spotR * 1.15
    );
    glow.addColorStop(0, `rgba(255, 224, 130, ${0.22 * jpAlpha})`);
    glow.addColorStop(0.75, `rgba(255, 209, 102, ${0.08 * jpAlpha})`);
    glow.addColorStop(1, "rgba(5, 9, 15, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(jeffScreenX, jeffScreenY, spotR * 1.15, 0, Math.PI * 2);
    ctx.fill();

    const jpFontSize = Math.max(26, Math.min(44, Math.round(canvas.width / 11)));
    const riseY = (1 - fadeIn) * 14;
    const textY = Math.max(56, jeffScreenY - JEFF_H * 0.62 * zoom - 16 + riseY);
    ctx.globalAlpha = jpAlpha;
    ctx.font = `900 ${jpFontSize}px "Trebuchet MS", "Arial Black", Impact, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const goldGrad = ctx.createLinearGradient(0, textY - jpFontSize * 0.5, 0, textY + jpFontSize * 0.5);
    goldGrad.addColorStop(0, "#fff8dc");
    goldGrad.addColorStop(0.45, "#ffd166");
    goldGrad.addColorStop(1, "#d97706");
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(5, Math.round(jpFontSize * 0.18));
    ctx.strokeStyle = "#090d12";
    ctx.shadowColor = "rgba(255, 209, 102, 0.75)";
    ctx.shadowBlur = 14;
    ctx.strokeText("JACKPOT", jeffScreenX, textY);
    ctx.fillStyle = goldGrad;
    ctx.fillText("JACKPOT", jeffScreenX, textY);
    ctx.restore();
  }

  if ((state === "won" || state === "gameover") && winLanded) {
    const dimAppear = Math.min(1, winAnimTimer / 0.25);
    ctx.fillStyle = `rgba(9, 13, 18, ${0.42 * dimAppear})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const layout = getWinCardLayout();
    const {
      isSandbox,
      isEndless,
      isRisingTides,
      isBoomerang,
      isMomentum,
      isTutorialWin,
      showMenuBtn,
      cardW,
      cardH,
      cardX,
      cardY,
      charSize,
      charCx,
      charCy,
      rot,
    } = layout;

    const charPop = Math.min(1, winAnimTimer / 0.28);
    const charScale = charPop < 1 ? easeOutBack(charPop) : 1;
    const charBob = Math.sin(winAnimTimer * 3.2) * 4;
    const isJillCroft = activeChar.name === "Jill Croft";
    const jillPullY = isJillCroft ? getJillCroftPullY(winAnimTimer, charCy, charSize) : 0;
    const showGiantChar =
      !(activeChar.name === "Ninja" && winNinjaPoofed) &&
      !(isJillCroft && winAnimTimer > 1.9);

    if (showGiantChar && charScale > 0) {
      const recoilX = activeChar.name === "Soldier" ? -winRecoil * charSize * 0.018 : 0;
      const recoilY = activeChar.name === "Soldier" ? winRecoil * charSize * 0.05 : 0;
      const recoilRot = activeChar.name === "Soldier" ? -winRecoil * 0.14 : 0;
      const baseRot = isJillCroft ? 0 : rot;
      ctx.save();
      ctx.translate(charCx + recoilX, charCy + charBob + recoilY + jillPullY);
      ctx.rotate(baseRot + recoilRot);
      ctx.scale(charScale, charScale);
      if (isJillCroft) {
        const pxUnit = charSize / 32;
        const ropeLx = (25 / 32 - 0.5) * charSize;
        const ropeW = (2 / 32) * charSize;
        const rowsNeeded = Math.max(
          1,
          Math.ceil((charCy + charBob + jillPullY) / Math.max(0.1, charScale) / pxUnit) + 2
        );
        for (let row = 1; row <= rowsNeeded; row++) {
          ctx.fillStyle = row % 2 === 1 ? "#8f563b" : "#663931";
          ctx.fillRect(ropeLx, -charSize / 2 - row * pxUnit, ropeW + 0.5, pxUnit + 0.5);
        }
      }
      const winImg = activeChar.win && isReady(activeChar.win) ? activeChar.win : activeChar.idle;
      if (isReady(winImg)) {
        ctx.drawImage(winImg, -charSize / 2, -charSize / 2, charSize, charSize);
      } else if (isReady(activeChar.jump)) {
        const fw = activeChar.jump.naturalWidth / 4;
        const fh = activeChar.jump.naturalHeight;
        ctx.drawImage(activeChar.jump, 0, 0, fw, fh, -charSize / 2, -charSize / 2, charSize, charSize);
      }
      if (activeChar.name === "Sherlock Smokes") {
        const emberPulse = 0.6 + 0.4 * Math.sin(winAnimTimer * 9);
        ctx.fillStyle = `rgba(255, 132, 48, ${emberPulse})`;
        const ex = (0.766 - 0.5) * charSize;
        const ey = (0.266 - 0.5) * charSize;
        const eSize = Math.max(4, charSize * 0.025);
        ctx.fillRect(ex - eSize / 2, ey - eSize / 2, eSize, eSize);
      }
      if (activeChar.name === "Soldier" && winRecoil > 0.55) {
        const flashAlpha = (winRecoil - 0.55) / 0.45;
        const fx = (0.828 - 0.5) * charSize;
        const fy = (0.24 - 0.5) * charSize;
        const outerSize = Math.max(14, charSize * 0.095);
        const innerSize = Math.max(7, charSize * 0.048);
        ctx.fillStyle = `rgba(255, 159, 28, ${flashAlpha})`;
        ctx.fillRect(fx - outerSize / 2, fy - outerSize / 2, outerSize, outerSize);
        ctx.fillStyle = `rgba(255, 243, 176, ${flashAlpha})`;
        ctx.fillRect(fx - innerSize / 2, fy - innerSize / 2, innerSize, innerSize);
      }
      ctx.restore();
    }

    for (let i = 0; i < winBgParticles.length; i++) {
      const p = winBgParticles[i];
      ctx.globalAlpha = Math.max(0, Math.min(0.85, (p.life / p.maxLife) * 0.85));
      if (p.isNote) {
        const noteSprite = getTintedNote(p.color);
        if (noteSprite) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle || 0);
          ctx.drawImage(noteSprite, -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = p.color;
        if (p.h) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle || 0);
          ctx.fillRect(-p.size / 2, -p.h / 2, p.size, p.h);
          ctx.restore();
        } else {
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
      }
    }
    ctx.globalAlpha = 1;

    if (winAnimTimer > 0.55) {
      const cardElapsed = winAnimTimer - 0.55;
      const cardAppear = Math.min(1, cardElapsed / 0.35);
      const cardScale = cardAppear < 1 ? easeOutBack(cardAppear) : 1;

    ctx.save();
    ctx.translate(canvas.width / 2, cardY + cardH / 2);
    ctx.scale(cardScale, cardScale);
    ctx.translate(-canvas.width / 2, -(cardY + cardH / 2));

    ctx.fillStyle = "rgba(20, 36, 51, 0.96)";
    ctx.strokeStyle = "#090d12";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 26px monospace";
    const momentumTitleColor = momentumDist >= 8000 ? "#ffd166" : momentumDist >= 4000 ? "#fb923c" : "#ff5c5c";
    ctx.fillStyle = isEndless || (isRisingTides && state === "gameover")
      ? "#ff5c5c"
      : isMomentum && state === "gameover"
        ? momentumTitleColor
        : "#f4f8fb";
    ctx.fillText(
      isEndless
        ? "STRUCK OUT!"
        : isRisingTides && state === "gameover"
          ? "SUNKEN!"
          : isMomentum && state === "gameover"
            ? (momentumDist >= 8000 ? "SO CLOSE!" : momentumDist >= 4000 ? "NICE LEAP!" : "TOO SHORT!")
            : "CROSSED!",
      canvas.width / 2,
      cardY + 38
    );

    const pairLabel = isEndless
      ? `Started: ${daily.start}`
      : isMomentum
        ? `Reach: ${daily.end} (${momentumWord})`
      : isSandbox && sandboxMod === "random" && daily.startLang && daily.endLang
        ? `${daily.start} (${daily.startLang.toUpperCase()}) -> ${daily.end} (${daily.endLang.toUpperCase()})`
        : daily.mid
          ? `${daily.start} -> ${daily.mid} -> ${daily.end}`
          : `${daily.start} -> ${daily.end}`;
    ctx.font = daily.mid ? "bold 13px monospace" : "bold 15px monospace";
    ctx.fillStyle = "#8ecae6";
    ctx.fillText(pairLabel, canvas.width / 2, cardY + 66);

    const btnW = 160;
    const btnH = 42;
    const btnX = canvas.width / 2 - btnW / 2;
    let btnY = cardY + 278;

    if (isSandbox) {
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText(getSandboxModObj(sandboxMod).label, canvas.width / 2, cardY + 100);

      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText(
        daily.par ? `Hops: ${hops}   Target: ${daily.par}` : `Hops: ${hops}`,
        canvas.width / 2,
        cardY + 132
      );

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`Time: ${elapsedSeconds.toFixed(1)}s`, canvas.width / 2, cardY + 156);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#8ecae6";
      ctx.fillText(`Solved: ${sandboxSolved}`, canvas.width / 2, cardY + 180);

      btnY = cardY + 198;
    } else if (isEndless) {
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText("Endless Chain", canvas.width / 2, cardY + 100);

      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText(`Stones: ${hops}`, canvas.width / 2, cardY + 130);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = hops > 0 && hops >= (saveData.endlessBest || 0) ? "#ffd166" : "#8ecae6";
      ctx.fillText(`Best: ${saveData.endlessBest || 0}`, canvas.width / 2, cardY + 154);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`Time: ${elapsedSeconds.toFixed(1)}s`, canvas.width / 2, cardY + 178);

      btnY = cardY + 196;
    } else if (isRisingTides) {
      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText(`${getTideModObj(tideMod).label} - Round ${risingTidesRound}`, canvas.width / 2, cardY + 100);

      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText(`Hops: ${hops}   Target: ${daily.par}`, canvas.width / 2, cardY + 130);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`Time: ${elapsedSeconds.toFixed(1)}s`, canvas.width / 2, cardY + 154);

      ctx.font = "bold 15px monospace";
      if (risingTidesBonusThisRun > 0) {
        ctx.fillStyle = "#ffd166";
        ctx.fillText(`Solved: ${risingTidesSolved}  +${risingTidesBonusThisRun} Coins!`, canvas.width / 2, cardY + 178);
      } else if (tideMod === "fog" && hops <= daily.par && (saveData.dailyFogCoins || 0) >= 14) {
        ctx.fillStyle = "#8ecae6";
        ctx.fillText(`Solved: ${risingTidesSolved}  (Fog Cap 14/14)`, canvas.width / 2, cardY + 178);
      } else {
        ctx.fillStyle = "#8ecae6";
        ctx.fillText(`Solved: ${risingTidesSolved}`, canvas.width / 2, cardY + 178);
      }

      btnY = cardY + 196;
    } else if (isBoomerang) {
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText("Boomerang", canvas.width / 2, cardY + 100);

      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText(`Hops: ${hops}   Target: ${daily.par}`, canvas.width / 2, cardY + 130);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`Time: ${elapsedSeconds.toFixed(1)}s`, canvas.width / 2, cardY + 154);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#8ecae6";
      ctx.fillText(`Solved: ${boomerangSolved}`, canvas.width / 2, cardY + 178);

      btnY = cardY + 196;
    } else if (isMomentum) {
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText("Momentum", canvas.width / 2, cardY + 98);

      const gradeColors = { "S+": "#ffd166", S: "#ffd166", A: "#4ade80", B: "#8ecae6", C: "#ffd166", D: "#fb923c", F: "#ff5c5c" };
      ctx.font = "bold 19px monospace";
      ctx.fillStyle = gradeColors[momentumGrade] || "#f4f8fb";
      ctx.fillText(`Grade ${momentumGrade}! ${momentumDist}m`, canvas.width / 2, cardY + 128);

      ctx.fillStyle = !momentumWasOk ? "#ff8080" : (goalJackpot || momentumBonusCoins > 0) ? "#ffd166" : "#8ecae6";
      const linkMsg = !momentumWasOk
        ? "Failed hop!"
        : goalJackpot
          ? `Wow! JUST WOW! you actually did it... congrats you get +${momentumBonusCoins} Coins!`
          : momentumOverMax && momentumBonusCoins > 0
            ? `Over 10k! +${momentumBonusCoins} Coins!`
            : momentumOverMax
              ? `Over 10k! (Daily Cap ${MOMENTUM_DAILY_COIN_CAP}/${MOMENTUM_DAILY_COIN_CAP})`
              : momentumFullClear
                ? "You hit weekly limit for momentum jackpots!"
                : momentumAiFallback
                  ? "Ai didnt load in time. Fallback: 4500m"
                  : typeof momentumSim === "number"
                    ? `Ahhh Almost Almost`
                    : "LONG LEAPER!!";
      ctx.font = linkMsg.length > 34 ? "bold 12px monospace" : "bold 14px monospace";
      ctx.fillText(linkMsg, canvas.width / 2, cardY + 154);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = momentumDist >= (saveData.momentumBest || 0) ? "#ffd166" : "#94a3b8";
      ctx.fillText(`Best: ${saveData.momentumBest || momentumDist}m`, canvas.width / 2, cardY + 178);

      btnY = cardY + 196;
    } else {
      const earned = getEarnedStars();
      const starSize = 56;
      const starGap = 18;
      const starY = cardY + 122;

      for (let s = 0; s < 3; s++) {
        const sx = canvas.width / 2 + (s - 1) * (starSize + starGap);
        if (isReady(emptyStarImg)) {
          ctx.drawImage(emptyStarImg, sx - starSize / 2, starY - starSize / 2, starSize, starSize);
        }
        if (s < earned) {
          const starDelay = 0.2 + s * 0.35;
          const p = Math.min(1, Math.max(0, (cardElapsed - starDelay) / 0.32));
          if (p > 0) {
            if (!winStarPopped[s] && p >= 0.7) {
              winStarPopped[s] = true;
              spawnStarSparkles(sx, starY);
            }
            const popScale = p < 1 ? easeOutBack(p) : 1 + Math.sin((winAnimTimer - s) * 3.5) * 0.04;
            const rot = p < 1 ? (1 - p) * -0.45 : 0;
            if (isReady(starImg)) {
              ctx.save();
              ctx.translate(sx, starY);
              ctx.rotate(rot);
              ctx.scale(popScale, popScale);
              ctx.drawImage(starImg, -starSize / 2, -starSize / 2, starSize, starSize);
              ctx.restore();
            }
          }
        }
      }

      const ratingText = wonUnderParThisRun
        ? dailyPayoutThisRun > 0
          ? "3 Stars! (+2 Bonus)"
          : "3 Stars! (+2 at 3/3)"
        : earned === 3
          ? "Hop Master"
          : earned === 2
            ? "So Close!"
            : "At least you made it..";
      const ratingColor =
        wonUnderParThisRun || earned === 3 ? "#ffd166" : earned === 2 ? "#8ecae6" : "#cbd5e1";

      ctx.font = `bold ${wonUnderParThisRun ? 16 : 17}px monospace`;
      ctx.fillStyle = ratingColor;
      ctx.fillText(ratingText, canvas.width / 2, cardY + 178);

      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText(`Hops: ${hops}   Target: ${daily.par}`, canvas.width / 2, cardY + 208);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`Time: ${elapsedSeconds.toFixed(1)}s`, canvas.width / 2, cardY + 232);

      ctx.font = "bold 15px monospace";
      ctx.fillStyle =
        isTutorialWin || dailyPayoutThisRun > 0 || saveData.streak > 0 ? "#ffd166" : "#cbd5e1";
      ctx.fillText(
        isTutorialWin
          ? "+10 Coins!"
          : dailyPayoutThisRun > 0
            ? `Streak: ${saveData.streak}  +${dailyPayoutThisRun} Coins!`
            : `Streak: ${saveData.streak}`,
        canvas.width / 2,
        cardY + 256
      );
    }

    replayBtnRect = cardAppear >= 0.9 ? { x: btnX, y: btnY, w: btnW, h: btnH } : null;

    ctx.fillStyle = "#2b7bb9";
    ctx.strokeStyle = "#090d12";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 8);
    ctx.fill();
    ctx.stroke();

    const btnLabel = isEndless || ((isRisingTides || isMomentum) && state === "gameover")
      ? "Play Again"
      : isSandbox || isRisingTides || isBoomerang || isMomentum || isTutorialWin || !showMenuBtn
        ? "Continue"
        : "Recap";
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "#f4f8fb";
    ctx.fillText(btnLabel, canvas.width / 2, btnY + btnH / 2 + 1);

    if (isSandbox || isRisingTides) {
      const subY = btnY + 52;
      const subH = 40;
      const totalW2 = 186;
      const modW = 108;
      const menuW = 72;
      const leftX = canvas.width / 2 - totalW2 / 2;
      const rightX = leftX + modW + 6;

      sandboxWinModRect = cardAppear >= 0.9 ? { x: leftX, y: subY, w: modW, h: subH } : null;
      menuBtnRect = cardAppear >= 0.9 ? { x: rightX, y: subY, w: menuW, h: subH } : null;

      ctx.fillStyle = "#182c3e";
      ctx.strokeStyle = "#090d12";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(leftX, subY, modW, subH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(rightX, subY, menuW, subH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 15px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText(isSandbox ? "Language" : "Modifiers", leftX + modW / 2, subY + subH / 2 + 1);
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText("Menu", rightX + menuW / 2, subY + subH / 2 + 1);
    } else if (showMenuBtn) {
      sandboxWinModRect = null;
      const menuY = btnY + 52;
      const menuH = 40;
      menuBtnRect = cardAppear >= 0.9 ? { x: btnX, y: menuY, w: btnW, h: menuH } : null;

      ctx.fillStyle = "#182c3e";
      ctx.strokeStyle = "#090d12";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(btnX, menuY, btnW, menuH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 17px monospace";
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText("Menu", canvas.width / 2, menuY + menuH / 2 + 1);
    } else {
      sandboxWinModRect = null;
      menuBtnRect = null;
    }

    ctx.restore();
    }
  }

  for (let i = 0; i < winParticles.length; i++) {
    const p = winParticles[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  drawJackpotCoinAnim();

  if (checkingWord) {
    drawNoticeBanner(checkingLabel, "#f4f8fb");
  } else if (noticeTimer > 0) {
    drawNoticeBanner(noticeText, noticeColor);
  }
}

let menuAnimTime = 0;
let menuJumpTimer = 0;
let menuJumpCooldown = 1.6;

if (!saveData.unlocked[selectedSkin]) {
  selectedSkin = 0;
  saveData.skin = 0;
  persistSaveData();
}

function drawSkinToCanvas(skin, targetCtx, size) {
  targetCtx.clearRect(0, 0, size, size);
  targetCtx.imageSmoothingEnabled = false;
  if (isReady(skin.idle)) {
    targetCtx.drawImage(skin.idle, 0, 0, size, size);
  } else if (isReady(skin.jump)) {
    const fw = skin.jump.naturalWidth / 4;
    const fh = skin.jump.naturalHeight;
    targetCtx.drawImage(skin.jump, 0, 0, fw, fh, 0, 0, size, size);
  }
}

function updateStartMenuUI() {
  const doneCount = saveData.results.filter(Boolean).length;
  const allDone = doneCount === 3;
  const unlockedCount = saveData.unlocked.filter(Boolean).length;
  startProgress.textContent = allDone ? "Daily Complete!" : `Puzzle ${currentPuzzleIndex + 1} / 3`;
  startStreak.textContent = `Streak: ${saveData.streak}`;
  startCoinsVal.textContent = `${saveData.coins}`;
  shopCoinsVal.textContent = `${saveData.coins}`;
  shopBtn.classList.toggle("can-spin", saveData.coins >= 10);
  shopBtnSub.textContent = saveData.coins >= 10 ? "Ready to Spin!" : "10 Coins / Spin";
  charsBtnSub.textContent = `${unlockedCount} / ${CHARACTERS.length} Unlocked`;
  startPlayBtn.textContent = allDone ? "View Recap" : doneCount > 0 ? "Continue" : "Play";
  if (modeChainSub) modeChainSub.textContent = `Best: ${saveData.endlessBest || 0}`;
  if (modeMomentumSub) {
    modeMomentumSub.textContent = saveData.momentumBest
      ? `Find the closest synonym! (Best: ${saveData.momentumBest}m)`
      : "Find the closest synonym!";
  }
  modeSandboxSub.textContent = getSandboxModObj(sandboxMod).label;
  if (modeTideSub) {
    const tObj = getTideModObj(tideMod);
    modeTideSub.textContent = `${tObj.label} (${tObj.time}s)`;
  }
  drawSkinToCanvas(CHARACTERS[selectedSkin] || CHARACTERS[0], charsBtnCtx, 32);
  updateSettingsBtn();
  syncDayNightUI();
}

for (const c of CHARACTERS) {
  c.idle.addEventListener("load", () => {
    updateStartMenuUI();
    if (!charsModal.classList.contains("hidden")) renderCharsModal();
  });
  c.jump.addEventListener("load", () => {
    updateStartMenuUI();
    if (!charsModal.classList.contains("hidden")) renderCharsModal();
  });
}



function drawSkinCentered(skin, targetCtx, cx, cy, size) {
  targetCtx.imageSmoothingEnabled = false;
  if (isReady(skin.idle)) {
    targetCtx.drawImage(skin.idle, cx - size / 2, cy - size / 2, size, size);
  } else if (isReady(skin.jump)) {
    const fw = skin.jump.naturalWidth / 4;
    const fh = skin.jump.naturalHeight;
    targetCtx.drawImage(skin.jump, 0, 0, fw, fh, cx - size / 2, cy - size / 2, size, size);
  }
}

const tintCache = new Map();
function getTintedSprite(skin, color) {
  const key = `${skin.name}|${color}`;
  if (tintCache.has(key)) return tintCache.get(key);
  if (!isReady(skin.idle) && !isReady(skin.jump)) return null;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const cctx = c.getContext("2d");
  drawSkinToCanvas(skin, cctx, 64);
  cctx.globalCompositeOperation = "source-in";
  cctx.fillStyle = color;
  cctx.fillRect(0, 0, 64, 64);
  tintCache.set(key, c);
  return c;
}

function drawTintedCentered(skin, color, cx, cy, size) {
  const sprite = getTintedSprite(skin, color);
  if (!sprite) return;
  wheelCtx.imageSmoothingEnabled = false;
  wheelCtx.drawImage(sprite, cx - size / 2, cy - size / 2, size, size);
}

function burstFromCenter(count, speedMul, sizeBonus, lifeScale, accent) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
    const spd = (90 + Math.random() * 170) * speedMul;
    wheelParticles.push({
      x: 170,
      y: 170,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 4 + Math.floor(Math.random() * 5) + sizeBonus,
      color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? accent : "#ffd166",
      life: (0.5 + Math.random() * 0.4) * lifeScale,
      maxLife: 0.9 * lifeScale,
    });
  }
}

function updateRevealPost(dt) {
  const before = wheelPost;
  wheelPost += dt;
  const wonChar = CHARACTERS[wheelWinnerIdx];
  const power = [1, 1.8, 3][wheelWinnerSlice.tierIdx];
  const revealAt = WHEEL_FREEZE + wheelPostHold;

  if (before < WHEEL_FREEZE && wheelPost >= WHEEL_FREEZE) {
    wheelFlash = 1;
    wheelTicker.textContent = "???";
    wheelTicker.style.color = wheelWinnerSlice.tier.accent;
    burstFromCenter(Math.round(46 * power), 0.8 + power * 0.35, Math.floor(power * 2), 0.8 + power * 0.3, wonChar.accent);
  }

  if (wheelPost >= WHEEL_FREEZE) wheelFlash = Math.max(0, wheelFlash - dt * 4);

  if (!wheelNameShown && wheelPost >= revealAt) {
    wheelNameShown = true;
    wheelFlash = 1;
    wheelTicker.textContent = `${wonChar.name}!`;
    wheelTicker.style.color = wonChar.accent;
    burstFromCenter(Math.round(24 * power), 0.7 + power * 0.25, 1, 0.8 + power * 0.2, wonChar.accent);
  }

  if (wheelNameShown) wheelRays = Math.max(0, wheelRays - dt / 0.45);

  if (wheelPost >= revealAt + 0.55) finishWheelSpin();
}

function drawRevealRays() {
  if (wheelRays <= 0.01) return;
  const count = 14;
  wheelCtx.save();
  wheelCtx.translate(170, 170);
  wheelCtx.rotate(wheelBulbTimer * 0.08);
  wheelCtx.globalAlpha = Math.min(1, wheelRays) * 0.5;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    wheelCtx.fillStyle = i % 2 === 0 ? "#ffd166" : wheelWinnerSlice.tier.accent;
    wheelCtx.beginPath();
    wheelCtx.moveTo(0, 0);
    wheelCtx.arc(0, 0, 240, a, a + ((Math.PI * 2) / count) * 0.55);
    wheelCtx.closePath();
    wheelCtx.fill();
  }
  wheelCtx.restore();
}

function drawRevealPost() {
  if (wheelPost < WHEEL_FREEZE) return;
  const cx = 170;
  const cy = 170;
  const twoPi = Math.PI * 2;
  const wonChar = CHARACTERS[wheelWinnerIdx];
  const t = wheelPost - WHEEL_FREEZE;

  const ringP = Math.min(1, t / 0.45);
  wheelCtx.save();
  wheelCtx.globalAlpha = 1 - ringP;
  wheelCtx.strokeStyle = wonChar.accent;
  wheelCtx.lineWidth = 10 * (1 - ringP) + 1;
  wheelCtx.beginPath();
  wheelCtx.arc(cx, cy, 20 + ringP * 140, 0, twoPi);
  wheelCtx.stroke();
  wheelCtx.restore();

  const popP = Math.min(1, t / 0.25);
  if (t < wheelPostHold) {
    const size = 124 * easeOutBack(popP) * (1 + Math.sin(t * 9) * 0.02);
    wheelCtx.save();
    wheelCtx.globalAlpha = 0.22;
    wheelCtx.fillStyle = "#fff3d6";
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, 66 * Math.min(1, popP * 1.2), 0, twoPi);
    wheelCtx.fill();
    wheelCtx.restore();
    drawTintedCentered(wonChar, "#000000", cx, cy, size);
  } else {
    const rt = t - wheelPostHold;
    const size = 124 * (1 + Math.max(0, 1 - rt / 0.25) * 0.2);
    wheelCtx.save();
    wheelCtx.globalAlpha = 0.25 * Math.min(1, rt / 0.2);
    wheelCtx.fillStyle = wonChar.color;
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, 66, 0, twoPi);
    wheelCtx.fill();
    wheelCtx.restore();
    if (rt < 0.1) drawTintedCentered(wonChar, "#ffffff", cx, cy, size);
    else drawSkinCentered(wonChar, wheelCtx, cx, cy, size);
  }
}

function drawWheelFlash() {
  if (wheelFlash <= 0.01) return;
  const g = wheelCtx.createRadialGradient(170, 170, 0, 170, 170, 175);
  g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, wheelFlash)})`);
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  wheelCtx.fillStyle = g;
  wheelCtx.fillRect(0, 0, 340, 340);
}

function getCharsGridCols(count) {
  if (count <= 1) return 1;
  if (count % 3 === 0) return Math.max(3, count / 3);
  if (count % 2 === 0 && count / 2 <= 7) return Math.max(2, count / 2);
  return Math.max(3, Math.ceil(count / 3));
}

function renderCharsModal() {
  const cols = getCharsGridCols(CHARACTERS.length);
  charsModal.style.setProperty("--chars-cols", String(cols));
  charsGrid.replaceChildren();
  const rarityOrder = { Common: 0, Rare: 1, Epic: 2 };
  const displayOrder = CHARACTERS.map((_, i) => i).sort(
    (a, b) => rarityOrder[CHARACTERS[a].rarity] - rarityOrder[CHARACTERS[b].rarity] || a - b
  );
  for (const i of displayOrder) {
    const skin = CHARACTERS[i];
    const unlocked = Boolean(saveData.unlocked[i]);
    const equipped = selectedSkin === i;
    const card = document.createElement("div");
    card.className = equipped ? "char-card equipped" : "char-card";

    const preview = document.createElement("canvas");
    preview.width = 64;
    preview.height = 64;
    preview.className = "char-card-canvas";
    const previewCtx = preview.getContext("2d");
    previewCtx.imageSmoothingEnabled = false;
    if (unlocked) {
      drawSkinToCanvas(skin, previewCtx, 64);
    } else {
      previewCtx.fillStyle = "rgba(255, 243, 214, 0.14)";
      previewCtx.beginPath();
      previewCtx.arc(32, 32, 30, 0, Math.PI * 2);
      previewCtx.fill();
      const shadow = getTintedSprite(skin, "#000000");
      if (shadow) previewCtx.drawImage(shadow, 0, 0, 64, 64);
    }
    card.appendChild(preview);

    const nameEl = document.createElement("div");
    nameEl.className = "char-card-name";
    nameEl.textContent = unlocked ? skin.name : "???";
    card.appendChild(nameEl);

    const rarityEl = document.createElement("div");
    rarityEl.className = `char-rarity ${skin.rarityClass}`;
    rarityEl.textContent = skin.rarity.toUpperCase();
    card.appendChild(rarityEl);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = equipped ? "char-action-btn is-equipped" : "char-action-btn";
    if (equipped) {
      btn.textContent = "EQUIPPED";
      btn.disabled = true;
    } else if (unlocked) {
      btn.textContent = "EQUIP";
      btn.addEventListener("click", () => {
        selectedSkin = i;
        saveData.skin = i;
        persistSaveData();
        updateStartMenuUI();
        renderCharsModal();
        if (tutorialActive && tutorialStep === "equip_char") {
          setTutorialStep("close_chars");
        }
      });
    } else {
      btn.textContent = "LOCKED (SHOP)";
      btn.disabled = true;
    }
    card.appendChild(btn);
    charsGrid.appendChild(card);
  }
}

const WHEEL_TIERS = [
  { rarity: "Common", odds: 70, color: "#2b7bb9", accent: "#8ecae6" },
  { rarity: "Rare", odds: 20, color: "#7e22ce", accent: "#c084fc" },
  { rarity: "Epic", odds: 10, color: "#ea580c", accent: "#ffd166" },
];

const WHEEL_LAYOUT = [0, 1, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 0];

const WHEEL_SLICES = (() => {
  const span = (Math.PI * 2) / WHEEL_LAYOUT.length;
  return WHEEL_LAYOUT.map((tierIdx, idx) => ({
    idx,
    start: idx * span,
    end: (idx + 1) * span,
    mid: idx * span + span / 2,
    tier: WHEEL_TIERS[tierIdx],
    tierIdx,
  }));
})();

let wheelAngle = -Math.PI / 2 - WHEEL_SLICES[0].mid;
let wheelSpinning = false;
let wheelSpinT = 0;
let wheelSpinDur = 4.5;
let wheelStartAngle = wheelAngle;
let wheelTargetAngle = wheelAngle;
const DUPE_COIN_REFUND = { Common: 3, Rare: 5, Epic: 7 };
let wheelWinnerIdx = 0;
let wheelWinnerSlice = WHEEL_SLICES[0];
let wheelWinnerWasUnlocked = false;
let wheelDupeRefund = 0;
let wheelRevealActive = false;
let wheelRevealT = 0;
let wheelRevealDur = 2.1;
let wheelRevealBurstDone = false;
let wheelPointerKick = 0;
let wheelLastPin = 0;
let wheelParticles = [];
let wheelBulbTimer = 0;
let wheelPostActive = false;
let wheelPost = 0;
let wheelPostHold = 0.9;
let wheelFlash = 0;
let wheelRays = 0;
let wheelNameShown = false;
const WHEEL_FREEZE = 0.12;

function getSliceAtAngle(angle) {
  const twoPi = Math.PI * 2;
  const local = (((-Math.PI / 2 - angle) % twoPi) + twoPi) % twoPi;
  for (const s of WHEEL_SLICES) {
    if (local >= s.start && local < s.end) return s;
  }
  return WHEEL_SLICES[0];
}

function spawnWheelSparks(count, speedScale, colorOverride) {
  const cx = 170;
  const cy = 170;
  const radius = 124;
  const palette = colorOverride ? [colorOverride, "#ffd166", "#ffffff"] : ["#ffd166", "#8ecae6", "#c084fc", "#fb923c", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = (55 + Math.random() * 140) * speedScale;
    wheelParticles.push({
      x: cx + Math.cos(a) * radius,
      y: cy + Math.sin(a) * radius,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 3 + Math.floor(Math.random() * 5),
      color: palette[i % palette.length],
      life: 0.4 + Math.random() * 0.45,
      maxLife: 0.85,
    });
  }
}

function startWheelReveal() {
  wheelSpinning = false;
  wheelRevealActive = true;
  wheelRevealT = 0;
  wheelRevealBurstDone = false;
  wheelTicker.textContent = `${wheelWinnerSlice.tier.rarity}!`;
  wheelTicker.style.color = wheelWinnerSlice.tier.accent;
  spawnWheelSparks(18, 1.1, wheelWinnerSlice.tier.accent);
}

function finishWheelSpin() {
  wheelRevealActive = false;
  wheelPostActive = false;
  wheelPost = 0;
  wheelFlash = 0;
  wheelRays = 0;
  wheelNameShown = false;
  const wonChar = CHARACTERS[wheelWinnerIdx];
  wheelTicker.textContent = `${wonChar.name} (${wonChar.rarity})!`;
  drawSkinToCanvas(wonChar, wheelWinCtx, 72);
  wheelWinRarity.className = wonChar.rarityClass;
  wheelWinRarity.textContent = wonChar.rarity.toUpperCase();
  wheelWinName.textContent = wonChar.name;
  wheelWinStatus.textContent = wheelWinnerWasUnlocked
    ? `Already Unlocked! +${wheelDupeRefund} Coins`
    : "NEW UNLOCK!";
  updateStartMenuUI();
  wheelResult.classList.remove("hidden");
  spinBtn.disabled = saveData.coins < 10;
  if (tutorialActive && tutorialStep === "spinning") {
    setTutorialStep("wheel_ok");
  }
}

function updateWheel(dt) {
  wheelBulbTimer += dt * (wheelSpinning || wheelRevealActive ? 14 : 3.5);
  if (wheelPointerKick > 0) {
    wheelPointerKick = Math.max(0, wheelPointerKick - dt * 10);
  }

  if (wheelSpinning) {
    const prevAngle = wheelAngle;
    wheelSpinT = Math.min(1, wheelSpinT + dt / wheelSpinDur);
    const eased = 1 - Math.pow(1 - wheelSpinT, 4);
    wheelAngle = wheelStartAngle + (wheelTargetAngle - wheelStartAngle) * eased;
    const speedNorm = Math.max(0, (wheelAngle - prevAngle) / Math.max(0.001, dt) / 20);

    const twoPi = Math.PI * 2;
    const pinNow = Math.floor((wheelAngle / twoPi) * WHEEL_SLICES.length);
    if (pinNow !== wheelLastPin) {
      wheelLastPin = pinNow;
      wheelPointerKick = 1;
      spawnWheelSparks(3, 0.7 + speedNorm * 0.6);
    } else if (Math.random() < 0.45 + speedNorm * 0.4) {
      spawnWheelSparks(2, 0.6 + speedNorm * 0.5);
    }

    const curSlice = getSliceAtAngle(wheelAngle);
    wheelTicker.textContent = `${curSlice.tier.rarity}...`;
    wheelTicker.style.color = curSlice.tier.accent;

    if (wheelSpinT >= 1) {
      startWheelReveal();
    }
  } else if (wheelRevealActive) {
    if (wheelPostActive) {
      updateRevealPost(dt);
    } else {
      wheelRevealT = Math.min(0.72, wheelRevealT + dt / wheelRevealDur);
      wheelRays = Math.max(wheelRays, Math.min(1, (wheelRevealT - 0.55) / 0.17));
      if (wheelRevealT >= 0.72) {
        wheelPostActive = true;
        wheelPost = 0;
        wheelNameShown = false;
        wheelRevealBurstDone = true;
        wheelPostHold = [0.6, 0.9, 1.3][wheelWinnerSlice.tierIdx];
      }
    }
    if (wheelRevealT >= 0.35 && wheelRevealT < 0.72) {
      if (Math.random() < 0.55) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 110;
        wheelParticles.push({
          x: 170 + (Math.random() - 0.5) * 40,
          y: 170 + (Math.random() - 0.5) * 40,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 3 + Math.floor(Math.random() * 4),
          color: Math.random() < 0.6 ? wheelWinnerSlice.tier.accent : "#ffffff",
          life: 0.35 + Math.random() * 0.3,
          maxLife: 0.65,
        });
      }
    } else if (wheelRevealT >= 0.72 && !wheelRevealBurstDone) {
      wheelRevealBurstDone = true;
      const wonChar = CHARACTERS[wheelWinnerIdx];
      wheelTicker.textContent = `${wonChar.name}!`;
      wheelTicker.style.color = wonChar.accent;
      const power = [1, 1.8, 3][wheelWinnerSlice.tierIdx];
      const count = Math.round(46 * power);
      const lifeScale = 0.8 + power * 0.3;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const spd = (90 + Math.random() * 170) * (0.8 + power * 0.35);
        wheelParticles.push({
          x: 170,
          y: 170,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 4 + Math.floor(Math.random() * 5) + Math.floor(power * 2),
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? wonChar.accent : "#ffd166",
          life: (0.5 + Math.random() * 0.4) * lifeScale,
          maxLife: 0.9 * lifeScale,
        });
      }
    }

    if (wheelRevealT >= 1) {
      finishWheelSpin();
    }
  }

  for (let i = wheelParticles.length - 1; i >= 0; i--) {
    const p = wheelParticles[i];
    const pdt = wheelPostActive && wheelPost < WHEEL_FREEZE ? 0 : dt;
    p.x += p.vx * pdt;
    p.y += p.vy * pdt;
    p.life -= pdt;
    if (p.life <= 0) wheelParticles.splice(i, 1);
  }

  drawWheel();
}

function drawWheel() {
  const w = 340;
  const h = 340;
  const cx = w / 2;
  const cy = h / 2;
  const outerR = 128;
  const innerR = 112;
  const scale = wheelCanvas.width / w;

  wheelCtx.setTransform(1, 0, 0, 1, 0, 0);
  wheelCtx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);
  wheelCtx.setTransform(scale, 0, 0, scale, 0, 0);
  wheelCtx.imageSmoothingEnabled = false;

  wheelCtx.save();
  wheelCtx.translate(cx, cy);
  wheelCtx.rotate(wheelBulbTimer * 0.12);
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a = (Math.PI * 2 * i) / rayCount;
    wheelCtx.fillStyle = wheelSpinning || wheelRevealActive
      ? i % 2 === 0 ? "rgba(255, 209, 102, 0.22)" : "rgba(142, 202, 230, 0.16)"
      : "rgba(142, 202, 230, 0.08)";
    wheelCtx.beginPath();
    wheelCtx.moveTo(0, 0);
    wheelCtx.arc(0, 0, 162, a, a + Math.PI / rayCount);
    wheelCtx.closePath();
    wheelCtx.fill();
  }
  wheelCtx.restore();

  const dimP = wheelRevealActive ? Math.min(1, wheelRevealT / 0.35) : 0;
  const wheelAlpha = 1 - dimP * 0.72;
  const wheelShrink = 1 - dimP * 0.1;

  wheelCtx.save();
  wheelCtx.globalAlpha = wheelAlpha;
  wheelCtx.translate(cx, cy);
  wheelCtx.scale(wheelShrink, wheelShrink);
  wheelCtx.translate(-cx, -cy);

  const scaleBounce = wheelSpinning ? 1 + Math.sin(wheelSpinT * Math.PI * 20) * 0.015 * (1 - wheelSpinT) : 1;
  wheelCtx.save();
  wheelCtx.translate(cx, cy);
  wheelCtx.scale(scaleBounce, scaleBounce);
  wheelCtx.rotate(wheelAngle);

  for (const s of WHEEL_SLICES) {
    if (wheelRevealActive && s === wheelWinnerSlice) continue;
    wheelCtx.fillStyle = s.tier.color;
    wheelCtx.strokeStyle = "#090d12";
    wheelCtx.lineWidth = 4;
    wheelCtx.beginPath();
    wheelCtx.moveTo(0, 0);
    wheelCtx.arc(0, 0, innerR, s.start, s.end);
    wheelCtx.closePath();
    wheelCtx.fill();
    wheelCtx.stroke();
  }

  wheelCtx.fillStyle = "#142433";
  wheelCtx.strokeStyle = "#090d12";
  wheelCtx.lineWidth = 4;
  wheelCtx.beginPath();
  wheelCtx.arc(0, 0, 22, 0, Math.PI * 2);
  wheelCtx.fill();
  wheelCtx.stroke();

  wheelCtx.fillStyle = "#ffd166";
  wheelCtx.beginPath();
  wheelCtx.arc(0, 0, 10, 0, Math.PI * 2);
  wheelCtx.fill();
  wheelCtx.restore();

  wheelCtx.strokeStyle = "#090d12";
  wheelCtx.lineWidth = 18;
  wheelCtx.beginPath();
  wheelCtx.arc(cx, cy, (outerR + innerR) / 2, 0, Math.PI * 2);
  wheelCtx.stroke();

  const bulbCount = 24;
  for (let b = 0; b < bulbCount; b++) {
    const ba = (Math.PI * 2 * b) / bulbCount;
    const bx = cx + Math.cos(ba) * ((outerR + innerR) / 2);
    const by = cy + Math.sin(ba) * ((outerR + innerR) / 2);
    const lit = Math.floor(wheelBulbTimer + b) % 2 === 0;
    const bSize = lit ? 8 : 6;
    wheelCtx.fillStyle = lit ? "#ffd166" : wheelSpinning || wheelRevealActive ? "#8ecae6" : "#334155";
    wheelCtx.fillRect(Math.round(bx - bSize / 2), Math.round(by - bSize / 2), bSize, bSize);
  }

  wheelCtx.save();
  wheelCtx.translate(cx, cy - outerR + 4);
  wheelCtx.rotate(-wheelPointerKick * 0.35);
  wheelCtx.fillStyle = "#ffd166";
  wheelCtx.strokeStyle = "#090d12";
  wheelCtx.lineWidth = 3;
  wheelCtx.beginPath();
  wheelCtx.moveTo(-14, -14);
  wheelCtx.lineTo(14, -14);
  wheelCtx.lineTo(0, 18);
  wheelCtx.closePath();
  wheelCtx.fill();
  wheelCtx.stroke();
  wheelCtx.restore();
  wheelCtx.restore();

  drawRevealRays();

  if (wheelRevealActive && (!wheelPostActive || wheelPost < WHEEL_FREEZE)) {
    const t = wheelRevealT;
    const s = wheelWinnerSlice;
    const twoPi = Math.PI * 2;
    const targetBaseRot = -Math.PI / 2 - s.mid;
    let rotDiff = ((targetBaseRot - wheelAngle) % twoPi + twoPi) % twoPi;
    if (rotDiff > Math.PI) rotDiff -= twoPi;

    const detachP = Math.min(1, t / 0.35);
    const detachEase = easeOutBack(detachP);
    const shakeP = t < 0.35 ? 0 : Math.min(1, (t - 0.35) / 0.37);

    if (t < 0.84) {
      const burstP = t >= 0.72 ? (t - 0.72) / 0.12 : 0;
      const sliceRot = wheelAngle + rotDiff * detachP;
      const midAngle = sliceRot + s.mid;
      const pulse = t >= 0.35 && t < 0.72 ? 1 + Math.sin(t * 45) * 0.04 * shakeP + shakeP * 0.1 : 1;
      const sliceScale = (1 + 1.3 * detachEase) * pulse * (1 + burstP * 0.35);
      const tipX = cx - Math.cos(midAngle) * innerR * 0.55 * sliceScale * detachP;
      const tipY = cy - Math.sin(midAngle) * innerR * 0.55 * sliceScale * detachP;
      const shakeAmp = t >= 0.35 && t < 0.72 ? 2 + shakeP * 9 : 0;
      const shakeX = Math.sin(t * 190) * shakeAmp;
      const shakeY = Math.cos(t * 230) * shakeAmp * 0.8;
      const shakeRot = t >= 0.35 && t < 0.72 ? Math.sin(t * 160) * (0.03 + shakeP * 0.08) : 0;

      if (t >= 0.35 && t < 0.72) {
        wheelCtx.save();
        wheelCtx.globalAlpha = 0.28 + shakeP * 0.35;
        wheelCtx.strokeStyle = s.tier.accent;
        wheelCtx.lineWidth = 4 + shakeP * 4;
        wheelCtx.beginPath();
        wheelCtx.arc(cx, cy, 70 + Math.sin(t * 30) * 8 + shakeP * 20, 0, twoPi);
        wheelCtx.stroke();
        wheelCtx.restore();
      }

      wheelCtx.save();
      wheelCtx.globalAlpha = 1 - burstP;
      wheelCtx.translate(tipX + shakeX, tipY + shakeY);
      wheelCtx.rotate(sliceRot + shakeRot);
      wheelCtx.scale(sliceScale, sliceScale);

      wheelCtx.fillStyle = s.tier.color;
      wheelCtx.strokeStyle = shakeP > 0 ? s.tier.accent : "#090d12";
      wheelCtx.lineWidth = 4 / sliceScale;
      wheelCtx.beginPath();
      wheelCtx.moveTo(0, 0);
      wheelCtx.arc(0, 0, innerR, s.start, s.end);
      wheelCtx.closePath();
      wheelCtx.fill();
      wheelCtx.stroke();

      if (shakeP > 0) {
        wheelCtx.fillStyle = `rgba(255, 255, 255, ${Math.pow(shakeP, 2) * 0.75})`;
        wheelCtx.beginPath();
        wheelCtx.moveTo(0, 0);
        wheelCtx.arc(0, 0, innerR, s.start, s.end);
        wheelCtx.closePath();
        wheelCtx.fill();
      }
      wheelCtx.restore();
    }

    if (t >= 0.72) {
      const wonChar = CHARACTERS[wheelWinnerIdx];
      const ringP = Math.min(1, (t - 0.72) / 0.28);
      wheelCtx.save();
      wheelCtx.globalAlpha = 1 - ringP;
      wheelCtx.strokeStyle = wonChar.accent;
      wheelCtx.lineWidth = 8 * (1 - ringP);
      wheelCtx.beginPath();
      wheelCtx.arc(cx, cy, 24 + ringP * 124, 0, twoPi);
      wheelCtx.stroke();
      wheelCtx.restore();

      const charP = Math.min(1, (t - 0.72) / 0.24);
      const charScale = easeOutBack(charP);
      const charSize = 124 * charScale;
      wheelCtx.save();
      wheelCtx.fillStyle = wonChar.color;
      wheelCtx.globalAlpha = 0.25 * Math.min(1, charP * 2);
      wheelCtx.beginPath();
      wheelCtx.arc(cx, cy, 66 * charScale, 0, twoPi);
      wheelCtx.fill();
      wheelCtx.restore();

      drawSkinCentered(wonChar, wheelCtx, cx, cy, charSize);
    }
  }

  if (wheelPostActive) drawRevealPost();

  for (let i = 0; i < wheelParticles.length; i++) {
    const p = wheelParticles[i];
    wheelCtx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    wheelCtx.fillStyle = p.color;
    wheelCtx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  wheelCtx.globalAlpha = 1;
  drawWheelFlash();
}

function startWheelSpin() {
  if (wheelSpinning || wheelRevealActive || saveData.coins < 10) return;
  saveData.coins -= 10;
  persistSaveData();
  updateStartMenuUI();
  wheelResult.classList.add("hidden");
  spinBtn.disabled = true;

  const roll = Math.random() * 100;
  const tierIdx = roll < 70 ? 0 : roll < 90 ? 1 : 2;
  const tierSlices = WHEEL_SLICES.filter((s) => s.tierIdx === tierIdx);
  const slice = tierSlices[Math.floor(Math.random() * tierSlices.length)];
  let pool = [];
  for (let i = 0; i < CHARACTERS.length; i++) {
    if (CHARACTERS[i].rarity === slice.tier.rarity) pool.push(i);
  }
  const newPool = pool.filter((i) => !saveData.unlocked[i]);
  if (newPool.length > 0) pool = newPool;
  if (tutorialActive) {
    setTutorialStep("spinning");
  }
  wheelWinnerSlice = slice;
  wheelWinnerIdx = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : 0;
  wheelWinnerWasUnlocked = Boolean(saveData.unlocked[wheelWinnerIdx]);
  wheelDupeRefund = wheelWinnerWasUnlocked
    ? DUPE_COIN_REFUND[CHARACTERS[wheelWinnerIdx].rarity] || 0
    : 0;
  saveData.unlocked[wheelWinnerIdx] = true;
  if (wheelDupeRefund > 0) saveData.coins += wheelDupeRefund;
  persistSaveData();
  wheelRevealActive = false;
  wheelRevealT = 0;
  wheelRevealBurstDone = false;

  const pad = Math.min(0.08, (slice.end - slice.start) * 0.15);
  const targetLocal = slice.start + pad + Math.random() * (slice.end - slice.start - pad * 2);
  const twoPi = Math.PI * 2;
  const baseTarget = (((-Math.PI / 2 - targetLocal) % twoPi) + twoPi) % twoPi;
  const currentMod = ((wheelAngle % twoPi) + twoPi) % twoPi;
  let delta = baseTarget - currentMod;
  if (delta < 0) delta += twoPi;

  wheelStartAngle = wheelAngle;
  wheelTargetAngle = wheelAngle + twoPi * 7 + delta;
  wheelSpinT = 0;
  wheelSpinning = true;
  wheelLastPin = Math.floor((wheelAngle / twoPi) * WHEEL_SLICES.length);
  spawnWheelSparks(24, 1.2);
}

function openShopModal() {
  wheelRevealActive = false;
  wheelRevealT = 0;
  wheelResult.classList.add("hidden");
  wheelTicker.style.color = "#8ecae6";
  wheelTicker.textContent = saveData.coins >= 10 ? "Ready to spin!" : "Finish all 3 dailies for +10 coins!";
  spinBtn.disabled = wheelSpinning || wheelRevealActive || saveData.coins < 10;
  shopModal.classList.remove("hidden");
  syncStartMusic();
  drawWheel();
}

function closeShopModal() {
  if (wheelSpinning || wheelRevealActive) return;
  shopModal.classList.add("hidden");
  syncStartMusic();
}

shopBtn.addEventListener("click", () => {
  if (tutorialActive && tutorialStep !== "open_shop") return;
  openShopModal();
  if (tutorialActive && tutorialStep === "open_shop") {
    setTutorialStep("spin_wheel");
  }
});
shopClose.addEventListener("click", () => {
  if (tutorialActive && tutorialStep !== "close_shop") return;
  closeShopModal();
  if (tutorialActive && tutorialStep === "close_shop") {
    setTutorialStep("open_chars");
  }
});
shopModal.addEventListener("click", (e) => {
  if (tutorialActive) return;
  if (e.target === shopModal) closeShopModal();
});
spinBtn.addEventListener("click", () => {
  if (tutorialActive && tutorialStep !== "spin_wheel") return;
  startWheelSpin();
});
wheelWinOk.addEventListener("click", () => {
  if (tutorialActive && tutorialStep !== "wheel_ok") return;
  wheelResult.classList.add("hidden");
  spinBtn.disabled = saveData.coins < 10;
  if (tutorialActive && tutorialStep === "wheel_ok") {
    setTutorialStep("close_shop");
  }
});

charsBtn.addEventListener("click", () => {
  if (tutorialActive && tutorialStep !== "open_chars") return;
  renderCharsModal();
  charsModal.classList.remove("hidden");
  syncStartMusic();
  if (tutorialActive && tutorialStep === "open_chars") {
    const canEquip = CHARACTERS.some((_, idx) => saveData.unlocked[idx] && idx !== selectedSkin);
    setTutorialStep(canEquip ? "equip_char" : "close_chars");
  }
});
charsClose.addEventListener("click", () => {
  if (tutorialActive && tutorialStep !== "close_chars") return;
  charsModal.classList.add("hidden");
  syncStartMusic();
  if (tutorialActive && tutorialStep === "close_chars") {
    setTutorialStep("finish");
  }
});
charsModal.addEventListener("click", (e) => {
  if (tutorialActive) return;
  if (e.target === charsModal) {
    charsModal.classList.add("hidden");
    syncStartMusic();
  }
});

recapMenu.addEventListener("click", goToMenu);

function showCompletedDailyScreen() {
  const res3 = saveData.results[2];
  currentPuzzleIndex = 2;
  daily = dailyPuzzles[2];
  midIslandX = null;
  midReached = false;
  midJackpot = false;
  endIslandX = Math.max(FIRST_ROCK_X + ROCK_SPACING * 1.5, Math.ceil(canvas.width * 1.18) - ISLAND_W);
  rocks.length = 0;
  state = "won";
  winLanded = true;
  winAnimTimer = 0.5;
  winStarPopped = [false, false, false];
  winParticles = [];
  winBgParticles = [];
  winNinjaPoofed = false;
  winSmokeTimer = 0;
  winEffectTimer = 0;
  winNextShotTime = 0.32;
  winRecoil = 0;
  wonUnderParThisRun = false;
  dailyPayoutThisRun = 0;
  afkSeconds = 0;
  jackpotPending = false;
  jackpotActive = false;
  jackpotTimer = 0;
  jackpotLandNotice = false;
  goalJackpot = false;
  jackpotCoinAnim.active = false;
  updateSkipBtn();
  hops = res3.hops;
  elapsedSeconds = res3.time;
  jeff.x = endIslandX + 28;
  jeff.y = -127;
  jeff.jumping = false;
  input.style.display = "none";
  linkBtn.style.display = "none";
  hintWrap.style.display = "none";
  if (gameMenuBtn) gameMenuBtn.style.display = "none";
  updateSettingsBtn();
  const totalW = endIslandX + ISLAND_W;
  zoom = canvas.width / totalW;
  targetZoom = zoom;
  camX = totalW / 2;
  targetCamX = camX;
  camY = -45;
  targetCamY = camY;
}

function renderSandboxModal() {
  endlessGrid.replaceChildren();
  for (const mod of SANDBOX_MODS) {
    const btn = document.createElement("button");
    btn.type = "button";
    const classes = ["endless-mod-card"];
    if (mod.id === sandboxMod) classes.push("active");
    if (mod.id === "random") classes.push("wide");
    btn.className = classes.join(" ");

    const nameEl = document.createElement("div");
    nameEl.className = "endless-mod-name";
    nameEl.textContent = mod.label;
    btn.appendChild(nameEl);

    const descEl = document.createElement("div");
    descEl.className = "endless-mod-desc";
    descEl.textContent = mod.desc;
    btn.appendChild(descEl);

    btn.addEventListener("click", () => {
      sandboxMod = mod.id;
      saveData.sandboxMod = sandboxMod;
      persistSaveData();
      updateStartMenuUI();
      renderSandboxModal();
    });
    endlessGrid.appendChild(btn);
  }
}

function closeModeDropup() {
  modeDropup.classList.add("hidden");
  startModeToggle.textContent = "▲";
}

startModeToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (tutorialActive) {
    if (tutorialStep !== "finish") return;
    tutorialActive = false;
    setTutorialStep(null);
  }
  const isHidden = modeDropup.classList.toggle("hidden");
  startModeToggle.textContent = isHidden ? "▲" : "▼";
});

document.addEventListener("click", (e) => {
  if (!modeDropup.contains(e.target) && e.target !== startModeToggle) {
    closeModeDropup();
  }
});

if (modeChainBtn) {
  modeChainBtn.addEventListener("click", () => {
    closeModeDropup();
    startMenu.classList.add("hidden");
    syncStartMusic();
    startEndlessRound();
  });
}

if (modeBoomerangBtn) {
  modeBoomerangBtn.addEventListener("click", () => {
    closeModeDropup();
    startMenu.classList.add("hidden");
    syncStartMusic();
    startBoomerangRound();
  });
}

if (modeMomentumBtn) {
  modeMomentumBtn.addEventListener("click", () => {
    closeModeDropup();
    startMenu.classList.add("hidden");
    syncStartMusic();
    startMomentumRound();
  });
}

function renderTideModal() {
  if (!tideGrid) return;
  tideGrid.replaceChildren();
  for (const mod of TIDE_MODS) {
    const btn = document.createElement("button");
    btn.type = "button";
    const classes = ["endless-mod-card"];
    if (mod.id === tideMod) classes.push("active");
    if (mod.id === "fog") classes.push("wide");
    btn.className = classes.join(" ");

    const nameEl = document.createElement("div");
    nameEl.className = "endless-mod-name";
    nameEl.textContent = mod.label;
    btn.appendChild(nameEl);

    const descEl = document.createElement("div");
    descEl.className = "endless-mod-desc";
    descEl.textContent = mod.desc;
    btn.appendChild(descEl);

    btn.addEventListener("click", () => {
      tideMod = mod.id;
      saveData.tideMod = tideMod;
      persistSaveData();
      updateStartMenuUI();
      renderTideModal();
    });
    tideGrid.appendChild(btn);
  }
}

if (modeTideBtn) {
  modeTideBtn.addEventListener("click", () => {
    closeModeDropup();
    renderTideModal();
    tideModal.classList.remove("hidden");
    syncStartMusic();
  });
}

if (tidePlayBtn) {
  tidePlayBtn.addEventListener("click", () => {
    tideModal.classList.add("hidden");
    startMenu.classList.add("hidden");
    syncStartMusic();
    risingTidesRound = 1;
    risingTidesSolved = 0;
    startRisingTidesRound();
  });
}

if (tideClose) {
  tideClose.addEventListener("click", () => {
    tideModal.classList.add("hidden");
    syncStartMusic();
  });
}

if (tideModal) {
  tideModal.addEventListener("click", (e) => {
    if (e.target === tideModal) {
      tideModal.classList.add("hidden");
      syncStartMusic();
    }
  });
}

function maybeShowLuckyModal() {
  const info = getLuckyWeekendInfo();
  if (!info.active || !luckyModal) return;
  if (luckyTitle) luckyTitle.textContent = `Lucky ${info.dateLabel}!`;
  if (luckyText) {
    luckyText.textContent = `Jackpot odds have increased for another ${info.daysLeft} ${info.daysLeft === 1 ? "day(s)" : "days"}!`;
  }
  luckyModal.classList.remove("hidden");
}

if (luckyOkBtn) {
  luckyOkBtn.addEventListener("click", () => {
    luckyModal.classList.add("hidden");
    syncStartMusic();
  });
}

if (luckyModal) {
  luckyModal.addEventListener("click", (e) => {
    if (e.target === luckyModal) {
      luckyModal.classList.add("hidden");
      syncStartMusic();
    }
  });
}

modeSandboxBtn.addEventListener("click", () => {
  closeModeDropup();
  renderSandboxModal();
  endlessModal.classList.remove("hidden");
  syncStartMusic();
});

endlessPlayBtn.addEventListener("click", () => {
  endlessModal.classList.add("hidden");
  startMenu.classList.add("hidden");
  syncStartMusic();
  startSandboxRound();
});

endlessClose.addEventListener("click", () => {
  endlessModal.classList.add("hidden");
  syncStartMusic();
});
endlessModal.addEventListener("click", (e) => {
  if (e.target === endlessModal) {
    endlessModal.classList.add("hidden");
    syncStartMusic();
  }
});

const TUTORIAL_PUZZLE = {
  start: "ocean",
  end: "emerald",
  par: 4,
  route: ["ocean", "sea", "land", "mineral", "emerald"],
};
const TUTORIAL_PAIRS = new Set([
  "ocean|sea",
  "land|sea",
  "land|mineral",
  "emerald|mineral",
]);
const TUTORIAL_STEPS = {
  hud_goal: {
    mode: "tap",
    text: "Welcome to Hopstone! Your goal is to link words across the stones to reach the target word: emerald.",
    hint: "Tap anywhere to continue",
  },
  start_island: {
    mode: "tap",
    text: "You start on ocean. Each word you type must connect directly to your last word! Type a word linked to ocean to hop forward.",
    hint: "Tap anywhere to continue",
  },
  try_water: {
    mode: "input",
    expected: "water",
    text: "Let's test this out, type water and press Link!",
    hint: "Type: water",
  },
  explain_banned: {
    mode: "tap",
    text: "water is a banned word! Broad words like water, time, and life are blocked so every puzzle takes real thinking.",
    hint: "Tap anywhere to continue",
  },
  try_sea: {
    mode: "input",
    expected: "sea",
    text: "Now let's make a real hop! Type sea and press Link.",
    hint: "Type: sea",
  },
  try_land: {
    mode: "input",
    expected: "land",
    text: "Nice! Always connect to your last word (sea). Let's pivot toward solid ground: type land and press Link.",
    hint: "Type: land",
  },
  try_mineral: {
    mode: "input",
    expected: "mineral",
    text: "Remember, link from your last word (land). One more guide hop: type mineral and press Link.",
    hint: "Type: mineral",
  },
  free_play: {
    mode: "tap",
    text: "Okay! Connect to your last word (mineral) to reach emerald in 1 hop! Good luck!",
    hint: "Tap anywhere to finish the puzzle",
  },
  win_continue: {
    mode: "click",
    text: "You crossed and earned 10 Coins! Tap Continue to visit the Shop.",
    hint: "Tap Continue",
  },
  open_shop: {
    mode: "click",
    text: "Tap SHOP to spend your 10 Coins on the Lucky Wheel!",
    hint: "Tap SHOP",
  },
  spin_wheel: {
    mode: "click",
    text: "Tap SPIN to unlock a character!",
    hint: "Tap SPIN",
  },
  wheel_ok: {
    mode: "click",
    text: "Awesome! Tap AWESOME! to collect your character.",
    hint: "Tap AWESOME!",
  },
  close_shop: {
    mode: "click",
    text: "Now tap X to close the Shop and equip them!",
    hint: "Tap X",
  },
  open_chars: {
    mode: "click",
    text: "Tap CHARACTERS to open your roster.",
    hint: "Tap CHARACTERS",
  },
  equip_char: {
    mode: "click",
    text: "Tap EQUIP on your newly unlocked character!",
    hint: "Tap EQUIP",
  },
  close_chars: {
    mode: "click",
    text: "Looking good! Tap X to return to the menu.",
    hint: "Tap X",
  },
  finish: {
    mode: "tap",
    text: "That's the end of the tutorial! Click Play or press ▲ to play!",
    hint: "Tap anywhere to finish",
  },
};

let tutorialActive = false;
let tutorialStep = null;
let tutorialWaitJump = null;

function padRect(r, pad) {
  return {
    left: Math.max(4, r.left - pad),
    top: Math.max(4, r.top - pad),
    width: Math.min(window.innerWidth - 8, r.width + pad * 2),
    height: Math.min(window.innerHeight - 8, r.height + pad * 2),
  };
}

function getTutorialTargetRect(step) {
  if (step === "hud_goal" || step === "free_play") {
    return { left: 10, top: 6, width: Math.min(250, canvas.width - 20), height: 74 };
  }
  if (step === "start_island") {
    const wx = START_ISLAND_X + 4;
    const wy = ISLAND_Y - 26;
    const ww = ISLAND_W - 8;
    const wh = ISLAND_H + 26;
    const sx = canvas.width / 2 + (wx - camX) * zoom;
    const sy = canvas.height / 2 + (wy - camY) * zoom;
    return padRect({ left: sx, top: sy, width: ww * zoom, height: wh * zoom }, 4);
  }
  if (step === "try_water" || step === "try_sea" || step === "try_land" || step === "try_mineral") {
    return padRect(inputBar.getBoundingClientRect(), 6);
  }
  if (step === "win_continue" && replayBtnRect) {
    const cr = canvas.getBoundingClientRect();
    return padRect({
      left: cr.left + replayBtnRect.x,
      top: cr.top + replayBtnRect.y,
      width: replayBtnRect.w,
      height: replayBtnRect.h,
    }, 6);
  }
  if (step === "open_shop") return padRect(shopBtn.getBoundingClientRect(), 6);
  if (step === "spin_wheel") return padRect(spinBtn.getBoundingClientRect(), 6);
  if (step === "wheel_ok") return padRect(wheelWinOk.getBoundingClientRect(), 6);
  if (step === "close_shop") return padRect(shopClose.getBoundingClientRect(), 6);
  if (step === "open_chars") return padRect(charsBtn.getBoundingClientRect(), 6);
  if (step === "equip_char") {
    const equipBtn = charsGrid.querySelector(".char-action-btn:not(:disabled)");
    const target = equipBtn || charsGrid;
    return padRect(target.getBoundingClientRect(), 6);
  }
  if (step === "close_chars") return padRect(charsClose.getBoundingClientRect(), 6);
  if (step === "finish") {
    const playRow = document.getElementById("start-play-row");
    return padRect(playRow.getBoundingClientRect(), 6);
  }
  return null;
}

function updateTutorialSpotlight() {
  if (!tutorialActive || !tutorialStep || !TUTORIAL_STEPS[tutorialStep]) return;
  const r = getTutorialTargetRect(tutorialStep);
  const vh = window.innerHeight || canvas.height;
  const cardH = tutorialCard.offsetHeight || 110;
  if (r) {
    tutorialOverlay.classList.remove("no-spotlight");
    tutorialSpotlight.classList.remove("hidden");
    tutorialSpotlight.style.left = `${r.left}px`;
    tutorialSpotlight.style.top = `${r.top}px`;
    tutorialSpotlight.style.width = `${r.width}px`;
    tutorialSpotlight.style.height = `${r.height}px`;
    const centerY = r.top + r.height / 2;
    let cardTop;
    if (centerY > vh * 0.5) {
      cardTop = Math.max(14, r.top - cardH - 14);
      if (state === "playing" && cardTop < 88 && r.top > 200) {
        cardTop = Math.min(92, r.top - cardH - 12);
      }
    } else {
      cardTop = Math.min(vh - cardH - 14, r.top + r.height + 14);
    }
    tutorialCard.style.top = `${Math.max(12, Math.min(vh - cardH - 12, cardTop))}px`;
  } else {
    tutorialOverlay.classList.add("no-spotlight");
    tutorialSpotlight.classList.add("hidden");
    tutorialCard.style.top = `${Math.max(16, Math.round((vh - cardH) * 0.36))}px`;
  }
}

function setTutorialStep(step) {
  tutorialStep = step;
  const def = step ? TUTORIAL_STEPS[step] : null;
  if (!def) {
    tutorialOverlay.classList.add("hidden");
    tutorialOverlay.classList.remove("mode-tap", "no-spotlight");
    if (step === "playing_free" && state === "playing") {
      input.disabled = false;
      if (!isMobileDevice()) input.focus();
    }
    return;
  }

  if (step === "start_island") {
    camPanOffset = getMinCamPanOffset();
  } else if (step === "try_water") {
    camPanOffset = 0;
  }

  if (def.mode === "input") {
    input.disabled = false;
    if (!isMobileDevice()) input.focus();
  } else if (state === "playing") {
    input.disabled = true;
    if (isMobileDevice()) input.blur();
  }

  if (step === "equip_char") {
    const equipBtn = charsGrid.querySelector(".char-action-btn:not(:disabled)");
    if (equipBtn) {
      const mr = charsModal.getBoundingClientRect();
      const br = equipBtn.getBoundingClientRect();
      charsModal.scrollTop += br.top + br.height / 2 - (mr.top + mr.height / 2);
    }
  } else if (step === "close_chars") {
    charsModal.scrollTop = 0;
  } else if (step === "close_shop") {
    shopModal.scrollTop = 0;
  } else if (step === "spin_wheel") {
    const mr = shopModal.getBoundingClientRect();
    const br = spinBtn.getBoundingClientRect();
    if (br.bottom > mr.bottom - 12 || br.top < mr.top + 12) {
      shopModal.scrollTop += br.top + br.height / 2 - (mr.top + mr.height / 2);
    }
  }

  tutorialText.textContent = def.text;
  tutorialHint.textContent = def.hint;
  tutorialOverlay.classList.toggle("mode-tap", def.mode === "tap");
  tutorialOverlay.classList.remove("hidden");
  updateTutorialSpotlight();
}

charsModal.addEventListener("scroll", () => {
  if (tutorialActive && (tutorialStep === "equip_char" || tutorialStep === "close_chars")) {
    updateTutorialSpotlight();
  }
});

shopModal.addEventListener("scroll", () => {
  if (tutorialActive && (tutorialStep === "spin_wheel" || tutorialStep === "wheel_ok" || tutorialStep === "close_shop")) {
    updateTutorialSpotlight();
  }
});

wheelResult.addEventListener("animationend", () => {
  if (tutorialActive && tutorialStep === "wheel_ok") {
    updateTutorialSpotlight();
  }
});

tutorialOverlay.addEventListener("click", () => {
  if (!tutorialActive || !tutorialStep) return;
  const def = TUTORIAL_STEPS[tutorialStep];
  if (!def || def.mode !== "tap") return;
  if (tutorialStep === "hud_goal") setTutorialStep("start_island");
  else if (tutorialStep === "start_island") setTutorialStep("try_water");
  else if (tutorialStep === "explain_banned") setTutorialStep("try_sea");
  else if (tutorialStep === "free_play") setTutorialStep("playing_free");
  else if (tutorialStep === "finish") {
    tutorialActive = false;
    setTutorialStep(null);
    updateSettingsBtn();
  }
});

function startTutorial() {
  tutorialActive = true;
  tutorialStep = null;
  tutorialWaitJump = null;
  gameMode = "tutorial";
  daily = TUTORIAL_PUZZLE;
  isReplaying = false;
  startMenu.classList.add("hidden");
  resetGame();
  loadHintMeanings();
}

function launchDailyFromMenu() {
  gameMode = "daily";
  daily = dailyPuzzles[currentPuzzleIndex];
  isReplaying = Boolean(saveData.results[currentPuzzleIndex]);
  startMenu.classList.add("hidden");
  if (saveData.results.every(Boolean)) {
    showCompletedDailyScreen();
    openRecapModal();
  } else {
    resetGame();
    loadHintMeanings();
  }
}

tutorialYesBtn.addEventListener("click", () => {
  tutorialPromptModal.classList.add("hidden");
  syncStartMusic();
  startTutorial();
});

tutorialNoBtn.addEventListener("click", () => {
  tutorialPromptModal.classList.add("hidden");
  saveData.tutorialDone = true;
  persistSaveData();
  syncStartMusic();
  launchDailyFromMenu();
});

startPlayBtn.addEventListener("click", () => {
  closeModeDropup();
  if (tutorialActive) {
    if (tutorialStep !== "finish") return;
    tutorialActive = false;
    setTutorialStep(null);
  }
  if (!saveData.tutorialDone) {
    tutorialPromptModal.classList.remove("hidden");
    syncStartMusic();
    return;
  }
  launchDailyFromMenu();
});

input.style.display = "none";
linkBtn.style.display = "none";
hintWrap.style.display = "none";
if (gameMenuBtn) gameMenuBtn.style.display = "none";
input.disabled = true;
function renderSettingsModal() {
  const masterPct = Math.round((saveData.masterVolume ?? 1) * 100);
  if (masterVolumeSlider) masterVolumeSlider.value = String(masterPct);
  if (masterVolumeValue) masterVolumeValue.textContent = `${masterPct}%`;
  const pct = Math.round((saveData.volume ?? 1) * 100);
  if (volumeSlider) volumeSlider.value = String(pct);
  if (volumeValue) volumeValue.textContent = `${pct}%`;
  if (dayNightGrid) {
    const btns = dayNightGrid.querySelectorAll(".daynight-btn");
    for (const btn of btns) {
      btn.classList.toggle("active", btn.dataset.mode === saveData.dayNightMode);
    }
  }
}

if (settingsBtn) {
  settingsBtn.addEventListener("click", () => {
    if (tutorialActive) return;
    closeModeDropup();
    renderSettingsModal();
    settingsModal.classList.remove("hidden");
    syncStartMusic();
  });
}

if (settingsClose) {
  settingsClose.addEventListener("click", () => {
    settingsModal.classList.add("hidden");
    syncStartMusic();
  });
}

if (settingsModal) {
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.add("hidden");
      syncStartMusic();
    }
  });
}

function updateMasterVolumeFromSlider() {
  ensureAudioGraph();
  const pct = Math.max(0, Math.min(100, Number(masterVolumeSlider.value) || 0));
  saveData.masterVolume = pct / 100;
  if (masterVolumeValue) masterVolumeValue.textContent = `${pct}%`;
  applyAudioVolume();
  persistSaveData();
}

if (masterVolumeSlider) {
  masterVolumeSlider.addEventListener("input", updateMasterVolumeFromSlider);
  masterVolumeSlider.addEventListener("change", updateMasterVolumeFromSlider);
}

function updateMusicVolumeFromSlider() {
  ensureAudioGraph();
  const pct = Math.max(0, Math.min(100, Number(volumeSlider.value) || 0));
  saveData.volume = pct / 100;
  if (volumeValue) volumeValue.textContent = `${pct}%`;
  applyAudioVolume();
  persistSaveData();
}

if (volumeSlider) {
  volumeSlider.addEventListener("input", updateMusicVolumeFromSlider);
  volumeSlider.addEventListener("change", updateMusicVolumeFromSlider);
}

if (dayNightGrid) {
  dayNightGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".daynight-btn");
    if (!btn) return;
    const mode = btn.dataset.mode;
    if (!["auto", "morning", "day", "night"].includes(mode)) return;
    saveData.dayNightMode = mode;
    persistSaveData();
    syncDayNightUI();
    renderSettingsModal();
  });
}

updateStartMenuUI();
maybeShowLuckyModal();
window.addEventListener("pointerdown", syncStartMusic);
window.addEventListener("keydown", syncStartMusic);
document.addEventListener("visibilitychange", syncStartMusic);
syncStartMusic();

let lastTime = performance.now();
function loop(now) {
  const rawDt = Math.max(0, (now - lastTime) / 1000);
  const dt = Math.min(0.05, rawDt);
  lastTime = now;
  update(dt, rawDt);
  draw();
  if (
    tutorialActive &&
    (tutorialStep === "start_island" || tutorialStep === "win_continue" || tutorialStep === "wheel_ok")
  ) {
    updateTutorialSpotlight();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);