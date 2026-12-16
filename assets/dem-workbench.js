(function(){'use strict';
const data=window.KOTONOHA_DEMONSTRATIVE_WORKBENCH;
if(!data||!Array.isArray(data.modules))return;
const $=id=>document.getElementById(id);
const esc=value=>String(value==null?'':value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let active=false,sourcePage='home',sourceScroll=0,sourceExpandedLevels=[],moduleIndex=0,selectedId='',step=0,answers={},feedback='';
const sceneLabels=data.scenarios||{};
const allItems=()=>data.modules.flatMap((m,mi)=>m.groups.flatMap(g=>g.items.map(item=>({item,module:mi,group:g}))));
const records=allItems();
function findRecord(id){return records.find(r=>r.item.id===id)||records[0];}
function expected(r){
 const id=r.item.id;
 const dimension=r.module===0?'object':'place';
 const distance=/(kore|kono|koko|kochira)$/.test(id)?'near':/(sore|sono|soko|sochira)$/.test(id)?'middle':/(are|ano|asoko|achira)$/.test(id)?'far':'question';
 const usage=r.group.type==='pronoun'?'pronoun':r.group.type==='adnominal'?'adnominal':r.group.type==='place'?'place':'polite';
 return {dimension,distance,usage};
}
function current(){return findRecord(selectedId);}
let speechStatus='',sentencePlaybackToken=0,sentencePlaybackTarget=null,sentencePlaybackActive=false,sentencePlaybackTimers=[];
function setSpeechStatus(message){
 speechStatus=String(message||'');
 const node=document.querySelector('#dw-preview .dw-speech-status');
 if(node)node.textContent=speechStatus;
}
function detachSentenceListeners(){
 if(!sentencePlaybackTarget)return;
 const target=sentencePlaybackTarget,handlers=target.handlers;
 if(target.audio&&handlers.audio){
  target.audio.removeEventListener('playing',handlers.audio.playing);
  target.audio.removeEventListener('ended',handlers.audio.ended);
  target.audio.removeEventListener('error',handlers.audio.error);
 }
 if(target.utterance&&handlers.utterance){
  target.utterance.removeEventListener('start',handlers.utterance.start);
  target.utterance.removeEventListener('end',handlers.utterance.end);
  target.utterance.removeEventListener('error',handlers.utterance.error);
 }
 sentencePlaybackTarget=null;
}
function attachSentenceTargets(token){
 if(token!==sentencePlaybackToken)return;
 const audio=window.KotonohaAudio;
 if(!audio||typeof audio.getPlaybackTarget!=='function')return;
 const current=audio.getPlaybackTarget();
 if(!sentencePlaybackTarget)sentencePlaybackTarget={audio:null,utterance:null,handlers:{audio:{},utterance:{}}};
 const record=sentencePlaybackTarget;
 const update=(message,finished)=>{if(token!==sentencePlaybackToken)return;setSpeechStatus(message);if(finished)sentencePlaybackActive=false;};
 if(current.audio&&current.audio!==record.audio&&typeof current.audio.addEventListener==='function'){
  record.audio=current.audio;
  record.handlers.audio.playing=()=>update('正在播放日语音频…',false);
  record.handlers.audio.ended=()=>update('播放完成。',true);
  record.handlers.audio.error=()=>{
   update('音频文件暂不可用，正在切换系统日语语音兜底…',false);
   const timer=window.setTimeout(()=>{
    if(token!==sentencePlaybackToken)return;
    attachSentenceTargets(token);
    const latest=audio.getPlaybackTarget(),diagnostics=typeof audio.getDiagnostics==='function'?audio.getDiagnostics():null;
    if(!latest.utterance&&diagnostics&&diagnostics.lastPlaybackEvent==='error'){
     update('音频文件与系统日语朗读均未能启动。请检查网络、媒体音量及 iPhone 日语语音设置后重试。',true);
    }
   },0);
   sentencePlaybackTimers.push(timer);
  };
  record.audio.addEventListener('playing',record.handlers.audio.playing);
  record.audio.addEventListener('ended',record.handlers.audio.ended);
  record.audio.addEventListener('error',record.handlers.audio.error);
 }
 if(current.utterance&&current.utterance!==record.utterance&&typeof current.utterance.addEventListener==='function'){
  record.utterance=current.utterance;
  record.handlers.utterance.start=()=>update('正在使用系统日语语音朗读…',false);
  record.handlers.utterance.end=()=>update('朗读完成。',true);
  record.handlers.utterance.error=()=>update('系统日语语音不可用或朗读失败。请检查媒体音量及 iPhone「设置→辅助功能→朗读内容」中的日语语音。',true);
  record.utterance.addEventListener('start',record.handlers.utterance.start);
  record.utterance.addEventListener('end',record.handlers.utterance.end);
  record.utterance.addEventListener('error',record.handlers.utterance.error);
 }
}
function stopSentenceSpeech(){
 const shouldStop=sentencePlaybackActive;
 sentencePlaybackToken++;
 detachSentenceListeners();
 sentencePlaybackTimers.forEach(timer=>window.clearTimeout(timer));
 sentencePlaybackTimers=[];
 sentencePlaybackActive=false;
 if(shouldStop&&window.KotonohaAudio&&typeof window.KotonohaAudio.stop==='function'){
  try{window.KotonohaAudio.stop();}catch(error){}
 }
 setSpeechStatus('');
}
function speakSentence(text,button){
 const phrase=String(text||'').trim();
 if(!phrase){setSpeechStatus('当前例句内容为空，无法播放。');return;}
 // Only stop an existing sentence. An unconditional stop here cancels the
 // speech-synthesis unlock primed by audio.js during this same click.
 if(sentencePlaybackActive)stopSentenceSpeech();
 else{sentencePlaybackToken++;detachSentenceListeners();}
 const token=sentencePlaybackToken;
 sentencePlaybackActive=true;
 setSpeechStatus('正在启动日语朗读…');
 let result=false;
 try{
  const workbench=window.KotonohaVerbWorkbench;
  if(workbench&&typeof workbench.say==='function')result=workbench.say(phrase,button,true);
  else if(window.KotonohaAudio&&typeof window.KotonohaAudio.playText==='function')result=window.KotonohaAudio.playText(phrase,null,button);
 }catch(error){result=false;}
 const immediateTarget=window.KotonohaAudio&&typeof window.KotonohaAudio.getPlaybackTarget==='function'?window.KotonohaAudio.getPlaybackTarget():null;
 if((result===false||!result)&&!(immediateTarget&&immediateTarget.utterance)){
  sentencePlaybackActive=false;
  setSpeechStatus('网站声音组件未能启动播放。当前浏览器可能不支持日语语音，请检查媒体音量、网络及 iPhone 日语语音设置。');
  return;
 }
 attachSentenceTargets(token);
 const diagnostics=window.KotonohaAudio&&typeof window.KotonohaAudio.getDiagnostics==='function'?window.KotonohaAudio.getDiagnostics():null;
 const target=window.KotonohaAudio&&typeof window.KotonohaAudio.getPlaybackTarget==='function'?window.KotonohaAudio.getPlaybackTarget():null;
 if(target&&target.utterance)setSpeechStatus('已请求系统日语语音朗读…');
 else if(target&&target.audio)setSpeechStatus('正在加载日语例句音频…');
 else if(diagnostics&&diagnostics.lastPlaybackEvent==='error'){
  sentencePlaybackActive=false;
  setSpeechStatus('日语音频启动失败，且系统朗读不可用。请检查媒体音量及 iPhone 日语语音设置后重试。');
 }else setSpeechStatus('已请求播放；若无声音，请检查设备媒体音量与日语语音设置。');
 // Audio-file failure may create the fallback utterance asynchronously.
 const timer=window.setTimeout(()=>attachSentenceTargets(token),80);
 sentencePlaybackTimers.push(timer);
}
function reset(){stopSentenceSpeech();step=0;answers={};feedback='';quizAnswers={};}
function setRecord(id){const record=findRecord(id);moduleIndex=record.module;selectedId=record.item.id;reset();render();}
function optionsFor(r){
 const e=expected(r);
 return {
  dimension:[['object','物品指示词'],['place','地点指示词']],
  distance:[['near','近称：说话人附近／自己这边'],['middle','中称：听话人附近／对方那边'],['far','远称：离双方都远'],['question','疑问称：询问哪一个／哪里']],
  usage:e.dimension==='object'?[['pronoun','单独代词：これ／それ／あれ／どれ'],['adnominal','连体修饰：この／その／あの／どの＋名词']]:[['place','场所指代：ここ／そこ／あそこ／どこ'],['polite','礼貌方向：こちら／そちら／あちら／どちら']]
 };
}
function buttonChoices(key,opts,enabled){
 const chosen=answers[key];
 return '<div class="dw-step-options">'+opts.map(o=>'<button type="button" class="dw-choice '+(chosen===o[0]?(chosen===expected(current())[key]?'is-correct':'is-wrong'):'')+'" data-dw-step="'+key+'" data-dw-value="'+o[0]+'" '+(!enabled?'disabled':'')+'>'+esc(o[1])+(chosen===o[0]?(chosen===expected(current())[key]?' ✓':' ✕'):'')+'</button>').join('')+'</div>';
}
function sentenceBlocks(item){
 const sentence=String(item.exampleJp||'').trim(),target=String(item.term||'').split(/[＋+]/)[0];
 const termMarker=String.fromCharCode(0xE000),predicateMarker=String.fromCharCode(0xE001);
 let masked=sentence,predicate='';
 if(target&&masked.includes(target))masked=masked.replace(target,termMarker);
 const predicateMatch=masked.match(/(ですか|でした|でしょう|ません|ました|ますか|です|ます|ください|あります|います|だ)[。？！!?]?$/);
 if(predicateMatch){predicate=predicateMatch[0];masked=masked.slice(0,-predicate.length)+predicateMarker;}
 const splitPattern=new RegExp('('+termMarker+'|'+predicateMarker+'|から|まで|より|けれども|けれど|そして|しかし|は|が|を|に|で|へ|と|の|も|ね|よ|か)');
 const particles=new Set(['から','まで','より','は','が','を','に','で','へ','と','の','も','ね','よ','か']);
 const pieces=masked.split(splitPattern).filter(Boolean);
 return pieces.map(part=>{
  const value=part===termMarker?target:part===predicateMarker?predicate:part;
  const kind=part===termMarker?'核心词':part===predicateMarker?'谓语':particles.has(part)?'助词':'词块';
  const cls=part===termMarker?'term':part===predicateMarker?'predicate':particles.has(part)?'particle':'phrase';
  return '<span class="dw-lego-piece dw-lego-'+cls+'"><i class="dw-lego-stud" aria-hidden="true"></i><small>'+kind+'</small><b>'+esc(value)+'</b></span>';
 }).join('');
}
function renderPreview(preview,item,module,completed){
 if(!preview||!preview.isConnected)return;
 preview.dataset.complete=String(completed);preview.setAttribute('aria-live','polite');
 preview.setAttribute('aria-label',completed?'完整句子拼装预览':'等待完成三步判析');
 if(!completed){preview.innerHTML='<div class="dw-preview-empty">完成三步判析后显示乐高拼装、日文例句、假名、中文、使用规则与误用提醒。</div>';return;}
 const traps=Array.isArray(module.traps)?module.traps:[];
 const trapHtml=traps.length?traps.map((trap,i)=>{
  const mistake=trap&&trap.mistake?trap.mistake:'（暂无误用示例）',fix=trap&&trap.fix?trap.fix:'（暂无正确表达）',note=trap&&trap.note?trap.note:'';
  return '<article class="dw-preview-trap-item"><small>易错提醒 '+(i+1)+'</small><p class="dw-preview-mistake"><b>常见误用：</b>'+esc(mistake)+'</p><p class="dw-preview-fix"><b>正确表达：</b>'+esc(fix)+'</p>'+(note?'<p class="dw-preview-note">'+esc(note)+'</p>':'')+'</article>';
 }).join(''):'<p class="dw-preview-note">当前模块暂无额外误用示例。</p>';
 preview.innerHTML='<div class="dw-preview-card"><div class="dw-preview-tag">✓ 三步全部正确 · 句子拼装完成</div><section class="dw-lego-area"><b class="dw-lego-title">🧱 乐高拼装台</b><div class="dw-lego-track">'+sentenceBlocks(item)+'</div></section><div class="dw-preview-jp-row"><div class="dw-preview-jp">'+esc(item.exampleJp||'例句暂缺')+'</div><button type="button" class="dw-speak-button" data-dw-speak data-audio-text="'+esc(item.exampleJp||'')+'" aria-label="播放日文例句语音" title="播放日文例句语音"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg><span>播放</span></button></div><p class="dw-speech-status" role="status">'+esc(speechStatus)+'</p><div class="dw-preview-kana"><b>假名：</b>'+esc(item.exampleKana||'假名暂缺')+'</div><div class="dw-preview-zh"><b>中文：</b>'+esc(item.exampleZh||'翻译暂缺')+'</div><div class="dw-preview-rule"><b>使用规则：</b>'+esc(item.rule||'规则暂缺')+'</div><section class="dw-preview-trap"><b>常见误用及正确表达</b>'+trapHtml+'</section></div>';
}
function render(){
 const module=data.modules[moduleIndex],r=current(),item=r.item,e=expected(r),opts=optionsFor(r);
 $('dw-module-tabs').innerHTML=data.modules.map((m,i)=>'<button type="button" class="dw-module-tab '+(i===moduleIndex?'active':'')+'" data-dw-module="'+i+'" aria-pressed="'+(i===moduleIndex)+'">'+esc(m.label)+'</button>').join('');
 $('dw-module-description').textContent='';
 const moduleRecords=records.filter(x=>x.module===moduleIndex);
 $('dw-scene-select').innerHTML='<option value="">选择一个使用场景</option>'+moduleRecords.map(x=>'<option value="'+esc(x.item.id)+'" '+(x.item.id===selectedId?'selected':'')+'>'+esc(sceneLabels[x.item.id]||x.item.term)+'</option>').join('');
 $('dw-item-select').innerHTML=module.groups.map(g=>'<optgroup label="'+esc(g.typeLabel)+'">'+g.items.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===selectedId?'selected':'')+'>'+esc(x.term)+'　'+esc(x.meaning)+'</option>').join('')+'</optgroup>').join('');
 $('dw-selected-term').textContent=item.term;
 $('dw-selected-meta').textContent=item.reading+'　｜　'+item.meaning+'　｜　'+item.distance;
 $('dw-selected-rule').textContent=item.rule;
 const completed=['dimension','distance','usage'].every(key=>answers[key]===e[key]);
 $('dw-step1').innerHTML='<h3>① 指代维度</h3>'+buttonChoices('dimension',opts.dimension,step===0);
 $('dw-step2').innerHTML='<h3>② 距离／语境</h3>'+buttonChoices('distance',opts.distance,step===1);
 $('dw-step3').innerHTML='<h3>③ 词语用法</h3>'+buttonChoices('usage',opts.usage,step===2);
 $('dw-progress').textContent='已完成 '+['dimension','distance','usage'].filter(key=>answers[key]===e[key]).length+' / 3 步';
 $('dw-feedback').textContent=feedback;
 $('dw-feedback').className='dw-feedback '+(completed?'good':'');
 const preview=$('dw-preview'),build=$('dw-build');
 if(preview&&build&&build.contains(preview))renderPreview(preview,item,module,completed);
 $('dw-traps').innerHTML=module.traps.map((trap,i)=>'<article class="dw-trap"><div class="dw-trap-label">易错提醒 '+(i+1)+'</div><p class="dw-mistake">'+esc(trap.mistake)+'</p><p class="dw-fix">'+esc(trap.fix)+'</p><p class="dw-trap-note">'+esc(trap.note)+'</p></article>').join('');
 $('dw-quizzes').innerHTML=module.quizzes.map((q,i)=>{const selected=quizAnswers[q.id],done=Number.isInteger(selected),correct=done&&selected===q.answer;return '<article class="dw-question"><h3>练习 '+(i+1)+'</h3><p>'+esc(q.prompt)+'</p><div class="dw-options">'+q.options.map((v,j)=>'<button type="button" data-dw-answer="'+j+'" data-dw-qid="'+esc(q.id)+'" '+(done?'disabled':'')+' class="'+(done&&j===selected?(correct?'is-correct':'is-wrong'):'')+'">'+esc(v)+'</button>').join('')+'</div><p class="dw-feedback">'+(done?(correct?'回答正确！':'正确答案：'+esc(q.options[q.answer])+'。')+esc(q.explanation):'请选择一个答案。')+'</p></article>';}).join('');
}
let quizAnswers={};
function answerStep(key,value){
 const cue=window.KotonohaVerbWorkbench;if(cue&&typeof cue.playPositiveCue==='function')cue.playPositiveCue();
 const r=current(),e=expected(r),index={dimension:0,distance:1,usage:2}[key];
 if(index>step){feedback='请先完成前一步，再继续判断。';render();return;}
 if(value!==e[key]){answers[key]=value;feedback=key==='dimension'?'再看指代对象：物品还是地点／方向？':key==='distance'?'再对照说话人与听话人的位置，或是否在提问。':'注意词形功能：单独代词、名词前修饰，或礼貌方向表达。';render();return;}
 answers[key]=value;step=Math.max(step,index+1);
 feedback=step===3?'三步全部正确！现在查看下方句子拼装预览。':'判断正确！继续下一步。';
 render();
 if(step>=3){const preview=$('dw-preview');if(preview)preview.scrollIntoView({behavior:'smooth',block:'nearest'});}
}
function open(){
 if(active)return;stopSentenceSpeech();
 const visible=[...document.querySelectorAll('main > section')].find(x=>!x.classList.contains('hide')&&!x.id.startsWith('vw-')&&!x.id.startsWith('dw-'));
 sourcePage=visible?visible.id:'home';sourceScroll=window.scrollY;
 sourceExpandedLevels=['N5','N4','N3'].filter(level=>{const list=$(level==='N5'?'n5LessonList':level.toLowerCase()+'LessonList');return list&&!list.classList.contains('hide');});
 if(typeof window.go==='function')window.go('home');
 document.body.classList.add('dw-workbench-active');
 document.querySelectorAll('main > section').forEach(x=>{if(x.id!=='dw-workbench')x.classList.add('hide');});
 $('dw-workbench').classList.remove('hide');active=true;
 const tabs=document.querySelector('.tabs');if(tabs)tabs.classList.add('dw-nav-hidden');
 document.querySelectorAll('body > .modal-overlay,body > [role="dialog"],body > .audio-speed-controls,body > #audioSpeedControls').forEach(layer=>layer.classList.add('dw-suspended-layer'));
 document.querySelectorAll('.dw-back').forEach(b=>b.textContent=sourcePage==='home'?'← 返回首页':'← 返回课程');
 window.scrollTo(0,0);
}
function back(){
 if(!active)return;stopSentenceSpeech();active=false;
 document.body.classList.remove('dw-workbench-active');
 document.querySelectorAll('.dw-suspended-layer').forEach(layer=>layer.classList.remove('dw-suspended-layer'));
 const tabs=document.querySelector('.tabs');if(tabs)tabs.classList.remove('dw-nav-hidden');
 if(typeof window.go==='function')window.go(sourcePage);
 if(sourcePage==='courses')['N5','N4','N3'].forEach(level=>{const list=$(level==='N5'?'n5LessonList':level.toLowerCase()+'LessonList'),trigger=$(level.toLowerCase()+'LevelTrigger');if(list){const expanded=sourceExpandedLevels.includes(level);list.classList.toggle('hide',!expanded);if(trigger)trigger.setAttribute('aria-expanded',String(expanded));}});
 window.scrollTo(0,sourceScroll);
}
function mount(){
 const home=$('home'),courses=$('courses'),main=document.querySelector('main');if(!home||!courses||!main||$('dw-workbench'))return;
 const entry=()=>{const wrap=document.createElement('div');wrap.className='dw-entry-grid';wrap.innerHTML='<button type="button" class="dw-entry" data-dem-open><span>🧭 指示词拆解工作台</span><small>指示词对比、分步拆解与句子拼装</small></button>';return wrap;};
 if(!home.querySelector('[data-dem-open]'))home.insertBefore(entry(),home.firstChild);
 if(!courses.querySelector('[data-dem-open]'))courses.insertBefore(entry(),courses.firstChild);
 const page=document.createElement('section');page.id='dw-workbench';page.className='page hide dw-workbench-page';
 page.innerHTML='<button type="button" class="secondary dw-back" data-dem-back>← 返回首页</button><h2 class="section">🧭 指示词拆解工作台</h2><p class="sub">选词 → 三步判析 → 例句拼装</p><div class="dw-panel"><div class="dw-module-tabs" id="dw-module-tabs"></div><p id="dw-module-description" class="dw-module-description"></p><div class="dw-selector-grid"><label>场景选择<select id="dw-scene-select" class="field"></select></label><label>词项选择<select id="dw-item-select" class="field"></select></label><button type="button" class="btn dw-random" id="dw-random">随机换一个</button></div><div class="dw-selected-card"><div><small>当前指示词</small><strong id="dw-selected-term"></strong><p id="dw-selected-meta"></p></div><p id="dw-selected-rule"></p></div><div class="dw-diagnosis"><div class="dw-progress-row"><b>三步拆解判断</b><span id="dw-progress">已完成 0 / 3 步</span></div><div id="dw-step1" class="dw-step"></div><div id="dw-step2" class="dw-step"></div><div id="dw-step3" class="dw-step"></div><p id="dw-feedback" class="dw-feedback" aria-live="polite"></p><section class="dw-build" id="dw-build" aria-live="polite"><h3>句子拼装预览</h3><div id="dw-preview" data-complete="false"></div></section><div class="dw-action-row"><button type="button" class="secondary dw-reset" id="dw-reset">重新判析</button><button type="button" class="btn dw-next" id="dw-next">下一词</button></div></div></div><section class="dw-section"><h3>⚠️ 易错提示</h3><div id="dw-traps"></div></section><section class="dw-section"><h3>✍️ 小测验</h3><div id="dw-quizzes"></div></section>';
 main.append(page);
 selectedId=records[0].item.id;render();
}
document.addEventListener('click',event=>{
 if(event.target.closest('[data-dem-open]')){open();return;}
 if(event.target.closest('[data-dem-back]')){back();return;}
 const tab=event.target.closest('[data-dw-module]');if(tab){moduleIndex=Number(tab.dataset.dwModule);const first=records.find(r=>r.module===moduleIndex);if(first)setRecord(first.item.id);return;}
 const choice=event.target.closest('[data-dw-step]');if(choice){answerStep(choice.dataset.dwStep,choice.dataset.dwValue);return;}
 const option=event.target.closest('[data-dw-answer]');if(option){const q=data.modules[moduleIndex].quizzes.find(x=>x.id===option.dataset.dwQid);if(!q||Object.prototype.hasOwnProperty.call(quizAnswers,q.id))return;quizAnswers[q.id]=Number(option.dataset.dwAnswer);render();return;}
 if(event.target.closest('#dw-random')){const pool=records.filter(r=>r.module===moduleIndex&&r.item.id!==selectedId);const next=pool[Math.floor(Math.random()*pool.length)]||records[Math.floor(Math.random()*records.length)];moduleIndex=next.module;setRecord(next.item.id);return;}
 if(event.target.closest('[data-dw-speak]')){speakSentence(current().item.exampleJp||'',event.target.closest('[data-dw-speak]'));return;}
 if(event.target.closest('#dw-reset')){reset();render();return;}
 if(event.target.closest('#dw-next')){const pool=records.filter(r=>r.module===moduleIndex);const index=pool.findIndex(r=>r.item.id===selectedId);const next=pool[(index+1)%pool.length];if(next)setRecord(next.item.id);return;}
});
document.addEventListener('change',event=>{
 if(event.target.id==='dw-scene-select'||event.target.id==='dw-item-select'){if(event.target.value)setRecord(event.target.value);}
});
mount();
window.KotonohaDemonstrativeWorkbench={data,render,reset};
})();