// So btw this is AI.js if you couldnt read the name
let pipeline, env, cos_sim;
let tfInitPromise = null;
async function initTransformers() {
  if (pipeline) return;
  if (tfInitPromise) return tfInitPromise;
  tfInitPromise = (async () => {
    const mod = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
    pipeline = mod.pipeline;
    env = mod.env;
    cos_sim = mod.cos_sim;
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
  })();
  return tfInitPromise;
}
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
  return gameMode === "polyglot" && polyglotMod !== "en";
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
  await initTransformers();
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

async function fetchWithTimeout(url, timeoutMs, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

const CUSTOM_AI_KEY = "hopstone_custom_ai_v1";
const CUSTOM_AI_PROVIDERS = {
  gemini: {
    label: "Gemini",
    needsKey: true,
    needsEndpoint: false,
    defaultEndpoint: "",
    defaultModel: "gemini-3.8-flash",
    modelPlaceholder: "gemini-3.8-flash",
  },
  openrouter: {
    label: "OpenRouter",
    needsKey: true,
    needsEndpoint: false,
    defaultEndpoint: "",
    defaultModel: "google/gemini-3.8-flash",
    modelPlaceholder: "google/gemini-3.8-flash",
  },
  ollama: {
    label: "Ollama",
    needsKey: false,
    needsEndpoint: true,
    defaultEndpoint: "http://localhost:11434",
    defaultModel: "qwen2.5:3b",
    modelPlaceholder: "qwen2.5:3b",
  },
  custom: {
    label: "Custom API",
    needsKey: false,
    needsEndpoint: true,
    defaultEndpoint: "http://localhost:1234/v1",
    defaultModel: "local-model",
    modelPlaceholder: "model-id",
  },
};

const customAiCache = new Map();

function loadCustomAiConfig() {
  const def = {
    enabled: false,
    provider: "gemini",
    endpoint: "",
    model: "gemini-3.8-flash",
    apiKey: "",
    verified: false,
  };
  try {
    const raw = localStorage.getItem(CUSTOM_AI_KEY);
    if (!raw) return def;
    const p = JSON.parse(raw);
    if (!p || typeof p !== "object") return def;
    const prov = CUSTOM_AI_PROVIDERS[p.provider] ? p.provider : "gemini";
    return {
      enabled: Boolean(p.enabled),
      provider: prov,
      endpoint: typeof p.endpoint === "string" ? p.endpoint.trim() : "",
      model: typeof p.model === "string" && p.model.trim()
        ? p.model.trim()
        : CUSTOM_AI_PROVIDERS[prov].defaultModel,
      apiKey: typeof p.apiKey === "string" ? p.apiKey.trim() : "",
      verified: Boolean(p.verified),
    };
  } catch {
    return def;
  }
}

let customAiConfig = loadCustomAiConfig();

function saveCustomAiConfig() {
  try {
    localStorage.setItem(CUSTOM_AI_KEY, JSON.stringify(customAiConfig));
  } catch {}
}

function isCustomAiReady(cfg = customAiConfig) {
  if (!cfg || !cfg.enabled || !cfg.verified || !cfg.model) return false;
  const meta = CUSTOM_AI_PROVIDERS[cfg.provider];
  if (!meta) return false;
  if (meta.needsKey && !cfg.apiKey) return false;
  if (meta.needsEndpoint && !cfg.endpoint) return false;
  return true;
}

function normalizeBaseUrl(url, fallback) {
  const raw = (url || fallback || "").trim().replace(/\/+$/, "");
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `http://${raw}`;
}

function buildCustomJudgePrompt(fromWord, toWord) {
  return (
    `You are a judge in a semantic word-bridge game. ` +
    `Can "${fromWord}" connect directly to "${toWord}" in one logical hop ` +
    `(synonym, category, compound, strong real world association, or shared context)? ` +
    `Reply strictly with only YES or NO.`
    // if they reply with anything else i banish them to the shadow realm
    // so yeah dont worry i got it covered
  );
}

function parseJudgeYesNo(text) {
  if (typeof text !== "string") return null;
  const upper = text.trim().toUpperCase();
  const hasYes = /\bYES\b/.test(upper);
  const hasNo = /\bNO\b/.test(upper);
  if (hasYes && !hasNo) return true;
  if (hasNo && !hasYes) return false;
  if (upper.startsWith("YES")) return true;
  if (upper.startsWith("NO")) return false;
  return null;
}

async function verifyProviderModel(cfg) {
  const model = (cfg.model || "").trim();
  if (!model) return { ok: false, error: "Enter a model name first." };
  const prov = cfg.provider;

  if (prov === "gemini") {
    if (!cfg.apiKey) return { ok: false, error: "Enter your Gemini API key." };
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cfg.apiKey)}`,
      5000
    );
    if (!res.ok) {
      return { ok: false, error: `Gemini rejected request (HTTP ${res.status}).` };
    }
    const data = await res.json();
    const list = (data.models || []).filter(
      (m) => !m.supportedGenerationMethods || m.supportedGenerationMethods.includes("generateContent")
    );
    const exact = list.some((m) => m.name === `models/${model}` || m.name === model);
    if (!exact) {
      const sample = list
        .map((m) => (m.name || "").replace(/^models\//, ""))
        .filter((n) => n.includes("gemini"))
        .slice(0, 3);
      return {
        ok: false,
        error: sample.length
          ? `Model "${model}" not found. Available: ${sample.join(", ")}`
          : `Model "${model}" not found in Gemini API.`,
      };
    }
    return { ok: true };
  }

  if (prov === "openrouter") {
    if (!cfg.apiKey) return { ok: false, error: "Enter your OpenRouter API key." };
    const res = await fetchWithTimeout("https://openrouter.ai/api/v1/models", 5000);
    if (!res.ok) return { ok: false, error: `OpenRouter models check failed (HTTP ${res.status}).` };
    const data = await res.json();
    const list = data.data || [];
    if (!list.some((m) => m.id === model)) {
      return { ok: false, error: `Model "${model}" not found on OpenRouter.` };
    }
    return { ok: true };
  }

  if (prov === "ollama") {
    const base = normalizeBaseUrl(cfg.endpoint, "http://localhost:11434").replace(/\/api\/chat$/i, "");
    const res = await fetchWithTimeout(`${base}/api/tags`, 4000);
    if (!res.ok) return { ok: false, error: `Ollama returned HTTP ${res.status}.` };
    const data = await res.json();
    const list = (data.models || []).map((m) => m.name || m.model).filter(Boolean);
    const found = list.some((n) => n === model || n === `${model}:latest`);
    if (!found) {
      return {
        ok: false,
        error: list.length
          ? `Model "${model}" not installed. Found: ${list.slice(0, 3).join(", ")}`
          : `No models found in Ollama. Run: ollama pull ${model}`,
      };
    }
    return { ok: true };
  }

  const base = normalizeBaseUrl(cfg.endpoint, "").replace(/\/chat\/completions$/i, "");
  if (!base) return { ok: false, error: "Enter an endpoint URL." };
  try {
    const headers = {};
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    const res = await fetchWithTimeout(`${base}/models`, 4000, { headers });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.data) && data.data.length > 0 && !data.data.some((m) => m.id === model)) {
        return { ok: false, error: `Model "${model}" not listed at endpoint.` };
      }
    }
  } catch {}
  return { ok: true };
}

async function callCustomAiRaw(fromWord, toWord, cfg = customAiConfig, timeoutMs = 5500) {
  const prompt = buildCustomJudgePrompt(fromWord, toWord);
  const prov = cfg.provider;
  const model = cfg.model.trim();

  if (prov === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetchWithTimeout(url, timeoutMs, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 512 },
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  if (prov === "ollama") {
    const base = normalizeBaseUrl(cfg.endpoint, "http://localhost:11434").replace(/\/api\/chat$/i, "");
    const res = await fetchWithTimeout(`${base}/api/chat`, timeoutMs, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        keep_alive: "10m",
        options: { num_predict: 8, temperature: 0 },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data?.message?.content || "";
  }

  const url = prov === "openrouter"
    ? "https://openrouter.ai/api/v1/chat/completions"
    : (() => {
        const b = normalizeBaseUrl(cfg.endpoint, "");
        return /\/chat\/completions$/i.test(b) ? b : `${b}/chat/completions`;
      })();
  const headers = { "Content-Type": "application/json" };
  if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
  if (prov === "openrouter") {
    headers["HTTP-Referer"] = window.location.origin;
    headers["X-Title"] = "Hopstone";
  }
  if (/api\.anthropic\.com/i.test(url)) {
    headers["anthropic-dangerous-direct-browser-access"] = "true";
  }
  const res = await fetchWithTimeout(url, timeoutMs, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 8,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "";
}

async function verifyAndTestCustomAi(cfg) {
  const testTimeoutMs = cfg.provider === "ollama" || cfg.provider === "custom" ? 25000 : 10000;
  try {
    const check = await verifyProviderModel(cfg);
    if (!check.ok) return check;
    const reply = await callCustomAiRaw("ocean", "island", cfg, testTimeoutMs);
    const parsed = parseJudgeYesNo(reply);
    if (parsed === null) {
      return { ok: false, error: `Unexpected reply: "${reply.slice(0, 40)}"` };
    }
    return { ok: true, reply: parsed ? "YES" : "NO" };
  } catch (err) {
    if (err && err.name === "AbortError") {
      return {
        ok: false,
        error: cfg.provider === "ollama"
          ? "Timed out waiting for Ollama . Try clicking Verify again or warm up the model."
          : "Request timed out.",
      };
    }
    const hint = cfg.provider === "ollama"
      ? " (Make sure Ollama is running with OLLAMA_ORIGINS=*)"
      : "";
    return { ok: false, error: `${err?.message || "Connection failed"}${hint}` };
  }
}

async function askCustomAiJudge(fromWord, toWord) {
  if (!isCustomAiReady()) return null;
  const key = `${customAiConfig.provider}|${customAiConfig.model}|${makePairKey(fromWord, toWord)}`;
  if (customAiCache.has(key)) return customAiCache.get(key);
  try {
    if (typeof checkingLabel !== "undefined") {
      checkingLabel = "asking custom ai...";
    }
    const reply = await callCustomAiRaw(fromWord, toWord, customAiConfig, 5500);
    const verdict = parseJudgeYesNo(reply);
    if (verdict !== null) {
      customAiCache.set(key, verdict);
      console.log(`${fromWord} -> ${toWord}: Custom AI (${customAiConfig.model}) = ${verdict}`);
      return verdict;
    }
  } catch {}
  return null;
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
  const result = mode === "syn" ? new Map() : new Set();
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
        if (!w) continue;
        if (mode === "syn") {
          if (!result.has(w)) result.set(w, j + 1);
        } else {
          result.add(w);
        }
      }
    }
    if (allOk) cache.set(word, result);
  } catch {}
  return result;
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
  let isDatamuseSyn = false;
  if (inPairs) {
    mult = Math.max(mult, 1.10);
    hasApi = true;
  }

  const fromForms = getWordForms(fromWord);
  const toForms = getWordForms(toWord);
  const hasWordMatch = (set, forms) => forms.some((f) => set.has(f));
  const getBestSynRank = (map, forms) => {
    let best = Infinity;
    for (let i = 0; i < forms.length; i++) {
      const r = map.get(forms[i]);
      if (typeof r === "number" && r < best) best = r;
    }
    return best;
  };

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

  const bestSynRank = Math.min(
    getBestSynRank(fromSyn, toForms),
    getBestSynRank(toSyn, fromForms)
  );
  if (bestSynRank < Infinity) {
    isDatamuseSyn = true;
    let synMult = 1.35;
    if (bestSynRank === 1) synMult = 1.65;
    else if (bestSynRank <= 3) synMult = 1.58;
    else if (bestSynRank <= 8) synMult = 1.45;
    mult = Math.max(mult, synMult);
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

  return { mult, hasApi, isDatamuseSyn };
}

async function isLinked(fromWord, toWord) {
  lastLinkScore = null;
  lastLinkInPairs = false;
  lastLinkAiFailed = false;
  lastLinkMultiplier = 1;
  lastLinkHasApi = false;
  lastLinkDatamuseSyn = false;
  if (gameMode === "tutorial" && TUTORIAL_PAIRS.has(makePairKey(fromWord, toWord))) {
    return true;
  }

  const lang = gameMode === "polyglot" && polyglotMod !== "random"
    ? polyglotMod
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
    const { mult, hasApi, isDatamuseSyn } = await checkMomentumApis(fromWord, toWord, inPairs, modelId);
    lastLinkMultiplier = mult;
    lastLinkHasApi = hasApi;
    lastLinkDatamuseSyn = isDatamuseSyn;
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
  if (apiRes === true) return true;
  if (isCustomAiReady()) {
    const customVerdict = await askCustomAiJudge(fromWord, toWord);
    if (typeof customVerdict === "boolean") return customVerdict;
  }
  if (aiUnavailable && !apiRes) {
    return aiState === "loading" ? "unverified" : false;
  }
  return apiRes;
}
