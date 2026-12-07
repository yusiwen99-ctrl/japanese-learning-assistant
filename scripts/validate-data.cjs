const fs = require('node:fs');

function fail(message) {
  console.error('Data validation failed: ' + message);
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

const vocabulary = JSON.parse(fs.readFileSync('vocabulary.json', 'utf8'));
const curriculum = JSON.parse(fs.readFileSync('curriculum_n5.json', 'utf8'));
const html = fs.readFileSync('index.html', 'utf8');

assert(Array.isArray(vocabulary), 'vocabulary.json must contain an array');
assert(Array.isArray(curriculum), 'curriculum_n5.json must contain an array');

const wordsMatch = html.match(/const WORDS\s*=\s*(\[[\s\S]*?\]);/);
assert(wordsMatch, 'Could not locate the embedded WORDS array in index.html');
const embeddedWords = JSON.parse(wordsMatch[1]);

const lessonsMatch = html.match(/const LESSONS\s*=\s*(\[[\s\S]*?\]);\s*const \$/);
assert(lessonsMatch, 'Could not locate the embedded LESSONS array in index.html');
const embeddedLessons = JSON.parse(lessonsMatch[1]);

function uniqueById(items, label) {
  const seen = new Set();
  for (const item of items) {
    assert(item && typeof item.id === 'string', label + ' contains an item without a string id');
    assert(!seen.has(item.id), label + ' contains duplicate id ' + item.id);
    seen.add(item.id);
  }
  return seen;
}

const jsonWordIds = uniqueById(vocabulary, 'vocabulary.json');
const htmlWordIds = uniqueById(embeddedWords, 'index.html WORDS');
assert(jsonWordIds.size === htmlWordIds.size, 'Vocabulary counts differ between JSON and HTML');
for (const word of vocabulary) {
  const embedded = embeddedWords.find(item => item.id === word.id);
  assert(embedded, 'Vocabulary id missing from HTML: ' + word.id);
  for (const field of ['jp', 'kana', 'zh', 'lesson', 'category', 'verbClass', 'dictionary', 'masu', 'nai', 'te', 'ta', 'verbType', 'verbClassDetail', 'industryGroup']) {
    assert((word[field] ?? null) === (embedded[field] ?? null), 'Vocabulary mismatch for ' + word.id + ' field ' + field);
  }
}

function expectedForms(word) {
  const dictionary = word.dictionary;
  const type = word.verbType;
  if (dictionary === 'ある') return { masu: 'あります', nai: 'ない', te: 'あって', ta: 'あった' };
  if (dictionary === 'する' || dictionary.endsWith('する')) {
    const prefix = dictionary.slice(0, -2);
    return { masu: prefix + 'します', nai: prefix + 'しない', te: prefix + 'して', ta: prefix + 'した' };
  }
  if (dictionary === '来る') return { masu: '来ます', nai: '来ない', te: '来て', ta: '来た' };
  if (type === '一段') {
    const stem = dictionary.slice(0, -1);
    return { masu: stem + 'ます', nai: stem + 'ない', te: stem + 'て', ta: stem + 'た' };
  }
  const ending = dictionary.slice(-1);
  const stem = dictionary.slice(0, -1);
  const masuRow = { 'う': 'い', 'く': 'き', 'ぐ': 'ぎ', 'す': 'し', 'つ': 'ち', 'ぬ': 'に', 'ぶ': 'び', 'む': 'み', 'る': 'り' };
  const naiRow = { 'う': 'わ', 'く': 'か', 'ぐ': 'が', 'す': 'さ', 'つ': 'た', 'ぬ': 'な', 'ぶ': 'ば', 'む': 'ま', 'る': 'ら' };
  const teEnding = { 'う': 'って', 'つ': 'って', 'る': 'って', 'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', 'く': 'いて', 'ぐ': 'いで', 'す': 'して' };
  const taEnding = { 'う': 'った', 'つ': 'った', 'る': 'った', 'む': 'んだ', 'ぶ': 'んだ', 'ぬ': 'んだ', 'く': 'いた', 'ぐ': 'いだ', 'す': 'した' };
  if (dictionary === '行く') return { masu: '行きます', nai: '行かない', te: '行って', ta: '行った' };
  assert(masuRow[ending] && naiRow[ending] && teEnding[ending] && taEnding[ending], 'Unsupported verb ending for ' + word.id + ': ' + dictionary);
  return {
    masu: stem + masuRow[ending] + 'ます',
    nai: stem + naiRow[ending] + 'ない',
    te: stem + teEnding[ending],
    ta: stem + taEnding[ending]
  };
}

const industryGroups = new Set(['生产流程', '卫生与质量', '设备与防护', '质量与安全']);
for (const word of vocabulary.filter(item => item.category === '行业词汇')) {
  assert(industryGroups.has(word.industryGroup), 'Missing or invalid industryGroup for ' + word.id);
}

const verbs = vocabulary.filter(word => word.category === '动词');
for (const verb of verbs) {
  assert(['五段', '一段', '不规则'].includes(verb.verbClass), 'Invalid canonical verbClass for ' + verb.id);
  assert(verb.verbClass === verb.verbType, 'verbClass and verbType differ for ' + verb.id);
  for (const [form, expected] of Object.entries(expectedForms(verb))) {
    assert(verb[form] === expected, 'Incorrect ' + form + ' form for ' + verb.id + ': expected ' + expected + ', got ' + verb[form]);
  }
}

const jsonLessonIds = uniqueById(curriculum, 'curriculum_n5.json');
const htmlLessonIds = uniqueById(embeddedLessons, 'index.html LESSONS');
assert(jsonLessonIds.size === htmlLessonIds.size, 'Lesson counts differ between curriculum JSON and HTML');
for (const lesson of curriculum) {
  const embedded = embeddedLessons.find(item => item.id === lesson.id);
  assert(embedded, 'Lesson id missing from HTML: ' + lesson.id);
  assert(embedded.title === lesson.title, 'Lesson title mismatch for ' + lesson.id);
}

console.log('Validated ' + vocabulary.length + ' vocabulary items, ' + verbs.length + ' verb conjugation sets, and ' + curriculum.length + ' N5 lesson entries.');
