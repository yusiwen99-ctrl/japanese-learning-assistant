(function(global){'use strict';
/* 日语词典 + 假名练习 (Quinn 2026-12-19)
   词典: 站内离线词库 vocabulary.json(446) + curriculum_n4.json 词汇(325),
   支持日语/假名/片假名/中文/罗马音搜索, 卡片带解释/词性/例句/动词变形,
   发音走 KotonohaAudio.playText(仓库音频优先, 无则 iPhone 日语 TTS 兜底).
   假名练习: 看假名选罗马音 / 听音选假名 / 平↔片, 10题一轮计分. */
const ROMAJI={'あ':'a','い':'i','う':'u','え':'e','お':'o','か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko','さ':'sa','し':'shi','す':'su','せ':'se','そ':'so','た':'ta','ち':'chi','つ':'tsu','て':'te','と':'to','な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no','は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho','ま':'ma','み':'mi','む':'mu','め':'me','も':'mo','や':'ya','ゆ':'yu','よ':'yo','ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro','わ':'wa','を':'wo','ん':'n','が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go','ざ':'za','じ':'ji','ず':'zu','ぜ':'ze','ぞ':'zo','だ':'da','ぢ':'ji','づ':'zu','で':'de','ど':'do','ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo','ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po','きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho','ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo','りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo','じゃ':'ja','じゅ':'ju','じょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo','ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'};
const toHira=s=>String(s||'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const toKata=s=>String(s||'').replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
function kanaToRomaji(kana){
  const s=toHira(kana);let out='';
  for(let i=0;i<s.length;i++){
    const two=s.slice(i,i+2);
    if(ROMAJI[two]){out+=ROMAJI[two];i++;continue;}
    const c=s[i];
    if(c==='っ'){const next=ROMAJI[s.slice(i+1,i+3)]||ROMAJI[s[i+1]]||'';out+=next?next[0]:'';continue;}
    if(c==='ー'){const v=out.match(/[aiueo](?=[^aiueo]*$)/);if(v)out+=v[0];continue;}
    out+=ROMAJI[c]||c;
  }
  return out;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function entries(){
  const list=[];
  (global.KOTONOHA_WORDS||[]).forEach(w=>list.push({jp:w.jp,kana:w.kana,zh:w.zh,pos:w.pos||'',lesson:w.lesson||'',example:w.example||'',exampleZh:w.exampleZh||'',verbClass:w.verbClass||'',dictionary:w.dictionary||'',masu:w.masu||'',te:w.te||'',level:'N5'}));
  (global.KOTONOHA_N4_CURRICULUM||[]).forEach((lesson,idx)=>{(lesson.vocabulary||[]).forEach(v=>list.push({jp:v.word,kana:v.reading,zh:v.meaning,pos:v.partOfSpeech||'',lesson:'N4 第'+(idx+1)+'课',example:v.example||'',exampleZh:v.exampleZh||'',verbClass:'',dictionary:'',masu:'',te:'',level:'N4'}));});
  const seen=new Set();const deduped=list.filter(e=>{const k=e.jp+'|'+e.kana+'|'+e.zh;if(seen.has(k))return false;seen.add(k);return true;});
  deduped.forEach(e=>{e.romaji=kanaToRomaji(e.kana||e.jp);e.katakana=toKata(e.kana||'');});
  return deduped;
}
let cache=null;
function search(q){
  if(!cache)cache=entries();
  const raw=String(q||'').trim().toLowerCase();if(!raw)return[];
  const hira=toHira(raw);
  const scored=[];
  for(const e of cache){
    const fields=[e.jp,e.kana,e.katakana,e.zh,e.romaji];
    let score=-1;
    for(const f of fields){const v=String(f||'').toLowerCase();if(!v)continue;
      if(v===raw||v===hira)score=Math.max(score,100);
      else if(v.startsWith(raw)||v.startsWith(hira))score=Math.max(score,60);
      else if(v.includes(raw)||v.includes(hira))score=Math.max(score,30);}
    if(score>=0)scored.push([score,e]);
  }
  return scored.sort((a,b)=>b[0]-a[0]).slice(0,30).map(x=>x[1]);
}
/* ---------- overlay ---------- */
let overlay=null,mode='dict';
function ensureOverlay(){
  if(overlay)return overlay;
  overlay=document.createElement('div');overlay.id='koto-dictkana-overlay';overlay.hidden=true;
  overlay.innerHTML='<div class="dk-box"><div class="dk-head"><h2 id="dk-title">词典</h2><button type="button" id="dk-close">关闭</button></div>'
    +'<div class="dk-tabs" role="tablist"><button type="button" data-dk-tab="dict" class="is-active">词典</button><button type="button" data-dk-tab="kana">假名練習</button></div>'
    +'<div id="dk-dict"><input id="dk-input" type="search" placeholder="搜日语、假名、中文、罗马音，如 食べる / taberu / 吃" autocomplete="off"><div id="dk-results"></div></div>'
    +'<div id="dk-kana" hidden></div></div>';
  document.body.append(overlay);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  overlay.querySelector('#dk-close').addEventListener('click',close);
  overlay.querySelectorAll('[data-dk-tab]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.dkTab)));
  const input=overlay.querySelector('#dk-input');
  input.addEventListener('input',()=>renderResults(input.value));
  renderResults('');
  renderKanaSetup();
  return overlay;
}
function close(){if(overlay)overlay.hidden=true;try{global.KotonohaAudio?.stop();}catch(_){}}
function setMode(next){
  mode=next;ensureOverlay();
  overlay.querySelectorAll('[data-dk-tab]').forEach(b=>b.classList.toggle('is-active',b.dataset.dkTab===mode));
  overlay.querySelector('#dk-dict').hidden=mode!=='dict';
  overlay.querySelector('#dk-kana').hidden=mode!=='kana';
  overlay.querySelector('#dk-title').textContent=mode==='dict'?'词典':'假名練習';
  if(mode==='dict')overlay.querySelector('#dk-input')?.focus();
}
function open(next){ensureOverlay();overlay.hidden=false;setMode(next||'dict');}
/* ---------- dictionary ---------- */
const RECENT_KEY='kotonoha.dict.recent.v1';
const readRecent=()=>{try{const v=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');return Array.isArray(v)?v.slice(0,8):[];}catch(_){return[];}};
function pushRecent(q){try{const list=[q,...readRecent().filter(x=>x!==q)].slice(0,8);localStorage.setItem(RECENT_KEY,JSON.stringify(list));}catch(_){}}
function play(text,btn){if(global.KotonohaAudio)global.KotonohaAudio.playText(text,null,btn);}
function renderResults(q){
  const host=overlay.querySelector('#dk-results');if(!host)return;
  const query=String(q||'').trim();
  if(!query){
    const recent=readRecent();
    host.innerHTML='<p class="dk-hint">离线词库 '+(cache?cache.length:666)+' 词（N5+N4 课程词去重）。输入日语、假名、中文或罗马音都能查，点词条看解释、例句，点喇叭听发音。</p>'
      +(recent.length?'<div class="dk-recent"><span>最近查过</span>'+recent.map(r=>'<button type="button" data-dk-recent="'+esc(r)+'">'+esc(r)+'</button>').join('')+'</div>':'')
      +'<div class="dk-recent"><span>试试</span>'+['食べる','taberu','学校','冷凍','具合','吃'].map(r=>'<button type="button" data-dk-recent="'+r+'">'+r+'</button>').join('')+'</div>';
    host.querySelectorAll('[data-dk-recent]').forEach(b=>b.addEventListener('click',()=>{const input=overlay.querySelector('#dk-input');input.value=b.dataset.dkRecent;renderResults(input.value);}));
    return;
  }
  const results=search(query);
  if(!results.length){host.innerHTML='<p class="dk-hint">词库里没找到「'+esc(query)+'」。可以换假名或中文试试；词库目前是 N5+N4 课程词，站外生词还查不到。</p>';return;}
  pushRecent(query);
  host.innerHTML=results.map((e,i)=>
    '<article class="dk-card"><button type="button" class="dk-card-head" data-dk-toggle="'+i+'" aria-expanded="false">'
    +'<span class="dk-word"><b>'+esc(e.jp)+'</b><small>'+esc(e.kana)+' · '+esc(e.romaji)+'</small></span>'
    +'<span class="dk-zh">'+esc(e.zh)+'</span><span class="dk-level">'+e.level+'</span></button>'
    +'<div class="dk-detail" hidden>'
    +'<p class="dk-meta">'+esc([e.pos,e.lesson,e.verbClass?e.verbClass+'动词':''].filter(Boolean).join(' · '))+'</p>'
    +(e.dictionary||e.masu||e.te?'<p class="dk-forms">'+esc(['辞书形 '+(e.dictionary||e.jp),e.masu?'ます形 '+e.masu:'',e.te?'て形 '+e.te:''].filter(Boolean).join('　'))+'</p>':'')
    +(e.example?'<p class="dk-example">'+esc(e.example)+'</p><p class="dk-example-zh">'+esc(e.exampleZh)+'</p>':'')
    +'<div class="dk-actions"><button type="button" data-dk-play="'+esc(e.jp)+'">🔊 听单词</button>'
    +(e.example?'<button type="button" data-dk-play="'+esc(e.example)+'">🔊 听例句</button>':'')+'</div>'
    +'</div></article>').join('');
  host.querySelectorAll('[data-dk-toggle]').forEach(b=>b.addEventListener('click',()=>{
    const detail=b.parentElement.querySelector('.dk-detail');const openNow=detail.hidden;
    host.querySelectorAll('.dk-detail').forEach(d=>{d.hidden=true;});
    host.querySelectorAll('[data-dk-toggle]').forEach(x=>x.setAttribute('aria-expanded','false'));
    detail.hidden=!openNow;b.setAttribute('aria-expanded',String(openNow));
  }));
  host.querySelectorAll('[data-dk-play]').forEach(b=>b.addEventListener('click',()=>play(b.dataset.dkPlay,b)));
}
/* ---------- kana practice ---------- */
const kanaPool=()=>{
  const groups=global.KotonohaKana?.groups||[];
  return groups.flatMap(g=>g.items.map(([kana,romaji])=>({kana,romaji,katakana:toKata(kana),group:g.title})));
};
let quiz=null;
function renderKanaSetup(){
  const host=overlay.querySelector('#dk-kana');if(!host)return;
  host.innerHTML='<p class="dk-hint">10题一轮，答对有夸奖音。选一种练法：</p>'
    +'<div class="dk-modes">'
    +'<button type="button" data-dk-mode="read"><b>看假名选读音</b><small>あ → a</small></button>'
    +'<button type="button" data-dk-mode="listen"><b>听音选假名</b><small>🔊 → あ</small></button>'
    +'<button type="button" data-dk-mode="pair"><b>平假名 ↔ 片假名</b><small>あ → ア</small></button></div>'
    +'<div class="dk-groups" role="group" aria-label="范围">'+['全部','清音','濁音','半濁音','拗音'].map((g,i)=>'<button type="button" data-dk-group="'+g+'" class="'+(i===0?'is-active':'')+'">'+g+'</button>').join('')+'</div>'
    +'<div id="dk-quiz"></div>';
  host.querySelectorAll('[data-dk-group]').forEach(b=>b.addEventListener('click',()=>{
    host.querySelectorAll('[data-dk-group]').forEach(x=>x.classList.toggle('is-active',x===b));
  }));
  host.querySelectorAll('[data-dk-mode]').forEach(b=>b.addEventListener('click',()=>{
    const group=host.querySelector('[data-dk-group].is-active')?.dataset.dkGroup||'全部';
    startQuiz(b.dataset.dkMode,group);
  }));
}
const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
function startQuiz(quizMode,group){
  const all=kanaPool();const pool=group==='全部'?all:all.filter(k=>k.group===group);
  quiz={mode:quizMode,group,pool,all,questions:shuffle(pool).slice(0,10),index:0,score:0,answered:false};
  renderQuestion();
}
function renderQuestion(){
  const host=overlay.querySelector('#dk-quiz');if(!host||!quiz)return;
  if(quiz.index>=quiz.questions.length){
    host.innerHTML='<div class="dk-result"><p class="dk-score">'+quiz.score+' / '+quiz.questions.length+'</p><p>'+(quiz.score===10?'全对！すごい！🎉':quiz.score>=7?'很稳，继续保持 ✨':'慢慢来，多练几轮就熟了 🌱')+'</p><button type="button" id="dk-again">再来一轮</button></div>';
    host.querySelector('#dk-again').addEventListener('click',()=>startQuiz(quiz.mode,quiz.group));
    return;
  }
  const q=quiz.questions[quiz.index];quiz.answered=false;
  const distractors=shuffle(quiz.pool.filter(k=>k.kana!==q.kana)).slice(0,3);
  const options=shuffle([q,...distractors]);
  const label=k=>quiz.mode==='read'?k.romaji:quiz.mode==='pair'?k.katakana:k.kana;
  const prompt=quiz.mode==='listen'
    ?'<button type="button" class="dk-listen" id="dk-listen-btn" aria-label="播放发音">🔊</button><p class="dk-hint">听一听，选出听到的假名</p>'
    :'<p class="dk-prompt">'+esc(q.kana)+'</p><p class="dk-hint">'+(quiz.mode==='read'?'这个假名读什么？':'对应的片假名是哪个？')+'</p>';
  host.innerHTML='<p class="dk-progress">第 '+(quiz.index+1)+' / '+quiz.questions.length+' 题 · 得分 '+quiz.score+'</p>'+prompt
    +'<div class="dk-options">'+options.map(k=>'<button type="button" data-dk-answer="'+esc(k.kana)+'">'+esc(label(k))+'</button>').join('')+'</div>'
    +'<p class="dk-feedback" role="status"></p>';
  const playQ=btn=>{if(global.KotonohaAudio)global.KotonohaAudio.playEntry('kana_'+q.romaji,null,btn||host.querySelector('#dk-listen-btn'),q.kana);};
  host.querySelector('#dk-listen-btn')?.addEventListener('click',e=>playQ(e.currentTarget));
  if(quiz.mode==='listen')playQ();
  host.querySelectorAll('[data-dk-answer]').forEach(b=>b.addEventListener('click',()=>{
    if(quiz.answered)return;quiz.answered=true;
    const correct=b.dataset.dkAnswer===q.kana;
    if(correct)quiz.score++;
    host.querySelectorAll('[data-dk-answer]').forEach(x=>{
      x.disabled=true;
      if(x.dataset.dkAnswer===q.kana)x.classList.add('is-correct');
      else if(x===b)x.classList.add('is-wrong');
    });
    host.querySelector('.dk-feedback').textContent=correct?'答对啦！'+q.kana+'（'+q.katakana+'）· '+q.romaji:'是 '+q.kana+'（'+q.katakana+'）· '+q.romaji+'，记住它 🌱';
    if(correct){try{global.KotonohaSfx?.playPraise?.();}catch(_){}}
    if(quiz.mode!=='listen')playQ(b);
    global.setTimeout(()=>{quiz.index++;renderQuestion();},correct?900:1600);
  }));
}
document.addEventListener('click',e=>{
  const row=e.target.closest?.('[data-koto-open="tool-dict-kana"],[data-koto-open="tool-kana-practice"]');
  if(row){e.preventDefault();open(row.dataset.kotoOpen==='tool-kana-practice'?'kana':'dict');}
});
global.KotonohaDictKana=Object.freeze({open,search,kanaToRomaji,entries:()=>cache||(cache=entries())});
})(window);
