//©2026 Team Aphelion
// shout out to lara croft for the idea of jill craft
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const fxCanvas = document.createElement("canvas");
fxCanvas.id = "fx-overlay-canvas";
fxCanvas.style.position = "fixed";
fxCanvas.style.inset = "0";
fxCanvas.style.width = "100vw";
fxCanvas.style.height = "100dvh";
fxCanvas.style.pointerEvents = "none";
fxCanvas.style.zIndex = "60";
document.body.appendChild(fxCanvas);
const fxCtx = fxCanvas.getContext("2d");
const inputBar = document.getElementById("input-bar");
const input = document.getElementById("wordInput");
const linkBtn = document.getElementById("linkBtn");
const centerCamBtn = document.getElementById("center-cam-btn");
const gameMenuBtn = document.getElementById("game-menu-btn");
const hintWrap = document.getElementById("hint-wrap");
const hintBtn = document.getElementById("hint-btn");
const hintBox = document.getElementById("hint-box");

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
  if (fxCanvas.width !== w) fxCanvas.width = w;
  if (fxCanvas.height !== h) fxCanvas.height = h;
  fxCtx.imageSmoothingEnabled = false;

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

input.style.display = "none";
linkBtn.style.display = "none";
hintWrap.style.display = "none";
if (gameMenuBtn) gameMenuBtn.style.display = "none";
input.disabled = true;


let gameMode = "daily";
let polyglotMod = getPolyglotModObj(saveData.polyglotMod).id;
let tideMod = getTideModObj(saveData.tideMod).id;
let polyglotSolved = 0;
let boomerangSolved = 0;
let momentumSolved = 0;
let risingTidesRound = 0;
let risingTidesSolved = 0;
let risingTidesBonusThisRun = 0;
let startingRisingTides = false;
let startingPolyglot = false;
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
const MOMENTUM_JACKPOT_MIN_M = 9950;
const MOMENTUM_JACKPOT_MAX_M = 10050;
const MOMENTUM_DAILY_COIN_CAP = 14;
let momentumDist = 0;
let momentumSim = null;
let momentumGrade = "F";
let momentumFullClear = false;
let momentumOverMax = false;
let momentumPairBlacklisted = false;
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
let lastLinkDatamuseSyn = false;
let endlessStrikes = 0;
let strikePopTimers = [0, 0, 0];
const langGraphCache = new Map();

async function loadLangGraph(langId) {
  if (langGraphCache.has(langId)) return langGraphCache.get(langId);
  const mod = getPolyglotModObj(langId);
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

async function pickPolyglotPair() {
  const langs = POLYGLOT_MODS.filter((m) => m.file);
  if (polyglotMod === "random") {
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
    if (polyglotMod === "en" && Math.random() < 0.1) {
      const { words, adj } = await loadLangGraph("en");
      if (words.length >= 10) {
        const hubs = words.filter((w) => !BANNED_HUBS.has(w) && !isProfane(w) && /^[a-z]+$/.test(w) && (adj.get(w)?.length || 0) >= 8);
        const pool = hubs.length >= 10 ? hubs : words;
        const midPolyglot = pickSeededMidPuzzle(Math.random, pool, adj, new Set());
        if (midPolyglot) {
          return {
            start: midPolyglot.start,
            mid: midPolyglot.mid,
            end: midPolyglot.end,
            par: midPolyglot.par,
            startLang: "en",
            endLang: "en",
          };
        }
      }
    }
    const pair = await pickBfsPair(polyglotMod);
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
if (!saveData.unlocked[selectedSkin]) {
  selectedSkin = 0;
  saveData.skin = 0;
  persistSaveData();
}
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
let ocCutscene = {
  active: false,
  done: false,
  t: 0,
  startedNight: false,
  reducedMotion: false,
  shattered: false,
  vanished: false,
  shards: [],
};

function resetOcCutscene() {
  ocCutscene.active = false;
  ocCutscene.done = false;
  ocCutscene.t = 0;
  ocCutscene.startedNight = false;
  ocCutscene.reducedMotion = false;
  ocCutscene.shattered = false;
  ocCutscene.vanished = false;
  ocCutscene.shards = [];
}

function getOcLayout() {
  const charSize = Math.min(220, Math.max(130, Math.min(canvas.width, canvas.height) * 0.32));
  return {
    charCx: canvas.width * 0.5,
    charCy: canvas.height * 0.40,
    charSize,
  };
}

function lerpHexColor(hexA, hexB, t) {
  const p = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * p);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * p);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * p);
  return `rgb(${r}, ${g}, ${bl})`;
}

function lerpRgbaStr(rgbaA, rgbaB, t) {
  const p = Math.max(0, Math.min(1, t));
  const mA = rgbaA.match(/[\d.]+/g).map(Number);
  const mB = rgbaB.match(/[\d.]+/g).map(Number);
  const r = Math.round(mA[0] + (mB[0] - mA[0]) * p);
  const g = Math.round(mA[1] + (mB[1] - mA[1]) * p);
  const b = Math.round(mA[2] + (mB[2] - mA[2]) * p);
  const a = (mA[3] + (mB[3] - mA[3]) * p).toFixed(3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function startOcCutscene() {
  const theme = getSkyTheme();
  const reduced = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  ocCutscene.active = true;
  ocCutscene.done = false;
  ocCutscene.t = 0;
  ocCutscene.startedNight = Boolean(theme.isNight);
  ocCutscene.reducedMotion = reduced;
  ocCutscene.shattered = false;
  ocCutscene.vanished = false;
  ocCutscene.shards = [];
  winAnimTimer = 0;
}

function spawnOcDomeShards(cx, baseY, domeR) {
  ocCutscene.shards = [];
  for (let i = 0; i < 24; i++) {
    const ang = -Math.PI * (0.04 + (i / 23) * 0.92) + (Math.random() - 0.5) * 0.1;
    const r = domeR * (0.45 + Math.random() * 0.55);
    const sx = cx + Math.cos(ang) * r;
    const sy = baseY + Math.sin(ang) * r;
    const spd = 150 + Math.random() * 240;
    ocCutscene.shards.push({
      x: sx,
      y: sy,
      vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 60,
      vy: Math.sin(ang) * spd - 40,
      size: 7 + Math.floor(Math.random() * 9),
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 14,
      life: 0.42,
      maxLife: 0.42,
    });
  }
}

function finishOcCutscene(skipVanish = false) {
  if (skipVanish && !ocCutscene.vanished) {
    const ocL = getOcLayout();
    spawnNinjaPoof(ocL.charCx, ocL.charCy, ocL.charSize);
  }
  ocCutscene.active = false;
  ocCutscene.done = true;
  ocCutscene.vanished = true;
  ocCutscene.shards = [];
  winNinjaPoofed = true;
  winAnimTimer = 0.55;
  if (state === "won") spawnWinConfetti();
  updateSettingsBtn();
}

function spawnMythic2Spark(x, y, charSize) {
  const colors = ["#22d3ee", "#c084fc", "#ffd166", "#ffffff"];
  const angle = Math.random() * Math.PI * 2;
  const spd = 35 + Math.random() * 75;
  const baseSize = Math.max(4, Math.round(charSize * 0.028));
  winBgParticles.push({
    x: x + Math.cos(angle) * charSize * 0.25,
    y: y + Math.sin(angle) * charSize * 0.25,
    vx: Math.cos(angle) * spd,
    vy: Math.sin(angle) * spd - 15,
    drag: 0.96,
    gravity: -12,
    size: baseSize + Math.floor(Math.random() * 4),
    grow: -2,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0.45 + Math.random() * 0.35,
    maxLife: 0.8,
  });
}
let replayBtnRect = null;
let menuBtnRect = null;
let winModBtnRect = null;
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

function startJackpotCoinBurst(originX, originY) {
  const pill = getCoinPillPos();
  const sx = typeof originX === "number"
    ? originX
    : canvas.width / 2 + (jeff.x + JEFF_W / 2 - camX) * zoom;
  const sy = typeof originY === "number"
    ? originY
    : canvas.height / 2 + (jeff.y + JEFF_H * 0.35 - camY) * zoom;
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
  fxCtx.setTransform(1, 0, 0, 1, 0, 0);
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  if (!jackpotCoinAnim.active) return;
  const pill = getCoinPillPos();
  const t = jackpotCoinAnim.timer;
  const inP = Math.min(1, t / 0.22);
  const outP = t > 2.3 ? Math.min(1, (t - 2.3) / 0.35) : 0;
  const slideOffset = (1 - easeOutBack(inP)) * -24 + outP * -28;
  const alpha = Math.max(0, 1 - outP);
  const scale = 1 + jackpotCoinAnim.plusPop * 0.14;

  fxCtx.save();
  fxCtx.globalAlpha = alpha;
  fxCtx.translate(pill.x, pill.y + slideOffset);
  fxCtx.scale(scale, scale);

  const countStr = `${jackpotCoinAnim.shownCoins}`;
  const bonusStr = `+${jackpotCoinAnim.bonus ?? 5}`;
  fxCtx.font = "bold 16px monospace";
  const countW = fxCtx.measureText(countStr).width;
  const bonusW = fxCtx.measureText(bonusStr).width;
  const pillW = 30 + countW + 10 + bonusW + 16;
  const pillH = 34;

  fxCtx.fillStyle = "rgba(20, 36, 51, 0.96)";
  fxCtx.strokeStyle = "#ffd166";
  fxCtx.lineWidth = 3;
  fxCtx.beginPath();
  fxCtx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
  fxCtx.fill();
  fxCtx.stroke();

  const dotX = -pillW / 2 + 17;
  fxCtx.fillStyle = "#ffd166";
  fxCtx.strokeStyle = "#090d12";
  fxCtx.lineWidth = 2;
  fxCtx.beginPath();
  fxCtx.arc(dotX, 0, 7, 0, Math.PI * 2);
  fxCtx.fill();
  fxCtx.stroke();

  fxCtx.textBaseline = "middle";
  fxCtx.textAlign = "left";
  fxCtx.fillStyle = "#f4f8fb";
  fxCtx.fillText(countStr, dotX + 13, 1);

  fxCtx.fillStyle = "#ffd166";
  fxCtx.fillText(bonusStr, dotX + 13 + countW + 10, 1);
  fxCtx.restore();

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

    fxCtx.save();
    fxCtx.translate(cx, cy);
    fxCtx.fillStyle = "#ffd166";
    fxCtx.strokeStyle = "#090d12";
    fxCtx.lineWidth = 2.5;
    fxCtx.beginPath();
    fxCtx.roundRect(-rX, -rY, rX * 2, rY * 2, Math.min(rX, rY));
    fxCtx.fill();
    fxCtx.stroke();

    if (rX > 4.5) {
      fxCtx.fillStyle = "#fff3b0";
      fxCtx.fillRect(-1.5, -rY + 3, 3, rY * 2 - 6);
    }
    fxCtx.restore();
  }

  for (let i = 0; i < jackpotCoinAnim.sparks.length; i++) {
    const s = jackpotCoinAnim.sparks[i];
    fxCtx.globalAlpha = Math.max(0, Math.min(1, s.life / s.maxLife));
    fxCtx.fillStyle = s.color;
    fxCtx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
  }
  fxCtx.globalAlpha = 1;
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
    polyglotModal.classList.contains("hidden") &&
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

function resetEndScreenState(landed = false) {
  winLanded = landed;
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
  winModBtnRect = null;
}

function hideGameplayHud() {
  if (isMobileDevice()) input.blur();
  input.style.display = "none";
  linkBtn.style.display = "none";
  hintWrap.style.display = "none";
  if (gameMenuBtn) gameMenuBtn.style.display = "none";
  hintWrap.classList.remove("click-open");
  hintWrap.classList.remove("hover-open");
}

function triggerGameOver(saveEndlessBest = false) {
  state = "gameover";
  resetEndScreenState(true);
  hideGameplayHud();
  if (saveEndlessBest && hops > (saveData.endlessBest || 0)) {
    saveData.endlessBest = hops;
    persistSaveData();
    updateStartMenuUI();
  }
  updateSkipBtn();
  updateSettingsBtn();
  syncGameAudio();
}

function triggerTideGameOver() {
  triggerGameOver(false);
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
  triggerGameOver(true);
}

function getMomentumResult(ok, score, inPairs, aiFailed, mult = 1, hasApi = false, isDatamuseSyn = false) {
  let distMeters = MOMENTUM_NORMAL_M;
  let effectiveSim = 0;
  if (ok) {
    if (aiFailed && (inPairs || hasApi)) {
      distMeters = 4500;
      effectiveSim = 0.45;
    } else {
      let raw = typeof score === "number" && Number.isFinite(score) ? Math.min(1, Math.max(0, score)) : 0.35;
      if (isDatamuseSyn) {
        raw = Math.max(raw, 0.42);
      }
      effectiveSim = raw * mult;
      distMeters = Math.max(MOMENTUM_NORMAL_M, Math.round((effectiveSim / 0.78) * MOMENTUM_MAX_M));
    }
  }
  const fullClear = distMeters >= MOMENTUM_JACKPOT_MIN_M;
  const overMax = distMeters > MOMENTUM_JACKPOT_MAX_M;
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
  if ((gameMode !== "polyglot" || polyglotMod === "en") && dictWords.size > 0 && dictWords.has(word)) {
    return false;
  }
  if (gameMode === "polyglot" && polyglotMod !== "en") {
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
      (gameMode === "polyglot" && normalizeForHub(word) === normalizeForHub(daily.end)));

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
    const isEnglishMode = gameMode !== "polyglot" || polyglotMod === "en";
    if (gameMode !== "tutorial" && !isFinalGoalCheck && isEnglishMode) {
      const realWord = await isRecognizedEnglishWord(word);
      if (!realWord) {
        ok = "unrecognized";
      }
    }
    if (ok !== "unrecognized") {
      const timeoutMs = aiState === "ready" ? (isCustomAiReady() ? 13000 : 8000) : 18000;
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
    const res = getMomentumResult(ok, lastLinkScore, lastLinkInPairs, lastLinkAiFailed, lastLinkMultiplier, lastLinkHasApi, lastLinkDatamuseSyn);
    momentumDist = res.distMeters;
    momentumSim = ok ? res.effectiveSim : 0;
    momentumGrade = res.grade;
    momentumFullClear = res.fullClear;
    momentumOverMax = res.overMax;
    momentumPairBlacklisted = false;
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

    resetEndScreenState(false);
    input.disabled = true;
    hideGameplayHud();
    updateSkipBtn();

    const jumpDur = Math.max(0.58, (res.distMeters / MOMENTUM_MAX_M) * 10.0);

    if (res.fullClear) {
      const targetJumpX = res.overMax
        ? endIslandX + ISLAND_W - JEFF_W - 24
        : endIslandX + 28;
      const curWeek = getWeekIndex();
      const pairBlacklisted = !res.overMax && isMomentumPairBlacklisted(daily.end, word);
      momentumPairBlacklisted = pairBlacklisted;
      if (!res.overMax) {
        addMomentumBlacklistPair(daily.end, word);
      }
      if (!res.overMax && !pairBlacklisted && saveData.momentumJackpotWeek !== curWeek) {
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
          persistSaveData();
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

    const frac = Math.max(0, Math.min(1, (res.distMeters - MOMENTUM_NORMAL_M) / (MOMENTUM_JACKPOT_MIN_M - MOMENTUM_NORMAL_M)));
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
      (gameMode === "polyglot" && normalizeForHub(word) === normalizeForHub(daily.mid)));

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
      (gameMode === "polyglot" && normalizeForHub(word) === normalizeForHub(daily.end)));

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
    resetEndScreenState(false);
    hideGameplayHud();

    if (gameMode === "tutorial") {
      if (!saveData.tutorialDone) {
        saveData.coins += 10;
        saveData.tutorialDone = true;
        persistSaveData();
      }
      tutorialWaitJump = null;
      setTutorialStep(null);
    } else if (gameMode === "polyglot") {
      polyglotSolved++;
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
  const isPolyglot = gameMode === "polyglot";
  const isEndless = gameMode === "endless";
  const isRisingTides = gameMode === "risingtides";
  const isBoomerang = gameMode === "boomerang";
  const isMomentum = gameMode === "momentum";
  const isTutorialWin = gameMode === "tutorial";
  const allDone = !isPolyglot && !isEndless && !isRisingTides && !isBoomerang && !isMomentum && !isTutorialWin && saveData.results.every(Boolean);
  const showMenuBtn = !isTutorialWin && (isPolyglot || isEndless || isRisingTides || isBoomerang || isMomentum || !(currentPuzzleIndex < 2 && !allDone));
  const cardW = Math.min(350, canvas.width - 32);
  const cardH = isPolyglot || isRisingTides ? 306 : isEndless || isBoomerang || isMomentum ? 300 : showMenuBtn ? 388 : 338;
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
    isPolyglot,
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
  resetOcCutscene();
  checkingWord = false;
  momentumDist = 0;
  momentumSim = null;
  momentumGrade = "F";
  momentumFullClear = false;
  momentumOverMax = false;
  momentumPairBlacklisted = false;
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
  resetEndScreenState(false);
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
  winModBtnRect = null;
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

async function startPolyglotRound() {
  if (startingPolyglot) return;
  startingPolyglot = true;
  gameMode = "polyglot";
  try {
    daily = await pickPolyglotPair();
    resetGame();
    loadHintMeanings();
  } finally {
    startingPolyglot = false;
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
  resetOcCutscene();
  closeRecapModal();
  closeShareModal();
  if (confirmQuitModal) confirmQuitModal.classList.add("hidden");
  if (confirmSkipModal) confirmSkipModal.classList.add("hidden");
  polyglotModal.classList.add("hidden");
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
  if (aiModal) aiModal.classList.add("hidden");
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
  if (ocCutscene.active) {
    finishOcCutscene(true);
    return;
  }
  if (state !== "won" && state !== "gameover") return;
  if (isInsideRect(replayBtnRect, e.clientX, e.clientY)) {
    if (gameMode === "tutorial") {
      goToMenu();
      if (tutorialActive) setTutorialStep("open_shop");
    } else if (gameMode === "endless") {
      startEndlessRound();
    } else if (gameMode === "polyglot") {
      startPolyglotRound();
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
  } else if (isInsideRect(winModBtnRect, e.clientX, e.clientY)) {
    if (gameMode === "risingtides") {
      renderTideModal();
      tideModal.classList.remove("hidden");
    } else {
      renderPolyglotModal();
      polyglotModal.classList.remove("hidden");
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
    !polyglotModal.classList.contains("hidden") ||
    (tideModal && !tideModal.classList.contains("hidden")) ||
    (luckyModal && !luckyModal.classList.contains("hidden")) ||
    (settingsModal && !settingsModal.classList.contains("hidden")) ||
    (aiModal && !aiModal.classList.contains("hidden")) ||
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
  if (gameMode === "polyglot") {
    persistSaveData();
    updateStartMenuUI();
    resetAfk();
    startPolyglotRound();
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

canvas.addEventListener("wheel", (e) => {
  if (state !== "playing" || anyModalOpen() || jackpotActive || jackpotPending) return;
  if (tutorialActive && tutorialStep !== "playing_free") return;
  e.preventDefault();
  resetAfk();
  const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  camPanOffset += delta / Math.max(0.1, zoom);
  clampCamPanOffset();
  if (camPanOffset > -10 && delta > 0) camPanOffset = 0;
  updateCenterCamBtn();
}, { passive: false });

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
      isInsideRect(winModBtnRect, e.clientX, e.clientY) ||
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
      const activeChar = CHARACTERS[selectedSkin] || CHARACTERS[0];
      if (!winLanded) {
        winLanded = true;
        if (state === "won" && activeChar.name === "APP_here" && !ocCutscene.done) {
          startOcCutscene();
        } else {
          if (state === "won") spawnWinConfetti();
          updateSettingsBtn();
        }
      }
      if (ocCutscene.active) {
        ocCutscene.t += dt;
        const ocL = getOcLayout();
        if (ocCutscene.reducedMotion) {
          if (ocCutscene.t >= 0.4) {
            finishOcCutscene(true);
          }
        } else {
          if (!ocCutscene.shattered && ocCutscene.t >= 2.5) {
            ocCutscene.shattered = true;
            ocCutscene.vanished = true;
            spawnOcDomeShards(ocL.charCx, ocL.charCy + ocL.charSize * 0.52, ocL.charSize * 1.18);
            spawnNinjaPoof(ocL.charCx, ocL.charCy, ocL.charSize);
          }
          for (let i = ocCutscene.shards.length - 1; i >= 0; i--) {
            const sh = ocCutscene.shards[i];
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;
            sh.vy += 420 * dt;
            sh.angle += sh.spin * dt;
            sh.life -= dt;
            if (sh.life <= 0) ocCutscene.shards.splice(i, 1);
          }
          if (ocCutscene.t >= 4.0) {
            finishOcCutscene(false);
          }
        }
      } else {
      winAnimTimer += dt;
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
      if (activeChar.name === "Rip_n00b" && winAnimTimer >= 0.12) {
        winEffectTimer += dt;
        if (winEffectTimer >= 0.09) {
          winEffectTimer = 0;
          spawnMythic2Spark(layout.charCx, layout.charCy + charBob, layout.charSize);
        }
      }
      if (state === "won" && activeChar.winAnim && !winNinjaPoofed && winAnimTimer >= 1.05) {
        winNinjaPoofed = true;
        spawnNinjaPoof(layout.charCx, layout.charCy + charBob - layout.charSize * 0.14, layout.charSize * 0.85);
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
  const baseTheme = getSkyTheme();
  const nightTheme = DAY_NIGHT_THEMES.night;

  let ocNightMix = 0;
  let ocMoonHide = 0;
  if (ocCutscene.active && !ocCutscene.reducedMotion) {
    const ot = ocCutscene.t;
    if (ot >= 0.4 && ot < 0.8) ocNightMix = (ot - 0.4) / 0.4;
    else if (ot >= 0.8 && ot < 3.4) ocNightMix = 1;
    else if (ot >= 3.4 && ot < 4.0) ocNightMix = Math.max(0, 1 - (ot - 3.4) / 0.6);

    if (ot >= 0.8 && ot < 1.1) ocMoonHide = (ot - 0.8) / 0.3;
    else if (ot >= 1.1 && ot < 3.7) ocMoonHide = 1;
    else if (ot >= 3.7 && ot < 4.0) ocMoonHide = Math.max(0, 1 - (ot - 3.7) / 0.3);
  }

  const effectiveNightMix = baseTheme.isNight ? 1 : ocNightMix;
  const theme = effectiveNightMix <= 0.001
    ? baseTheme
    : effectiveNightMix >= 0.999
      ? nightTheme
      : {
          skyTop: lerpHexColor(baseTheme.skyTop, nightTheme.skyTop, effectiveNightMix),
          skyBottom: lerpHexColor(baseTheme.skyBottom, nightTheme.skyBottom, effectiveNightMix),
          waterTop: lerpHexColor(baseTheme.waterTop, nightTheme.waterTop, effectiveNightMix),
          waterBottom: lerpHexColor(baseTheme.waterBottom, nightTheme.waterBottom, effectiveNightMix),
          tintTop: lerpRgbaStr(baseTheme.tintTop, nightTheme.tintTop, effectiveNightMix),
          tintBottom: lerpRgbaStr(baseTheme.tintBottom, nightTheme.tintBottom, effectiveNightMix),
          ripple: lerpHexColor(baseTheme.ripple, nightTheme.ripple, effectiveNightMix),
          hudText: effectiveNightMix > 0.5 ? nightTheme.hudText : baseTheme.hudText,
          isNight: true,
        };

  const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(1, waterScreenY));
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, Math.max(0, waterScreenY));

  if ((theme.isNight || effectiveNightMix > 0.01) && waterScreenY > 0) {
    const moonAlpha = baseTheme.isNight ? Math.max(0, 1 - ocMoonHide) : 0;
    drawNightSky(waterScreenY, effectiveNightMix, moonAlpha);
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

    if (gameMode === "momentum" && state === "cutscene" && endIslandX !== null) {
      const lineX = endIslandX + 28 + JEFF_W / 2;
      const lineTop = ISLAND_Y - 38;
      const lineBottom = 6;
      const jpCoins = getMomentumJackpotAmount();
      const textScale = Math.max(1, 0.9 / Math.max(0.2, zoom));

      ctx.save();
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = Math.max(4, 3.5 / Math.max(0.15, zoom));
      ctx.beginPath();
      ctx.moveTo(lineX, lineTop);
      ctx.lineTo(lineX, lineBottom);
      ctx.stroke();

      ctx.translate(lineX, lineTop - 10);
      ctx.scale(textScale, textScale);
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#090d12";

      ctx.font = "bold 20px monospace";
      ctx.strokeText("JACKPOT", 0, -22);
      ctx.fillStyle = "#ffd166";
      ctx.fillText("JACKPOT", 0, -22);

      ctx.font = "bold 16px monospace";
      const worthLabel = `${jpCoins} Coins`;
      ctx.strokeText(worthLabel, 0, -2);
      ctx.fillStyle = "#fff8dc";
      ctx.fillText(worthLabel, 0, -2);
      ctx.restore();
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
        if (gameMode === "polyglot" && !daily.par) {
          ctx.fillText(`Hops: ${hops}  Polyglot`, 20, hudY);
        } else {
          ctx.fillText(`Hops: ${hops}  Target: ${daily.par}`, 20, hudY);
        }
        const activeGoal = daily.mid && !midReached ? daily.mid : daily.end;
        ctx.fillText(`Reach: ${activeGoal}`, 20, hudY + hudFont + 8);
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

  if (state === "won" && winLanded && ocCutscene.active) {
    const ot = ocCutscene.t;
    const ocL = getOcLayout();
    const { charCx, charCy, charSize } = ocL;
    const domeBaseY = charCy + charSize * 0.52;
    const domeR = charSize * 1.18;

    let shakeX = 0;
    let shakeY = 0;
    if (!ocCutscene.reducedMotion && ot < 0.4) {
      shakeX = (Math.random() - 0.5) * 6;
      shakeY = (Math.random() - 0.5) * 6;
    }

    const vigAlpha = ocCutscene.reducedMotion
      ? 0.55
      : ot < 0.4
        ? (ot / 0.4) * 0.65
        : ot < 3.4
          ? 0.65
          : Math.max(0, (1 - (ot - 3.4) / 0.6) * 0.65);

    if (vigAlpha > 0.01) {
      const vg = ctx.createRadialGradient(
        charCx, charCy, charSize * 0.35,
        charCx, charCy, Math.max(canvas.width, canvas.height) * 0.78
      );
      vg.addColorStop(0, "rgba(4, 7, 15, 0.08)");
      vg.addColorStop(1, `rgba(3, 6, 14, ${vigAlpha.toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (!ocCutscene.reducedMotion && ot >= 0.8 && ot < 4.0) {
      const moonImg = MOON_PHASE_IMGS[getMoonPhaseIndex()] || MOON_PHASE_IMGS[4];
      const moonW = isReady(moonImg) ? moonImg.naturalWidth * 3 : 48;
      const moonH = isReady(moonImg) ? moonImg.naturalHeight * 3 : 48;
      const topMoonX = charCx;
      const topMoonY = Math.max(moonH * 0.55 + 10, charCy - charSize * 0.94);
      let mx = topMoonX;
      let my = topMoonY;

      if (ot < 1.5) {
        const rawP = (ot - 0.8) / 0.7;
        const steppedP = Math.floor(rawP * 14) / 14;
        const startX = canvas.width + moonW * 0.6;
        const startY = topMoonY + Math.min(110, canvas.height * 0.16);
        mx = topMoonX + (startX - topMoonX) * Math.cos(steppedP * Math.PI * 0.5);
        my = topMoonY + (startY - topMoonY) * (1 - Math.sin(steppedP * Math.PI * 0.5));
      } else if (ot >= 3.4) {
        const rawP = Math.min(1, (ot - 3.4) / 0.6);
        const steppedP = Math.floor(rawP * 12) / 12;
        const endX = -moonW * 0.8;
        const endY = topMoonY + Math.min(90, canvas.height * 0.12);
        mx = topMoonX + (endX - topMoonX) * steppedP;
        my = topMoonY + (endY - topMoonY) * (steppedP * steppedP);
      }

      if (ot >= 1.5 && ot < 3.4) {
        const glowStrength = ot < 1.75
          ? Math.sin(((ot - 1.5) / 0.25) * Math.PI) * 0.65 + 0.2
          : 0.22;
        const halo = ctx.createRadialGradient(mx, my, moonW * 0.2, mx, my, moonW * 1.45);
        halo.addColorStop(0, `rgba(196, 181, 253, ${glowStrength.toFixed(3)})`);
        halo.addColorStop(1, "rgba(19, 38, 68, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, moonW * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isReady(moonImg)) {
        ctx.drawImage(moonImg, Math.round(mx - moonW / 2), Math.round(my - moonH / 2), moonW, moonH);
      }
    }

    if (!ocCutscene.vanished) {
      ctx.save();
      ctx.translate(charCx + shakeX, charCy + shakeY);
      const signImg = activeChar.win && isReady(activeChar.win) ? activeChar.win : activeChar.idle;
      if (isReady(signImg)) {
        ctx.drawImage(signImg, -charSize / 2, -charSize / 2, charSize, charSize);
      }
      ctx.restore();
    }

    if (!ocCutscene.reducedMotion && ot >= 1.75 && ot < 2.5) {
      if (activeChar.dome && isReady(activeChar.dome)) {
        const riseP = ot < 2.2 ? (ot - 1.75) / 0.45 : 1;
        const frame = Math.min(7, Math.floor(riseP * 8));
        const fw = activeChar.dome.naturalWidth / 8;
        const fh = activeChar.dome.naturalHeight;
        const domeW = domeR * 2;
        const domeH = domeR;
        ctx.drawImage(
          activeChar.dome,
          frame * fw,
          0,
          fw,
          fh,
          Math.round(charCx - domeW / 2),
          Math.round(domeBaseY - domeH),
          Math.round(domeW),
          Math.round(domeH)
        );
      } else {
        const riseP = ot < 2.2 ? (ot - 1.75) / 0.45 : 1;
        const clipTop = domeBaseY - domeR * riseP;
        ctx.save();
        ctx.beginPath();
        ctx.rect(charCx - domeR - 6, clipTop, domeR * 2 + 12, domeBaseY - clipTop + 2);
        ctx.clip();

        ctx.fillStyle = "#030408";
        ctx.beginPath();
        ctx.arc(charCx, domeBaseY, domeR, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    for (let i = 0; i < ocCutscene.shards.length; i++) {
      const sh = ocCutscene.shards[i];
      const sa = Math.max(0, sh.life / sh.maxLife);
      ctx.save();
      ctx.globalAlpha = sa;
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.angle);
      ctx.fillStyle = "#04060c";
      ctx.strokeStyle = "rgba(192, 132, 252, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-sh.size * 0.5, -sh.size * 0.4);
      ctx.lineTo(sh.size * 0.6, -sh.size * 0.15);
      ctx.lineTo(sh.size * 0.1, sh.size * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < winBgParticles.length; i++) {
      const p = winBgParticles[i];
      ctx.globalAlpha = Math.max(0, Math.min(0.85, (p.life / p.maxLife) * 0.85));
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  } else if ((state === "won" || state === "gameover") && winLanded) {
    const dimAppear = Math.min(1, winAnimTimer / 0.25);
    ctx.fillStyle = `rgba(9, 13, 18, ${0.42 * dimAppear})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const layout = getWinCardLayout();
    const {
      isPolyglot,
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
      !(activeChar.name === "APP_here" && ocCutscene.done) &&
      !(isJillCroft && winAnimTimer > 1.9);

    const isMythic2 = activeChar.name === "Rip_n00b";
    if (isMythic2 && showGiantChar && charScale > 0) {
      const glowPulse = 0.78 + 0.22 * Math.sin(winAnimTimer * 5);
      const glowR = charSize * 0.68 * charScale;
      const gx = charCx;
      const gy = charCy + charBob;
      ctx.save();
      const aura = ctx.createRadialGradient(gx, gy, glowR * 0.12, gx, gy, glowR);
      aura.addColorStop(0, `rgba(254, 240, 138, ${0.62 * glowPulse})`);
      aura.addColorStop(0.45, `rgba(34, 211, 238, ${0.38 * glowPulse})`);
      aura.addColorStop(0.75, `rgba(192, 132, 252, ${0.22 * glowPulse})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(gx, gy, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(gx, gy);
      ctx.rotate(winAnimTimer * 1.1);
      ctx.globalAlpha = 0.24 * glowPulse;
      for (let r = 0; r < 8; r++) {
        const ra = (Math.PI * 2 * r) / 8;
        ctx.fillStyle = r % 2 === 0 ? "#ffd166" : "#22d3ee";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, glowR * 0.95, ra, ra + 0.22);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (showGiantChar && charScale > 0) {
      const recoilX = activeChar.name === "Soldier" ? -winRecoil * charSize * 0.018 : 0;
      const recoilY = activeChar.name === "Soldier" ? winRecoil * charSize * 0.05 : 0;
      const recoilRot = activeChar.name === "Soldier" ? -winRecoil * 0.14 : 0;
      const baseRot = isJillCroft ? 0 : rot;
      let mythicSpinRot = 0;
      if (isMythic2) {
        const spinCycle = winAnimTimer % 2.2;
        if (spinCycle < 0.48) {
          const sp = spinCycle / 0.48;
          const easeSp = sp < 0.5 ? 4 * sp * sp * sp : 1 - Math.pow(-2 * sp + 2, 3) / 2;
          mythicSpinRot = easeSp * Math.PI * 2;
        }
      }
      ctx.save();
      ctx.translate(charCx + recoilX, charCy + charBob + recoilY + jillPullY);
      ctx.rotate(baseRot + recoilRot + mythicSpinRot);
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
      if (state === "won" && activeChar.winAnim && isReady(activeChar.winAnim) && winAnimTimer >= 0.45) {
        const animFrame = Math.min(3, Math.floor((winAnimTimer - 0.45) / 0.2));
        const fw = activeChar.winAnim.naturalWidth / 4;
        const fh = activeChar.winAnim.naturalHeight;
        ctx.drawImage(activeChar.winAnim, animFrame * fw, 0, fw, fh, -charSize / 2, -charSize / 2, charSize, charSize);
      } else if (isReady(winImg)) {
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
      : isPolyglot && polyglotMod === "random" && daily.startLang && daily.endLang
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

    if (isPolyglot) {
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = "#ffd166";
      ctx.fillText(getPolyglotModObj(polyglotMod).label, canvas.width / 2, cardY + 100);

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
      ctx.fillText(`Solved: ${polyglotSolved}`, canvas.width / 2, cardY + 180);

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
            ? `Over ${MOMENTUM_JACKPOT_MAX_M}m! +${momentumBonusCoins} Coins!`
            : momentumOverMax
              ? `Over ${MOMENTUM_JACKPOT_MAX_M}m! (Daily Cap ${MOMENTUM_DAILY_COIN_CAP}/${MOMENTUM_DAILY_COIN_CAP})`
              : momentumPairBlacklisted
                ? (momentumBonusCoins > 0 ? `Jackpot pair used! +${momentumBonusCoins} Coins` : "Jackpot pair already used!")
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
      : isPolyglot || isRisingTides || isBoomerang || isMomentum || isTutorialWin || !showMenuBtn
        ? "Continue"
        : "Recap";
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "#f4f8fb";
    ctx.fillText(btnLabel, canvas.width / 2, btnY + btnH / 2 + 1);

    if (isPolyglot || isRisingTides) {
      const subY = btnY + 52;
      const subH = 40;
      const totalW2 = 186;
      const modW = 108;
      const menuW = 72;
      const leftX = canvas.width / 2 - totalW2 / 2;
      const rightX = leftX + modW + 6;

      winModBtnRect = cardAppear >= 0.9 ? { x: leftX, y: subY, w: modW, h: subH } : null;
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
      ctx.fillText(isPolyglot ? "Language" : "Modifiers", leftX + modW / 2, subY + subH / 2 + 1);
      ctx.fillStyle = "#f4f8fb";
      ctx.fillText("Menu", rightX + menuW / 2, subY + subH / 2 + 1);
    } else if (showMenuBtn) {
      winModBtnRect = null;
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
      winModBtnRect = null;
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


applyAudioVolume();
syncDayNightUI();
loadHintMeanings();
loadDailyPuzzles().then((puzzles) => {
  dailyPuzzles = puzzles;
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
  currentPuzzleIndex = saveData.results.every(Boolean) ? 2 : saveData.puzzleIdx;
  if (state === "menu") {
    daily = dailyPuzzles[currentPuzzleIndex];
    isReplaying = Boolean(saveData.results[currentPuzzleIndex]);
    loadHintMeanings();
  }
  updateStartMenuUI();
});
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