const fs = require('node:fs');
const vm = require('node:vm');

function fail(message) {
  console.error('Data validation failed: ' + message);
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

const vocabulary = JSON.parse(fs.readFileSync('vocabulary.json', 'utf8'));
const curriculum = JSON.parse(fs.readFileSync('curriculum_n5.json', 'utf8'));
const markup = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('assets/app.js', 'utf8');
const audioJs = fs.readFileSync('assets/audio.js', 'utf8');
const bootJs = fs.readFileSync('assets/boot.js', 'utf8');
const kanaJs = fs.readFileSync('assets/kana.js', 'utf8');
const readingJs = fs.readFileSync('assets/short-reading.js', 'utf8');
const sceneDialogueJs = fs.readFileSync('assets/scene-dialogues.js', 'utf8');
const grammarDictionaryJs = fs.readFileSync('assets/grammar-dictionary.js', 'utf8');
const readingCss = fs.readFileSync('assets/short-reading.css', 'utf8');
const chapter1Data = JSON.parse(fs.readFileSync('data/chapter1_prep.json', 'utf8'));
const chapter2Data = JSON.parse(fs.readFileSync('data/chapter2_japan.json', 'utf8'));
const chapter3Data = JSON.parse(fs.readFileSync('data/chapter3_global.json', 'utf8'));
const freeCultureData = JSON.parse(fs.readFileSync('data/free_culture.json', 'utf8'));
const audioManifest = JSON.parse(fs.readFileSync('audio-manifest.json', 'utf8'));
const storageJs = fs.readFileSync('assets/storage.js', 'utf8');
const backupJs = fs.readFileSync('assets/backup.js', 'utf8');
const progressJs = fs.readFileSync('assets/progress.js', 'utf8');
const timerJs = fs.readFileSync('assets/timer.js', 'utf8');
const appCss = fs.readFileSync('assets/app.css', 'utf8');
const illustrationJs = fs.readFileSync('assets/vocab-illustrations.js', 'utf8');
const html = markup + '\n' + storageJs + '\n' + backupJs + '\n' + progressJs + '\n' + timerJs + '\n' + audioJs + '\n' + bootJs + '\n' + appJs + '\n' + readingJs + '\n' + sceneDialogueJs + '\n' + appCss + '\n' + readingCss;

const navStart = markup.indexOf('<nav class="tabs"');
const navEnd = markup.indexOf('</nav>', navStart);
assert(navStart >= 0 && navEnd > navStart, 'Primary five-key navigation is missing');
const primaryNav = markup.slice(navStart, navEnd + 6);
const primaryNavPages = [...primaryNav.matchAll(/data-page="([^"]+)"/g)].map(match => match[1]);
assert(JSON.stringify(primaryNavPages) === JSON.stringify(['home', 'courses', 'kana', 'practice', 'progress']), 'Primary navigation must expose exactly five agreed destinations');
const runtimeSources = [markup, appJs, audioJs, bootJs, kanaJs, progressJs, appCss];
const hiddenAudioPrompts = [
  String.fromCharCode(0x6807, 0x51c6, 0x97f3, 0x9891, 0x7d20, 0x6750, 0x5f85, 0x8865),
  String.fromCharCode(0x8be5, 0x6761, 0x6807, 0x51c6, 0x97f3, 0x9891, 0x5c1a, 0x672a, 0x767b, 0x8bb0),
  String.fromCharCode(0x5df2, 0x4f7f, 0x7528, 0x8bbe, 0x5907, 0x8bed, 0x97f3, 0x515c, 0x5e95),
  String.fromCharCode(0x8be5, 0x52a8, 0x8bcd, 0x8f9e, 0x4e66, 0x5f62, 0x97f3, 0x9891, 0x5c1a, 0x672a, 0x767b, 0x8bb0)
];
assert(runtimeSources.every(source => hiddenAudioPrompts.every(prompt => !source.includes(prompt))), 'A legacy audio fallback diagnostic is still present in a runtime source');
assert(!(markup + appJs).includes(String.fromCodePoint(0x1f50a)), 'A legacy speaker emoji remains in a rendered source');
assert((markup + appJs).includes('class="speaker-icon"'), 'Unified SVG speaker controls are missing');
assert(markup.includes('data-action="review"') && markup.includes('data-action="course-records"') && markup.includes('class="tile data-center-card"'), 'My-page review, course-record, or data-management entries are missing');
assert(['home-brand-card','home-resume-card','home-vocab-card','home-industry-card'].every(name=>markup.includes(name)) && !markup.includes('home-reading-card') && markup.includes('単語トレーニング'), 'The restored four full-width homepage cards are incomplete');
assert(markup.includes('id="shortReading"') && markup.includes('id="readingDetail"') && markup.includes('short-reading.css'), 'Short-reading list, detail route, or stylesheet is missing');
assert(readingJs.includes('readingChapterTabs') && readingJs.includes('renderInteraction') && readingJs.includes('playDirect'), 'Four-tab reading UI and interactive voice choices are missing');
const readingSources = [chapter1Data, chapter2Data, chapter3Data, freeCultureData];
const missingReadingAudio = [];
readingSources.forEach(source => (source.articles || []).forEach(article => {
  (article.sentences || []).forEach(sentence => { if (!sentence.audioId || !audioManifest.entries[sentence.audioId]) missingReadingAudio.push(source.sourceId + ':' + article.id + ':' + sentence.audioId); });
  if (article.interaction) {
    const interaction = article.interaction;
    if (!interaction.audioId || !audioManifest.entries[interaction.audioId]) missingReadingAudio.push(source.sourceId + ':' + article.id + ':interaction:' + interaction.audioId);
    (interaction.options || []).forEach(option => { if (!option.audioId || !audioManifest.entries[option.audioId]) missingReadingAudio.push(source.sourceId + ':' + article.id + ':option:' + option.audioId); });
  }
}));
assert(missingReadingAudio.length === 0, 'Short-reading audio bindings are missing manifest entries: ' + missingReadingAudio.join(', '));
assert(audioManifest.entries.ch1_01_q && audioManifest.entries.ch1_01_q.text === '試験の開始まであと10分です。お手洗いは大丈夫ですか。', 'Chapter 1 Q05 question audio manifest mapping is missing or text-mismatched');
assert(readingJs.includes('singlePlayback=false') && readingJs.includes('index-1,true'), 'Interactive short-reading question audio must play its own manifest entry instead of an out-of-range sentence queue');

assert(['chapter1_prep','chapter2_japan','chapter3_global','free_culture'].every(key=>bootJs.includes(key)), 'Four independent reading data sources must load separately');
assert(chapter1Data.sourceId==='chapter1_prep' && chapter1Data.articles.length===3 && chapter1Data.protagonist.age===29, 'Chapter 1 must include the 29-year-old protagonist and three stories');
assert(chapter1Data.articles.every(article=>article.sentences.length===4 && article.interaction.options.length===2), 'Each Chapter 1 story must contain four sentences and two interactive choices');
assert(chapter2Data.sourceId==='chapter2_japan' && chapter2Data.articles.length===3 && chapter2Data.articles.every(article=>article.sentences.length===4 && article.vocabulary.length>=4 && article.grammar.length>=2), 'Chapter 2 must contain three complete stories with vocabulary and grammar notes');
assert(chapter3Data.sourceId==='chapter3_global' && chapter3Data.articles.length===3 && chapter3Data.articles.every(article=>article.sentences.length===4 && article.vocabulary.length>=4 && article.grammar.length>=2), 'Chapter 3 must contain three complete stories with vocabulary and grammar notes');
assert([...chapter2Data.articles,...chapter3Data.articles].every(article=>article.sentences.every(sentence=>audioManifest.entries[sentence.audioId] && audioManifest.entries[sentence.audioId].text===sentence.jp && audioManifest.entries[sentence.audioId].reading===sentence.kana)), 'Every Chapter 2/3 sentence must map to matching VOICEVOX text and kana');
assert(Object.keys(audioManifest.entries).filter(id=>/^ch[23]_0[1-3]_s[1-4]$/.test(id)).length===24, 'All 24 Chapter 2/3 VOICEVOX manifest entries are required');
assert(freeCultureData.articles.length===41 && freeCultureData.articles[0].title==='JR大阪駅・車内アナウンス' && freeCultureData.articles[1].title==='JR東京駅・車内アナウンス', 'Free-culture reading must contain ten stories with Osaka and Tokyo permanently first');
assert(freeCultureData.articles.slice(0,35).every((article,index)=>article.pinned===true && article.pinnedOrder===index+1 && article.number===String(index+1).padStart(2,'0')) && freeCultureData.articles[2].id==='free-yaoya-03' && freeCultureData.articles[2].sentences.length===12 && freeCultureData.articles[3].id==='free-konbini-04' && freeCultureData.articles[3].sentences.length===12 && freeCultureData.articles[4].id==='free-supermarket-05' && freeCultureData.articles[4].sentences.length===12 && freeCultureData.articles[5].id==='free-sakana-06' && freeCultureData.articles[5].sentences.length===12 && freeCultureData.articles[6].id==='free-gyudon-07' && freeCultureData.articles[6].sentences.length===12 && freeCultureData.articles[7].id==='free-chuka-08' && freeCultureData.articles[7].sentences.length===12 && freeCultureData.articles[8].id==='free-curry-09' && freeCultureData.articles[8].sentences.length===12 && freeCultureData.articles[9].id==='free-sushi-10' && freeCultureData.articles[9].sentences.length===12 && freeCultureData.articles[10].id==='free-ramen-11' && freeCultureData.articles[10].sentences.length===12 && freeCultureData.articles[11].id==='free-izakaya-12' && freeCultureData.articles[11].sentences.length===12 && freeCultureData.articles[12].id==='free-tokyo-13' && freeCultureData.articles[12].sentences.length===12 && freeCultureData.articles[13].id==='free-osaka-14' && freeCultureData.articles[13].sentences.length===12 && freeCultureData.articles[14].id==='free-kyoto-15' && freeCultureData.articles[14].sentences.length===12 && freeCultureData.articles[15].id==='free-nara-16' && freeCultureData.articles[15].sentences.length===12 && freeCultureData.articles[16].id==='free-kobe-17' && freeCultureData.articles[16].sentences.length===12 && freeCultureData.articles[17].id==='free-nagoya-18' && freeCultureData.articles[17].sentences.length===12 && freeCultureData.articles.slice(35).every((article,index)=>article.pinned!==true && article.sentences.length===6) && freeCultureData.articles.slice(18,23).every(article=>article.sentences.length===12) && freeCultureData.articles.slice(23,35).map(article=>article.sentences.length).join(',')==='9,10,10,9,10,10,10,10,10,10,10,10', 'Osaka, Tokyo, Yaoya, Konbini and Supermarket are pinned 01-18; six six-sentence stories follow in order 19-24');
assert(readingJs.includes('Number(Boolean(b.pinned))') && readingJs.includes('Number(a.pinnedOrder)||999'), 'Pinned free-culture articles must always sort ahead of every non-pinned future article');
assert(['reading02_1','reading02_2','reading02_3','reading02_4','reading02_5','reading03_1','reading03_2','reading03_3',...Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>'reading'+String(i+4).padStart(2,'0')+'_'+(j+1))).flat()].every(id=>audioManifest.entries[id]), 'All 44 free-culture VOICEVOX manifest entries are required');
assert(freeCultureData.articles[1].sentences.length===3 && freeCultureData.articles[1].scene==='JR山手线（JY01）列车即将抵达东京站，播报左侧车门开启及新干线、各条JR干线与丸之内线换乘提示。', 'Tokyo pinned announcement must contain exactly three Japanese sentences and the approved synopsis');
assert(freeCultureData.articles.every(article=>article.sentences.every(sentence=>audioManifest.entries[sentence.audioId] && audioManifest.entries[sentence.audioId].text===sentence.jp && audioManifest.entries[sentence.audioId].reading===sentence.kana)), 'Every free-culture sentence must map to matching Japanese text, kana, and a unique audio entry');
const shippedAudioEntries=Object.entries(audioManifest.entries);
assert(shippedAudioEntries.length===1407 && new Set(shippedAudioEntries.map(([,entry])=>entry.src)).size===1407, 'The audio manifest must contain exactly 1407 unique shipped audio paths');
// 2026-12-20 hamster cards: 12 life-state sentences, Nanami .mp3.b64.
assert(Array.from({length:12},(_,i)=>'hamster'+String(i+1).padStart(2,'0')).every(id=>audioManifest.entries[id]&&audioManifest.entries[id].src.endsWith('.mp3.b64')), 'All 12 hamster card audio entries are required');
// 2026-12-19 audio fill: course 11-25 (105), trio listening gaps (32) and
// the 240 words without audio ship as .mp3.b64; every manifest src must
// exist on disk so a missing file can never hide behind TTS again.
const missingAudioFiles=shippedAudioEntries.filter(([,entry])=>!entry.src||!fs.existsSync(entry.src)).map(([id,entry])=>id+':'+entry.src);
assert(missingAudioFiles.length===0, 'Audio manifest entries point at missing files: '+missingAudioFiles.join(', '));
assert(vocabulary.every(word=>audioManifest.entries[word.id]&&audioManifest.entries[word.id].src), 'All 446 vocabulary words must have a dedicated audio entry');
assert(Object.keys(audioManifest.entries).filter(id=>/^trio_(n4_l(0[1-9]|1[0-9]|2[0-5])|n5_l0[78])_/.test(id)).length===152, 'All 152 trio listening entries are required');
assert(!Object.keys(audioManifest.entries).some(id=>/^reading01_[1-5]$/.test(id)), 'Legacy JR Tokyo audio manifest IDs must be removed');
assert(!audioManifest.entries.reading03_4 && !freeCultureData.articles[1].sentences.some(sentence=>sentence.audioId==='reading03_4'), 'Tokyo English announcement and its audio mapping must be removed');
assert(Object.keys(audioManifest.entries).filter(id=>/^ch1_0[1-3]_(?:s[1-4]|q|a|b)$/.test(id)).length===21, 'All 21 Chapter 1 multi-role VOICEVOX manifest entries are required');
assert(readingJs.includes("PREF_KEY='kotonoha.shortReading.display.v1'") && readingJs.includes('jp:true,zh:true,kana:false,romaji:false'), 'Short-reading display preferences or defaults are missing');
assert(audioJs.includes('rate===0.8?0.8') && audioJs.includes('data-audio-rate="0.8"'), 'Shared audio engine must support 0.8x playback');
assert(!/[\p{Extended_Pictographic}]/u.test(markup+appJs), 'Emoji glyphs must not appear in homepage or application interface source');
assert(vocabulary.length === 446, 'The complete vocabulary set must contain exactly 446 entries (v001-v446)');
const illustrationContext = { window: {} };
vm.runInNewContext(illustrationJs, illustrationContext);
const illustrationApi = illustrationContext.window.KOTONOHA_VOCAB_ART;
assert(illustrationApi && typeof illustrationApi.themeFor === 'function' && typeof illustrationApi.render === 'function', 'Wafu vocabulary SVG illustration API is missing');
assert(vocabulary.every(word => illustrationApi.themes.includes(illustrationApi.themeFor(word)) && illustrationApi.render(word).includes('<svg')), 'Every vocabulary entry must resolve to a dedicated lightweight inline SVG theme');
assert(illustrationApi.themes.length >= 40, 'The illustration library must include a broad set of distinct semantic SVG themes');
assert(!illustrationJs.includes('<img') && !illustrationJs.includes('http://') && !illustrationJs.includes('https://'), 'Vocabulary illustrations must not load raster images or external resources');
assert(markup.includes('vocab-illustrations.js') && markup.includes('id="flashcardIllustration"') && appJs.includes('vocabIllustrationHtml'), 'Vocabulary illustration asset must be loaded and rendered in flashcards, lists, and detail modal');
assert(appJs.includes('vocabVisibleLimit=30') && appJs.includes('vocab-load-more') && appJs.includes('getFilteredVocabulary'), 'The vocabulary list must use incremental rendering and share filters with flashcards');
assert(markup.includes('id="vocabCategoryTabs"') && markup.includes('data-vocab-status="unknown"') && markup.includes('data-vocab-status="known"'), 'Eight-category horizontal chips and mastery filters are missing');
assert(appCss.includes('.vocab-illustration--list') && appCss.includes('.vocab-illustration--flashcard') && appCss.includes('.vocab-illustration--detail'), 'Vocabulary illustration microcard styles are incomplete');
assert(appJs.includes('function formatQuestionHtml(value)') && appJs.includes("replace(/\\\\n/g,'<br>')") && appJs.includes('formatQuestionHtml(q.question)'), 'Literal \\n question-stem normalization is missing');

assert(vocabulary.every(word => typeof word.accent === 'string' && typeof word.example === 'string' && typeof word.exampleZh === 'string'), 'All vocabulary entries must carry explicit accent/example fields');
assert(vocabulary.every(word => ['0','1','2','3','4','5'].includes(word.accent) && typeof word.accentSource === 'string' && word.accentSource.length > 0), 'All 446 words must carry Tokyo accent 0-5 with source note');
assert(vocabulary.every(word => word.example.length >= 5 && word.example.length <= 12), 'Every vocabulary example must stay within 5–12 Japanese characters');
const allowedVocabularyCategories = ['demonstratives','people','food_items','places','time_numbers','verbs','adj_adv','expressions'];
assert(vocabulary.every(word => typeof word.pos === 'string' && word.pos.length > 0 && allowedVocabularyCategories.includes(word.category)), 'Every vocabulary entry must preserve pos and use one of the eight semantic categories');
assert(vocabulary.every(word => ['动词','verb'].includes(word.pos) === (word.category === 'verbs')), 'Verb POS and semantic category must remain aligned');
const categoryCounts = Object.fromEntries(allowedVocabularyCategories.map(category => [category, vocabulary.filter(word => word.category === category).length]));
assert(allowedVocabularyCategories.every(category => categoryCounts[category] > 0), 'All eight semantic vocabulary categories must contain entries');
assert(categoryCounts.demonstratives >= 16 && categoryCounts.people >= 17 && categoryCounts.time_numbers >= 30 && categoryCounts.adj_adv >= 24, 'Core vocabulary category allocations must retain all audited entries while allowing future expansion');
const industryWords = vocabulary.filter(word => word.pos === '行业词汇');
assert(industryWords.length === 50, 'The food-manufacturing vocabulary set must contain exactly 50 entries');
const industryAudioEntries = industryWords.filter(word => audioManifest.entries[word.id] && audioManifest.entries[word.id].src === 'audio/industry/word_' + word.id + '.mp3');
assert(industryAudioEntries.length === 50, 'All 50 industry words must map to dedicated MP3 manifest entries');
assert(markup.includes('profile-title') && markup.includes('profile-subtitle') && !markup.includes('マイページ｜我的') && !markup.includes('<b>日语综合模拟考试</b>'), 'My page header must be refined and must not duplicate the mock exam entry');
assert(appJs.includes("['reading','日语短文'") && !appJs.includes("['dictionary','文法ロジック辞典'"), 'The home introduction must not duplicate the grammar dictionary entry');
assert(markup.includes('id="listenShuffleToggle"') && appJs.includes('function toggleListeningShuffle()') && appJs.includes('getListeningQuestion()'), 'Listening shuffle and restore-order controls are missing');

assert(['n5LevelTrigger','n4LevelTrigger','n3LevelTrigger'].every(id=>markup.includes('id="'+id+'"')), 'N5/N4/N3 course level panels are incomplete');
assert(appJs.includes('function openCoursePracticeRecords('), 'Course practice records modal handler is missing');

assert(markup.includes('id="kanaArea"') && markup.includes('data-page="kana"'), 'Basic kana learning page must be reachable from the main navigation');
assert(/function appendStudyInterval\(startAt,endAt(?:,|\))/.test(timerJs) && timerJs.includes('function endTimer()'), 'Study-time accounting and manual timer controls must live in the timer service');
assert(!appJs.includes('function appendStudyInterval(startAt,endAt)') && !appJs.includes('function endTimer()'), 'Application code must not duplicate extracted timer behavior');
assert(backupJs.includes('function migrateBackupPayload(data)') && backupJs.includes('function mergeBackupState(current,incoming)'), 'Backup migration and merge policies must live in the extracted backup service');
assert(!appJs.includes('function migrateBackupPayload(data)') && !appJs.includes('function mergeBackupState(current,incoming)'), 'Application code must not duplicate the extracted backup service');
assert(progressJs.includes('function persistPracticeCompletion(module,collection,record)') && !appJs.includes('function persistPracticeCompletion(module,collection,record)'), 'Atomic practice completion must live in the extracted progress service');
assert(appJs.includes('KotonohaStorage.getItem(KEY)') && appJs.includes('KotonohaStorage.commitState('), 'Startup reads and state updates must use the shared transactional storage adapter');
assert(!appJs.includes('localStorage.getItem(KEY)') && !appJs.includes('localStorage.setItem(KEY,'), 'Application persistence must not bypass the storage adapter');
assert(appJs.includes("const TEST_MODE=new URLSearchParams(window.location.search).get('mode')==='test';const KEY=TEST_MODE?'jpStudyApp_test_v1':'jpStudyApp_v1';"), 'Formal and test sandbox modes must use independent storage keys');
assert(appJs.includes("badge.textContent='[测试沙盒模式 - 数据不计入正式学习]'"), 'Test sandbox mode must display its data-isolation warning');
const adapterContext={window:{localStorage:{values:new Map([['jpStudyApp_v1','legacy']]),getItem(key){return this.values.has(key)?this.values.get(key):null;},setItem(key,value){this.values.set(key,String(value));}}}};
vm.runInNewContext(storageJs,adapterContext);
assert(adapterContext.window.KotonohaStorage.getItem('jpStudyApp_v1')==='legacy','Storage adapter must delegate reads without transforming persisted data');
let adapterState={known:[]};
assert(adapterContext.window.KotonohaStorage.commitState({getState:()=>adapterState,setState:nextState=>{adapterState=nextState;},mutatorFn:nextState=>{nextState.known.push('日本語');},key:'jpStudyApp_v1'})===true,'Storage adapter must commit learner state successfully');
assert(adapterContext.window.localStorage.values.get('jpStudyApp_v1')==='{"known":["日本語"]}','Storage adapter must write the exact serialized learner state');
const deniedContext={window:{get localStorage(){throw new Error('storage denied');}}};
vm.runInNewContext(storageJs,deniedContext);
let deniedRead=false;try{deniedContext.window.KotonohaStorage.getItem('jpStudyApp_v1');}catch(error){deniedRead=error.message==='storage denied';}
assert(deniedRead,'Storage adapter must preserve browser storage exceptions for caller recovery');
console.log('Validated the extracted browser storage adapter and exception propagation.');


// KOTONOHA brand identity checks: protect the approved product naming and core homepage lockup.
assert(html.includes('<title>言和 · ことのは | KOTONOHA</title>'), 'KOTONOHA document title is missing');
const storageNoticePosition=html.indexOf('id="storageNotice"');
assert(storageNoticePosition>html.indexOf('</header>')&&storageNoticePosition<html.indexOf('<main>'),'Storage failure notice must remain visible outside individual page sections');
assert(html.includes('class="brand-lockup"') && html.includes('class="brand-symbol"'), 'KOTONOHA header brand lockup is missing');
assert(html.includes('home-brand-card') && html.includes('言葉で世界をつなぐ'), 'KOTONOHA homepage brand/category card is missing');
assert(html.includes('--color-accent:#B98270') && html.includes('--color-brand:#82917D') && html.includes('--terra:var(--color-accent)') && html.includes('--green:var(--color-brand)'), 'KOTONOHA semantic brand color tokens or legacy aliases are missing');
assert(!html.includes('<title>日语学习助手</title>'), 'Legacy generic document title must not replace the approved brand');

// iOS Safari/Chrome recording compatibility: type detection must be optional and Blob MIME must reflect the actual recording.
assert(html.includes("typeof MediaRecorder.isTypeSupported==='function'"), 'MediaRecorder type support detection must tolerate browsers without isTypeSupported');
assert(/(?:recordingChunks|chunks)\.find\(\s*(?:chunk|c)\s*=>\s*(?:chunk|c)\.type\)\?\.type/.test(appJs), 'Recording Blob MIME must fall back to the actual chunk type');
assert(html.includes("if(document.hidden)") && html.includes("window.addEventListener('pagehide'"), 'Background and page-exit recording cleanup hooks are missing');


const embeddedWords = vocabulary;
assert(appJs.includes('const WORDS=window.KOTONOHA_WORDS;'), 'Application must use the canonical vocabulary loaded from vocabulary.json');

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
  if (dictionary === '来る' || dictionary.endsWith('来る')) {
    const prefix = dictionary.slice(0, -2);
    return { masu: prefix + '来ます', nai: prefix + '来ない', te: prefix + '来て', ta: prefix + '来た' };
  }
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
  if (dictionary === '行く' || dictionary.endsWith('行く')) {
    const prefix = dictionary.slice(0, -2);
    return { masu: prefix + '行きます', nai: prefix + '行かない', te: prefix + '行って', ta: prefix + '行った' };
  }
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

for (const word of vocabulary) {
  for (const field of ['jp', 'kana', 'zh', 'lesson', 'category']) {
    assert(typeof word[field] === 'string' && word[field].trim().length > 0, 'Missing required vocabulary field ' + field + ' for ' + word.id);
  }
}

const adjectives = vocabulary.filter(word => word.pos === 'い形容词' || word.pos === 'な形容词');
for (const adjective of adjectives) {
  for (const field of ['negative', 'past', 'pastNegative', 'adverb']) {
    assert(adjective.adjectiveForms && typeof adjective.adjectiveForms[field] === 'string' && adjective.adjectiveForms[field].length > 0, 'Missing adjective form ' + field + ' for ' + adjective.id);
  }
}

const verbs = vocabulary.filter(word => ['动词','verb'].includes(word.pos));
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
const validLessonLevelTags = new Set(['N5', 'N4', 'N5_N4', 'review']);
for (const lesson of curriculum) {
  assert(validLessonLevelTags.has(lesson.levelTag), 'Missing or invalid lesson levelTag for ' + lesson.id);
}
for (const lesson of curriculum) {
  const embedded = embeddedLessons.find(item => item.id === lesson.id);
  assert(embedded, 'Lesson id missing from HTML: ' + lesson.id);
  const preservedLegacyMetadata = new Set(['n5-l15', 'n5-l16', 'n5-l17', 'n5-l18', 'n5-l19', 'n5-l20']);
  for (const field of ['level', 'levelTag', 'title', 'topics', 'status']) {
    if (preservedLegacyMetadata.has(lesson.id) && ['title', 'topics'].includes(field)) continue;
    assert(JSON.stringify(embedded[field] ?? null) === JSON.stringify(lesson[field] ?? null), 'Lesson metadata mismatch for ' + lesson.id + ' field ' + field);
  }
}


function countTopLevelArrayItems(source, startIndex) {
  const open = source.indexOf('[', startIndex);
  assert(open >= 0, 'Expected an array at position ' + startIndex);
  let depth = 0;
  let quote = null;
  let escaped = false;
  let commas = 0;
  let hasValue = false;
  for (let i = open; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char;
      if (depth === 1) hasValue = true;
    } else if (char === '[') {
      depth++;
      if (depth === 2) hasValue = true;
    } else if (char === ']') {
      depth--;
      if (depth === 0) return hasValue ? commas + 1 : 0;
    } else if (char === ',' && depth === 1) {
      commas++;
    }
  }
  fail('Unclosed array while checking course content');
}

const foundationStart = html.indexOf('const FOUNDATION_LESSONS=');
assert(foundationStart >= 0, 'FOUNDATION_LESSONS is missing');
const foundationEnd = html.indexOf('\nlet foundationIndex', foundationStart);
assert(foundationEnd >= 0, 'FOUNDATION_LESSONS block is not closed');
const foundationSource = html.slice(foundationStart, foundationEnd);
const foundationEntries = [...foundationSource.matchAll(/['"](n[45]-l\d+)['"]:\{\s*(?:(?:["']id["']\s*:\s*["']n[45]-l\d+["'])\s*,\s*)?["']?title["']?\s*:/g)];
const expectedFoundationIds = curriculum.map(item => item.id).sort();
const actualFoundationIds = foundationEntries.map(match => match[1]).sort();
assert(JSON.stringify(actualFoundationIds) === JSON.stringify(expectedFoundationIds), 'Foundation lesson content IDs do not cover all unlocked N5/N4 lessons');
const lesson7Source=foundationSource.slice(foundationSource.indexOf("'n5-l07':{"),foundationSource.indexOf("'n5-l08':{"));
const lesson8Source=foundationSource.slice(foundationSource.indexOf("'n5-l08':{"),foundationSource.indexOf("'n5-l09':{"));
const lesson9Source=foundationSource.slice(foundationSource.indexOf("'n5-l09':{"),foundationSource.indexOf("'n5-l10':{"));
const lesson10Source=foundationSource.slice(foundationSource.indexOf("'n5-l10':{"),foundationSource.indexOf("'n5-l11':{"));
assert(countTopLevelArrayItems(lesson7Source,lesson7Source.indexOf('sections:'))===8,'Lesson 7 must contain eight distinct teaching sections');
assert(countTopLevelArrayItems(lesson7Source,lesson7Source.indexOf('questions:'))>=8,'Lesson 7 must contain at least eight interactive questions');
assert(countTopLevelArrayItems(lesson8Source,lesson8Source.indexOf('sections:'))===3,'Lesson 8 must contain three complete grammar sections');
assert(countTopLevelArrayItems(lesson8Source,lesson8Source.indexOf('questions:'))>=8,'Lesson 8 must contain at least eight interactive questions');
const lesson8AudioIds=['example_n5_l08_01','example_n5_l08_02','example_n5_l08_03','example_n5_l08_04','example_n5_l08_05','example_n5_l08_06','example_n5_l08_07','dialogue_n5_l08_01','listen_n5_l08_01','listen_n5_l08_02'];
assert(lesson8AudioIds.every(id=>audioManifest.entries[id]&&audioManifest.entries[id].src),'Lesson 8 core examples, dialogue, and listening must all map to existing audio manifest entries');
assert(countTopLevelArrayItems(lesson9Source,lesson9Source.indexOf('sections:'))===3,'Lesson 9 must contain three complete grammar sections');
assert(countTopLevelArrayItems(lesson9Source,lesson9Source.indexOf('questions:'))>=8&&countTopLevelArrayItems(lesson9Source,lesson9Source.indexOf('questions:'))<=10,'Lesson 9 must contain eight to ten interactive questions');
const lesson9AudioIds=['example_n5_l09_01','example_n5_l09_02','example_n5_l09_03','example_n5_l09_04','example_n5_l09_05','example_n5_l09_06','example_n5_l09_07','example_n5_l09_kara_01','example_n5_l09_kara_02','example_n5_l09_kara_03','dialogue_n5_l09_01','listen_n5_l09_01','listen_n5_l09_02'];
assert(lesson9AudioIds.every(id=>audioManifest.entries[id]&&audioManifest.entries[id].src),'Lesson 9 seven core examples, three kara examples, dialogue, and listening must all map to existing audio manifest entries');
assert(countTopLevelArrayItems(lesson10Source,lesson10Source.indexOf('sections:'))===3,'Lesson 10 must retain three complete grammar sections');
assert(countTopLevelArrayItems(lesson10Source,lesson10Source.indexOf('questions:'))===15,'Lesson 10 must retain exactly fifteen interactive questions');
const lesson10AudioIds=['example_n5_l10_01','example_n5_l10_02','example_n5_l10_03','example_n5_l10_04','example_n5_l10_05','example_n5_l10_06','example_n5_l10_07'];
assert(lesson10AudioIds.every(id=>audioManifest.entries[id]&&audioManifest.entries[id].src),'Lesson 10 seven core examples must all map to existing audio manifest entries');

const lesson11To14 = [];
for (let lessonNumber = 11; lessonNumber <= 14; lessonNumber++) {
  const id = 'n5-l' + String(lessonNumber).padStart(2, '0');
  const nextId = 'n5-l' + String(lessonNumber + 1).padStart(2, '0');
  const start = foundationSource.indexOf("'" + id + "':{");
  const end = foundationSource.indexOf("\n'" + nextId + "':{", start);
  assert(start >= 0 && end > start, 'Lesson ' + lessonNumber + ' content block is missing or malformed');
  const block = foundationSource.slice(start, end);
  assert(countTopLevelArrayItems(block, block.indexOf('sections')) === 3, 'Lesson ' + lessonNumber + ' must contain exactly three teacher grammar sections');
  const questionCount = countTopLevelArrayItems(block, block.indexOf('questions'));
  assert(questionCount >= 8 && questionCount <= 10, 'Lesson ' + lessonNumber + ' must contain eight to ten interactive questions');
  assert(block.includes('dialogue') && block.includes('kana') && block.includes('text') && block.includes('zh'), 'Lesson ' + lessonNumber + ' dialogue must include Japanese, kana reading, and Chinese translation');
  const audioIds = [];
  for (let i = 1; i <= 6; i++) audioIds.push('example_n5_l' + String(lessonNumber).padStart(2, '0') + '_' + String(i).padStart(2, '0'));
  audioIds.push('dialogue_n5_l' + String(lessonNumber).padStart(2, '0') + '_01');
  assert(audioIds.every(audioId => audioManifest.entries[audioId] && audioManifest.entries[audioId].src && audioManifest.entries[audioId].text), 'Lesson ' + lessonNumber + ' examples and dialogue must map to audio manifest transcription and src');
  lesson11To14.push({ id, block, questionCount, audioIds });
}
assert(html.includes("d.dialogue.kana||d.dialogue.reading"), 'Foundation dialogue renderer must display kana/reading when available');
for (const lesson of curriculum.filter(item => /^n5-l1[1-4]$/.test(item.id))) {
  assert(lesson.topics && lesson.topics.length >= 3, 'Curriculum topics are incomplete for ' + lesson.id);
}
assert(lesson11To14.length === 4, 'Lessons 11–14 validation coverage is incomplete');


const foundationDataContext = {};
vm.runInNewContext(foundationSource + '\nglobalThis.__foundationData = FOUNDATION_LESSONS; globalThis.__n5Review = N5_COMPREHENSIVE_REVIEW;', foundationDataContext);
const foundationData = foundationDataContext.__foundationData;
let strictQuestionCount = 0;
for (const [lessonId, lesson] of Object.entries(foundationData)) {
  assert(Array.isArray(lesson.questions), 'Interactive questions must be an array: ' + lessonId);
  for (let index = 0; index < lesson.questions.length; index++) {
    const q = lesson.questions[index];
    assert(Array.isArray(q) && q.length === 4, 'Question must be an exact four-element array: ' + lessonId + ' #' + (index + 1));
    assert(Array.isArray(q[1]) && q[1].length === 4 && q[1].every(option => typeof option === 'string' && option.trim()), 'Question must have four non-empty string options: ' + lessonId + ' #' + (index + 1));
    assert(Number.isInteger(q[2]) && q[2] >= 0 && q[2] <= 3, 'Correct answer index must be an integer from 0 to 3: ' + lessonId + ' #' + (index + 1));
    assert(typeof q[3] === 'string' && q[3].trim(), 'Question explanation must be a non-empty string: ' + lessonId + ' #' + (index + 1));
    strictQuestionCount++;
  }
}
assert(foundationData['n5-l25'].questions.length === 9, 'Lesson 25 condition/assumption lesson must contain exactly nine questions');
console.log('Strict question schema passed for ' + strictQuestionCount + ' questions across all foundation courses.');


const lesson15To20 = [];
for (let lessonNumber = 15; lessonNumber <= 20; lessonNumber++) {
  const id = 'n5-l' + String(lessonNumber).padStart(2, '0');
  const lesson = foundationData[id];
  assert(lesson && lesson.intro && lesson.intro.trim(), 'Lesson ' + lessonNumber + ' intro is missing');
  assert(Array.isArray(lesson.sections) && lesson.sections.length === 3, 'Lesson ' + lessonNumber + ' must contain exactly three grammar sections');
  const exampleIds = [];
  for (let sectionIndex = 0; sectionIndex < 3; sectionIndex++) {
    const section = lesson.sections[sectionIndex];
    assert(Array.isArray(section) && section.length >= 6, 'Lesson ' + lessonNumber + ' grammar section is malformed');
    assert(section[0] && section[1] && section[2] && section[3] && section[4], 'Lesson ' + lessonNumber + ' grammar explanation or examples are incomplete');
    assert(Array.isArray(section[5]) && section[5].length === 2, 'Lesson ' + lessonNumber + ' must register two core example audio IDs per section');
    exampleIds.push(...section[5]);
  }
  assert(exampleIds.length === 6, 'Lesson ' + lessonNumber + ' must contain exactly six core examples');
  assert(lesson.dialogue && lesson.dialogue.id && lesson.dialogue.text && lesson.dialogue.kana && lesson.dialogue.zh, 'Lesson ' + lessonNumber + ' dialogue must include Japanese, kana, and Chinese');
  const audioIds = [...exampleIds, lesson.dialogue.id];
  assert(audioIds.every(audioId => audioManifest.entries[audioId] && audioManifest.entries[audioId].src && audioManifest.entries[audioId].text), 'Lesson ' + lessonNumber + ' audio manifest mappings are incomplete');
  assert(lesson.questions.length >= 8 && lesson.questions.length <= 10, 'Lesson ' + lessonNumber + ' must contain eight to ten questions');
  assert(curriculum.some(item => item.id === id && item.topics && item.topics.length >= 3), 'Curriculum topics are incomplete for ' + id);
  lesson15To20.push({ id, exampleIds, audioIds });
}
assert(lesson15To20.length === 6, 'Lessons 15–20 validation coverage is incomplete');


const lesson21To25 = [];
for (let lessonNumber = 21; lessonNumber <= 25; lessonNumber++) {
 const id = 'n5-l' + String(lessonNumber).padStart(2, '0'), lesson = foundationData[id];
 assert(lesson && lesson.intro && lesson.intro.trim(), 'Lesson ' + lessonNumber + ' intro is missing');
 assert(Array.isArray(lesson.sections) && lesson.sections.length === 3, 'Lesson ' + lessonNumber + ' must contain exactly three grammar sections');
 const exampleIds = [];
 for (let sectionIndex = 0; sectionIndex < 3; sectionIndex++) {
  const section = lesson.sections[sectionIndex];
  assert(Array.isArray(section) && section.length === 6 && section[0] && section[1] && section[2] && section[3] && section[4], 'Lesson ' + lessonNumber + ' grammar section is incomplete');
  assert(section[3].includes('かな：') && section[3].includes('Romaji：') && section[3].includes('中文：') && section[4].includes('かな：') && section[4].includes('Romaji：') && section[4].includes('中文：'), 'Lesson ' + lessonNumber + ' examples must include kana, romaji, and Chinese');
  assert(Array.isArray(section[5]) && section[5].length === 2, 'Lesson ' + lessonNumber + ' must register two example audio IDs per section');
  exampleIds.push(...section[5]);
 }
 assert(lesson.dialogue && lesson.dialogue.id && lesson.dialogue.text && lesson.dialogue.kana && lesson.dialogue.zh, 'Lesson ' + lessonNumber + ' dialogue must include Japanese, kana, and Chinese');
 const audioIds = [...exampleIds, lesson.dialogue.id];
 assert(audioIds.every(audioId => audioManifest.entries[audioId] && audioManifest.entries[audioId].src && audioManifest.entries[audioId].text), 'Lesson ' + lessonNumber + ' audio manifest mappings are incomplete');
 assert(lesson.questions.length === 9, 'Lesson ' + lessonNumber + ' must contain exactly nine interactive questions');
 lesson21To25.push({ id, exampleIds, audioIds });
}
assert(lesson21To25.length === 5, 'Lessons 21–25 validation coverage is incomplete');
assert(appJs.includes('日本語の文字') && appJs.includes('日本語の構造'), 'Intro must contain the approved two modules');
assert((appJs.match(/class=\\?\"home-intro-module\\?\"/g)||[]).length===2, 'Intro must contain exactly two modules and no legacy sections');
assert(appJs.includes('inline-flex') && appJs.includes('home-intro-word') && appJs.includes('home-intro-particle'), 'Intro sentence blocks must use aligned inline-flex word capsules and particles');
assert(appJs.includes('n5-review-shortcut') && appJs.includes('N5_COMPREHENSIVE_REVIEW'), 'N5 comprehensive review shortcut or data is missing');
assert(foundationDataContext.__n5Review && foundationDataContext.__n5Review.questions.length === 35, 'N5 comprehensive review must contain exactly 35 test questions');
assert(foundationDataContext.__n5Review.quickReferences.some(group => group.title.includes('助词')) && foundationDataContext.__n5Review.quickReferences.some(group => group.title.includes('动词活用')), 'N5 review quick references are incomplete');
for (const question of foundationDataContext.__n5Review.questions) {
 assert(Array.isArray(question) && question.length === 4 && Array.isArray(question[1]) && question[1].length === 4, 'N5 review question schema must be four elements with four options');
 assert(Number.isInteger(question[2]) && question[2] >= 0 && question[2] <= 3 && typeof question[3] === 'string' && question[3].trim(), 'N5 review answer index or explanation is invalid');
}
for (let i = 0; i < foundationEntries.length; i++) {
  const start = foundationEntries[i].index;
  const end = i + 1 < foundationEntries.length ? foundationEntries[i + 1].index : foundationSource.length;
  const block = foundationSource.slice(start, end);
  assert(block.includes('sections') && block.includes('['), 'Lesson ' + foundationEntries[i][1] + ' has no teaching sections');
  const questionStart = block.indexOf('questions');
  assert(questionStart >= 0, 'Lesson ' + foundationEntries[i][1] + ' has no practice questions');
  assert(countTopLevelArrayItems(block, questionStart) >= 3, 'Lesson ' + foundationEntries[i][1] + ' has fewer than three practice questions');
}
const grammarStart = html.indexOf('const GRAMMAR_ITEMS=[');
assert(grammarStart >= 0, 'N5 grammar library is missing');
const grammarEnd = html.indexOf('\n];', grammarStart);
assert(grammarEnd >= 0, 'N5 grammar library is not closed');
const grammarSource = html.slice(grammarStart, grammarEnd);
const grammarIds = [...grammarSource.matchAll(/\{\s*"?id"?\s*:\s*['"](g\d+)['"]\s*,\s*"?lessonId"?\s*:\s*['"](n[45]-l\d+)['"]/g)];
assert(grammarIds.length === 68, 'Static grammar library must retain the 68 canonical N5 grammar points (g01-g23 and g33-g77)');
const grammarLevelTags = [...grammarSource.matchAll(/\{\s*"?id"?\s*:\s*['"](g\d+)['"]\s*,\s*"?lessonId"?\s*:\s*['"](n[45]-l\d+)['"]\s*,\s*"?lesson"?\s*:\s*['"]第\d+课['"]\s*,\s*"?levelTag"?\s*:\s*['"]([^'"]+)['"]/g)];
assert(grammarLevelTags.length === grammarIds.length, 'Every grammar point must declare an individual levelTag');
for (const match of grammarLevelTags) {
  assert(['N5', 'N4', 'N5_N4', 'review'].includes(match[3]), 'Invalid levelTag for grammar point ' + match[1] + ': ' + match[3]);
}
const particleGroupStart = grammarDictionaryJs.indexOf("{id:'particles',label:'助词角色图鉴',items:");
assert(particleGroupStart >= 0, '助词角色图鉴数据组缺失');
const particleItemsStart = grammarDictionaryJs.indexOf('items:', particleGroupStart) + 'items:'.length;
const particleItemsEnd = grammarDictionaryJs.indexOf(']},\n{id:\'switches\'', particleItemsStart) + 1;
assert(particleItemsStart >= 'items:'.length && particleItemsEnd > particleItemsStart, '助词角色图鉴数据结构不完整');
const particleItems = JSON.parse(grammarDictionaryJs.slice(particleItemsStart, particleItemsEnd));
const expectedParticleTitles = [
  'は · 话题聚光灯', 'も · 复制粘贴键', 'の · 所属粘合剂', 'か · 疑问小钩子 / 二选一',
  'に · 落脚点 / 时间点', 'へ · 方向路标', 'を · 动作靶心', 'で · 动作舞台 / 工具',
  'と · 牵手同伴 / 引用框', 'から · 起点开关 / 原因', 'まで · 终点线', 'が · 主角特写',
  'や · 举例省略号', 'ね / よ · 语气表情包', 'より · 比较标尺', 'ほど · 程度上限',
  'だけ · 纯粹限定框', 'しか · 排他聚光灯', 'ので · 礼貌因果桥', 'のに · 意外转折符',
  'し · 理由叠加器'
];
assert(particleItems.length === 21, '助词角色图鉴必须恰好包含21张卡片');
assert(JSON.stringify(particleItems.map(item => item[0])) === JSON.stringify(expectedParticleTitles), '助词角色图鉴必须按第1课起的N5/N4学习出场顺序排列');
assert(particleItems.filter(item => item[1] === 'N5').length === 14 && particleItems.filter(item => item[1] === 'N4').length === 7, '助词角色图鉴必须包含14个N5和7个N4核心助词');
assert(particleItems.every(item => item.length === 9 && ['N5', 'N4'].includes(item[1]) && item.slice(2).every(value => typeof value === 'string' && value.trim())), '每张助词卡片必须包含等级、出场课次、提问、说明及两句日语例句和中文释义');
console.log('Validated the 21-card N5/N4 particle guide: exact count, level split, learning order, metadata, and two bilingual examples per card.');

for (const lesson of curriculum) {
  const lessonNumber = Number(lesson.id.slice(-2));
  const expectedVocabularyIds = vocabulary.filter(word => word.lesson === (lesson.level === 'N4' ? 'N4第' + lessonNumber + '课' : '第' + lessonNumber + '课')).map(word => word.id);
  const expectedGrammarIds = grammarIds.filter(match => match[2] === lesson.id).map(match => match[1]);
  assert(JSON.stringify(lesson.vocabularyIds || []) === JSON.stringify(expectedVocabularyIds), 'Vocabulary links mismatch for ' + lesson.id);
  assert(JSON.stringify(lesson.grammarIds || []) === JSON.stringify(expectedGrammarIds), 'Grammar links mismatch for ' + lesson.id);
}
const lessonIdSet = new Set(curriculum.map(item => item.id));
for (const match of grammarIds) {
  assert(lessonIdSet.has(match[2]), 'Grammar point ' + match[1] + ' links to an unknown lesson ' + match[2]);
}
assert(html.includes('id="grammarSearch"') && html.includes('id="grammarList"'), 'Grammar search interface is incomplete');
assert(html.includes('function renderGrammar('), 'Grammar renderer is missing');

for (const id of ['flashcardCard', 'flashcardFront', 'flashcardProgress', 'flashcardJapanese', 'flashcardKana', 'flashcardMeaning', 'flashcardMeta', 'flashcardExtra', 'flashcardKnown', 'flashcardAudio', 'flashcardSpeech', 'flashcardSpeechStatus', 'flashcardPrevious', 'flashcardNext', 'flashcardShuffle']) {
  assert(html.includes('id="' + id + '"'), 'Missing interactive flashcard element ' + id);
}
assert(!html.includes('id="flashcardBack"') && !html.includes('id="flashcardFlip"') && !appJs.includes('function flipFlashcard('), 'Legacy flashcard flip/back elements must stay removed');
for (const name of ['renderFlashcard', 'nextFlashcard', 'previousFlashcard', 'shuffleFlashcards', 'playFlashcardAudio', 'markFlashcardKnown']) {
  assert(appJs.includes('function ' + name + '('), 'Missing interactive flashcard function ' + name);
}

for (const name of ['ADJ_QUESTIONS', 'KARA_QUESTIONS']) {
  const start = html.indexOf('const ' + name + '=');
  assert(start >= 0, name + ' is missing');
  assert(countTopLevelArrayItems(html, start) >= 15, name + ' has fewer than 15 review questions');
}

const staticDomIds = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const uniqueDomIds = new Set(staticDomIds);
assert(uniqueDomIds.size === staticDomIds.length, 'index.html contains duplicate DOM ids');
const legacyDetachedPracticeMountIds = new Set(['adjPractice', 'karaPractice']);
for (const match of html.matchAll(/\$\(['"]([^'"]+)['"]\)/g)) {
  assert(uniqueDomIds.has(match[1]) || legacyDetachedPracticeMountIds.has(match[1]), 'Static DOM reference has no matching element: ' + match[1]);
}
const pageIds = new Set([...markup.matchAll(/<section\b[^>]*\bid=["']([^"']+)["']/g)].map(match => match[1]));
for (const match of markup.matchAll(/data-page=["']([^"']+)["']/g)) {
  assert(pageIds.has(match[1]) || match[1] === 'practice', 'Tab points to a missing page: ' + match[1]);
}
for (const match of html.matchAll(/\bgo\(['"]([^'"]+)['"]\)/g)) {
  assert(pageIds.has(match[1]), 'Navigation points to a missing page: ' + match[1]);
}
const functionNames = new Set([...html.matchAll(/(?:function\s+([A-Za-z_$][\w$]*)\s*\(|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\()/g)].map(match => match[1] || match[2]));
for (const match of html.matchAll(/\bonclick=["']\s*([A-Za-z_$][\w$]*)\s*\(/g)) {
  assert(functionNames.has(match[1]), 'Button click handler is missing: ' + match[1]);
}
assert(html.includes('id="vocabTotal"') && html.includes("$('vocabTotal').textContent=WORDS.length"), 'Dynamic vocabulary count is not wired');


function extractArrayLiteral(source, name) {
  const declaration = new RegExp('(?:const|let|var)\\s+' + name + '\\s*=\\s*\\[');
  const match = declaration.exec(source);
  assert(match, 'Question bank is missing: ' + name);
  const start = source.indexOf('[', match.index);
  const stack = [];
  let quote = null;
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char;
      continue;
    }
    if (char === '[' || char === '{' || char === '(') stack.push(char);
    else if (char === ']' || char === '}' || char === ')') {
      stack.pop();
      if (!stack.length) {
        try {
          return require('node:vm').runInNewContext('(' + source.slice(start, i + 1) + ')', { LQ:(id,group,audio,kana,q,choices,a,zh,clue,why)=>({id,group,audio,kana,q,choices,a,zh,clue,why}), EQ:(id,group,kind,question,choices,answer,jp,kana,zh,why,distractors,audioText)=>({id,lessonId:'mockExam',index:Number(id.slice(1))-1,group,kind,question,choices,answer,jp,kana,zh,why,distractors,audioText:audioText||''}) });
        } catch (error) {
          fail('Cannot parse question bank ' + name + ': ' + error.message);
        }
      }
    }
  }
  fail('Unclosed question bank array: ' + name);
}

// Resumable practice and backup-restore regression checks.
for (const marker of [
  'function storeActivePractice(snapshot)',
  'function clearActivePractice(module)',
  'renderResumePracticeNotice();',
  "if(key==='activePractice')",
  '未完成练习记录格式不正确',
  'p.score>p.index+(p.answered?1:0)',
  'p.index>=total',
  'p.selected>=choices.length',
  "renderResumePracticeNotice();stats();alert(",
  'function renderResumePracticeNotice()',
  "module:'mockExam'",
  "module:'basicListening'",
  'answerMockQuestion(state.activePractice.selected,true)',
  'answerListening(state.activePractice.selected,true)',
  'function persistPracticeCompletion(module,collection,record)',
  "persistPracticeCompletion('mockExam','examSessions'",
  "persistPracticeCompletion('basicListening','listeningSessions'",
  "module:'industryListening'",
  'resumeIndustryListening()',
  'resumeMockExam()',
  'resumeBasicListening()',
  "module:'industryRoleplay'",
  "module:'industrySafety'",
  "module:'industryQuiz'",
  "module:'industryPractical'",
  "module:'industryKnowledge'",
  "module:'industryLanguage'",
  'resumeIndustryLanguageSafety()',
  'nextIndustryLanguageSafety()',
  'answerIndustryLanguageSafety(state.activePractice.selected,true)',
  'resumeIndustryKnowledgeExam()',
  'nextIndustryKnowledgeQuestion()',
  'answerIndustryKnowledge(state.activePractice.selected,true)',
  'sessionId:state.industryKnowledgeSessionId',
  'resumeIndustryPracticalExam()',
  'nextIndustryPracticalQuestion()',
  'answerIndustryPractical(state.activePractice.selected,true)',
  'order:industryPracticalOrder.slice()',
  'resumeIndustryQuiz()',
  'nextIndustryQuizQuestion()',
  'answerIndustryQuestion(state.activePractice.selected,true)',
  'resumeIndustrySafetyExam()',
  'nextIndustrySafetyQuestion()',
  'answerIndustrySafety(state.activePractice.selected,true)',
  'resumeIndustryRoleplay()',
  'nextIndustryRoleplay()',
  'answerIndustryListening(state.activePractice.selected,true)',
  'answerIndustryRoleplay(p.selected,true)',
  'if(industryRoleAnswered){const p=state.activePractice;if(p?.module===\'industryRoleplay\'&&Number.isInteger(p.selected))answerIndustryRoleplay(p.selected,true);}',
  'answerIndustrySafety(state.activePractice.selected,true)',
  'answerIndustryQuestion(state.activePractice.selected,true)',
  'answerIndustryPractical(state.activePractice.selected,true)',
  'answerIndustryKnowledge(state.activePractice.selected,true)',
  'answerIndustryLanguageSafety(state.activePractice.selected,true)',
  'nextIndustryListening()',
  'answerIndustryListening(state.activePractice.selected,true)'
  , 'else if(state.activePractice){renderResumePracticeNotice();}'
]) {
  assert(html.includes(marker), 'Missing resumable practice wiring: ' + marker);
}

// MediaRecorder runtime-error regression checks: always release tracks and avoid saving a failed recording.
for (const marker of ["let failed=false","recorder.onerror=e=>{","if(failed){","本次录音未保存。请检查麦克风权限或浏览器状态后重试。","stream.getTracks().forEach(t=>t.stop())"]) {
  assert(appJs.includes(marker), 'Missing recording failure safeguard: ' + marker);
}

// Responsive and mobile accessibility regression checks.
for(const marker of [".page .row>*{min-width:0;max-width:100%}",".page .field,.page input,.page select,.page textarea{min-width:0;max-width:100%}",".page table{display:block;max-width:100%;overflow-x:auto}",".tabs button{min-height:44px}"]){
 assert(html.includes(marker),'Missing small-screen overflow/touch safeguard: '+marker);
}
const mobileTabsStart=markup.indexOf('<nav class="tabs"');
const mobileTabsEnd=markup.indexOf('</nav>',mobileTabsStart);
assert(mobileTabsStart>=0&&mobileTabsEnd>mobileTabsStart,'The five-key bottom navigation must remain present');
const mobileTabsHtml=markup.slice(mobileTabsStart,mobileTabsEnd);
assert(mobileTabsHtml.split('<button').length-1===5,'Bottom navigation must retain exactly five destinations');
assert(html.includes(".tabs button{min-width:0;flex:1;padding:5px 2px;font-size:10px}"),'Bottom navigation must compact evenly on narrow screens');
assert(html.includes(".tabs{padding-left:2px;padding-right:2px}"),'Narrow bottom navigation must use compact horizontal padding');
assert(markup.includes('id="modal" class="hide modal-overlay"') && appCss.includes('.modal-overlay{position:fixed;inset:0;'),'The shared modal overlay class must cover the mobile viewport');
assert(markup.includes('<div class="card modal-sheet">') && appCss.includes('.modal-sheet{width:100%;max-height:min(80dvh,calc(100dvh - 24px));overflow:auto;overscroll-behavior:contain;'),'Modal content must use a scrollable, dynamic-viewport-bounded shared sheet');
assert(!/<[a-z][^>]*\\sstyle=/.test(markup),'Static page markup must use shared CSS classes instead of inline style attributes');
assert(html.includes('.app{max-width:980px;margin:auto;min-height:100vh;padding-bottom:90px}'),'Main content must reserve space above the fixed bottom navigation');
assert(html.includes('scroll-margin-bottom:calc(96px + env(safe-area-inset-bottom))'),'Focused form controls must scroll clear of the fixed bottom navigation on small screens');
assert(/max-height:min\(80dvh,calc\(100dvh - 24px\)\)(?:!important)?;overscroll-behavior:contain/.test(html),'Mobile modal height must follow the dynamic viewport and contain its own overscroll');
assert(html.includes('padding:9px 6px calc(9px + env(safe-area-inset-bottom))'),'Fixed bottom navigation must respect the iOS safe-area inset');
for (const marker of ["<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">","@media(max-width:560px)","@media(max-width:420px)","@media(max-width:380px)","@media(prefers-reduced-motion:reduce)","calc(9px + env(safe-area-inset-bottom))"]) {
  assert(html.includes(marker), 'Missing mobile layout/accessibility safeguard: ' + marker);
}
// Backup export/import contract checks: preserve portable data, validate source/version, and never resume a running timer.
assert(html.includes('function migrateBackupPayload(data)'), 'Backup imports must pass through an explicit version migration step');
assert(html.includes("const sourceVersion=data.schemaVersion||'1.0.0'"), 'Versionless legacy backups must be treated as schema 1.0.0');
assert(html.includes("const allowedKeys=['known','wrong','sessions'"), 'Backup migration must enforce the supported state-key whitelist');
assert(html.includes("e.message&&e.message.startsWith('备份包含不支持的数据字段：')"), 'Unsupported backup fields must produce a clear user-facing error');
assert(html.includes("replace(/^\\uFEFF/,'')"), 'Backup import must strip an actual leading Unicode BOM');
assert(html.includes("let reader;try{reader=new FileReader();}catch(constructorError){finishImport();"), 'FileReader construction failure must release the import lock and restore the button');
assert(html.includes('accept=".json,application/json,text/json"'), 'Backup picker must accept JSON files by extension and common MIME types');
const stripLeadingBom=vm.runInNewContext('(text)=>String(text||"").replace(/^\\uFEFF/,"")');
assert(stripLeadingBom("\uFEFF{\"state\":{}}")==="{\"state\":{}}", 'A UTF-8 BOM must be removed before JSON parsing');
assert(html.includes("return {...data,schemaVersion:'1.3.0',state:migratedState}"), 'Legacy backups must be normalized to the current schema and pause timers');
assert(html.includes("backupKey:KEY+'_autobackup_pre_import',backupValue:preImportBackup"), 'Backup import must pass the pre-import snapshot to transactional storage');
assert(html.includes("if(!commitState(next=>{Object.keys(next).forEach(key=>delete next[key]);Object.assign(next,merged);},{allowRecovery:true,backupKey:KEY+'_autobackup_pre_import',backupValue:preImportBackup})") && html.indexOf('if(!commitState(') < html.indexOf('storageReadError=null;'), 'Backup import must commit the merged state before updating in-memory recovery status');
const backupImportCommitPosition=html.indexOf('if(!commitState(next=>{Object.keys(next).forEach(key=>delete next[key]);Object.assign(next,merged);},{allowRecovery:true,backupKey:KEY+\'_autobackup_pre_import\',backupValue:preImportBackup})');
const backupImportRefreshSource=html.slice(backupImportCommitPosition,html.indexOf("alert('备份导入成功",backupImportCommitPosition));
assert(backupImportCommitPosition>=0 && ['renderLessons();','renderWords();','renderFlashcard();','renderIndustryProgress();','renderWrongReview();','renderResumePracticeNotice();','stats();'].every(call=>backupImportRefreshSource.includes(call)), 'Successful transactional backup import must refresh course status, vocabulary, flashcards, industry progress, wrong review, resume notice, and statistics');
// Validate every whitelisted backup field by its actual persisted data type.
const validationStart=html.indexOf('function validateBackupState(incoming){');
const validationEnd=html.indexOf('return true;}',validationStart)+'return true;}'.length;
const validationSource=html.slice(validationStart,validationEnd);
assert(validationStart>=0&&validationEnd>validationStart,'Could not isolate validateBackupState for behavioral tests');
const validateBackupState=vm.runInNewContext('('+html.slice(validationStart,validationEnd)+')');
const assertThrows=(fn,pattern,message)=>{let error=null;try{fn();}catch(e){error=e;}assert(error&&pattern.test(error.message),message);};
assertThrows(()=>validateBackupState({industryKnowledgeSessionId:123}),/专业考核场次标识格式不正确/,'Numeric industry session identifiers must be rejected');
assertThrows(()=>validateBackupState({industryKnowledgeSessionId:null}),/专业考核场次标识格式不正确/,'Null industry session identifiers must be rejected when explicitly present');
for(const key of ['sessions','listeningSessions','examSessions','industryWrong','industryKnowledgeSessions','industryKnowledgeWrong','industryLanguageSessions','industryRoleplaySessions','industryExamSessions','industrySafetySessions','industryQuizSessions','industryListeningSessions']){const invalid={};invalid[key]={};assertThrows(()=>validateBackupState(invalid),new RegExp('备份数据格式不正确：'+key),'Array backup field must reject object values: '+key);}
for(const key of ['wrong','lessonStatus','lessonStatusUpdatedAt','courseResults','courseWrong','timer']){const invalid={};invalid[key]=[];assertThrows(()=>validateBackupState(invalid),new RegExp('备份数据格式不正确：'+key),'Object backup field must reject array values: '+key);}
console.log('Validated backup schema field types, including the industry session identifier.');

const migrationStart=html.indexOf('function migrateBackupPayload(data){');
const migrationEnd=html.indexOf("return {...data,schemaVersion:'1.3.0',state:migratedState};}", migrationStart) + "return {...data,schemaVersion:'1.3.0',state:migratedState};}".length;
const migrateBackupPayload=vm.runInNewContext('(' + html.slice(migrationStart, migrationEnd) + ')');
const legacyPayload=migrateBackupPayload({state:{known:['legacy'],timer:{active:true,startedAt:123}}});
assert(legacyPayload.schemaVersion==='1.3.0' && legacyPayload.state.known[0]==='legacy', 'Versionless legacy backup was not migrated');
assert(legacyPayload.state.timer.active===false && legacyPayload.state.timer.startedAt===null, 'Migration must never resume an imported timer');
const fidelityFixture={schemaVersion:'1.1.0',exportedAt:'2026-12-08T06:00:00.000Z',app:'japanese-learning-assistant',state:{known:['食べ物','衛生管理','ことのは 🍊'],wrong:{'n5-q1':{question:'日本語を勉強します。',answer:'study 📚'}},sessions:[{id:'成績-01',score:14}],activePractice:{module:'mockExam',index:2,score:1,answered:false,selected:null,updatedAt:'2026-12-08T05:00:00.000Z'},timer:{active:true,startedAt:123}}};const decodedFixture=JSON.parse(JSON.stringify(fidelityFixture));const restoredFixture=migrateBackupPayload(decodedFixture);assert(restoredFixture.app===fidelityFixture.app&&restoredFixture.exportedAt===fidelityFixture.exportedAt,'Backup round-trip lost app or export metadata');assert(JSON.stringify(restoredFixture.state.known)===JSON.stringify(fidelityFixture.state.known),'Backup round-trip corrupted Japanese, Chinese, or emoji vocabulary');assert(restoredFixture.state.wrong['n5-q1'].question===fidelityFixture.state.wrong['n5-q1'].question&&restoredFixture.state.wrong['n5-q1'].answer===fidelityFixture.state.wrong['n5-q1'].answer,'Backup round-trip corrupted wrong-answer text');assert(restoredFixture.state.sessions[0].id==='成績-01'&&restoredFixture.state.sessions[0].score===14,'Backup round-trip corrupted exam history');assert(restoredFixture.state.activePractice.index===2&&restoredFixture.state.activePractice.updatedAt===fidelityFixture.state.activePractice.updatedAt,'Backup round-trip corrupted unfinished practice progress');assert(restoredFixture.state.timer.active===false&&restoredFixture.state.timer.startedAt===null,'Backup round-trip must keep timer paused');
assert(migrateBackupPayload({schemaVersion:'1.0.0',state:{known:[]}}).schemaVersion==='1.3.0', 'Schema 1.0.0 backup was not migrated');
assert(migrateBackupPayload({schemaVersion:'1.1.0',state:{known:[]}}).schemaVersion==='1.3.0', 'Schema 1.1.0 backup was not accepted');
for(const version of ['1.2.0','1.3.0']){
 const migrated=migrateBackupPayload({schemaVersion:version,app:'japanese-learning-assistant',state:{known:['version-'+version],courseWrongTombstones:{'n5-q1':'2026-12-08T08:00:00.000Z'}}});
 assert(migrated.schemaVersion==='1.3.0'&&migrated.state.known[0]==='version-'+version,'Schema '+version+' backup must migrate without losing vocabulary');
 assert(migrated.state.courseWrongTombstones['n5-q1']==='2026-12-08T08:00:00.000Z','Schema '+version+' backup must preserve course mistake deletion history');
}
const minimalLegacy=migrateBackupPayload({schemaVersion:'1.0.0',state:{known:['legacy-minimal']}});
assert(minimalLegacy.state.lessonStatusUpdatedAt&&Object.keys(minimalLegacy.state.lessonStatusUpdatedAt).length===0,'Legacy backups missing lesson status timestamps must receive an empty compatibility map');
assert(minimalLegacy.state.timer.active===false&&minimalLegacy.state.timer.startedAt===null,'Legacy backups with missing timer data must migrate to a paused timer');
let rejectedUnknownVersion=false;try{migrateBackupPayload({schemaVersion:'9.9.9',state:{}});}catch(e){rejectedUnknownVersion=e.message==='备份版本暂不兼容';}assert(rejectedUnknownVersion, 'Unknown backup schema must be rejected');
let rejectedForeignApp=false;try{migrateBackupPayload({app:'another-app',state:{}});}catch(e){rejectedForeignApp=e.message==='备份来源不匹配';}assert(rejectedForeignApp, 'Foreign application backup must be rejected');
let rejectedUnknownField=false;try{migrateBackupPayload({schemaVersion:'1.1.0',state:{unexpectedInjectedField:true}});}catch(e){rejectedUnknownField=e.message.includes('不支持的数据字段');}assert(rejectedUnknownField, 'Unknown state fields must be rejected');
for (const marker of ["schemaVersion:'1.3.0'","app:'japanese-learning-assistant'","state:{...state,timer:{...(state.timer||{}),active:false,startedAt:null}}","a.download='言和_KOTONOHA_学习记录备份-'+today()+'.json'","if(f.size>10*1024*1024)", "if(blob.size>10*1024*1024)", "reader.readAsText(f,'UTF-8')", "type:'application/json;charset=utf-8'","reader.onerror=()=>{finishImport();alert('文件读取失败，请重新选择备份文件。')}","if(data.app&&data.app!=='japanese-learning-assistant'&&data.app!=='日语学习助手')","const sourceVersion=data.schemaVersion||'1.0.0'","validateBackupState(backup.state)","const merged=mergeBackupState(state,backup.state)","merged.timer={...(merged.timer||{}),active:false,startedAt:null,lastActivity:0}"]) {
  assert(html.includes(marker), 'Missing backup import/export safeguard: ' + marker);
}
assert(html.includes("['__proto__','prototype','constructor'].includes(key)"), 'Backup merge must ignore prototype-polluting keys');
assert(html.includes("if(key==='activePractice'){if(b&&typeof b==='object'&&!Array.isArray(b)){const currentTime=Date.parse(a?.updatedAt||'')"), 'Backup merge must preserve current or newer unfinished practice when importing a backup');
assert(html.includes("if(state.activePractice!==null){try{validateBackupState({activePractice:state.activePractice});}catch(practiceError){") && html.includes("state.activePractice=null;save();showStorageNotice('检测到一条无法恢复的未完成练习记录"), 'Malformed locally stored practice progress must be discarded without blocking other learning records');
assert(html.includes("const latest=incomingIsNewer?item:previous;const combined=(key==='industryWrong'||key==='industryKnowledgeWrong')&&hasTimestamp?{...(incomingIsNewer?previous:item),...latest}:{...previous,...item};"), 'Backup merge must apply the newest timestamped industry mistake while preserving generic record merging');

assert(html.includes("(!Number.isFinite(incomingTime)||currentTime>incomingTime)"), 'Backup merge must preserve newer in-progress practice when an older backup has no timestamp');
const sessionIdStart=html.indexOf('function createSessionId(){');
const sessionIdEnd=html.indexOf('}',sessionIdStart)+1;
assert(sessionIdStart>=0&&sessionIdEnd>sessionIdStart,'Unique practice session ID helper is missing');
const sessionIdContext={Date,Math};
vm.runInNewContext(html.slice(sessionIdStart,sessionIdEnd),sessionIdContext);
const generatedSessionIds=[sessionIdContext.createSessionId(),sessionIdContext.createSessionId()];
assert(generatedSessionIds.every(id=>typeof id==='string'&&id.startsWith('session-'))&&generatedSessionIds[0]!==generatedSessionIds[1],'Completed practice sessions must receive distinct stable merge identities');
assert((html.match(/id:createSessionId\(\),date:today\(\),completedAt:new Date\(\)\.toISOString\(\),score:/g)||[]).length===9,'All nine completed practice session record types must carry unique IDs and completion timestamps for cross-browser merging');
const latestSessionStart=html.indexOf('function sortPracticeSessionsByCompletion(list){');
const latestSessionEnd=html.indexOf('\nfunction renderIndustryProgress()',latestSessionStart);
assert(latestSessionStart>=0&&latestSessionEnd>latestSessionStart,'Latest completed-session selector is missing');
const latestSessionContext={Date};
vm.runInNewContext(html.slice(latestSessionStart,latestSessionEnd),latestSessionContext);
const chronologicalSessions=[{id:'newer',date:'2026-12-08',completedAt:'2026-12-08T12:00:00.000Z',score:9},{id:'older',date:'2026-12-08',completedAt:'2026-12-08T09:00:00.000Z',score:4}];
assert(latestSessionContext.sortPracticeSessionsByCompletion(chronologicalSessions).map(x=>x.id).join(',')==='older,newer','N5 exam history must sort imported sessions by completion time rather than backup insertion order');
assert(html.includes('sortPracticeSessionsByCompletion(exams).slice(-5).reverse()'),'N5 learning report must display the five most recent exam sessions chronologically');
assert(latestSessionContext.latestPracticeSession(chronologicalSessions).id==='newer','Progress report must display the chronologically latest session after out-of-order cross-browser imports');
assert(latestSessionContext.latestPracticeSession([{id:'legacy-a',date:'2026-12-07',score:2},{id:'legacy-b',date:'2026-12-08',score:3}]).id==='legacy-b','Legacy sessions without completion timestamps must retain date-based latest-session behavior');
// Execute the actual browser merge function against repeat-import and cross-browser migration fixtures.
const mergeStart = html.indexOf('function mergeBackupState(');
const mergeEnd = html.indexOf('return merged;}', mergeStart) + 'return merged;}'.length;
assert(mergeStart >= 0 && mergeEnd > mergeStart, 'Could not isolate mergeBackupState for behavioral tests');
const mergeBackupState = vm.runInNewContext('(' + html.slice(mergeStart, mergeEnd) + ')');
// Persistence compatibility contract: keep the established local key and retain unknown local fields.
assert(html.includes("const TEST_MODE=new URLSearchParams(window.location.search).get('mode')==='test'") && html.includes("const KEY=TEST_MODE?'jpStudyApp_test_v1':'jpStudyApp_v1'"), 'Formal and test learner storage keys must remain distinct and unchanged');
assert(html.includes('state={...state,...saved};'), 'Unknown fields in locally stored learner state must survive initialization');
assert(html.includes('JSON.stringify(state)'), 'Saving learner state must serialize the complete state object, including forward-compatible fields');
const localExtensionFixture={known:['vocab-1'],futureLearnerFeature:{schema:7,notes:['keep-me']}};
const localExtensionRoundTrip=JSON.parse(JSON.stringify({...{known:[],wrong:{},sessions:[]},...localExtensionFixture}));
assert(localExtensionRoundTrip.futureLearnerFeature.notes[0]==='keep-me', 'Unknown local learner fields must survive a JSON persistence round-trip');

// Backup imports deliberately reject unknown keys instead of silently dropping fields.
// This is safer than partial restoration: the original backup remains untouched and the UI can report incompatibility.
const migrationContractStart=html.indexOf('function migrateBackupPayload(data){');
const migrationContractEnd=html.indexOf("return {...data,schemaVersion:'1.3.0',state:migratedState};}",migrationContractStart)+60;
const migrationContractContext={Error};
vm.runInNewContext(html.slice(migrationContractStart,migrationContractEnd),migrationContractContext);
let unknownBackupFieldRejected=false;
try{migrationContractContext.migrateBackupPayload({schemaVersion:'1.3.0',state:{known:['keep'],futureLearnerFeature:{schema:7}}});}
catch(error){unknownBackupFieldRejected=String(error.message).includes('futureLearnerFeature');}
assert(unknownBackupFieldRejected, 'Unknown backup fields must fail clearly rather than be silently discarded');

// Merge must preserve extension fields already present locally and must carry explicitly supported incoming fields.
const extensionMerge=mergeBackupState(
 {known:['v1'],futureLearnerFeature:{localOnly:true,shared:'old'}},
 {known:['v2'],futureLearnerFeature:{shared:'new',incomingOnly:true},anotherFutureField:['preserve']}
);
assert(extensionMerge.futureLearnerFeature.localOnly===true&&extensionMerge.futureLearnerFeature.shared==='new'&&extensionMerge.futureLearnerFeature.incomingOnly===true, 'Generic object extension fields must merge without dropping local-only fields');
assert(extensionMerge.anotherFutureField.length===1&&extensionMerge.anotherFutureField[0]==='preserve', 'Unknown array extension fields must be retained by merge');
assert(mergeBackupState(extensionMerge,{known:['v2']}).anotherFutureField[0]==='preserve', 'A later backup without an extension field must not erase the local extension field');

// Verify legacy backup migrations preserve data while normalizing timer state.
const migrationFnStart=html.indexOf('function migrateBackupPayload(data){');
const migrationFnEnd=html.indexOf("return {...data,schemaVersion:'1.3.0',state:migratedState};}",migrationFnStart)+60;
const migrationContext={Error};
vm.runInNewContext(html.slice(migrationFnStart,migrationFnEnd),migrationContext);
for(const version of ['1.0.0','1.1.0','1.2.0','1.3.0']){
 const migrated=migrationContext.migrateBackupPayload({schemaVersion:version,app:'japanese-learning-assistant',state:{known:['a'],sessions:[{score:5}],timer:{active:true,startedAt:123,lastActivity:456}}});
 assert(migrated.schemaVersion==='1.3.0'&&migrated.state.known[0]==='a'&&migrated.state.sessions.length===1,'Legacy schema '+version+' must migrate without losing learning history');
 assert(migrated.state.timer.active===false&&migrated.state.timer.startedAt===null&&migrated.state.timer.lastActivity===0,'Migrated backup timers must always start paused');
}
const backupValidationStart=html.indexOf('function validateBackupState(incoming){');
const backupValidationEnd=html.indexOf('return true;}',backupValidationStart)+'return true;}'.length;
const practiceFixture=[{choices:['A','B'],c:['A','B']}];
const validationContext={Error,LISTENING_QUESTIONS:practiceFixture,INDUSTRY_LISTENING:practiceFixture,INDUSTRY_ROLEPLAY:practiceFixture,INDUSTRY_SAFETY_QUESTIONS:practiceFixture,INDUSTRY_QUESTIONS:practiceFixture,INDUSTRY_PRACTICAL_QUESTIONS:practiceFixture,INDUSTRY_KNOWLEDGE_QUESTIONS:practiceFixture,INDUSTRY_LANGUAGE_SAFETY:practiceFixture};
vm.runInNewContext(html.slice(backupValidationStart,backupValidationEnd),validationContext);
assert(validationContext.validateBackupState({examSessions:[{date:'2026-12-08',score:8,total:10}]}),'Legacy session records without IDs must remain importable');
const practiceModules=['mockExam','basicListening','industryListening','industryRoleplay','industrySafety','industryQuiz','industryPractical','industryKnowledge','industryLanguage'];
const validPractice=(module,overrides={})=>({module,index:0,score:0,answered:false,selected:null,...(module==='industryPractical'?{order:[0]}:{}),...(module==='industryKnowledge'?{sessionId:'ik-session-1'}:{}),...(module==='mockExam'?{questions:[{question:'Question?',choices:['A','B'],answer:0}]}:{}),...overrides});
for(const module of practiceModules){
 assert(validationContext.validateBackupState({activePractice:validPractice(module)}),'Valid resumable practice state must pass validation: '+module);
 let rejectedIndex=false;try{validationContext.validateBackupState({activePractice:validPractice(module,{index:1})});}catch(error){rejectedIndex=true;}
 assert(rejectedIndex,'Out-of-range resumable practice index must be rejected: '+module);
 let rejectedChoice=false;try{validationContext.validateBackupState({activePractice:validPractice(module,{answered:true,selected:2})});}catch(error){rejectedChoice=true;}
 assert(rejectedChoice,'Out-of-range selected answer must be rejected: '+module);
 let rejectedScore=false;try{validationContext.validateBackupState({activePractice:validPractice(module,{answered:true,selected:0,score:2})});}catch(error){rejectedScore=true;}
 assert(rejectedScore,'Impossible resumable practice score must be rejected: '+module);
}
for(const order of [[0,0],[1],[-1],[2]]){
 let rejected=false;try{validationContext.validateBackupState({activePractice:validPractice('industryPractical',{order})});}catch(error){rejected=true;}
 assert(rejected,'Invalid practical exam order must be rejected: '+JSON.stringify(order));
}
console.log('Validated resumable practice bounds and answer integrity across all nine modules.');
for(const field of ['lessonStatusUpdatedAt','courseWrongTombstones']){
 const valid=field==='lessonStatusUpdatedAt'?{[field]:{'n5-l09':'2026-12-08T08:00:00.000Z'}}:{[field]:{'n5-l09-q1':'2026-12-08T08:00:00.000Z'}};
for(const field of ['wrong','lessonStatus','lessonStatusUpdatedAt','courseResults','courseWrong','courseWrongTombstones']){
 for(const unsafeKey of ['__proto__','prototype','constructor']){
  const hostile=JSON.parse('{"'+field+'":{"'+unsafeKey+'":"2026-12-08T08:00:00.000Z"}}');
  let rejected=false;try{validationContext.validateBackupState(hostile);}catch(e){rejected=true;}
  assert(rejected,'Unsafe object key '+unsafeKey+' must be rejected in '+field);
 }
}
 assert(validationContext.validateBackupState(valid),'Valid ISO timestamp map '+field+' must remain importable');
 for(const invalidValue of [123,null,{},'not-a-date']){
  let rejected=false;try{validationContext.validateBackupState({[field]:{'n5-l09':invalidValue}});}catch(e){rejected=true;}
  assert(rejected,'Malformed timestamp value in '+field+' must be rejected');
 }
}

let invalidSessionIdRejected=false;
try{validationContext.validateBackupState({examSessions:[{id:123,date:'2026-12-08',score:8,total:10}]});}catch(error){invalidSessionIdRejected=true;}
assert(invalidSessionIdRejected,'A malformed non-string session ID must be rejected during backup validation');
let rejectedFutureSchema=false;
try{migrationContext.migrateBackupPayload({schemaVersion:'9.9.9',state:{}});}catch(error){rejectedFutureSchema=error.message==='备份版本暂不兼容';}
assert(rejectedFutureSchema,'Unknown future backup schemas must be rejected rather than partially imported');

assert(html.includes("if(key==='courseResults'){const combined={...(a||{})}"),'Course results must use timestamp-aware merging');
const courseResultMerge=mergeBackupState(
 {courseResults:{'n5-l09':{score:8,total:10,percentage:80,completedAt:'2026-12-08T12:00:00.000Z'},'n5-l08':{score:5,total:8,completedAt:'2026-12-08T10:00:00.000Z'}}},
 {courseResults:{'n5-l09':{score:3,total:10,percentage:30,completedAt:'2026-12-08T09:00:00.000Z'},'n5-l08':{score:8,total:8,completedAt:'2026-12-08T11:00:00.000Z'},'n5-l07':{score:7,total:7,completedAt:'2026-12-08T08:00:00.000Z'}}}
);
assert(courseResultMerge.courseResults['n5-l09'].score===8,'An older backup must not overwrite a newer course result');
assert(courseResultMerge.courseResults['n5-l08'].score===8,'A newer backup course result must replace an older local result');
assert(courseResultMerge.courseResults['n5-l07'].score===7,'A course result missing locally must be preserved from backup');
const lessonStatusMerge=mergeBackupState(
 {lessonStatus:{'n5-l09':'completed'},lessonStatusUpdatedAt:{'n5-l09':'2026-12-08T12:00:00.000Z'}},
 {lessonStatus:{'n5-l09':'in_progress'},lessonStatusUpdatedAt:{'n5-l09':'2026-12-08T09:00:00.000Z'}}
);
assert(lessonStatusMerge.lessonStatus['n5-l09']==='completed','An older backup must not regress a newer lesson status');
const newerLessonStatusMerge=mergeBackupState(
 {lessonStatus:{'n5-l09':'in_progress'},lessonStatusUpdatedAt:{'n5-l09':'2026-12-08T09:00:00.000Z'}},
 {lessonStatus:{'n5-l09':'review'},lessonStatusUpdatedAt:{'n5-l09':'2026-12-08T12:00:00.000Z'}}
);
assert(newerLessonStatusMerge.lessonStatus['n5-l09']==='review','A newer intentional lesson status change must replace an older local status');
const legacyCourseResultMerge=mergeBackupState({courseResults:{'n5-l09':{score:9,total:10}}},{courseResults:{'n5-l09':{score:2,total:10,completedAt:'2026-12-08T09:00:00.000Z'}}});
assert(legacyCourseResultMerge.courseResults['n5-l09'].score===9,'A timestamped backup must not overwrite a legacy local course result with no completion timestamp');
const newerCourseWrongMerge=mergeBackupState(
 {courseWrong:{'n5-l09-q2':{question:'Q',selected:'C',answer:'B',updatedAt:'2026-12-08T12:00:00.000Z'}}},
 {courseWrong:{'n5-l09-q2':{question:'Q',selected:'A',answer:'B',updatedAt:'2026-12-08T09:00:00.000Z'}}}
);
assert(newerCourseWrongMerge.courseWrong['n5-l09-q2'].selected==='C','An older backup must not overwrite a newer course wrong-answer record');
const newerIncomingCourseWrongMerge=mergeBackupState(
 {courseWrong:{'n5-l09-q2':{question:'Q',selected:'A',answer:'B',updatedAt:'2026-12-08T09:00:00.000Z'}}},
 {courseWrong:{'n5-l09-q2':{question:'Q',selected:'C',answer:'B',updatedAt:'2026-12-08T12:00:00.000Z'}}}
);
assert(newerIncomingCourseWrongMerge.courseWrong['n5-l09-q2'].selected==='C','A newer course wrong-answer record must replace an older local record');
const legacyCourseWrongMerge=mergeBackupState(
 {courseWrong:{'n5-l09-q2':{question:'Q',selected:'C',answer:'B'}}},
 {courseWrong:{'n5-l09-q2':{question:'Q',selected:'A',answer:'B',updatedAt:'2026-12-08T12:00:00.000Z'}}}
);
assert(legacyCourseWrongMerge.courseWrong['n5-l09-q2'].selected==='C','A timestamped backup must not overwrite a legacy local wrong-answer record with no update timestamp');


// Distinct session IDs preserve two identical-looking exam attempts, while a repeated export of the same ID merges.
const repeatedLookingAttempts=mergeBackupState(
 {examSessions:[{id:'session-a',date:'2026-12-08',score:8,total:10,percent:80}]},
 {examSessions:[{id:'session-b',date:'2026-12-08',score:8,total:10,percent:80}]}
);
assert(repeatedLookingAttempts.examSessions.length===2,'Two identical-looking attempts with different IDs must remain separate historical sessions');
const repeatedSameAttempt=mergeBackupState(
 {examSessions:[{id:'session-a',date:'2026-12-08',score:8,total:10,percent:80}]},
 {examSessions:[{id:'session-a',date:'2026-12-08',score:9,total:10,percent:90}]}
);
assert(repeatedSameAttempt.examSessions.length===1&&repeatedSameAttempt.examSessions[0].percent===90,'The same session ID must not be counted twice and should merge updated fields');
const currentFixture = {
  known: ['w1'],
  sessions: [{ id: 'session-1', score: 8 }],
  listeningSessions: [{ score: 2 }, { score: 2 }],
  industryWrong: [{ id: 'wrong-1', module: 'industryQuiz', reviewed: true, question: 'Q' }],
  industryKnowledgeWrong: [{ session: 'exam-1', q: 3, reviewed: true }],
  activePractice: { module: 'mockExam', index: 4, score: 3, answered: false, selected: null, updatedAt: '2026-12-08T10:00:00.000Z' },
  timer: { active: true, startedAt: 123, lastActivity: 456 }
};
const portableBackup = {
  known: ['w1', 'w2'],
  sessions: [{ id: 'session-1', score: 9 }],
  listeningSessions: [{ score: 2 }, { score: 2 }],
  industryWrong: [{ id: 'wrong-1', module: 'industryQuiz', reviewed: false, question: 'Q (older backup)' }],
  industryKnowledgeWrong: [{ session: 'exam-1', q: 3, reviewed: false }],
  activePractice: { module: 'mockExam', index: 1, score: 1, answered: true, selected: 0, updatedAt: '2026-12-08T09:00:00.000Z' },
  timer: { active: true, startedAt: 999 }
};
const onceMerged = mergeBackupState(currentFixture, portableBackup);
const twiceMerged = mergeBackupState(onceMerged, portableBackup);
assert(onceMerged.known.length === 2 && twiceMerged.known.length === 2, 'Repeated backup import duplicated known vocabulary');
assert(onceMerged.sessions.length === 1 && twiceMerged.sessions.length === 1 && twiceMerged.sessions[0].score === 9, 'Repeated backup import duplicated or failed to update identified session records');
assert(onceMerged.listeningSessions.length === 2 && twiceMerged.listeningSessions.length === 2, 'Repeated backup import changed the count of identical no-ID historical records');
assert(onceMerged.industryWrong.length === 1 && twiceMerged.industryWrong.length === 1 && twiceMerged.industryWrong[0].reviewed === true, 'Repeated backup import duplicated or reverted reviewed industry mistakes');const oldReviewedIndustry={industryWrong:[{id:'industryRoleplay:0',module:'industryRoleplay',question:'Q',selected:'A',answer:'B',reviewed:true,updatedAt:'2026-12-08T10:00:00.000Z'}]};const newlyWrongIndustry={industryWrong:[{id:'industryRoleplay:0',module:'industryRoleplay',question:'Q',selected:'C',answer:'B',reviewed:false,updatedAt:'2026-12-08T11:00:00.000Z'}]};const rewrongMerge=mergeBackupState(oldReviewedIndustry,newlyWrongIndustry);assert(rewrongMerge.industryWrong.length===1&&rewrongMerge.industryWrong[0].reviewed===false&&rewrongMerge.industryWrong[0].selected==='C','A newer repeat mistake must become unreviewed even if an older backup marked that question reviewed');const staleReviewedMerge=mergeBackupState(newlyWrongIndustry,oldReviewedIndustry);assert(staleReviewedMerge.industryWrong[0].reviewed===false&&staleReviewedMerge.industryWrong[0].selected==='C','An older reviewed record must not overwrite a newer repeat mistake');
assert(onceMerged.industryKnowledgeWrong.length === 1 && twiceMerged.industryKnowledgeWrong[0].reviewed === true, 'Repeated backup import duplicated or reverted session/question mistakes');
assert(onceMerged.activePractice.index === 4 && twiceMerged.activePractice.index === 4, 'A stale backup rewound newer in-progress practice');
const legacyPracticeBackup = { activePractice: { module: 'mockExam', index: 0, score: 0, answered: false, selected: null } };
const legacyPracticeMerge = mergeBackupState(currentFixture, legacyPracticeBackup);
assert(legacyPracticeMerge.activePractice.index === 4, 'A legacy backup without an update timestamp rewound newer in-progress practice');
assert(onceMerged.timer.active === false && onceMerged.timer.startedAt === null, 'Backup merge must leave the learning timer paused');
const mapCurrent={wrong:{'n5-q1':{mistakes:2,reviewed:false},'n5-q2':{mistakes:1}},courseWrong:{'lesson-8-q1':{answer:'A'}},courseResults:{n5:{score:10,total:15,completedAt:'2026-12-08T10:00:00.000Z'}},lessonStatus:{lesson8:'in-progress'},industryKnowledgeSessionId:'session-old'};const mapBackup={wrong:{'n5-q1':{mistakes:3,reviewed:true},'n5-q3':{mistakes:1}},courseWrong:{'lesson-9-q2':{answer:'B'}},courseResults:{n5:{score:12,total:15,completedAt:'2026-12-08T11:00:00.000Z'}},lessonStatus:{lesson8:'completed'},industryKnowledgeSessionId:'session-new'};const mapMerged=mergeBackupState(mapCurrent,mapBackup);
const legacyLessonTarget={lessonStatus:{lesson8:'not-started'}};
const timestampedLessonBackup={lessonStatus:{lesson8:'completed'},lessonStatusUpdatedAt:{lesson8:'2026-12-09T12:00:00.000Z'}};
assert(mergeBackupState(legacyLessonTarget,timestampedLessonBackup).lessonStatus.lesson8==='completed','A timestamped backup must update legacy lesson status when the current device has no timestamp');
const newerLessonTarget={lessonStatus:{lesson8:'completed'},lessonStatusUpdatedAt:{lesson8:'2026-12-09T13:00:00.000Z'}};
assert(mergeBackupState(newerLessonTarget,timestampedLessonBackup).lessonStatus.lesson8==='completed','An older timestamped backup must not roll back newer lesson progress');
const invalidLessonBackup={lessonStatus:{lesson8:'not-started'},lessonStatusUpdatedAt:{lesson8:'invalid-date'}};
assert(mergeBackupState(newerLessonTarget,invalidLessonBackup).lessonStatus.lesson8==='completed','An invalid backup timestamp must not overwrite timestamped lesson progress');assert(mapMerged.wrong['n5-q2'].mistakes===1&&mapMerged.wrong['n5-q3'].mistakes===1&&mapMerged.wrong['n5-q1'].mistakes===3,'Merging wrong-answer maps must preserve unrelated entries and apply backup values to matching keys');assert(mapMerged.courseWrong['lesson-8-q1']&&mapMerged.courseWrong['lesson-9-q2'],'Merging course wrong-answer maps must retain records from both devices');const resolvedAt='2026-12-08T11:00:00.000Z';const staleMistake={courseWrong:{'lesson-8-q1':{answer:'A',updatedAt:'2026-12-08T10:00:00.000Z'}}};const deletionBackup={courseWrong:{},courseWrongTombstones:{'lesson-8-q1':resolvedAt}};const afterDelete=mergeBackupState(staleMistake,deletionBackup);const staleResurrection=mergeBackupState(afterDelete,staleMistake);assert(!afterDelete.courseWrong['lesson-8-q1']&&!staleResurrection.courseWrong['lesson-8-q1'],'An older backup must not resurrect a course mistake already cleared on another browser');const newerMistake={courseWrong:{'lesson-8-q1':{answer:'B',updatedAt:'2026-12-08T12:00:00.000Z'}}};const mistakeAfterResolve=mergeBackupState(deletionBackup,newerMistake);assert(mistakeAfterResolve.courseWrong['lesson-8-q1']?.answer==='B','A genuinely newer wrong answer must supersede an older deletion tombstone');const newerTombstone=mergeBackupState({courseWrongTombstones:{'lesson-8-q1':'2026-12-08T11:00:00.000Z'}},{courseWrongTombstones:{'lesson-8-q1':'2026-12-08T13:00:00.000Z'}});assert(newerTombstone.courseWrongTombstones['lesson-8-q1']==='2026-12-08T13:00:00.000Z','Tombstone merge must retain the newest deletion timestamp');const olderTombstone=mergeBackupState({courseWrongTombstones:{'lesson-8-q1':'2026-12-08T13:00:00.000Z'}},{courseWrongTombstones:{'lesson-8-q1':'2026-12-08T11:00:00.000Z'}});assert(olderTombstone.courseWrongTombstones['lesson-8-q1']==='2026-12-08T13:00:00.000Z','An older backup must not roll back a newer deletion timestamp');assert(mapMerged.courseResults.n5.score===12&&mapMerged.lessonStatus.lesson8==='completed'&&mapMerged.industryKnowledgeSessionId==='session-new','Backup conflict policy must apply incoming values to matching settings and result keys');const mergeWithoutIncomingMaps=mergeBackupState(mapCurrent,{});assert(JSON.stringify(mergeWithoutIncomingMaps.wrong)===JSON.stringify(mapCurrent.wrong)&&JSON.stringify(mergeWithoutIncomingMaps.courseWrong)===JSON.stringify(mapCurrent.courseWrong),'Missing backup maps must not erase current learning history');
const freshTarget = mergeBackupState({}, portableBackup);
assert(freshTarget.known.length === 2 && freshTarget.sessions.length === 1 && freshTarget.activePractice.index === 1, 'A fresh browser could not restore a portable backup');

// A -> B -> A must remain stable; the last imported copy may update matching records,
// but it must not create duplicate vocabulary, sessions, or wrong-answer history.
const backupA = {
  known: ['w1', 'w2'],
  sessions: [{ id: 'session-A', score: 6, label: 'A' }],
  industryWrong: [{ id: 'wrong-A', module: 'industryQuiz', question: 'QA', selected: 'x', answer: 'y', reviewed: true }]
};
const backupB = {
  known: ['w2', 'w3'],
  sessions: [{ id: 'session-B', score: 7, label: 'B' }],
  industryWrong: [{ id: 'wrong-B', module: 'industryQuiz', question: 'QB', selected: 'x', answer: 'y', reviewed: false }]
};
const afterA = mergeBackupState({}, backupA);
const afterAB = mergeBackupState(afterA, backupB);
const afterABA = mergeBackupState(afterAB, backupA);
assert(afterAB.known.length === 3 && afterABA.known.length === 3, 'A -> B -> A duplicated mastered vocabulary');
assert(afterAB.sessions.length === 2 && afterABA.sessions.length === 2, 'A -> B -> A duplicated identified exam sessions');
assert(afterAB.industryWrong.length === 2 && afterABA.industryWrong.length === 2, 'A -> B -> A duplicated wrong-answer history');
assert(afterABA.industryWrong.find(x => x.id === 'wrong-A').reviewed === true, 'A -> B -> A lost a reviewed flag');

// Explicitly define the conflict policy for matching IDs: the last imported record
// supplies ordinary fields, while reviewed=true is monotonic and cannot be undone.
const sameIdA = { sessions: [{ id: 'same-session', score: 5, note: 'from A' }] };
const sameIdB = { sessions: [{ id: 'same-session', score: 9, note: 'from B' }] };
const aThenB = mergeBackupState(mergeBackupState({}, sameIdA), sameIdB);
const bThenA = mergeBackupState(mergeBackupState({}, sameIdB), sameIdA);
assert(aThenB.sessions.length === 1 && aThenB.sessions[0].score === 9, 'A then B must apply B to a matching session ID');
assert(bThenA.sessions.length === 1 && bThenA.sessions[0].score === 5, 'B then A must apply A to a matching session ID');
const reviewedThenUnreviewed = mergeBackupState(
  { industryWrong: [{ id: 'review-state', module: 'industryQuiz', question: 'Q', selected: 'x', answer: 'y', reviewed: true }] },
  { industryWrong: [{ id: 'review-state', module: 'industryQuiz', question: 'Q updated', selected: 'x', answer: 'y', reviewed: false }] }
);
assert(reviewedThenUnreviewed.industryWrong[0].question === 'Q updated' && reviewedThenUnreviewed.industryWrong[0].reviewed === true, 'Incoming record details should update without reverting a completed review');

// A newer portable backup must replace older in-progress practice; equal timestamps
// use the incoming backup as the deterministic tie-breaker.
const olderPractice = { activePractice: { module: 'mockExam', index: 1, score: 0, answered: false, selected: null, updatedAt: '2026-12-08T08:00:00.000Z' } };
const newerPractice = { activePractice: { module: 'mockExam', index: 6, score: 4, answered: false, selected: null, updatedAt: '2026-12-08T11:00:00.000Z' } };
assert(mergeBackupState(olderPractice, newerPractice).activePractice.index === 6, 'A newer backup must restore the newer in-progress practice');
const equalTimePractice = { activePractice: { module: 'mockExam', index: 3, score: 2, answered: false, selected: null, updatedAt: '2026-12-08T08:00:00.000Z' } };
assert(mergeBackupState(olderPractice, equalTimePractice).activePractice.index === 3, 'Equal practice timestamps must use the incoming backup as tie-breaker');
const invalidTimePractice = { activePractice: { module: 'mockExam', index: 2, score: 1, answered: false, selected: null, updatedAt: 'not-a-date' } };
assert(mergeBackupState(olderPractice, invalidTimePractice).activePractice.index === 1, 'An invalid incoming timestamp must not overwrite a valid current practice timestamp');
console.log('Validated backup merge behavior: repeat import is idempotent, reviewed flags persist, newer practice is protected, and fresh-browser restore works.');
assert(html.includes('id="myResumePracticeCard"'), 'My-page unfinished-practice recovery entry is missing');
assert(html.includes('id="storageNotice"') && html.includes('function showStorageNotice(message)'), 'Visible local-storage failure notice is missing');
assert(html.includes("const rawSaved=KotonohaStorage.getItem(KEY);const saved=rawSaved===null?null:JSON.parse(rawSaved);if(rawSaved!==null&&(!saved||typeof saved!=='object'||Array.isArray(saved)))throw Error('本机学习记录结构不正确')"), 'A valid JSON primitive or array in local storage must be treated as corrupted data instead of silently replaced');
assert(html.includes("const arrayKeys=['known','sessions','listeningSessions','examSessions','industryWrong'" ) && html.includes("throw Error('本机学习记录字段损坏：'+key)"), 'Malformed persisted learning fields must be rejected before sanitization can silently discard records');
assert(html.includes("throw Error('本机未完成练习记录损坏')") && html.includes("throw Error('本机食品制造业错题记录损坏')"), 'Malformed active practice and industry mistake records must block automatic overwrite');
assert(html.includes('if(storageReadError){showStorageNotice('), 'Unreadable local storage must not be overwritten automatically');
assert(html.includes('Safari 与 Chrome 的网站数据彼此独立'), 'Cross-browser backup migration guidance is missing');
assert(html.includes('备份未能保存到浏览器，当前页面的学习数据未更改'), 'Backup import must not report success or mutate in-memory state when persistence fails');
assert((()=>{const start=html.indexOf('let backupImportInProgress=false;'),end=html.indexOf('renderLessons();renderWords();renderFlashcard();renderGrammar();renderIndustryScenes();stats();',start);if(start<0||end<=start)return false;const source=html.slice(start,end),commit=source.indexOf('if(!commitState(next=>'),backup=source.indexOf("backupKey:KEY+'_autobackup_pre_import',backupValue:preImportBackup"),failure=source.indexOf('备份未能保存到浏览器，当前页面的学习数据未更改。请检查存储空间后重新导入备份。',commit),stop=source.indexOf('return;}storageReadError=null;',commit),refresh=source.indexOf('renderLessons();renderWords();renderFlashcard();renderIndustryProgress();renderWrongReview();renderResumePracticeNotice();stats();',stop),success=source.indexOf('备份导入成功，学习记录已写入当前浏览器。学习计时保持暂停状态。',refresh);return commit>=0&&backup>commit&&failure>commit&&stop>failure&&refresh>stop&&success>refresh;})(), 'Explicit backup import must use the transactional commit path, preserve the pre-import backup, stop on failure, and refresh only after a successful commit');
assert(html.includes("if(storageReadError){alert('本机原有学习记录无法读取"), 'Export must not create a misleading empty backup after storage read failure');
assert(html.includes('NotReadableError') && html.includes('NotFoundError') && html.includes('OverconstrainedError'), 'Microphone failures need actionable device-specific guidance');
assert(html.includes("'no-speech':'没有检测到清晰语音") && html.includes("'language-not-supported':'当前设备不支持日语语音识别"), 'Speech recognition errors need actionable guidance');
assert(html.includes("'industryRoleplay'"), 'Roleplay resume module is missing from homepage recovery');
assert(html.includes("'industrySafety'"), 'Food safety resume module is missing from homepage recovery');
assert(html.includes("'industryQuiz'"), 'Industry quiz resume module is missing from homepage recovery');
assert(html.includes("'industryPractical'"), 'Practical exam resume module is missing from homepage recovery');
assert(html.includes("'industryKnowledge'"), 'Industry knowledge exam resume module is missing from homepage recovery');
assert(html.includes("'industryLanguage'"), 'Industry language pairing resume module is missing from homepage recovery');
assert(html.includes('state.activePractice.questions'), 'Mock exam question order is not persisted');

const guardStart=html.indexOf('function preparePracticeStart(module){');
const guardEnd=html.indexOf('function renderResumePracticeNotice()',guardStart);
assert(guardStart>=0&&guardEnd>guardStart,'Practice start confirmation guard must be extractable');
const guardSource=html.slice(guardStart,guardEnd);
let guardConfirmed=false,guardCleared=false;
const guardContext={state:{activePractice:{module:'mockExam',index:4}},confirm:message=>{guardConfirmed=message.includes('重新开始');return false;},clearActivePractice:()=>{guardCleared=true;}};
require('node:vm').runInNewContext(guardSource,guardContext);
assert(guardContext.preparePracticeStart('mockExam')===false&&guardConfirmed&&!guardCleared,'Restarting the same unfinished module must ask for confirmation and preserve progress when declined');
guardConfirmed=false;guardCleared=false;guardContext.confirm=message=>{guardConfirmed=message.includes('替换这条未完成进度');return true;};
assert(guardContext.preparePracticeStart('industryQuiz')===true&&guardConfirmed&&guardCleared,'Switching modules must still confirm and clear the previous unfinished progress when accepted');
guardCleared=false;guardContext.state.activePractice=null;
assert(guardContext.preparePracticeStart('mockExam')===true&&!guardCleared,'Starting practice with no unfinished progress must not show a destructive confirmation');
for (const marker of ["function preparePracticeStart(module)","if(!preparePracticeStart('mockExam'))return;","if(!preparePracticeStart('basicListening'))return;","if(!preparePracticeStart('industryListening'))return;","if(!preparePracticeStart('industryRoleplay'))return;","if(!preparePracticeStart('industrySafety'))return;","if(!preparePracticeStart('industryQuiz'))return;","if(!preparePracticeStart('industryPractical'))return;","if(!preparePracticeStart('industryKnowledge'))return;","if(!preparePracticeStart('industryLanguage'))return;","重新开始会丢弃当前未完成进度，但不会影响历史成绩。"]){assert(html.includes(marker),'Missing unfinished-practice switch guard: '+marker);}

const completionGuards = [
  ['mock exam', 'if(!examActive)return;examActive=false;'],
  ['roleplay', 'if(industryRoleSaved)return;industryRoleSaved=true;'],
  ['supervisor listening', 'if(industryListenSaved)return;industryListenSaved=true;'],
  ['language pairing', 'if(industryLangSaved)return;industryLangSaved=true;'],
  ['food knowledge exam', 'if(industryKnowledgeSaved)return;industryKnowledgeSaved=true;'],
  ['food safety exam', 'if(industrySafetySaved)return;industrySafetySaved=true;'],
  ['industry quiz', 'if(industryQuizSaved)return;industryQuizSaved=true;'],
  ['practical exam', 'if(industryPracticalSaved)return;industryPracticalSaved=true;'],
  ['basic listening', 'if(!listenActive)return;listenActive=false;']
];
for (const [label, guard] of completionGuards) {
  assert(html.includes(guard), 'Missing duplicate-completion guard for ' + label);
}

assert(html.includes('function nextMockQuestion(){if(!examAnswered)return;'), 'Mock exam must ignore repeated advance clicks before the current question is answered');
assert(html.includes('if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;examAnswered=true;'), 'Mock exam must reject missing questions and out-of-range answer selections');

// Every scored practice must reject invalid choices before mutating answered state or scores.
for (const [label, guard] of [
  ['basic listening', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;"],
  ['industry supervisor listening', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;"],
  ['industry roleplay', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;"],
  ['industry knowledge', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;"],
  ['industry safety', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;"],
  ['industry quiz', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;"],
  ['industry practical', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;"],
  ['industry language pairing', "if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;"]
]) {
  const handler = label === 'basic listening' ? 'function answerListening(' :
    label === 'industry supervisor listening' ? 'function answerIndustryListening(' :
    label === 'industry roleplay' ? 'function answerIndustryRoleplay(' :
    label === 'industry knowledge' ? 'function answerIndustryKnowledge(' :
    label === 'industry safety' ? 'function answerIndustrySafety(' :
    label === 'industry quiz' ? 'function answerIndustryQuestion(' :
    label === 'industry practical' ? 'function answerIndustryPractical(' : 'function answerIndustryLanguageSafety(';
  const start = html.indexOf(handler);
  assert(start >= 0 && html.slice(start, start + 700).includes(guard), label + ' must reject invalid answer selections');
}
for (const [label, guard] of [
  ['industry supervisor listening', 'function nextIndustryListening(){if(!industryListenAnswered)return;'],
  ['industry roleplay', 'function nextIndustryRoleplay(){if(!industryRoleAnswered)return;'],
  ['industry knowledge', 'function nextIndustryKnowledgeQuestion(){if(!industryKnowledgeAnswered)return;'],
  ['industry safety', 'function nextIndustrySafetyQuestion(){if(!industrySafetyAnswered)return;'],
  ['industry quiz', 'function nextIndustryQuizQuestion(){if(!industryAnswered)return;'],
  ['industry practical', 'function nextIndustryPracticalQuestion(){if(!industryPracticalAnswered)return;'],
  ['industry language pairing', 'function nextIndustryLanguageSafety(){if(!industryLangAnswered)return;']
]) assert(html.includes(guard), label + ' must not advance before an answer is recorded');

// Resuming an answered question must replay its feedback in restoring mode only.
for (const [label, marker] of [
  ['mock exam', 'answerMockQuestion(state.activePractice.selected,true)'],
  ['basic listening', 'answerListening(state.activePractice.selected,true)'],
  ['industry supervisor listening', 'answerIndustryListening(state.activePractice.selected,true)'],
  ['industry roleplay', 'answerIndustryRoleplay(p.selected,true)'],
  ['industry safety', 'answerIndustrySafety(state.activePractice.selected,true)'],
  ['industry quiz', 'answerIndustryQuestion(state.activePractice.selected,true)'],
  ['industry practical', 'answerIndustryPractical(state.activePractice.selected,true)'],
  ['industry knowledge', 'answerIndustryKnowledge(state.activePractice.selected,true)'],
  ['industry language pairing', 'answerIndustryLanguageSafety(state.activePractice.selected,true)']
]) assert(html.includes(marker), label + ' must restore answered feedback without recording a second answer');

const clearFnStart=html.indexOf('function clearActivePractice(module){');
const clearFnEnd=html.indexOf('function preparePracticeStart(module)',clearFnStart);
assert(clearFnStart>=0&&clearFnEnd>clearFnStart,'Clear active practice helper is missing');
const clearContext={state:{activePractice:{module:'mockExam'}},commitCalls:0,commitResult:false,noticeCalls:0,commitState:mutatorFn=>{clearContext.commitCalls++;const draft=JSON.parse(JSON.stringify(clearContext.state));mutatorFn(draft);if(!clearContext.commitResult)return false;clearContext.state=draft;return true;},renderResumePracticeNotice(){clearContext.noticeCalls++;}};
require('node:vm').runInNewContext(html.slice(clearFnStart,clearFnEnd),clearContext);
const failedClear=clearContext.clearActivePractice('mockExam');
assert(failedClear===false&&clearContext.state.activePractice.module==='mockExam','A failed clear transaction must retain the resumable practice snapshot');
assert(clearContext.noticeCalls===0,'Resume status must not refresh after a failed clear transaction');
clearContext.commitResult=true;
const successfulClear=clearContext.clearActivePractice('mockExam');
assert(successfulClear===true&&clearContext.state.activePractice===null,'A successful clear transaction must remove the matching resumable practice snapshot');
assert(clearContext.commitCalls===2&&clearContext.noticeCalls===1,'A successful clear must commit once and refresh resume status once');
clearContext.state.activePractice={module:'basicListening'};
const unrelatedClear=clearContext.clearActivePractice('mockExam');
assert(unrelatedClear===false&&clearContext.state.activePractice.module==='basicListening'&&clearContext.commitCalls===2,'Clearing another module must not alter its resumable practice snapshot');
const pendingCountStart=html.indexOf('function countPendingWrongAnswers(){');
const pendingCountEnd=html.indexOf('function stats(){',pendingCountStart);
assert(pendingCountStart>=0&&pendingCountEnd>pendingCountStart,'Pending wrong-answer count helper is missing');
const countContext={state:{wrong:{legacyA:{},legacyB:{}},courseWrong:{a:{},b:{}},industryWrong:[{reviewed:false},{reviewed:true}],industryKnowledgeWrong:[{reviewed:false},{reviewed:false},{reviewed:true}]}};
vm.runInNewContext(html.slice(pendingCountStart,pendingCountEnd),countContext);
assert(countContext.countPendingWrongAnswers()===5,'Pending wrong-answer count must include all active review queues and exclude legacy/reviewed records');
assert(html.includes('let n=state.known.length,w=countPendingWrongAnswers()'),'Homepage pending count must use the unified reviewable count');
assert(html.includes("summary.textContent='全部模块待复习错题：'+countPendingWrongAnswers()+' 道'"),'Course progress summary must use the unified reviewable count');

const wrongReviewStart=html.indexOf('function renderWrongReview(){');
const wrongReviewEnd=html.indexOf('function renderListeningHome(){',wrongReviewStart);
assert(wrongReviewStart>=0&&wrongReviewEnd>wrongReviewStart,'Unified wrong-answer review renderer is missing');
const reviewHost={children:[],_innerHTML:'',append(...items){this.children.push(...items);}};
Object.defineProperty(reviewHost,'innerHTML',{get(){return this._innerHTML;},set(value){this._innerHTML=value;this.children=[];}});
const makeReviewNode=()=>({children:[],style:{},append(...items){this.children.push(...items);}});
const reviewState={courseWrong:{a:{question:'Course Q',selected:'A',answer:'B',why:'reason'},b:{question:'Course Q2',selected:'A',answer:'C'}},industryWrong:[{id:'i1',question:'Industry Q',selected:'A',answer:'B',reviewed:false},{id:'i2',question:'Reviewed Q',selected:'B',answer:'B',reviewed:true}],industryKnowledgeWrong:[{id:'k1',q:'Knowledge Q',selected:'A',answer:'C',why:'why',reviewed:false},{id:'k2',q:'Knowledge Q2',selected:'B',answer:'A',reviewed:false},{id:'k3',q:'Done Q',reviewed:true}]};
let reviewSaveCalls=0;
const reviewContext={state:reviewState,$:()=>reviewHost,document:{createElement:makeReviewNode},save:()=>{reviewSaveCalls++;}};
vm.runInNewContext(html.slice(wrongReviewStart,wrongReviewEnd),reviewContext);
reviewContext.renderWrongReview();
assert(reviewHost.children.length===5,'Wrong-answer review must render exactly the same five pending entries counted by the unified helper');
assert(reviewHost.innerHTML.includes('共 5 道待复习错题'),'Wrong-answer review heading must report the exact rendered pending-entry count');
const industryCard=reviewHost.children[2],markReviewedButton=industryCard.children[industryCard.children.length-1];
markReviewedButton.onclick();
assert(reviewState.industryWrong[0].reviewed===true&&reviewSaveCalls===1,'Marking an industry mistake reviewed must persist the review state');
reviewContext.renderWrongReview();
assert(reviewHost.children.length===4&&reviewHost.innerHTML.includes('共 4 道待复习错题'),'Wrong-answer review count must decrease immediately after marking an item reviewed');
const industryProgressStart=html.indexOf('function renderIndustryProgress(){');
const industryProgressEnd=html.indexOf('function go(page)',industryProgressStart);
assert(industryProgressStart>=0&&industryProgressEnd>industryProgressStart,'Industry progress renderer is missing');
const industryProgressSource=html.slice(industryProgressStart,industryProgressEnd);
for(const collection of ['industryKnowledgeSessions','industrySafetySessions','industryQuizSessions','industryLanguageSessions','industryRoleplaySessions','industryExamSessions','listeningSessions','industryListeningSessions']){
 assert(industryProgressSource.includes('state.'+collection+'||[]'),'Industry learning report must include '+collection);
}
// Every completion handler must use the atomic commit helper; duplicate guards remain separately verified above.
const atomicCompletionCollections={
  mockExam:'examSessions',
  basicListening:'listeningSessions',
  industryListening:'industryListeningSessions',
  industryRoleplay:'industryRoleplaySessions',
  industrySafety:'industrySafetySessions',
  industryQuiz:'industryQuizSessions',
  industryPractical:'industryExamSessions',
  industryKnowledge:'industryKnowledgeSessions',
  industryLanguage:'industryLanguageSessions'
};
for(const [module,collection] of Object.entries(atomicCompletionCollections)){
  assert(html.includes("persistPracticeCompletion('"+module+"','"+collection+"'"),module+' completion must atomically save its result and clear resumable progress');
}

// Every completed practice result collection must survive backup migration, validation,
// and cross-browser merge. This keeps the nine completion handlers and backup schema in sync.
const completionCollections=[...new Set(Object.values(atomicCompletionCollections))];
const migrationSource=html.slice(html.indexOf('function migrateBackupPayload(data){'),html.indexOf("return {...data,schemaVersion:'1.3.0',state:migratedState};}")+ 60);
const migrationKeys=migrationSource.match(/const allowedKeys=\[([^\]]+)\]/)?.[1]||'';
const resultCollectionValidationStart=html.indexOf('function validateBackupState(incoming){');
const resultCollectionValidationEnd=html.indexOf('return true;}',resultCollectionValidationStart);
const resultCollectionValidationSource=html.slice(resultCollectionValidationStart,resultCollectionValidationEnd+'return true;}'.length);
const resultCollectionValidationKeys=resultCollectionValidationSource.match(/const arrayKeys=\[([^\]]+)\]/)?.[1]||'';
for(const collection of completionCollections){
  assert(migrationKeys.includes("'"+collection+"'"),'Backup migration allowlist must include completed practice results: '+collection);
  assert(resultCollectionValidationKeys.includes("'"+collection+"'"),'Backup type validation must include completed practice results: '+collection);
}
const completionBackupState={};
for(const collection of completionCollections){
  completionBackupState[collection]=[{id:collection+'-attempt-a',date:'2026-12-08',score:2,total:3,percent:67}];
}
const migratedCompletionBackup=migrationContext.migrateBackupPayload({
  schemaVersion:'1.3.0',app:'japanese-learning-assistant',state:completionBackupState
});
assert(validationContext.validateBackupState(migratedCompletionBackup.state),'All completed practice collections must pass backup validation together');
const mergedCompletionBackup=mergeBackupState({},migratedCompletionBackup.state);
for(const collection of completionCollections){
  assert(mergedCompletionBackup[collection]?.length===1&&mergedCompletionBackup[collection][0].id===collection+'-attempt-a',
    'A fresh browser must restore the completed practice collection: '+collection);
  const duplicate=mergeBackupState(mergedCompletionBackup,{[collection]:[{id:collection+'-attempt-a',date:'2026-12-08',score:3,total:3,percent:100}]});
  assert(duplicate[collection].length===1&&duplicate[collection][0].score===3,
    'Repeated import must update rather than duplicate the same completed attempt: '+collection);
  const distinct=mergeBackupState(duplicate,{[collection]:[{id:collection+'-attempt-b',date:'2026-12-08',score:1,total:3,percent:33}]});
  assert(distinct[collection].length===2,'Different completed attempts must remain separate: '+collection);
}
console.log('Validated all nine practice-result collections through backup migration, validation, restore, deduplication, and distinct-session preservation.');

// Unified wrong-answer review coverage for general and food-manufacturing practice.
for (const marker of [
  "function recordIndustryWrong(module,index,q,selected,choices,answerIndex)",
  "const industry=(state.industryWrong||[]).filter(x=>!x.reviewed)",
  "const knowledge=(state.industryKnowledgeWrong||[]).filter(x=>!x.reviewed)",
  "industryWrong",
  "recordIndustryWrong('industryRoleplay'",
  "recordIndustryWrong('industryListening'",
  "recordIndustryWrong('industryLanguage'",
  "recordIndustryWrong('industrySafety'",
  "recordIndustryWrong('industryQuiz'",
  "recordIndustryWrong('industryPractical'",
  "recordIndustryWrong('basicListening'",
  "function nextIndustryListening(){if(!industryListenAnswered)return",
  "function nextListeningQuestion(){if(!listenAnswered)return",
  "choice>=q.choices.length)return;industryListenAnswered=true",
  "choice>=q.choices.length)return;listenAnswered=true",
  "recordIndustryWrong('industryListening',industryListenIndex,q,choice,q.choices,q.a)",
  "recordIndustryWrong('basicListening',listenOrder[listenIndex]??listenIndex,q,choice,q.choices,q.a)",
  "selected:x.selected,answer:x.answer,why:x.why,source:x",
  "selected:q.c[choice],answer:q.c[q.a],why:q.why,reviewed:false",
  "if(item)item.reviewed=true",
  "state.industryWrong=state.industryWrong.filter(item=>typeof item.id==='string'",
  "incoming.industryWrong.some(x=>typeof x.id!=='string'",
  "食品制造业错题记录格式不正确",
  "标记已复习后会保留记录，并从待复习数量中扣除。"
]) {
  assert(html.includes(marker), 'Missing unified wrong-answer review behavior: ' + marker);
}
assert(html.includes("(state.industryWrong||[]).filter(x=>!x.reviewed).length"), 'Homepage pending-review count omits industry practice mistakes');
assert(html.includes("'industryWrong'"), 'Backup schema omits industry wrong-answer records');

const questionBanks = [
  'COUNT_QUESTIONS', 'ADJ_QUESTIONS', 'KARA_QUESTIONS',
  'INDUSTRY_KNOWLEDGE_QUESTIONS', 'INDUSTRY_SAFETY_QUESTIONS',
  'INDUSTRY_QUESTIONS', 'INDUSTRY_LANGUAGE_SAFETY',
  'INDUSTRY_ROLEPLAY', 'INDUSTRY_PRACTICAL_QUESTIONS',
  'INDUSTRY_LISTENING', 'LISTENING_QUESTIONS', 'MOCK_EXAM_QUESTIONS'
];
let checkedQuestions = 0;
for (const name of questionBanks) {
  const questions = extractArrayLiteral(html, name);
  assert(Array.isArray(questions) && questions.length > 0, name + ' must be a non-empty array');
  const seenPrompts = new Set();
  questions.forEach((question, index) => {
    const choices = question.choices || question.c;
    const answer = question.a ?? question.answer;
    assert(Array.isArray(choices) && choices.length >= 2, name + ' question ' + (index + 1) + ' has invalid choices');
    assert(Number.isInteger(answer) && answer >= 0 && answer < choices.length, name + ' question ' + (index + 1) + ' has an out-of-range answer');
    assert(choices.every(choice => typeof choice === 'string' && choice.trim()), name + ' question ' + (index + 1) + ' has an empty choice');
    assert(new Set(choices).size === choices.length, name + ' question ' + (index + 1) + ' has duplicate choices');
    const prompt = question.q || question.question || question.jp;
    assert(typeof prompt === 'string' && prompt.trim(), name + ' question ' + (index + 1) + ' has no prompt');
    assert((typeof question.why === 'string' && question.why.trim()) || (typeof question.explanation === 'string' && question.explanation.trim()) || (typeof question.audio === 'string' && question.audio.trim()), name + ' question ' + (index + 1) + ' has no explanation or listening source');
    if (prompt) {
      assert(!seenPrompts.has(prompt), name + ' contains a duplicate prompt: ' + prompt);
      seenPrompts.add(prompt);
    }
    checkedQuestions++;
  });
}

const listeningBank=extractArrayLiteral(html,'LISTENING_QUESTIONS');
assert(listeningBank.length===30,'Listening practice must contain exactly 30 questions');
assert(listeningBank.every(q=>[q.audio,q.kana,q.zh,q.clue,q.why].every(x=>typeof x==='string'&&x.trim())),'Every listening item must include audio, kana, Chinese translation, clue, and explanation');
const listeningGroups=listeningBank.reduce((out,q)=>(out[q.group]=(out[q.group]||0)+1,out),{});
assert(listeningGroups.N5===10&&listeningGroups.N4===12&&listeningGroups['食品製造']===8,'Listening topic distribution must be N5 10 / N4 12 / food manufacturing 8');
const shadowBank=extractArrayLiteral(html,'SHADOW_LINES');
assert(shadowBank.length===50,'Shadowing practice must contain exactly 50 lines');
assert(shadowBank.every(q=>[q.jp,q.kana,q.zh,q.group].every(x=>typeof x==='string'&&x.trim())),'Every shadowing line must include Japanese, kana, Chinese, and group metadata');
const shadowGroups=shadowBank.reduce((out,q)=>(out[q.group]=(out[q.group]||0)+1,out),{});
assert(['基础问候','日常交流','购物与点餐','问路与交通','求助与确认'].every(group=>shadowGroups[group]===10)&&Object.keys(shadowGroups).length===5,'Shadowing practice must contain five fixed groups of ten sentences');

const sceneDataStart=sceneDialogueJs.indexOf('const SCENES=['),sceneDataEnd=sceneDialogueJs.indexOf('];\nconst state=',sceneDataStart);
assert(sceneDataStart>=0&&sceneDataEnd>sceneDataStart,'Batch 3 scene dialogue data block is missing');
const sceneData=sceneDialogueJs.slice(sceneDataStart,sceneDataEnd);
const sceneBlocks=sceneData.split(/\n\{id:'/).slice(1);
assert(sceneBlocks.length===6,'Batch 3 must include exactly six daily-life scenarios');
const expectedScenes=['pharmacy','airport','restaurant','subway','suica','bank'];
assert(expectedScenes.every(id=>sceneData.includes("id:'"+id+"'")),'Batch 3 scenario coverage is incomplete');
for(const block of sceneBlocks){
 const roles=[...block.matchAll(/role:'(staff|user)'/g)].map(match=>match[1]);
 const staff=roles.filter(role=>role==='staff').length,user=roles.filter(role=>role==='user').length;
 assert(staff===4&&user===4&&roles.join(',')==='staff,user,staff,user,staff,user,staff,user','Each scene must contain four complete alternating staff/customer rounds');
 assert((block.match(/kana:/g)||[]).length===8&&(block.match(/zh:/g)||[]).length===8&&(block.match(/keywords:/g)||[]).length===8,'Every scene dialogue line must include kana, Chinese meaning, and matching keywords');
 assert(block.indexOf("role:'staff'")<block.indexOf("role:'user'"),'Every scene must begin with the staff member');
}
assert(sceneDialogueJs.includes('shadowModeShort')&&sceneDialogueJs.includes('shadowModeScene')&&sceneDialogueJs.includes('生存短句（50句）')&&sceneDialogueJs.includes('情景对话（6大场景）'),'The in-module two-mode switch is missing');
const sceneOperationStart=sceneDialogueJs.indexOf('<div class="scene-actions"><button type="button" class="btn" id="scenePlay">');
const sceneOperationEnd=sceneDialogueJs.indexOf('</div>',sceneOperationStart);
const sceneOperationRow=sceneDialogueJs.slice(sceneOperationStart,sceneOperationEnd);
assert(sceneOperationStart>=0&&sceneOperationEnd>sceneOperationStart&&sceneOperationRow.split('<button').length-1===2,'Scene operation row must contain exactly the listen and primary recording buttons');
assert(!sceneDialogueJs.includes('id="sceneStop"')&&!sceneDialogueJs.includes("$('sceneStop')"),'Scene practice must not include a duplicate standalone stop-recording control');
assert(sceneDialogueJs.includes("$('sceneRecord').onclick=()=>state.recorder||state.recordingPending?stopRecording():recordCurrent();")&&sceneDialogueJs.includes("button.textContent='停止录音'")&&sceneDialogueJs.includes("button.textContent='开始录音'"),'The primary scene recording button must toggle immediately between start and stop states, including pending microphone acquisition');
console.log('Validated single-button scene recording start/stop interaction and absence of duplicate stop control.');
assert(sceneDialogueJs.includes('function matches(transcript,target)')&&sceneDialogueJs.includes("['は','わ']")&&sceneDialogueJs.includes("['へ','え']")&&sceneDialogueJs.includes("['を','お']"),'Flexible Japanese speech matching and particle homophone tolerance are missing');
assert(sceneDialogueJs.includes('await praise();if(token!==state.session)return;')&&sceneDialogueJs.includes('speakFlashcardEncouragement(phrase)'),'Pass advancement must wait for Shinnosuke encouragement playback');
assert(sceneDialogueJs.includes('🎤 跟读通关')&&sceneDialogueJs.includes('course-shadow-pass'),'Core course examples must expose the shared shadowing pass control');
assert(!sceneDialogueJs.includes('shortReading')&&!sceneDialogueJs.includes('worldShort'),'Batch 3 must not add shadowing controls to World Short Reading');
assert(appJs.includes('flashcardJapaneseVoiceCache')&&appJs.includes("addEventListener('voiceschanged'")&&sceneDialogueJs.includes("button.textContent='停止播放'"),'Japanese TTS voice selection must be cached and short-sentence playback must expose an immediate stop state');
assert(sceneDialogueJs.includes("sceneButton.textContent='开始录音';sceneButton.disabled=false")&&sceneDialogueJs.includes("courseButton.textContent='开始录音';courseButton.disabled=false"),'Scene and course recording controls must restore immediately on stop');
assert(appJs.includes("function stopShadowRecording(){")&&appJs.includes("shadowInteractionState='idle';shadowRecognition=null;shadowStopPending=false;")&&appJs.includes("recorder.stop();")&&appJs.includes("if(stream)stream.getTracks().forEach(t=>t.stop())"),'Shadowing stop must immediately reset interaction state, stop the recorder, and release microphone tracks on shutdown failure');
assert(audioJs.includes('function ensureAudio(){if(!state.audio){state.audio=new global.Audio();')&&audioJs.includes('return state.audio;}'),'Common audio playback must reuse the singleton audio element');
assert(appJs.includes('function chooseFlashcardJapaneseVoice(){if(!flashcardJapaneseVoiceCacheChecked)refreshFlashcardJapaneseVoiceCache();return flashcardJapaneseVoiceCache;}'),'Japanese voice selection must use its cached ja-JP result instead of rescanning voices per play');
assert(sceneDialogueJs.includes('await praise();if(token!==state.session)return;'),'Dialogue progression must still wait for complete Shinnosuke praise playback');
assert(sceneDialogueJs.includes('recognition.abort()')&&sceneDialogueJs.includes('stream.getTracks().forEach(t=>{try{t.stop();}catch(e){}})'),'Scene recorder cleanup must abort recognition and release microphone tracks synchronously, not wait for recorder.onstop');
assert(bootJs.includes('scene-dialogues.js?v=20261221-speech-match-1')&&bootJs.includes('app.js?v=20261221-speech-match-1'),'The Batch 3 module and app bundle must load with the current iOS response cache version');
assert(sceneDialogueJs.includes('function injectCourseButtons(root)')&&sceneDialogueJs.includes('⏹ 停止并判分')&&sceneDialogueJs.includes('✅ 已通关')&&!sceneDialogueJs.includes('courseShadowPanel')&&!sceneDialogueJs.includes('scrollIntoView'),'Course-example shadowing must remain in-card with no shared bottom panel or automatic scrolling');
assert(sceneDialogueJs.includes('await praise();if(token!==state.session)return;'),'Course-example pass state must wait for the Shinnosuke encouragement audio to finish');
assert(appJs.includes("String(section[0]||'').replace(/^[一二三四五六七八九十]+、/,String(index+1)+'. ')"),'N4 teaching subsection headings must use Arabic-numbered hierarchy');
assert(appJs.includes('function splitN4DialogueLines(value)')&&appJs.includes('function renderN4Dialogue(example,exampleIndex)')&&appJs.includes('n4-dialogue-turn')&&appJs.includes('onclick="speak(this.dataset.audioText)"'),'N4 scene dialogue must be split into individual A/B bilingual turn cards with per-line audio controls');

const mockBank=extractArrayLiteral(html,'MOCK_EXAM_QUESTIONS');
assert(mockBank.length===50,'Mock exam bank must contain exactly 50 questions');
assert(mockBank.every(q=>[q.jp,q.kana,q.zh,q.why,q.distractors].every(x=>typeof x==='string'&&x.trim())),'Every mock exam question must include full answer sentence, kana, translation, detailed explanation, and distractor analysis');
assert(mockBank.filter(q=>q.group==='助词').length===15&&mockBank.filter(q=>q.group==='词汇').length===15&&mockBank.filter(q=>q.group==='语法').length===10&&mockBank.filter(q=>q.group==='阅读').length===5&&mockBank.filter(q=>q.group==='听力').length===5,'Mock exam distribution must be particles 15 / vocabulary 15 / grammar 10 / reading 5 / listening 5');
assert(mockBank.filter(q=>q.kind==='listening').every(q=>typeof q.audioText==='string'&&q.audioText.trim()),'Every mock listening question must have pre-answer audio text');
assert(html.includes("startMockExam('random25')")&&html.includes("all50"),'Mock exam must expose random-25 and sequential-50 modes');
console.log('Validated ' + checkedQuestions + ' questions across ' + questionBanks.length + ' question banks, plus 30 listening, 50 shadowing, and 50 mock-exam items.');
console.log('Validated ' + vocabulary.length + ' vocabulary items, ' + verbs.length + ' verb conjugation sets, ' + adjectives.length + ' adjective sets, ' + vocabulary.filter(word => word.pos === '行业词汇').length + ' industry terms, ' + grammarIds.length + ' grammar points, and ' + curriculum.length + ' linked N5 lesson entries.');

// Keep exported Blob URLs alive long enough for slower mobile browser download handoff.
assert(html.includes('setTimeout(()=>URL.revokeObjectURL(url),60000)'), 'Backup export must not revoke its object URL too early on mobile browsers');
assert(html.includes("else if(activePage!==page&&'speechSynthesis'in window&&!flashcardEncouragementPlaying){speakToken++;Promise.resolve().then(()=>{if(!flashcardEncouragementPlaying)window.speechSynthesis.cancel();});}"), 'Changing sections must defer speech cancellation until after immediate UI updates');
assert(html.includes("document.addEventListener('visibilitychange',()=>{if(document.hidden){") && html.includes("speakToken++;if('speechSynthesis'in window&&!flashcardEncouragementPlaying)Promise.resolve().then(()=>{if(!flashcardEncouragementPlaying)window.speechSynthesis.cancel();});"), 'Backgrounding the browser must defer speech cleanup while preserving completed praise playback');
assert(html.includes("speakToken++;if('speechSynthesis'in window)Promise.resolve().then(()=>window.speechSynthesis.cancel());});setInterval"), 'Leaving the page must defer speech cleanup without blocking the page transition');
assert(html.includes('if(!shadowBlob.size){shadowBlob=null;') && html.includes('没有采集到有效音频'), 'Empty microphone recordings must not be exposed as playable recordings');
assert(appJs.includes('let acquiredStream=null,createdRecorder=null,started=false;') && appJs.includes('if(createdRecorder&&shadowRecorder===createdRecorder)shadowRecorder=null;'), 'Recorder startup failures must clear stale recorder references');
assert(html.includes('try{if(recorder.state!==\'inactive\')recorder.stop();}') && html.includes('if(stream)stream.getTracks().forEach(t=>t.stop())') && html.includes('麦克风已释放'), 'Deferred recorder stop exceptions must release microphone tracks and restore controls');
const startShadowRecordingStart=appJs.indexOf('async function startShadowRecording(){');
const startShadowRecordingEnd=appJs.indexOf('\nfunction stopShadowRecording',startShadowRecordingStart);
const startShadowRecordingSource=appJs.slice(startShadowRecordingStart,startShadowRecordingEnd);
const startupLockPosition=startShadowRecordingSource.indexOf("shadowInteractionState='recording-starting';");
const startupSyncPosition=startShadowRecordingSource.indexOf('syncShadowInteractionButtons();',startupLockPosition);
const startupWatchdogPosition=startShadowRecordingSource.indexOf("armShadowInteractionWatchdog(interactionToken,'record');",startupSyncPosition);
const microphoneRequestPosition=startShadowRecordingSource.indexOf('navigator.mediaDevices.getUserMedia({audio:true})');
assert(startShadowRecordingStart>=0&&startShadowRecordingEnd>startShadowRecordingStart&&startupLockPosition>=0&&startupSyncPosition>startupLockPosition&&startupWatchdogPosition>startupSyncPosition&&microphoneRequestPosition>startupWatchdogPosition&&appJs.includes("if(start)start.disabled=shadowInteractionState==='recording'||shadowInteractionState==='recording-starting';"), 'The record-start control must lock immediately, disable duplicate requests, and arm its watchdog before requesting microphone access');
assert(html.includes('let backupImportInProgress=false;'), 'Backup import must prevent overlapping FileReader operations');
assert(html.includes('if(backupImportInProgress)return;'), 'Repeated import clicks must be ignored while a file is being read');
assert(html.includes('importButton.disabled=true;') && html.includes('importButton.disabled=false;'), 'Import button must be disabled during asynchronous file reading and restored afterwards');
assert(html.includes('reader.onabort=()=>{finishImport();'), 'Aborted file reads must release the import lock without changing state');
assert(html.includes('finally{finishImport();}'), 'All completed import paths, including cancellation and validation errors, must release the import lock');

// Backup import must validate completely before touching current data, and persist before swapping in-memory state.
const importStart = html.indexOf("$('import').onclick="); const importEnd = html.indexOf("\nrenderLessons();", importStart); const importHandler = html.slice(importStart, importEnd);
assert(importHandler.indexOf('migrateBackupPayload(data);validateBackupState(backup.state);') >= 0, 'Backup import must migrate and validate the entire payload before merging');
assert(importHandler.indexOf('const merged=mergeBackupState(state,backup.state);') < importHandler.indexOf('if(!commitState('), 'Backup merge must be prepared before transactional persistence');
assert(importHandler.includes("backupKey:KEY+'_autobackup_pre_import'") && importHandler.includes('backupValue:preImportBackup'), 'Backup import must preserve the pre-import state before committing the merged backup');
assert(importHandler.indexOf('if(!commitState(') < importHandler.indexOf('storageReadError=null;'), 'In-memory recovery status must change only after the transactional backup write succeeds');
assert(importHandler.includes('if(!commitState(') && importHandler.includes('当前页面的学习数据未更改'), 'Failed backup writes must preserve the current in-memory learning state');

// A corrupt resumable exercise must be isolated: only the active-practice pointer is cleared.
const salvageStart = html.indexOf('if(state.activePractice!==null){try{validateBackupState({activePractice:state.activePractice});');
assert(salvageStart >= 0, 'Startup must validate resumable practice state');
const salvage = html.slice(salvageStart, salvageStart + 700);
assert(salvage.includes('state.activePractice=null;save();'), 'Corrupt resumable practice must be cleared without resetting the complete state');
assert(salvage.includes('其他词汇、成绩和错题记录均予以保留'), 'Corrupt resumable practice recovery must explicitly preserve other learning records');
assert(html.includes('function mergeBackupState(current,incoming)'), 'Backup import must merge rather than replace the existing learning state');
assert(html.includes("if(key==='activePractice'){if(b&&typeof b==='object'&&!Array.isArray(b)){"), 'Active practice must be merged as an isolated resumable snapshot');

// Course wrong-answer deletions need tombstones so an older browser backup cannot resurrect reviewed/corrected items.
assert(html.includes('courseWrongTombstones:{}'), 'New learning states must initialize course wrong-answer tombstones');
assert(html.includes('function clearCourseWrong(key){'), 'Clearing a course wrong answer must record a deletion timestamp');
assert(html.includes('state.courseWrongTombstones[key]=new Date().toISOString();'), 'Course wrong-answer deletion must be timestamped');
assert(html.includes('Object.entries(merged.courseWrongTombstones||{}).forEach'), 'Backup merge must apply course wrong-answer deletion tombstones');
assert(html.includes("if(key==='courseWrongTombstones'){const combined={...(a||{})};"), 'Merging backups must compare tombstone timestamps rather than blindly replacing them');
assert(html.includes("const objectKeys=['wrong','lessonStatus','lessonStatusUpdatedAt','courseResults','courseWrong','courseWrongTombstones','timer','trioResults','reviewSchedule'];"), 'Backup payload validation must validate tombstone maps as objects');
assert(html.includes("delete state.courseWrongTombstones?.[key];state.courseWrong[key]={"), 'A newly incorrect answer must clear an older deletion tombstone before saving');
assert(html.includes("if(entry&&Number.isFinite(removed)&&(!Number.isFinite(updated)||removed>=updated))delete merged.courseWrong[key];"), 'An older wrong-answer entry must not override a newer deletion tombstone');
assert(html.includes("schemaVersion:'1.3.0'"), 'New exports must use schema version 1.3.0');
assert(html.includes("['1.0.0','1.1.0','1.2.0','1.3.0'].includes(sourceVersion)"), 'Backup migration must continue accepting older schemas while supporting 1.3.0');
assert(html.includes("courseWrongTombstones','timer'"), 'Backup validation must accept and validate tombstone maps');
assert(html.includes("courseWrongTombstones','activePractice'"), 'Backup migration must allow tombstone maps');
assert(html.includes("clearCourseWrong('n5-l08-q'+adjIndex)"), 'Correct answers in adjective practice must record deletion tombstones');
assert(html.includes("clearCourseWrong('n5-l09-q'+karaIndex)"), 'Correct answers in kara practice must record deletion tombstones');
assert(html.includes("if(x.kind==='course')clearCourseWrong(x.key);"), 'Marking a course wrong answer reviewed must record deletion tombstones');

// Cross-browser merge invariants: preserve independent keys and never regress a reviewed wrong-answer record.
assert(html.includes("const combined=(key==='industryWrong'||key==='industryKnowledgeWrong')&&hasTimestamp?{...(incomingIsNewer?previous:item),...latest}:{...previous,...item};"), 'Timestamped industry mistakes use the newest record while other duplicate records still merge their fields');
assert(html.includes('combined.reviewed=hasTimestamp?latest.reviewed===true:previous.reviewed===true||item.reviewed===true;'), 'Timestamped review state follows the newest mistake while legacy review flags remain sticky');
assert(html.includes('merged[key]={...(a||{}),...b};'), 'Keyed learning maps must preserve keys that exist only in the current browser');
assert(html.includes('const currentTime=Date.parse(a?.updatedAt||\'\');const incomingTime=Date.parse(b.updatedAt||\'\');'), 'Active practice conflict resolution must compare saved timestamps');
assert(html.includes('merged.timer={...(merged.timer||{}),active:false,startedAt:null,lastActivity:0};'), 'Merged backups must always leave the study timer paused');
assert(html.includes("const payload={schemaVersion:'1.3.0',exportedAt:new Date().toISOString(),app:'japanese-learning-assistant'"), 'Exports must carry the current schema version and application identity');
assert(html.includes("if(!['1.0.0','1.1.0','1.2.0','1.3.0'].includes(sourceVersion))throw Error('备份版本暂不兼容');"), 'Backup migration must explicitly constrain supported schema versions');

assert(html.includes('function studyDateKey(timestamp){'), 'Study sessions must use a stable local calendar date');
assert(timerJs.includes('function endTimer()') && appJs.includes("$('toggleTimer').onclick=()=>state.timer.active?endTimer():startTimer();"), 'The timer must expose explicit manual start/end controls');
assert(!html.includes('recoverTimerOnBoot') && !html.includes("pauseTimer('idle')") && !html.includes('Math.max(startedAt,lastActivity)'), 'Legacy idle-pause and startup auto-stop behavior must not return');
assert(html.includes('Math.max(state.timer.startedAt,midnight)'), 'The live daily timer must count only time elapsed since local midnight');
const timerHelperStart=html.indexOf('function studyDateKey(timestamp){');
const timerHelperEnd=html.indexOf('function secondsToday()',timerHelperStart);
assert(timerHelperStart>=0&&timerHelperEnd>timerHelperStart,'Study timer date-splitting helpers must be present');
const timerFixture={state:{sessions:[]}};
vm.runInNewContext(html.slice(timerHelperStart,timerHelperEnd),timerFixture);
const timerStart=new Date(2026,11,8,23,59,30).getTime();
const timerEnd=new Date(2026,11,9,0,0,45).getTime();
timerFixture.appendStudyInterval(timerStart,timerEnd);
assert(timerFixture.state.sessions.length===2,'A study interval crossing midnight must be split into two daily records');
assert(timerFixture.state.sessions[0].date==='2026-12-08'&&timerFixture.state.sessions[0].seconds===30,'The pre-midnight study segment must be assigned to the correct local day');
assert(timerFixture.state.sessions[1].date==='2026-12-09'&&timerFixture.state.sessions[1].seconds===45,'The post-midnight study segment must be assigned to the next local day');
const beforeTimerRecords=timerFixture.state.sessions.length;
timerFixture.appendStudyInterval(timerStart,timerEnd);
assert(timerFixture.state.sessions.length===beforeTimerRecords,'Repeated recovery of the same saved timer interval must not duplicate its session records');
timerFixture.appendStudyInterval(timerEnd,timerStart);
assert(timerFixture.state.sessions.length===beforeTimerRecords,'Invalid or reversed timer intervals must not create study records');
// Practice completion must commit the result and clear the resumable snapshot atomically.
const completionHelperStart=html.indexOf('function persistPracticeCompletion(');
const completionHelperEnd=html.indexOf('\n',completionHelperStart);
assert(completionHelperStart>=0&&completionHelperEnd>completionHelperStart,'Practice completion transaction helper is missing');
const completionHelper=html.slice(completionHelperStart,completionHelperEnd);
const previousPractice={module:'basicListening',index:2,answered:true,selected:1};
const completionFixture={state:{activePractice:previousPractice,listeningSessions:[{id:'existing'}]}};
vm.runInNewContext("let saveResult=false;let noticeCount=0;function commitState(mutatorFn){const draft=JSON.parse(JSON.stringify(state));mutatorFn(draft);if(!saveResult)return false;state=draft;return true;}function renderResumePracticeNotice(){noticeCount++;}"+completionHelper,completionFixture);
const failedCommit=completionFixture.persistPracticeCompletion('basicListening','listeningSessions',{id:'new',score:2});
assert(failedCommit===false,'A failed localStorage write must report completion as uncommitted');
assert(completionFixture.state.activePractice===previousPractice,'A failed completion save must retain the resumable practice snapshot');
assert(completionFixture.state.listeningSessions.length===1&&completionFixture.state.listeningSessions[0].id==='existing','A failed completion save must roll back its in-memory result record');
vm.runInNewContext('saveResult=true',completionFixture);
const successfulCommit=completionFixture.persistPracticeCompletion('basicListening','listeningSessions',{id:'new',score:2});
assert(successfulCommit===true,'A successful completion save must commit');
assert(completionFixture.state.activePractice===null,'A successful completion save must clear the resumable snapshot');
assert(completionFixture.state.listeningSessions.length===2&&completionFixture.state.listeningSessions[1].id==='new','A successful completion save must retain exactly one result record');
assert(vm.runInNewContext('noticeCount',completionFixture)===1,'Resume status should refresh only after a successful completion commit');
const completionRetryFlags={
  mockExam:'examActive=true;',
  basicListening:'listenActive=true;',
  industryListening:'industryListenSaved=false;',
  industryRoleplay:'industryRoleSaved=false;',
  industryLanguage:'industryLangSaved=false;',
  industryKnowledge:'industryKnowledgeSaved=false;',
  industrySafety:'industrySafetySaved=false;',
  industryQuiz:'industryQuizSaved=false;',
  industryPractical:'industryPracticalSaved=false;'
};
for(const [module,retryFlag] of Object.entries(completionRetryFlags)){
  const call=html.indexOf("if(!persistPracticeCompletion('"+module+"'");
  assert(call>=0,'Missing atomic completion handling for '+module);
  const guardedCompletion=html.slice(call,call+420);
  assert(guardedCompletion.includes('return;'),'A failed completion save must stop the success UI and keep the exercise retryable: '+module);
  assert(guardedCompletion.includes(retryFlag),'A failed completion save must reset its one-shot guard for retry: '+module);
}
console.log('Validated atomic practice completion and failed-save rollback.');
console.log('Validated manual study timer lifecycle and local-midnight session splitting.');
const recordingUiSyncStart=html.indexOf('function syncShadowRecordingControls()');
const recordingUiSyncEnd=html.indexOf('function updateShadowSentence()',recordingUiSyncStart);
assert(recordingUiSyncStart>=0&&recordingUiSyncEnd>recordingUiSyncStart,'Recording controls must have a dedicated state synchronizer');
const recordingUiSync=html.slice(recordingUiSyncStart,recordingUiSyncEnd);
assert(recordingUiSync.includes("shadowRecorder&&shadowRecorder.state!=='inactive'"),'Recording UI must derive button state from the actual recorder state');
assert(recordingUiSync.includes("$('recordStart').disabled=recording")&&recordingUiSync.includes("$('recordStop').disabled=!recording"),'Start and stop controls must be restored consistently after interruption');
assert(html.includes("else if(activePage==='shadowing'){syncShadowRecordingControls();}"),'Returning to the visible tab must resynchronize recording controls');
assert(html.includes("if(!recording&&$('recordStatus').textContent.startsWith('正在录音'))"),'An interrupted recording must not leave a misleading active-recording status');
console.log('Validated recording-control recovery after tab visibility interruptions.');
const shadowNavigationStart=html.indexOf('function resetShadowRecognition(){');
const shadowNavigationEnd=html.indexOf('async function startShadowRecording()',shadowNavigationStart);
assert(shadowNavigationStart>=0&&shadowNavigationEnd>shadowNavigationStart,'Recording guards must be defined before recording startup');
const shadowNavigation=html.slice(shadowNavigationStart,shadowNavigationEnd);
assert(shadowNavigation.includes("if(shadowRecordingActive()){$('recordStatus').textContent='请先停止当前录音，再切换句子。';return false;}"),'Sentence navigation must be blocked while a recording is active');
assert(shadowNavigation.includes("if(shadowRecordingActive()){$('recordStatus').textContent='请先停止录音，再切换练习顺序。';return;}"),'Changing the sentence order must be blocked while a recording is active');
assert(shadowNavigation.includes('URL.revokeObjectURL(shadowUrl)')&&shadowNavigation.includes("$('playUserRecording').disabled=true"),'Changing sentences must discard the previous sentence recording to prevent mismatched playback');
assert(appJs.includes("recorder.onerror=e=>{")&&appJs.includes("failed=true;console.warn('跟读录音发生错误'")&&appJs.includes("stream.getTracks().forEach(t=>t.stop())"),'Recorder errors must release microphone tracks if recorder shutdown fails');
console.log('Validated recorder error cleanup and sentence-to-recording association safeguards.');

 // Phase 4 runtime regression fixtures for sentence/recording association and mode locks.
const shadowRuntimeStart=html.indexOf('function resetShadowRecognition(){');
const shadowRuntimeEnd=html.indexOf('async function startShadowRecording()',shadowRuntimeStart);
assert(shadowRuntimeStart>=0&&shadowRuntimeEnd>shadowRuntimeStart,'Shadowing runtime helpers are missing');
const shadowRuntimeSource=html.slice(shadowRuntimeStart,shadowRuntimeEnd);
const shadowElements={recordStatus:{textContent:''},playUserRecording:{disabled:false},shadowTranscript:{textContent:''},shadowSentenceLabel:{textContent:''},shadowJapanese:{textContent:''},shadowChinese:{textContent:''},shadowPronunciationMeta:{textContent:''}};
const shadowRuntime={
  shadowRecorder:{state:'recording'},shadowMode:'sentence',shadowIndex:1,shadowSessionToken:1,shadowRecognition:null,shadowSpeechPassed:false,shadowOrderMode:'sequential',
  shadowUrl:'blob:previous-recording',shadowBlob:{size:123},shadowChunks:[{size:123}],
  shadowPlayback:{pause(){this.paused=true;},currentTime:0},
  SHADOW_LINES:Array.from({length:10},(_,i)=>({jp:'第'+(i+1)+'句',kana:'だい'+(i+1)+'く',zh:'第'+(i+1)+'句'})),shadowOrder:Array.from({length:10},(_,i)=>i),shadowGroupIndex:0,currentShadowLine(){return shadowRuntime.SHADOW_LINES[shadowRuntime.shadowOrder[shadowRuntime.shadowIndex]??shadowRuntime.shadowIndex];},
  $:id=>shadowElements[id],
  clearPitchAccentTimer(){},
  URL:{revoked:[],revokeObjectURL(url){this.revoked.push(url);}},
  stopShadowPlayback(){this.playbackStopped=true;this.shadowPlayback=null;},
  updateShadowMode(){this.modeUpdated=true;},
  updateShadowSentence(){this.sentenceUpdated=true;}
};
vm.runInNewContext(shadowRuntimeSource,shadowRuntime);
shadowRuntime.previousShadowSentence();
assert(shadowRuntime.shadowIndex===1,'Previous sentence navigation must not change the active sentence while recording');
assert(shadowRuntime.shadowMode==='sentence','Changing shadow mode must not take effect while recording');
assert(shadowElements.recordStatus.textContent.includes('先停止当前录音'),'Active recording must explain why navigation is blocked');
shadowRuntime.toggleShadowOrder();
assert(shadowRuntime.shadowOrderMode==='sequential','Changing sentence order must remain blocked during an active recording');
shadowRuntime.shadowRecorder.state='inactive';
shadowRuntime.previousShadowSentence();
assert(shadowRuntime.shadowIndex===0,'Previous sentence navigation must work after recording stops');
assert(shadowRuntime.shadowUrl===null&&shadowRuntime.shadowBlob===null&&shadowRuntime.shadowChunks.length===0,'Changing sentences must clear the prior recording payload');
assert(shadowRuntime.URL.revoked.includes('blob:previous-recording'),'Changing sentences must revoke the previous recording URL');
assert(shadowElements.playUserRecording.disabled===true,'Previous sentence recording must not remain playable for a new sentence');
shadowRuntime.shadowUrl='blob:second-recording';shadowRuntime.shadowBlob={size:88};shadowRuntime.shadowChunks=[{size:88}];
shadowRuntime.shadowIndex=0;
shadowRuntime.nextShadowSentence();
assert(shadowRuntime.shadowIndex===1,'Next sentence navigation must work after recording stops');
assert(shadowRuntime.shadowUrl===null&&shadowRuntime.shadowBlob===null,'Next sentence navigation must also clear the previous recording');
shadowRuntime.shadowIndex=9;
shadowRuntime.nextShadowSentence();
assert(shadowRuntime.shadowIndex===shadowRuntime.SHADOW_LINES.length-1,'Next sentence navigation must respect the final sentence boundary');
console.log('Phase 4 runtime checks passed: recording locks, sentence navigation, and stale-audio cleanup.');

 // Every one of the nine practice modules must expose a working resume action from the shared notice.
const resumeNoticeStart=html.indexOf('function renderResumePracticeNotice(){');
const resumeNoticeEnd=html.indexOf('\nfunction discardSavedPractice()',resumeNoticeStart);
assert(resumeNoticeStart>=0&&resumeNoticeEnd>resumeNoticeStart,'Shared resumable-practice notice is missing');
const resumeNotice=html.slice(resumeNoticeStart,resumeNoticeEnd);
const resumeCases=[
 ['mockExam','resumeMockExam','exam','renderMockQuestion'],
 ['basicListening','resumeBasicListening','listening','renderListeningQuestion'],
 ['industryListening','resumeIndustryListening','industry','renderIndustryListening'],
 ['industryRoleplay','resumeIndustryRoleplay','industry','renderIndustryRoleplay'],
 ['industrySafety','resumeIndustrySafetyExam','industry','renderIndustrySafetyQuestion'],
 ['industryQuiz','resumeIndustryQuiz','industry','renderIndustryQuestion'],
 ['industryPractical','resumeIndustryPracticalExam','industry','renderIndustryPracticalQuestion'],
 ['industryKnowledge','resumeIndustryKnowledgeExam','industry','renderIndustryKnowledgeQuestion'],
 ['industryLanguage','resumeIndustryLanguageSafety','industry','renderIndustryLanguageSafety']
];
for(const [module,resumeFn,page,renderFn] of resumeCases){
 assert(resumeNotice.includes(module+':'+resumeFn),'My-page resume card must expose the correct action for '+module);
 const fnStart=html.indexOf('function '+resumeFn+'(');
 const fnEnd=html.indexOf('\nfunction ',fnStart+10);
 assert(fnStart>=0&&fnEnd>fnStart,'Missing resume handler for '+module);
 const fnSource=html.slice(fnStart,fnEnd);
 const ctx={
  state:{activePractice:{module,index:1,score:1,answered:true,selected:0,questions:[{question:'q1',choices:['a','b'],answer:0},{question:'q2',choices:['a','b'],answer:0}],order:[1,0],sessionId:'session-fixture'}},
  LISTENING_QUESTIONS:[{choices:['a','b']},{choices:['a','b']}],
  listenOrder:[0,1],listenShuffle:false,resetListeningOrder(){this.listenOrder=this.LISTENING_QUESTIONS.map((_,index)=>index);},
  INDUSTRY_LISTENING:[{choices:['a','b']},{choices:['a','b']}],
  INDUSTRY_ROLEPLAY:[{choices:['a','b']},{choices:['a','b']}],
  INDUSTRY_SAFETY_QUESTIONS:[{c:['a','b']},{c:['a','b']}],
  INDUSTRY_QUESTIONS:[{c:['a','b']},{c:['a','b']}],
  INDUSTRY_PRACTICAL_QUESTIONS:[{c:['a','b']},{c:['a','b']}],
  INDUSTRY_KNOWLEDGE_QUESTIONS:[{c:['a','b']},{c:['a','b']}],
  INDUSTRY_LANGUAGE_SAFETY:[{c:['a','b']},{c:['a','b']}],
  go(pageName){resumeVisitedPages.push(pageName);},
  renderMockQuestion(){resumeRenderedViews.push('renderMockQuestion');},
  renderListeningQuestion(){resumeRenderedViews.push('renderListeningQuestion');},
  renderIndustryListening(){resumeRenderedViews.push('renderIndustryListening');},
  renderIndustryRoleplay(){resumeRenderedViews.push('renderIndustryRoleplay');},
  renderIndustrySafetyQuestion(){resumeRenderedViews.push('renderIndustrySafetyQuestion');},
  renderIndustryQuestion(){resumeRenderedViews.push('renderIndustryQuestion');},
  renderIndustryPracticalQuestion(){resumeRenderedViews.push('renderIndustryPracticalQuestion');},
  renderIndustryKnowledgeQuestion(){resumeRenderedViews.push('renderIndustryKnowledgeQuestion');},
  renderIndustryLanguageSafety(){resumeRenderedViews.push('renderIndustryLanguageSafety');},
  clearActivePractice(){this.cleared=true;},
  renderResumePracticeNotice(){this.noticeRendered=true;}
 };
 const resumeVisitedPages=[],resumeRenderedViews=[];
 ctx.resumeVisitedPages=resumeVisitedPages;ctx.resumeRenderedViews=resumeRenderedViews;
 vm.runInNewContext(fnSource+';'+resumeFn+'();',ctx);
 assert(resumeVisitedPages[0]===page,'Resume handler must navigate to the correct page: '+module);
 assert(resumeRenderedViews[0]===renderFn,'Resume handler must render the correct exercise: '+module);
 assert(ctx[({mockExam:'examIndex',basicListening:'listenIndex',industryListening:'industryListenIndex',industryRoleplay:'industryRoleIndex',industrySafety:'industrySafetyIndex',industryQuiz:'industryIndex',industryPractical:'industryPracticalIndex',industryKnowledge:'industryKnowledgeIndex',industryLanguage:'industryLangIndex'})[module]]===1,'Resume handler must restore the saved question index: '+module);
 assert(ctx[({mockExam:'examScore',basicListening:'listenScore',industryListening:'industryListenScore',industryRoleplay:'industryRoleScore',industrySafety:'industrySafetyScore',industryQuiz:'industryScore',industryPractical:'industryPracticalScore',industryKnowledge:'industryKnowledgeScore',industryLanguage:'industryLangScore'})[module]]===1,'Resume handler must restore the saved score: '+module);
}
console.log('Phase 4 runtime checks passed: all nine practice modules restore their saved page, question, and score.');




// Timer service runtime regression fixtures: midnight splitting, deduplication, controls, and display formatting.
const timerElements={toggleTimer:{textContent:''},timerState:{textContent:''}};
const timerState={sessions:[],timer:{active:false,startedAt:null,lastActivity:0}};
let timerSaveCount=0;
let timerNow=new Date(2026,11,9,12,0,0).getTime();
const TimerDate=class extends Date{static now(){return timerNow;}};
const timerRuntime={
 state:timerState,
 Date:TimerDate,
 today(){return '2026-12-09';},
 $(id){return timerElements[id];},
 commitState(mutator){const draft=JSON.parse(JSON.stringify(timerState));mutator(draft);Object.assign(timerState,draft);timerSaveCount++;return true;}
};
vm.runInNewContext(timerJs,timerRuntime);
const midnightStart=new Date(2026,11,8,23,59,58).getTime();
const midnightEnd=new Date(2026,11,9,0,0,3).getTime();
timerRuntime.appendStudyInterval(midnightStart,midnightEnd);
assert(timerState.sessions.length===2,'Study intervals crossing midnight must split into two daily records');
assert(timerState.sessions[0].seconds===2&&timerState.sessions[1].seconds===3,'Midnight-split study records must preserve exact whole-second durations');
assert(timerState.sessions[0].date==='2026-12-08'&&timerState.sessions[1].date==='2026-12-09','Midnight-split records must use the local calendar date for each segment');
timerRuntime.appendStudyInterval(midnightStart,midnightEnd);
assert(timerState.sessions.length===2,'Repeated interval recovery must not duplicate an existing session id');
assert(timerRuntime.fmt(3661)==='01:01:01','Timer display formatting must preserve hours, minutes, and seconds');
timerRuntime.startTimer();
assert(timerState.timer.active===true&&timerElements.toggleTimer.textContent==='结束学习'&&timerSaveCount===1,'Starting the timer must update state, controls, and persistence');
timerNow+=6500;
timerRuntime.endTimer();
assert(timerState.timer.active===false&&timerState.timer.startedAt===null&&timerElements.timerState.textContent==='本次学习已结束'&&timerSaveCount===2,'Manually ending the timer must clear the active start and persist the ended state');
assert(timerState.sessions.length===3&&timerState.sessions[2].seconds===6,'Manual timer completion must persist the full elapsed session exactly once without disturbing earlier sessions');
console.log('Validated timer service runtime behavior: midnight splitting, idempotent intervals, manual start/end, session persistence, and formatting.');

// N4 Batch 1: Single Source of Truth, lesson completeness, and unique curriculum IDs.
const n4Curriculum = JSON.parse(fs.readFileSync('curriculum_n4.json', 'utf8'));
assert(Array.isArray(n4Curriculum) && n4Curriculum.length === 25, 'N4 must contain exactly twenty-five lessons');
assert(JSON.stringify(n4Curriculum.map(item => item.id)) === JSON.stringify(['n4-l01','n4-l02','n4-l03','n4-l04','n4-l05','n4-l06','n4-l07','n4-l08','n4-l09','n4-l10','n4-l11','n4-l12','n4-l13','n4-l14','n4-l15','n4-l16','n4-l17','n4-l18','n4-l19','n4-l20','n4-l21','n4-l22','n4-l23','n4-l24','n4-l25']), 'N4 lesson IDs/order must be n4-l01 through n4-l25');
const n4VocabIds = [], n4GrammarIds = [], n4QuestionIds = [];
for (const lesson of n4Curriculum) {
  assert(lesson.level === 'N4' && lesson.levelTag === 'N4' && lesson.overallLessonNumber === 25 + Number(lesson.id.slice(-2)), lesson.id + ': N4 level metadata missing');
  assert(Array.isArray(lesson.vocabulary) && lesson.vocabulary.length >= 12 && lesson.vocabulary.length <= 15, lesson.id + ': vocabulary must contain 12–15 entries');
  assert(lesson.vocabulary.every(word => word.id && word.word && word.reading && word.meaning && word.partOfSpeech && word.example && word.exampleZh), lesson.id + ': vocabulary entry incomplete');
  assert(Array.isArray(lesson.grammar) && lesson.grammar.length === 3, lesson.id + ': exactly three grammar points required');
  assert(lesson.grammar.every(item => item.id && item.pattern && item.meaning && item.connection && item.commonMistake && item.n5Comparison && Array.isArray(item.examples) && item.examples.length >= 2), lesson.id + ': grammar point/comparison/examples incomplete');
  assert(Array.isArray(lesson.sections) && lesson.sections.length === 3 && lesson.sections.every(section => section.length >= 5), lesson.id + ': three-stage teaching sections require two examples each');
  assert(Array.isArray(lesson.examples) && lesson.examples.length >= 1 && lesson.examples.every(dialogue => dialogue.ja && dialogue.kana && dialogue.zh && (dialogue.ja.match(/\n/g) || []).length >= 9), lesson.id + ': five-round bilingual dialogue with kana required');
  assert(Array.isArray(lesson.questions) && lesson.questions.length >= 9 && lesson.questions.length <= 12, lesson.id + ': 9–12 multiple-choice questions required');
  assert(lesson.questions.every(question => question.id && question.question && Array.isArray(question.options) && question.options.length === 4 && Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4 && question.explanation), lesson.id + ': question/options/answer/explanation invalid');
  assert(Array.isArray(lesson.teacherScript) && lesson.teacherScript.length >= 7 && lesson.teacherScript.some(item => item.lang === 'zh-CN') && lesson.teacherScript.some(item => item.lang === 'ja-JP') && lesson.teacherScript.every(item => item.text && lesson.grammar.some(grammar => grammar.id === item.focusTarget)), lesson.id + ': bilingual teacherScript or grammar focusTarget invalid');
  n4VocabIds.push(...lesson.vocabulary.map(item => item.id)); n4GrammarIds.push(...lesson.grammar.map(item => item.id)); n4QuestionIds.push(...lesson.questions.map(item => item.id));
}
for (const [name, ids] of [['vocabulary', n4VocabIds], ['grammar', n4GrammarIds], ['questions', n4QuestionIds]]) assert(new Set(ids).size === ids.length, 'N4 ' + name + ' IDs must be unique');
assert(appJs.includes('N4_CURRICULUM.forEach(lesson=>{const target=LESSONS.find(item=>item.id===lesson.id);const metadata='), 'N4 lesson index must be generated from curriculum_n4.json');
assert(!appJs.includes("{id:'g24',lessonId:'n4-l01'") && !appJs.includes("'n4-l01':{"), 'Legacy hardcoded N4 lesson/grammar content must be removed from app.js');
assert(bootJs.includes("n4Curriculum.length!==25") && appJs.includes('checkN4Question') && appJs.includes('n5Comparison'), 'N4 five-lesson loader, quiz interaction, or N5 comparison renderer is missing');
assert(n4Curriculum.reduce((sum, lesson) => sum + lesson.grammar.length, 0) === 75 && appJs.includes('let n4GrammarLibraryId=78;') && appJs.includes('N4_CURRICULUM.forEach(lesson=>(lesson.grammar||[]).forEach(item=>GRAMMAR_ITEMS.push('), 'N4 grammar reference library must be generated from the 75 canonical curriculum grammar points');
const n5Directory = curriculum.filter(item => /^n5-l(1[5-9]|2[0-5])$/.test(item.id));
assert(n5Directory.length === 11 && n5Directory.every(item => item.title && Array.isArray(item.topics) && item.topics.length >= 2), 'N5 lessons 15–25 directory metadata must remain complete');
console.log('Validated N4: twenty-five lessons, vocabulary/grammar/question ID uniqueness, golden lesson template, bilingual teacher scripts, N5 comparison modules, and single-source runtime loading.');


// Verb workbench and self-study tips: content integrity, safe loading, and core conjugation rules.
const verbWorkbenchJs = fs.readFileSync('assets/verb-workbench.js', 'utf8');
const verbWorkbenchCss = fs.readFileSync('assets/verb-workbench.css', 'utf8');

const verbWorkbenchRuntime = { window: {}, document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {} }, console, Math };
vm.runInNewContext(verbWorkbenchJs, verbWorkbenchRuntime, { filename: 'assets/verb-workbench.js' });
const workbenchApi = verbWorkbenchRuntime.window.KotonohaVerbWorkbench;
assert(workbenchApi && workbenchApi.verbs.length === 135, 'Verb workbench must expose all 135 auditable N5 verbs');
const expectedVerbAudit = [
['食べる','一段','食べます','食べて','食べた','食べない'],['見る','一段','見ます','見て','見た','見ない'],['起きる','一段','起きます','起きて','起きた','起きない'],['寝る','一段','寝ます','寝て','寝た','寝ない'],['開ける','一段','開けます','開けて','開けた','開けない'],['閉める','一段','閉めます','閉めて','閉めた','閉めない'],['教える','一段','教えます','教えて','教えた','教えない'],['借りる','一段','借ります','借りて','借りた','借りない'],['浴びる','一段','浴びます','浴びて','浴びた','浴びない'],['降りる','一段','降ります','降りて','降りた','降りない'],['いる','一段','います','いて','いた','いない'],['できる','一段','できます','できて','できた','できない'],['迎える','一段','迎えます','迎えて','迎えた','迎えない'],['乗り換える','一段','乗り換えます','乗り換えて','乗り換えた','乗り換えない'],['つける','一段','つけます','つけて','つけた','つけない'],['出る','一段','出ます','出て','出た','出ない'],['忘れる','一段','忘れます','忘れて','忘れた','忘れない'],['出かける','一段','出かけます','出かけて','出かけた','出かけない'],['集める','一段','集めます','集めて','集めた','集めない'],['捨てる','一段','捨てます','捨てて','捨てた','捨てない'],['調べる','一段','調べます','調べて','調べた','調べない'],['負ける','一段','負けます','負けて','負けた','負けない'],['着る','一段','着ます','着て','着た','着ない'],['かける','一段','かけます','かけて','かけた','かけない'],['生まれる','一段','生まれます','生まれて','生まれた','生まれない'],['変える','一段','変えます','変えて','変えた','変えない'],['くれる','一段','くれます','くれて','くれた','くれない'],['考える','一段','考えます','考えて','考えた','考えない'],['続ける','一段','続けます','続けて','続けた','続けない'],['慣れる','一段','慣れます','慣れて','慣れた','慣れない'],['あげる','一段','あげます','あげて','あげた','あげない'],['始める','一段','始めます','始めて','始めた','始めない'],['疲れる','一段','疲れます','疲れて','疲れた','疲れない'],['消える','一段','消えます','消えて','消えた','消えない'],['覚える','一段','覚えます','覚えて','覚えた','覚えない'],['答える','一段','答えます','答えて','答えた','答えない'],
['行く','五段','行きます','行って','行った','行かない'],['飲む','五段','飲みます','飲んで','飲んだ','飲まない'],['読む','五段','読みます','読んで','読んだ','読まない'],['書く','五段','書きます','書いて','書いた','書かない'],['聞く','五段','聞きます','聞いて','聞いた','聞かない'],['話す','五段','話します','話して','話した','話さない'],['買う','五段','買います','買って','買った','買わない'],['待つ','五段','待ちます','待って','待った','待たない'],['帰る','五段','帰ります','帰って','帰った','帰らない'],['走る','五段','走ります','走って','走った','走らない'],['切る','五段','切ります','切って','切った','切らない'],['入る','五段','入ります','入って','入った','入らない'],['知る','五段','知ります','知って','知った','知らない'],['作る','五段','作ります','作って','作った','作らない'],['使う','五段','使います','使って','使った','使わない'],['会う','五段','会います','会って','会った','会わない'],['泳ぐ','五段','泳ぎます','泳いで','泳いだ','泳がない'],['遊ぶ','五段','遊びます','遊んで','遊んだ','遊ばない'],['死ぬ','五段','死にます','死んで','死んだ','死なない'],['取る','五段','取ります','取って','取った','取らない'],['働く','五段','働きます','働いて','働いた','働かない'],['住む','五段','住みます','住んで','住んだ','住まない'],['乗る','五段','乗ります','乗って','乗った','乗らない'],['洗う','五段','洗います','洗って','洗った','洗わない'],['ある','五段','あります','あって','あった','ない'],['急ぐ','五段','急ぎます','急いで','急いだ','急がない'],['消す','五段','消します','消して','消した','消さない'],['分かる','五段','分かります','分かって','分かった','分からない'],['始まる','五段','始まります','始まって','始まった','始まらない'],['歩く','五段','歩きます','歩いて','歩いた','歩かない'],['持つ','五段','持ちます','持って','持った','持たない'],['手伝う','五段','手伝います','手伝って','手伝った','手伝わない'],['呼ぶ','五段','呼びます','呼んで','呼んだ','呼ばない'],['置く','五段','置きます','置いて','置いた','置かない'],['売る','五段','売ります','売って','売った','売らない'],['出す','五段','出します','出して','出した','出さない'],['なくす','五段','なくします','なくして','なくした','なくさない'],['払う','五段','払います','払って','払った','払わない'],['返す','五段','返します','返して','返した','返さない'],['脱ぐ','五段','脱ぎます','脱いで','脱いだ','脱がない'],['弾く','五段','弾きます','弾いて','弾いた','弾かない'],['歌う','五段','歌います','歌って','歌った','歌わない'],['登る','五段','登ります','登って','登った','登らない'],['泊まる','五段','泊まります','泊まって','泊まった','泊まらない'],['なる','五段','なります','なって','なった','ならない'],['要る','五段','要ります','要って','要った','要らない'],['思う','五段','思います','思って','思った','思わない'],['言う','五段','言います','言って','言った','言わない'],['勝つ','五段','勝ちます','勝って','勝った','勝たない'],['役に立つ','五段','役に立ちます','役に立って','役に立った','役に立たない'],['はく','五段','はきます','はいて','はいた','はかない'],['かぶる','五段','かぶります','かぶって','かぶった','かぶらない'],['回す','五段','回します','回して','回した','回さない'],['引く','五段','引きます','引いて','引いた','引かない'],['触る','五段','触ります','触って','触った','触らない'],['直す','五段','直します','直して','直した','直さない'],['連れて行く','五段','連れて行きます','連れて行って','連れて行った','連れて行かない'],['送る','五段','送ります','送って','送った','送らない'],['着く','五段','着きます','着いて','着いた','着かない'],['年を取る','五段','年を取ります','年を取って','年を取った','年を取らない'],['頑張る','五段','頑張ります','頑張って','頑張った','頑張らない'],['もらう','五段','もらいます','もらって','もらった','もらわない'],['貸す','五段','貸します','貸して','貸した','貸さない'],['止まる','五段','止まります','止まって','止まった','止まらない'],['並ぶ','五段','並びます','並んで','並んだ','並ばない'],['座る','五段','座ります','座って','座った','座らない'],['立つ','五段','立ちます','立って','立った','立たない'],['笑う','五段','笑います','笑って','笑った','笑わない'],['泣く','五段','泣きます','泣いて','泣いた','泣かない'],['開く','五段','開きます','開いて','開いた','開かない'],['閉まる','五段','閉まります','閉まって','閉まった','閉まらない'],['曲がる','五段','曲がります','曲がって','曲がった','曲がらない'],['渡る','五段','渡ります','渡って','渡った','渡らない'],
['する','サ変','します','して','した','しない'],['勉強する','サ変','勉強します','勉強して','勉強した','勉強しない'],['来る','カ変','きます','きて','きた','こない'],['持って来る','カ変','もってきます','もってきて','もってきた','もってこない'],['散歩する','サ変','散歩します','散歩して','散歩した','散歩しない'],['研究する','サ変','研究します','研究して','研究した','研究しない'],['結婚する','サ変','結婚します','結婚して','結婚した','結婚しない'],['買い物する','サ変','買い物します','買い物して','買い物した','買い物しない'],['食事する','サ変','食事します','食事して','食事した','食事しない'],['運転する','サ変','運転します','運転して','運転した','運転しない'],['予約する','サ変','予約します','予約して','予約した','予約しない'],['掃除する','サ変','掃除します','掃除して','掃除した','掃除しない'],['洗濯する','サ変','洗濯します','洗濯して','洗濯した','洗濯しない'],['練習する','サ変','練習します','練習して','練習した','練習しない'],['修理する','サ変','修理します','修理して','修理した','修理しない'],['連れて来る','カ変','つれてきます','つれてきて','つれてきた','つれてこない'],['紹介する','サ変','紹介します','紹介して','紹介した','紹介しない'],['案内する','サ変','案内します','案内して','案内した','案内しない'],['説明する','サ変','説明します','説明して','説明した','説明しない'],['留学する','サ変','留学します','留学して','留学した','留学しない'],['合格する','サ変','合格します','合格して','合格した','合格しない'],['卒業する','サ変','卒業します','卒業して','卒業した','卒業しない'],['質問する','サ変','質問します','質問して','質問した','質問しない'],['電話する','サ変','電話します','電話して','電話した','電話しない'],['コピーする','サ変','コピーします','コピーして','コピーした','コピーしない'],['心配する','サ変','心配します','心配して','心配した','心配しない']
];
const auditCounts = { 五段: 0, 一段: 0, サ変: 0, カ変: 0 };
for (let i = 0; i < expectedVerbAudit.length; i++) {
  const [word, expectedClass, masu, te, ta, nai] = expectedVerbAudit[i];
  const verb = workbenchApi.verbs[i], actualClass = workbenchApi.kind(verb), actualForms = workbenchApi.forms(verb);
  assert(verb.word === word, 'Verb bank order/content mismatch at index ' + i + ': expected ' + word + ', got ' + verb.word);
  assert(actualClass === expectedClass, 'Incorrect four-way verb class for ' + word + ': expected ' + expectedClass + ', got ' + actualClass);
  assert(actualForms.masu === masu && actualForms.te === te && actualForms.ta === ta && actualForms.nai === nai, 'Incorrect conjugation for ' + word + ': ' + JSON.stringify(actualForms));
  auditCounts[actualClass]++;
}
assert(auditCounts.五段 === 73 && auditCounts.一段 === 36 && auditCounts.サ変 === 23 && auditCounts.カ変 === 3, 'Four-way classification counts mismatch: ' + JSON.stringify(auditCounts));
assert(workbenchApi.kind({word:'持って来る',kana:'もってくる',type:'三'}) === 'カ変', 'All compounds ending in 来る must classify as カ変');
assert(workbenchApi.kind({word:'来る',kana:'くる',type:'一'}) === 'カ変' && workbenchApi.kind({word:'持って来る',kana:'もってくる'}) === 'カ変', 'カ変 classification must be determined by the 来る／くる suffix, not the legacy type annotation.');
assert(workbenchApi.kind({word:'する',kana:'する',type:'一'}) === 'サ変' && workbenchApi.kind({word:'勉強する',kana:'べんきょうする'}) === 'サ変', 'サ変 classification must be determined by the する suffix, not the legacy type annotation.');

new vm.Script(verbWorkbenchJs, { filename: 'assets/verb-workbench.js' });
assert(bootJs.includes('verb-workbench.js') && bootJs.includes('verb-workbench.css'), 'Verb workbench script and mobile stylesheet must both load');
assert(verbWorkbenchJs.includes("const verbs = [") && (verbWorkbenchJs.match(/\['[^']+','[^']+','[^']+','[一二三]'\]/g) || []).length >= 35, 'Verb bank must contain at least 35 annotated N5–N4 verbs');
const tipDataStart = verbWorkbenchJs.indexOf('const tips=['); const tipDataEnd = verbWorkbenchJs.indexOf('\n];', tipDataStart); const tipDataSource = verbWorkbenchJs.slice(tipDataStart, tipDataEnd); assert((tipDataSource.match(/^\['/gm) || []).length === 10, 'Self-study tips must contain exactly ten lesson cards');
for (const phrase of ['卡壳现场','大白话破局','一秒口诀','对比例句','帰る','走る','切る','って','勉強します']) assert(verbWorkbenchJs.includes(phrase), 'Verb workbench or tip content missing: ' + phrase);
assert(verbWorkbenchJs.includes("function kind(v)") && verbWorkbenchJs.includes("function forms(v)") && verbWorkbenchJs.includes("function playPositiveCue()") && verbWorkbenchJs.includes("KotonohaSfx"), 'Three-step diagnosis, conjugation engine, and synthesized positive feedback are required');
assert(verbWorkbenchJs.includes("data-step") && verbWorkbenchJs.includes("is-correct") && verbWorkbenchJs.includes("is-wrong") && verbWorkbenchJs.includes("disabled aria-disabled"), 'Diagnosis answers must expose selected correctness and sequential disabled states');
assert(verbWorkbenchJs.includes("wordHighlight=wordUsesKana?wordBeforeRu") && verbWorkbenchJs.includes("kanaHighlight=wordUsesKana?kanaStem.slice(-1):kanaStem"), 'The highlighted pre-る character and kana must follow the selected verb');
assert(verbWorkbenchJs.includes("当前动词不涉及「る」前假名判断，无需执行第 3 步") && verbWorkbenchJs.includes("const thirdStep=endsRu&&!isSpecial?") && verbWorkbenchJs.includes("diagnosisStep<1"), 'Non-る and special verbs must omit third-step markup and show the explicit skip note');
assert(verbWorkbenchJs.includes('class="vw-tip-heading"') && verbWorkbenchJs.includes("card.classList.toggle('is-open',opened)"), 'Self-study tips must use an explicit accessible disclosure control');
assert(verbWorkbenchJs.includes("document.querySelectorAll('main > section')"), 'Opening a module must hide only top-level pages and preserve nested content sections');
assert(verbWorkbenchJs.includes('class="vw-tip-section"') && !verbWorkbenchJs.includes('<section><b>卡壳现场</b>'), 'Tip detail groups must not use nested section tags hidden by the global page switcher');
assert(verbWorkbenchJs.includes("style=\"display:'+(i===0?'block':'none')+'\"") && verbWorkbenchJs.includes(".style.display=opened?'block':'none'"), 'Tip panels must explicitly show and hide their real content area');
assert(verbWorkbenchCss.includes('.vw-tip.is-open>.vw-tip-body{display:block!important') && verbWorkbenchCss.includes('.vw-tip:not(.is-open)>.vw-tip-body{display:none!important') && verbWorkbenchCss.includes('.vw-step-note'), 'Tip panel visibility and non-ru explanatory note must have explicit styles');
assert(verbWorkbenchJs.includes("💡 自学防懵锦囊</span>") && !verbWorkbenchJs.includes("自学防懵锦囊（第 1–10 课）"), 'Tips entry and detail title must use the concise reusable name');
assert(verbWorkbenchJs.includes("vw-tip-arrow") && verbWorkbenchJs.includes("sourcePage==='home'?'← 返回首页':'← 返回课程'"), 'Tip disclosure arrows and source-aware return labels are required');
assert(verbWorkbenchJs.includes('错误示例') && verbWorkbenchJs.includes('正确示例') && verbWorkbenchJs.includes('昨日コーヒーを飲みます。') && verbWorkbenchJs.includes('りんごを三人買いました。'), 'Ten tip cards must contain explicit incorrect and corrected Japanese examples');
assert(verbWorkbenchJs.includes('（错误）') && verbWorkbenchJs.includes('（正确）') && verbWorkbenchCss.includes('.vw-example-label.wrong') && verbWorkbenchCss.includes('.vw-example-label.correct'), 'Each contrast example must include a Chinese explanation and distinct visual label');
assert(verbWorkbenchCss.includes(".vw-actions button.is-correct") && verbWorkbenchCss.includes(".vw-actions button.is-wrong") && verbWorkbenchCss.includes(".vw-tip.is-open>.vw-tip-heading .vw-tip-arrow"), 'Correct/wrong selection and open-card visual states must be styled');
assert(verbWorkbenchCss.includes('@media(max-width:420px)') && verbWorkbenchCss.includes('min-height:46px') && verbWorkbenchCss.includes('overflow-wrap:anywhere') && verbWorkbenchCss.includes('.vw-tip-filter{display:grid') && !verbWorkbenchCss.includes('.vw-tip-filter{display:flex'), 'Mobile touch targets, wrapped lesson filters, and Japanese line wrapping must be defined');
const dictKanaJs = fs.readFileSync('assets/dict-kana.js', 'utf8'); const dictKanaCss = fs.readFileSync('assets/dict-kana.css', 'utf8'); const shellHtml = fs.readFileSync('assets/kotonoha-v2-shell.html', 'utf8');
assert(markup.includes('dict-kana.js?v=20261219-dict-kana-1') && markup.includes('dict-kana.css?v=20261219-dict-kana-1'), 'Dictionary/kana module and stylesheet must load');
assert(shellHtml.includes('data-koto-open="tool-dict-kana"'), 'Home tools must expose the dictionary/kana entry');
assert(dictKanaJs.includes('KOTONOHA_WORDS') && dictKanaJs.includes('KOTONOHA_N4_CURRICULUM') && dictKanaJs.includes('kanaToRomaji') && dictKanaJs.includes('playText') && dictKanaJs.includes("playEntry('kana_'"), 'Dictionary search (words+N4, romaji, audio) and kana listening quiz are required');
assert(!dictKanaCss.includes('backdrop-filter'), 'Dictionary overlay must not use backdrop-filter (anti-jitter rule)');
console.log('Validated dictionary + kana practice module.');
assert(!markup.includes('grammar50.js') && !markup.includes('grammar50.css') && !shellHtml.includes('tool-grammar50') && !shellHtml.includes('N5 语法 50 条'), 'N5 grammar 50 section was removed (duplicates the anti-confusion guide) and must not be referenced');
assert(markup.includes('20261221-speech-match-1'), 'Cache version must bump after removing the grammar 50 section');
console.log('Validated N5 grammar 50 section removal.');
const sfxJs = fs.readFileSync('assets/sfx.js', 'utf8');
assert(sfxJs.includes('playPraisePhrase') && sfxJs.includes('preloadPraise') && sfxJs.includes('audio/praise/') && sfxJs.includes('playTap') && sfxJs.includes('playAnswer'), 'Praise voice preload, tap tone and answer tone must stay wired');
['01-sugoi','02-yattane','03-sonochoushi','04-batchiri','05-sasuga','06-kawaii'].forEach(name=>{const b64=fs.readFileSync('audio/praise/'+name+'.mp3.b64','utf8').trim();assert(b64.length>1000 && Buffer.from(b64,'base64').subarray(0,3).toString()==='ID3','Praise audio '+name+' must be a valid base64 MP3');});
assert(markup.includes('sfx.js?v=20261221-vocab-audio-1'), 'Sfx module must load with the praise cache version');
assert(appJs.includes("flashcardFeedbackMode='every'") && markup.includes('女の子の声'), 'Flashcard shadowing must default to girl praise voice, not chime-only');
console.log('Validated praise voice bank (6 phrases, preloaded direct playback).');
const speechMatchJs = fs.readFileSync('assets/speech-match.js', 'utf8');
assert(markup.includes('speech-match.js?v=20261221-speech-match-1') && speechMatchJs.includes('allowedDistance') && speechMatchJs.includes('editDistance'), 'Shadowing tolerant matcher must load with cache version');
assert(appJs.includes('KotonohaSpeechMatch.matches([transcript],[word.jp') && appJs.includes('KotonohaSpeechMatch.matches([transcript],[line.jp,line.kana])'), 'Vocab and shadow matching must use tolerant matcher');
console.log('Validated shadowing tolerant speech matching.');
const heroConfigJs = fs.readFileSync('assets/kotonoha-v2-config.js', 'utf8');
['hero-tokyo-tower','hero-asakusa','hero-osaka-castle','hero-kyoto-pagoda','hero-university-ginkgo','hero-university-library'].forEach(key=>{assert(heroConfigJs.includes("'"+key+"'"), 'Hero pool must include '+key); const svg=fs.readFileSync('images/hero/'+key+'.svg','utf8'); assert(svg.includes('width="800" height="500"') && svg.includes('data:image/webp;base64,'), 'Hero image '+key+' must be 800x500 embedded WebP SVG');});
assert(markup.includes('kotonoha-v2-bridge.js?v=20261221-hero-bag-1'), 'Hero bag cache version must load');
assert(heroConfigJs.includes("kotonoha.hero.bag.v1") && heroConfigJs.includes('shuffleHeroKeys') && heroConfigJs.includes('JSON.stringify({ queue, current: pickedHeroKey, pool:'), 'Hero shuffle bag (queue+current+pool snapshot) must persist in localStorage');
console.log('Validated hero landmark + university images (pool 23) + shuffle bag rotation.');
console.log('Validated verb workbench: N5–N4 verb bank, sequential diagnosis, conjugation exceptions, ten self-study tip cards, audio hooks, and mobile layout.');
