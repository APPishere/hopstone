// this WOULD be ui.js but I forgot to rename it so now its just ui.js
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
const modePolyglotBtn = document.getElementById("mode-polyglot-btn");
const modePolyglotSub = document.getElementById("mode-polyglot-sub");
const polyglotModal = document.getElementById("polyglot-modal");
const polyglotGrid = document.getElementById("polyglot-grid");
const polyglotClose = document.getElementById("polyglot-close");
const polyglotPlayBtn = document.getElementById("polyglot-play-btn");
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
const openAiSettingsBtn = document.getElementById("open-ai-settings-btn");
const aiSettingsBadge = document.getElementById("ai-settings-badge");
const aiModal = document.getElementById("ai-modal");
const aiClose = document.getElementById("ai-close");
const aiToggleBtn = document.getElementById("ai-toggle-btn");
const aiProviderGrid = document.getElementById("ai-provider-grid");
const aiEndpointGroup = document.getElementById("ai-endpoint-group");
const aiEndpointInput = document.getElementById("ai-endpoint-input");
const aiKeyGroup = document.getElementById("ai-key-group");
const aiKeyInput = document.getElementById("ai-key-input");
const aiModelInput = document.getElementById("ai-model-input");
const aiStatusMsg = document.getElementById("ai-status-msg");
const aiVerifyBtn = document.getElementById("ai-verify-btn");
const aiClearBtn = document.getElementById("ai-clear-btn");

const startMenuMusic = new Audio("assets/hopstonestartmusic.mp3");
startMenuMusic.loop = true;

const beachSound = new Audio("assets/beachsound.mp3");
beachSound.loop = true;

const seagulSfx = new Audio("assets/seagulsfx.mp3");
let seagulTimer = 10 + Math.random() * 25;

function drawNightSky(waterScreenY, starAlpha = 1, moonAlpha = 1) {
  const skyH = Math.max(0, waterScreenY);
  if (skyH <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, skyH);
  ctx.clip();

  if (starAlpha > 0.01) {
    const stars = getNightStars();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const alpha = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(menuAnimTime * s.speed + s.phase))) * starAlpha;
      ctx.fillStyle = `rgba(244, 248, 251, ${alpha.toFixed(2)})`;
      const sx = Math.round(s.nx * canvas.width);
      const sy = Math.round(s.ny * skyH);
      ctx.fillRect(sx, sy, s.size, s.size);
    }
  }

  if (moonAlpha > 0.01) {
    const moonImg = MOON_PHASE_IMGS[getMoonPhaseIndex()];
    if (isReady(moonImg)) {
      const moonW = moonImg.naturalWidth * 3;
      const moonH = moonImg.naturalHeight * 3;
      const moonX = Math.min(canvas.width - moonW - 12, Math.round(canvas.width * 0.82 - moonW / 2));
      const moonY = Math.min(skyH - moonH - 4, Math.max(92, Math.round(skyH * 0.24)));
      if (moonY > 10) {
        ctx.save();
        ctx.globalAlpha = moonAlpha;
        ctx.drawImage(moonImg, moonX, moonY, moonW, moonH);
        ctx.restore();
      }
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
  updateShareCoinBadges();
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

async function copyShareText(actionId = "copy", sourceBtn = shareCopyBtn) {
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
    claimDailyShareCoins(actionId, sourceBtn);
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
      claimDailyShareCoins("native", shareNativeBtn);
      shareStatus.textContent = "Shared!";
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  await copyShareText("native", shareNativeBtn);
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
      claimDailyShareCoins("image", shareImageBtn);
      shareStatus.textContent = "Image shared!";
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  if (navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      claimDailyShareCoins("image", shareImageBtn);
      shareStatus.textContent = "Image copied to clipboard!";
      return;
    } catch {}
  }
  downloadBlob(blob, "hopstone-recap.png");
  claimDailyShareCoins("image", shareImageBtn);
  shareStatus.textContent = "Image downloaded! Attach it to your post.";
}

async function downloadRecapImage() {
  const blob = await renderRecapScreenshotBlob();
  if (!blob) {
    shareStatus.textContent = "Could not create image.";
    return;
  }
  downloadBlob(blob, "hopstone-recap.png");
  claimDailyShareCoins("download", shareDownloadBtn);
  shareStatus.textContent = "Saved hopstone-recap.png!";
}

function updateShareCoinBadges() {
  const claimed = Array.isArray(saveData.dailySharedActions) ? saveData.dailySharedActions : [];
  const actions = [
    ["copy", shareCopyBtn],
    ["native", shareNativeBtn],
    ["image", shareImageBtn],
    ["download", shareDownloadBtn],
  ];
  let anyUnclaimed = false;
  for (const [id, btn] of actions) {
    const avail = !claimed.includes(id);
    if (avail) anyUnclaimed = true;
    if (btn) btn.classList.toggle("has-coin-reward", avail);
  }
  if (recapShare) recapShare.classList.toggle("has-coin-reward", anyUnclaimed);
}

function claimDailyShareCoins(actionId, sourceBtn) {
  if (!Array.isArray(saveData.dailySharedActions)) saveData.dailySharedActions = [];
  if (saveData.dailySharedActions.includes(actionId)) return 0;
  saveData.dailySharedActions.push(actionId);
  saveData.lastSharedDay = getDayIndex();
  jackpotCoinBefore = saveData.coins;
  saveData.coins += 2;
  jackpotCoinAfter = saveData.coins;
  persistSaveData();
  updateStartMenuUI();
  updateShareCoinBadges();
  const rect = sourceBtn ? sourceBtn.getBoundingClientRect() : null;
  const ox = rect ? rect.left + rect.width / 2 : canvas.width / 2;
  const oy = rect ? rect.top + rect.height / 2 : canvas.height / 2;
  startJackpotCoinBurst(ox, oy);
  return 2;
}

function openShareModal() {
  if (!saveData.results.every(Boolean)) return;
  sharePreview.textContent = buildDailyShareText();
  shareStatus.textContent = "";
  updateShareCoinBadges();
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
shareCopyBtn.addEventListener("click", () => copyShareText("copy", shareCopyBtn));
shareNativeBtn.addEventListener("click", shareNativeText);
shareImageBtn.addEventListener("click", shareRecapImage);
shareDownloadBtn.addEventListener("click", downloadRecapImage);

recapClose.addEventListener("click", closeRecapModal);
recapModal.addEventListener("click", (e) => {
  if (e.target === recapModal) closeRecapModal();
}); 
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
  const totalVisibleChars = CHARACTERS.filter((c, i) => c.rarity !== "Mythic" || saveData.unlocked[i]).length;
  startProgress.textContent = allDone ? "Daily Complete!" : `Puzzle ${currentPuzzleIndex + 1} / 3`;
  startStreak.textContent = `Streak: ${saveData.streak}`;
  startCoinsVal.textContent = `${saveData.coins}`;
  shopCoinsVal.textContent = `${saveData.coins}`;
  shopBtn.classList.toggle("can-spin", saveData.coins >= 10);
  shopBtnSub.textContent = saveData.coins >= 10 ? "Ready to Spin!" : "10 Coins / Spin";
  charsBtnSub.textContent = `${unlockedCount} / ${totalVisibleChars} Unlocked`;
  startPlayBtn.textContent = allDone ? "View Recap" : doneCount > 0 ? "Continue" : "Play";
  if (modeChainSub) modeChainSub.textContent = `Best: ${saveData.endlessBest || 0}`;
  if (modeMomentumSub) {
    modeMomentumSub.textContent = saveData.momentumBest
      ? `Find the closest synonym! (Best: ${saveData.momentumBest}m)`
      : "Find the closest synonym!";
  }
  modePolyglotSub.textContent = getPolyglotModObj(polyglotMod).label;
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
  const isMythic = wheelWinnerSlice.tierIdx === 3;
  const power = [1, 1.8, 3, 4][wheelWinnerSlice.tierIdx];

  if (before < WHEEL_FREEZE && wheelPost >= WHEEL_FREEZE) {
    wheelFlash = 1;
    wheelTicker.textContent = "???";
    wheelTicker.style.color = wheelWinnerSlice.tier.accent;
    burstFromCenter(Math.round(46 * power), 0.8 + power * 0.35, Math.floor(power * 2), 0.8 + power * 0.3, wonChar.accent);
  }

  if (isMythic) {
    if (wheelPost >= WHEEL_FREEZE) {
      const t = wheelPost - WHEEL_FREEZE;
      const charAt = MYTHIC_SIL_AT + wheelPostHold;
      const fadeStart = charAt + 0.2;
      const fadeDur = 0.75;
      wheelFlash = Math.max(0, wheelFlash - dt * 4);
      if (t < fadeStart) {
        mythicGoldAlpha = Math.min(1, t / MYTHIC_FLASH_IN);
      } else {
        mythicGoldAlpha = Math.max(0, 1 - (t - fadeStart) / fadeDur);
      }
      syncMythicFlash();
      if (!wheelNameShown && t >= charAt) {
        wheelNameShown = true;
        wheelFlash = 1;
        wheelTicker.textContent = `${wonChar.name}!`;
        wheelTicker.style.color = wonChar.accent;
        burstFromCenter(Math.round(24 * power), 0.7 + power * 0.25, 1, 0.8 + power * 0.2, wonChar.accent);
      }
      if (wheelNameShown) wheelRays = Math.max(0, wheelRays - dt / 0.6);
      if (t >= fadeStart + fadeDur + 0.25) finishWheelSpin();
    }
    return;
  }

  const revealAt = WHEEL_FREEZE + wheelPostHold;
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

  if (wheelWinnerSlice.tierIdx === 3) {
    const charAt = MYTHIC_SIL_AT + wheelPostHold;
    if (t < MYTHIC_SIL_AT) return;
    if (t < charAt) {
      const st = t - MYTHIC_SIL_AT;
      const popP = Math.min(1, st / 0.25);
      const size = 124 * easeOutBack(popP) * (1 + Math.sin(st * 9) * 0.02);
      wheelCtx.save();
      wheelCtx.globalAlpha = 0.28;
      wheelCtx.fillStyle = "#fff8dc";
      wheelCtx.beginPath();
      wheelCtx.arc(cx, cy, 66 * Math.min(1, popP * 1.2), 0, twoPi);
      wheelCtx.fill();
      wheelCtx.restore();
      drawTintedCentered(wonChar, "#000000", cx, cy, size);
    } else {
      const rt = t - charAt;
      const size = 124 * (1 + Math.max(0, 1 - rt / 0.25) * 0.22);
      wheelCtx.save();
      wheelCtx.globalAlpha = 0.28 * Math.min(1, rt / 0.2);
      wheelCtx.fillStyle = wonChar.color;
      wheelCtx.beginPath();
      wheelCtx.arc(cx, cy, 66, 0, twoPi);
      wheelCtx.fill();
      wheelCtx.restore();
      if (rt < 0.1) drawTintedCentered(wonChar, "#ffffff", cx, cy, size);
      else drawSkinCentered(wonChar, wheelCtx, cx, cy, size);
    }
    return;
  }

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
  const visibleIndices = CHARACTERS
    .map((_, i) => i)
    .filter((i) => CHARACTERS[i].rarity !== "Mythic" || Boolean(saveData.unlocked[i]));
  const cols = getCharsGridCols(visibleIndices.length);
  charsModal.style.setProperty("--chars-cols", String(cols));
  charsGrid.replaceChildren();
  const rarityOrder = { Common: 0, Rare: 1, Epic: 2, Mythic: 3 };
  const displayOrder = visibleIndices.sort(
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
  { rarity: "Mythic", odds: 0.1, color: "#eab308", accent: "#fef08a" },
];

const WHEEL_LAYOUT = [0, 1, 0, 2, 0, 0, 1, 0, 0, 3, 0, 1, 0, 2, 0, 0, 1, 0, 0, 0];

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
const DUPE_COIN_REFUND = { Common: 3, Rare: 5, Epic: 7, Mythic: 10 };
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
const MYTHIC_FLASH_IN = 0.14;
const MYTHIC_SIL_AT = 0.75;
let mythicGoldAlpha = 0;
const mythicFlashEl = document.createElement("div");
mythicFlashEl.id = "mythic-flash";
shopModal.appendChild(mythicFlashEl);

function syncMythicFlash() {
  mythicFlashEl.style.opacity = String(mythicGoldAlpha);
}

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

function showFinalWheelResultCard() {
  const wonChar = CHARACTERS[wheelWinnerIdx];
  wheelTicker.textContent = `${wonChar.name} (${wonChar.rarity})!`;
  drawSkinToCanvas(wonChar, wheelWinCtx, 72);
  wheelWinRarity.className = wonChar.rarityClass;
  wheelWinRarity.textContent = wonChar.rarity.toUpperCase();
  wheelWinName.textContent = wonChar.name;
  if (wheelBatchSummary) {
    const { spins, totalRefund, counts, newNames } = wheelBatchSummary;
    wheelWinStatus.textContent = `${spins} Spins! +${totalRefund} Dupe Coins`;
    const lines = [];
    for (const [idx, cnt] of counts.entries()) {
      const c = CHARACTERS[idx];
      const tag = newNames.has(c.name) ? " [NEW!]" : "";
      lines.push(`${c.name} (${c.rarity}) x${cnt}${tag}`);
    }
    wheelBatchList.textContent = lines.join(" | ");
    wheelBatchList.classList.remove("hidden");
    wheelBatchSummary = null;
  } else {
    wheelBatchList.classList.add("hidden");
    wheelWinStatus.textContent = wheelWinnerWasUnlocked
      ? `Already Unlocked! +${wheelDupeRefund} Coins`
      : "NEW UNLOCK!";
  }
  updateStartMenuUI();
  wheelResult.classList.remove("hidden");
  updateShopButtons();
  if (tutorialActive && tutorialStep === "spinning") {
    setTutorialStep("wheel_ok");
  }
}

function finishWheelSpin() {
  wheelRevealActive = false;
  wheelPostActive = false;
  wheelPost = 0;
  wheelFlash = 0;
  wheelRays = 0;
  wheelNameShown = false;
  mythicGoldAlpha = 0;
  syncMythicFlash();
  if (wheelBatchSummary && wheelBatchSummary.pulls && wheelBatchSummary.pulls.length > 1) {
    playMultiPullReveal(wheelBatchSummary);
    return;
  }
  showFinalWheelResultCard();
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
        wheelPostHold = [0.6, 0.9, 1.3, 1.2][wheelWinnerSlice.tierIdx];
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

  if (mythicGoldAlpha > 0.001) {
    wheelCtx.save();
    wheelCtx.globalAlpha = mythicGoldAlpha;
    wheelCtx.fillStyle = "#ffd700";
    wheelCtx.fillRect(0, 0, w, h);
    wheelCtx.restore();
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

const spinAllBtn = document.createElement("button");
spinAllBtn.type = "button";
spinAllBtn.id = "spin-all-btn";
spinAllBtn.className = "hidden";
spinBtn.insertAdjacentElement("afterend", spinAllBtn);

const wheelBatchList = document.createElement("div");
wheelBatchList.id = "wheel-batch-list";
wheelBatchList.className = "hidden";
wheelWinStatus.insertAdjacentElement("afterend", wheelBatchList);

const multiRevealStage = document.createElement("div");
multiRevealStage.id = "multi-reveal-stage";
multiRevealStage.className = "hidden";
const multiRevealGrid = document.createElement("div");
multiRevealGrid.id = "multi-reveal-grid";
const multiRevealHint = document.createElement("div");
multiRevealHint.id = "multi-reveal-hint";
multiRevealHint.textContent = "Tap anywhere to collect";
multiRevealStage.appendChild(multiRevealGrid);
multiRevealStage.appendChild(multiRevealHint);
shopModal.appendChild(multiRevealStage);

let wheelBatchSummary = null;
let multiRevealTimers = [];
let multiRevealBunching = false;

function clearMultiPullReveal() {
  for (const id of multiRevealTimers) clearTimeout(id);
  multiRevealTimers = [];
  multiRevealBunching = false;
  multiRevealStage.classList.add("hidden");
  multiRevealGrid.replaceChildren();
}

function bunchUpMultiPullReveal() {
  if (multiRevealBunching || multiRevealStage.classList.contains("hidden")) return;
  multiRevealBunching = true;
  for (const id of multiRevealTimers) clearTimeout(id);
  multiRevealTimers = [];

  const targetRect = wheelCanvas.getBoundingClientRect();
  const tx = targetRect.left + targetRect.width / 2;
  const ty = targetRect.top + targetRect.height / 2;
  const cards = multiRevealGrid.querySelectorAll(".multi-pull-card");
  for (const card of cards) {
    const cr = card.getBoundingClientRect();
    const dx = tx - (cr.left + cr.width / 2);
    const dy = ty - (cr.top + cr.height / 2);
    card.style.transition = "transform 0.36s cubic-bezier(0.3, 0.9, 0.3, 1), opacity 0.32s ease";
    card.style.transform = `translate(${dx}px, ${dy}px) scale(0.18)`;
    card.style.opacity = "0";
  }

  multiRevealTimers.push(
    setTimeout(() => {
      clearMultiPullReveal();
      showFinalWheelResultCard();
    }, 360)
  );
}

multiRevealStage.addEventListener("click", bunchUpMultiPullReveal);

function playMultiPullReveal(summary) {
  clearMultiPullReveal();
  const maxShown = isMobileDevice() || window.innerWidth < 680 ? 3 : 6;
  const sorted = [...summary.pulls].sort(
    (a, b) => b.tierIdx - a.tierIdx || Number(a.wasUnlocked) - Number(b.wasUnlocked)
  );
  const shown = sorted.slice(0, maxShown);

  for (let i = 0; i < shown.length; i++) {
    const p = shown[i];
    const ch = CHARACTERS[p.winnerIdx];
    const card = document.createElement("div");
    card.className = "multi-pull-card";
    card.style.borderColor = ch.accent;
    card.style.animationDelay = `${i * 70}ms`;

    const c = document.createElement("canvas");
    c.width = 56;
    c.height = 56;
    drawSkinToCanvas(ch, c.getContext("2d"), 56);
    card.appendChild(c);

    const rar = document.createElement("div");
    rar.className = `char-rarity ${ch.rarityClass}`;
    rar.textContent = ch.rarity.toUpperCase();
    card.appendChild(rar);

    const nameEl = document.createElement("div");
    nameEl.className = "multi-pull-name";
    nameEl.textContent = ch.name;
    card.appendChild(nameEl);

    const stEl = document.createElement("div");
    stEl.className = "multi-pull-status";
    stEl.textContent = p.wasUnlocked ? `+${p.dupeRefund} Coins` : "NEW!";
    card.appendChild(stEl);

    multiRevealGrid.appendChild(card);
  }

  multiRevealStage.classList.remove("hidden");
  multiRevealTimers.push(setTimeout(bunchUpMultiPullReveal, 1450));
}

function updateShopButtons() {
  const busy = wheelSpinning || wheelRevealActive || !multiRevealStage.classList.contains("hidden");
  spinBtn.disabled = busy || saveData.coins < 10;
  const showSpinAll = saveData.coins > 19 && !tutorialActive;
  spinAllBtn.classList.toggle("hidden", !showSpinAll);
  spinAllBtn.disabled = busy || saveData.coins <= 19;
  spinAllBtn.textContent = `SPIN ALL (${Math.floor(saveData.coins / 10)}x)`;
}

function rollOneWheelPull() {
  saveData.coins -= 10;
  saveData.mythicPityCoins = (saveData.mythicPityCoins || 0) + 10;
  let tierIdx;
  if (saveData.mythicPityCoins >= 1000) {
    tierIdx = 3;
  } else {
    const roll = Math.random() * 100;
    tierIdx = roll < 0.1 ? 3 : roll < 70 ? 0 : roll < 90 ? 1 : 2;
  }
  if (tierIdx === 3) saveData.mythicPityCoins = 0;

  const tierSlices = WHEEL_SLICES.filter((s) => s.tierIdx === tierIdx);
  const slice = tierSlices[Math.floor(Math.random() * tierSlices.length)];
  let pool = [];
  for (let i = 0; i < CHARACTERS.length; i++) {
    if (CHARACTERS[i].rarity === slice.tier.rarity) pool.push(i);
  }
  const newPool = pool.filter((i) => !saveData.unlocked[i]);
  if (newPool.length > 0) pool = newPool;
  const winnerIdx = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : 0;
  const wasUnlocked = Boolean(saveData.unlocked[winnerIdx]);
  const dupeRefund = wasUnlocked ? DUPE_COIN_REFUND[CHARACTERS[winnerIdx].rarity] || 0 : 0;
  saveData.unlocked[winnerIdx] = true;
  if (dupeRefund > 0) saveData.coins += dupeRefund;
  return { tierIdx, slice, winnerIdx, wasUnlocked, dupeRefund };
}

function launchWheelAnimation(slice, tierIdx) {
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

  wheelSpinDur = [4.5, 4.7, 4.8, 5.1][tierIdx];
  mythicGoldAlpha = 0;
  syncMythicFlash();
  wheelStartAngle = wheelAngle;
  wheelTargetAngle = wheelAngle + twoPi * 7 + delta;
  wheelSpinT = 0;
  wheelSpinning = true;
  wheelLastPin = Math.floor((wheelAngle / twoPi) * WHEEL_SLICES.length);
  spawnWheelSparks(24, 1.2);
}

function startWheelSpin() {
  if (wheelSpinning || wheelRevealActive || saveData.coins < 10) return;
  wheelBatchSummary = null;
  wheelResult.classList.add("hidden");
  if (tutorialActive) setTutorialStep("spinning");

  const pull = rollOneWheelPull();
  wheelWinnerSlice = pull.slice;
  wheelWinnerIdx = pull.winnerIdx;
  wheelWinnerWasUnlocked = pull.wasUnlocked;
  wheelDupeRefund = pull.dupeRefund;

  persistSaveData();
  updateStartMenuUI();
  launchWheelAnimation(pull.slice, pull.tierIdx);
  updateShopButtons();
}

function startSpinAll() {
  if (wheelSpinning || wheelRevealActive || saveData.coins <= 19 || tutorialActive) return;
  wheelResult.classList.add("hidden");

  const spinsToDo = Math.min(500, Math.floor(saveData.coins / 10));
  let totalRefund = 0;
  let bestPull = null;
  const pulls = [];
  const counts = new Map();
  const newNames = new Set();

  for (let s = 0; s < spinsToDo; s++) {
    const pull = rollOneWheelPull();
    pulls.push(pull);
    totalRefund += pull.dupeRefund;
    counts.set(pull.winnerIdx, (counts.get(pull.winnerIdx) || 0) + 1);
    if (!pull.wasUnlocked) newNames.add(CHARACTERS[pull.winnerIdx].name);
    if (
      !bestPull ||
      pull.tierIdx > bestPull.tierIdx ||
      (pull.tierIdx === bestPull.tierIdx && !pull.wasUnlocked && bestPull.wasUnlocked)
    ) {
      bestPull = pull;
    }
  }

  wheelBatchSummary = { spins: spinsToDo, totalRefund, counts, newNames, pulls };
  wheelWinnerSlice = bestPull.slice;
  wheelWinnerIdx = bestPull.winnerIdx;
  wheelWinnerWasUnlocked = bestPull.wasUnlocked;
  wheelDupeRefund = bestPull.dupeRefund;

  persistSaveData();
  updateStartMenuUI();
  launchWheelAnimation(bestPull.slice, bestPull.tierIdx);
  updateShopButtons();
}

spinAllBtn.addEventListener("click", startSpinAll);

function openShopModal() {
  clearMultiPullReveal();
  wheelRevealActive = false;
  wheelRevealT = 0;
  mythicGoldAlpha = 0;
  syncMythicFlash();
  wheelResult.classList.add("hidden");
  wheelTicker.style.color = "#8ecae6";
  wheelTicker.textContent = saveData.coins >= 10 ? "Ready to spin!" : "Finish all 3 dailies for +10 coins!";
  updateShopButtons();
  shopModal.classList.remove("hidden");
  syncStartMusic();
  drawWheel();
}

function closeShopModal() {
  if (wheelSpinning || wheelRevealActive) return;
  clearMultiPullReveal();
  mythicGoldAlpha = 0;
  syncMythicFlash();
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
  wheelBatchList.classList.add("hidden");
  updateShopButtons();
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

recapMenu.addEventListener("click", () => goToMenu());

function showCompletedDailyScreen() {
  resetOcCutscene();
  ocCutscene.done = true;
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

function renderModGrid(gridEl, mods, activeId, wideId, onSelect) {
  gridEl.replaceChildren();
  for (const mod of mods) {
    const btn = document.createElement("button");
    btn.type = "button";
    const classes = ["mod-card"];
    if (mod.id === activeId) classes.push("active");
    if (mod.id === wideId) classes.push("wide");
    btn.className = classes.join(" ");

    const nameEl = document.createElement("div");
    nameEl.className = "mod-card-name";
    nameEl.textContent = mod.label;
    btn.appendChild(nameEl);

    const descEl = document.createElement("div");
    descEl.className = "mod-card-desc";
    descEl.textContent = mod.desc;
    btn.appendChild(descEl);

    btn.addEventListener("click", () => onSelect(mod.id));
    gridEl.appendChild(btn);
  }
}

function renderPolyglotModal() {
  renderModGrid(polyglotGrid, POLYGLOT_MODS, polyglotMod, "random", (id) => {
    polyglotMod = id;
    saveData.polyglotMod = polyglotMod;
    persistSaveData();
    updateStartMenuUI();
    renderPolyglotModal();
  });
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
  renderModGrid(tideGrid, TIDE_MODS, tideMod, "fog", (id) => {
    tideMod = id;
    saveData.tideMod = tideMod;
    persistSaveData();
    updateStartMenuUI();
    renderTideModal();
  });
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
    luckyText.textContent = `Jackpot odds have increased for another ${info.daysLeft} ${info.daysLeft === 1 ? "day" : "days"}!`;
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

modePolyglotBtn.addEventListener("click", () => {
  closeModeDropup();
  renderPolyglotModal();
  polyglotModal.classList.remove("hidden");
  syncStartMusic();
});

polyglotPlayBtn.addEventListener("click", () => {
  polyglotModal.classList.add("hidden");
  startMenu.classList.add("hidden");
  syncStartMusic();
  startPolyglotRound();
});

polyglotClose.addEventListener("click", () => {
  polyglotModal.classList.add("hidden");
  syncStartMusic();
});
polyglotModal.addEventListener("click", (e) => {
  if (e.target === polyglotModal) {
    polyglotModal.classList.add("hidden");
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
  if (aiSettingsBadge) {
    const ready = typeof isCustomAiReady === "function" && isCustomAiReady();
    aiSettingsBadge.textContent = ready
      ? `${CUSTOM_AI_PROVIDERS[customAiConfig.provider].label}`
      : "OFF";
    aiSettingsBadge.classList.toggle("active", ready);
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

let aiDraft = null;

function setAiStatus(msg, kind = "") {
  if (!aiStatusMsg) return;
  aiStatusMsg.textContent = msg;
  aiStatusMsg.className = kind;
}

function renderAiModal() {
  if (!aiDraft) aiDraft = { ...customAiConfig };
  const meta = CUSTOM_AI_PROVIDERS[aiDraft.provider] || CUSTOM_AI_PROVIDERS.gemini;
  if (aiToggleBtn) {
    aiToggleBtn.textContent = aiDraft.enabled ? "ENABLED" : "DISABLED";
    aiToggleBtn.classList.toggle("enabled", aiDraft.enabled);
  }
  if (aiProviderGrid) {
    for (const btn of aiProviderGrid.querySelectorAll(".ai-provider-btn")) {
      btn.classList.toggle("active", btn.dataset.provider === aiDraft.provider);
    }
  }
  if (aiEndpointGroup) aiEndpointGroup.classList.toggle("hidden", !meta.needsEndpoint);
  if (aiEndpointInput) {
    aiEndpointInput.placeholder = meta.defaultEndpoint || "https://...";
    if (aiEndpointInput.value !== aiDraft.endpoint) aiEndpointInput.value = aiDraft.endpoint;
  }
  if (aiKeyGroup) aiKeyGroup.classList.toggle("hidden", aiDraft.provider === "ollama");
  if (aiKeyInput && aiKeyInput.value !== aiDraft.apiKey) {
    aiKeyInput.value = aiDraft.apiKey;
  }
  if (aiModelInput) {
    aiModelInput.placeholder = meta.modelPlaceholder;
    if (aiModelInput.value !== aiDraft.model) aiModelInput.value = aiDraft.model;
  }
}

function openAiModal() {
  aiDraft = { ...customAiConfig };
  renderAiModal();
  setAiStatus(
    aiDraft.verified ? `Verified: ${aiDraft.model}` : "Input API and Verify to enable.",
    aiDraft.verified ? "ok" : ""
  );
  aiModal.classList.remove("hidden");
}

function closeAiModal() {
  if (aiModal) aiModal.classList.add("hidden");
  renderSettingsModal();
}

if (openAiSettingsBtn) {
  openAiSettingsBtn.addEventListener("click", openAiModal);
}
if (aiClose) {
  aiClose.addEventListener("click", closeAiModal);
}
if (aiModal) {
  aiModal.addEventListener("click", (e) => {
    if (e.target === aiModal) closeAiModal();
  });
}

if (aiToggleBtn) {
  aiToggleBtn.addEventListener("click", () => {
    if (!aiDraft) return;
    if (!aiDraft.verified && !aiDraft.enabled) {
      setAiStatus("Click Verify first to enable.", "err");
      return;
    }
    aiDraft.enabled = !aiDraft.enabled;
    customAiConfig = { ...aiDraft };
    saveCustomAiConfig();
    renderAiModal();
    renderSettingsModal();
    setAiStatus(aiDraft.enabled ? "Custom AI enabled." : "Custom AI disabled.", aiDraft.enabled ? "ok" : "");
  });
}

if (aiProviderGrid) {
  aiProviderGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".ai-provider-btn");
    if (!btn || !aiDraft) return;
    const prov = btn.dataset.provider;
    if (!CUSTOM_AI_PROVIDERS[prov] || prov === aiDraft.provider) return;
    const meta = CUSTOM_AI_PROVIDERS[prov];
    aiDraft.provider = prov;
    aiDraft.endpoint = meta.defaultEndpoint;
    aiDraft.model = meta.defaultModel;
    aiDraft.verified = false;
    aiDraft.enabled = false;
    renderAiModal();
    setAiStatus("Enter details and click Verify");
  });
}

for (const [el, field] of [
  [aiEndpointInput, "endpoint"],
  [aiKeyInput, "apiKey"],
  [aiModelInput, "model"],
]) {
  if (!el) continue;
  el.addEventListener("input", () => {
    if (!aiDraft) return;
    aiDraft[field] = el.value.trim();
    aiDraft.verified = false;
    aiDraft.enabled = false;
    if (aiToggleBtn) {
      aiToggleBtn.textContent = "DISABLED";
      aiToggleBtn.classList.remove("enabled");
    }
  });
}

if (aiVerifyBtn) {
  aiVerifyBtn.addEventListener("click", async () => {
    if (!aiDraft) return;
    aiDraft.endpoint = aiEndpointInput ? aiEndpointInput.value.trim() : aiDraft.endpoint;
    aiDraft.apiKey = aiKeyInput ? aiKeyInput.value.trim() : aiDraft.apiKey;
    aiDraft.model = aiModelInput ? aiModelInput.value.trim() : aiDraft.model;
    aiVerifyBtn.disabled = true;
    setAiStatus("Verifying model connection...");
    const res = await verifyAndTestCustomAi(aiDraft);
    aiVerifyBtn.disabled = false;
    if (!res.ok) {
      aiDraft.verified = false;
      aiDraft.enabled = false;
      customAiConfig = { ...aiDraft };
      saveCustomAiConfig();
      renderAiModal();
      renderSettingsModal();
      setAiStatus(res.error, "err");
      return;
    }
    aiDraft.verified = true;
    aiDraft.enabled = true;
    customAiConfig = { ...aiDraft };
    customAiCache.clear();
    saveCustomAiConfig();
    renderAiModal();
    renderSettingsModal();
    setAiStatus(`Verified (tested: (ocean -> island: ${res.reply}) (answer))`, "ok");
  });
}

if (aiClearBtn) {
  aiClearBtn.addEventListener("click", () => {
    customAiConfig = {
      enabled: false,
      provider: "gemini",
      endpoint: "",
      model: "gemini-3.8-flash",
      apiKey: "",
      verified: false,
    };
    aiDraft = { ...customAiConfig };
    customAiCache.clear();
    saveCustomAiConfig();
    renderAiModal();
    renderSettingsModal();
    setAiStatus("Cleared saved AI settings.");
  });
}
