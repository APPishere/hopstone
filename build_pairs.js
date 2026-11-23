const fs = require('fs');
const https = require('https');
const zlib = require('zlib');
const readline = require('readline');

const BANNED_WORDS = new Set([
  'water', 'earth', 'air', 'fire', 'energy', 'life', 'time', 'space', 'sound', 'light', 
  'heat', 'cold', 'hot', 'thing', 'stuff', 'object', 'human', 'nature', 'matter', 
  'type', 'kind', 'sort', 'part', 'whole', 'good', 'bad'
]);

const ALLOWED_RELATIONS = new Set([
  'RelatedTo', 'AtLocation', 'UsedFor', 'Causes', 'PartOf', 'IsA', 
  'CapableOf', 'HasProperty', 'MadeOf', 'SymbolOf', 'CreatedBy', 'HasPrerequisite'
]);

const MIN_WEIGHT = 2.0;

const csvUrl = 'https://s3.amazonaws.com/conceptnet/downloads/2019/edges/conceptnet-assertions-5.7.0.csv.gz';

console.log('Downloading ConceptNet... ');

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

  const pairs = new Set();

  rl.on('line', (line) => {
    const parts = line.split('\t');
    if (parts.length < 5) return;

    const relation = parts[1].replace('/r/', '');
    if (!ALLOWED_RELATIONS.has(relation)) return;

    const extractWord = (uri) => {
      const match = uri.match(/^\/c\/en\/([a-z_0-9]+)$/);
      if (!match) return null;
      return match[1].replace(/_/g, ' '); 
    };

    const startWord = extractWord(parts[2]);
    const endWord = extractWord(parts[3]);

    if (!startWord || !endWord) return; 
    if (startWord === endWord) return;
    try {
      const info = JSON.parse(parts[4]);
      if (info.weight < MIN_WEIGHT) return;
    } catch (e) {
      return;
    }

    if (BANNED_WORDS.has(startWord) || BANNED_WORDS.has(endWord)) return;

    const sortedPair = [startWord, endWord].sort();
    const pairString = `${sortedPair[0]}||${sortedPair[1]}`;
    
    pairs.add(pairString);
  });

  rl.on('close', () => {
    console.log(`\nParsing complete! Found ${pairs.size} valid connections.`);
    console.log('Writing to pairs.txt...');
    
    const output = Array.from(pairs).join('\n');
    fs.writeFileSync('pairs.txt', output);
    
    console.log('Done! Check your folder for pairs.txt.');
  });
});