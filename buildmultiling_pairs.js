const fs = require('fs');
const https = require('https');
const zlib = require('zlib');
const readline = require('readline');

const TARGET_LANGS = ['es', 'fr', 'de', 'it', 'pt'];

const BANNED_WORDS = new Set([
  'water', 'earth', 'air', 'fire', 'energy', 'life', 'time', 'space', 'sound', 'light', 
  'heat', 'cold', 'hot', 'thing', 'stuff', 'object', 'human', 'nature', 'matter', 
  'type', 'kind', 'sort', 'part', 'whole', 'good', 'bad',
  // Spanish
  'agua', 'tierra', 'aire', 'fuego', 'energia', 'vida', 'tiempo', 'espacio', 'sonido', 'luz',
  // French
  'eau', 'terre', 'air', 'feu', 'energie', 'vie', 'temps', 'espace', 'son', 'lumiere',
  // German
  'wasser', 'erde', 'luft', 'feuer', 'energie', 'leben', 'zeit', 'raum', 'klang', 'licht',
  // Portuguese
  'agua', 'terra', 'ar', 'fogo', 'energia', 'vida', 'tempo', 'espaco', 'som', 'luz'
]);

const ALLOWED_RELATIONS = new Set([
  'RelatedTo', 'AtLocation', 'UsedFor', 'Causes', 'PartOf', 'IsA', 
  'CapableOf', 'HasProperty', 'MadeOf', 'SymbolOf', 'CreatedBy', 'HasPrerequisite'
]);

const MIN_WEIGHT = 2.0;
const csvUrl = 'https://s3.amazonaws.com/conceptnet/downloads/2019/edges/conceptnet-assertions-5.7.0.csv.gz';

console.log(`Downloading ConceptNet...`);
console.log(`Targeting languages: ${TARGET_LANGS.join(', ')}`);

https.get(csvUrl, (res) => {
  if (res.statusCode !== 200) {
    console.error(`Failed to download. Status: ${res.statusCode}`);
    return;
  }

  const gunzip = zlib.createGunzip();
  const rl = readline.createInterface({
    input: res.pipe(gunzip),
    crlfDelay: Infinity
  });

  const pairsByLang = {};
  TARGET_LANGS.forEach(lang => { pairsByLang[lang] = new Set(); });

  rl.on('line', (line) => {
    const parts = line.split('\t');
    if (parts.length < 5) return;

    const relation = parts[1].replace('/r/', '');
    if (!ALLOWED_RELATIONS.has(relation)) return;

    // CHANGED: Regex only allows letters and underscores (no numbers!)
    const extractConcept = (uri) => {
      const match = uri.match(/^\/c\/([a-z]{2})\/([a-z_]+)$/);
      if (!match) return null;
      
      const word = match[2].replace(/_/g, ' ');
      
      // CHANGED: Filter out words that are too short (under 3 letters)
      if (word.length < 3) return null;
      
      return { lang: match[1], word };
    };

    const startConcept = extractConcept(parts[2]);
    const endConcept = extractConcept(parts[3]);

    if (!startConcept || !endConcept) return; 
    if (startConcept.lang !== endConcept.lang) return;
    if (!TARGET_LANGS.includes(startConcept.lang)) return;
    
    const startWord = startConcept.word;
    const endWord = endConcept.word;

    if (startWord === endWord) return;

    try {
      const info = JSON.parse(parts[4]);
      if (info.weight < MIN_WEIGHT) return;
    } catch (e) { return; }

    if (BANNED_WORDS.has(startWord) || BANNED_WORDS.has(endWord)) return;

    const sortedPair = [startWord, endWord].sort();
    const pairString = `${sortedPair[0]}||${sortedPair[1]}`;
    pairsByLang[startConcept.lang].add(pairString);
  });

  rl.on('close', () => {
    console.log('\nParsing complete!');
    TARGET_LANGS.forEach(lang => {
      const pairs = pairsByLang[lang];
      const filename = `pairs_${lang}.txt`;
      console.log(`[${lang.toUpperCase()}] Found ${pairs.size} clean connections. Writing to ${filename}...`);
      fs.writeFileSync(filename, Array.from(pairs).join('\n'));
    });
    console.log('Done!');
  });
});