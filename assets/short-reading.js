(function(global){'use strict';
const SOURCES=global.KOTONOHA_READING_SOURCES||{};
const CHAPTERS=[
 {key:'chapter1_prep',label:'第一章｜合格への道',description:'赴日前期通关',theme:'chapter-one'},
 {key:'chapter2_japan',label:'第二章｜日本生活',description:'在日工作与下班自学英语',theme:'chapter-two'},
 {key:'chapter3_global',label:'第三章｜未来への一歩',description:'持续学习与未来规划',theme:'chapter-three'},
 {key:'free_culture',label:'自由・文化美食',description:'日本文化、街道与美食',theme:'free-culture'}
];
const DEFAULTS={jp:true,zh:true,kana:false,romaji:false,autoNext:true},PREF_KEY='kotonoha.shortReading.display.v1';
let preferences={...DEFAULTS},activeSource='chapter1_prep',activeArticle=null,slowRate=false;
let readingQueue=null,readingPoll=null,readingGap=null,readingIndex=-1,readingQueueMode=null;
let readingProgressFrame=null,readingProgressTimer=null,readingProgressCard=null,readingProgressUtterance=null,readingProgressBoundarySeen=false,readingProgressStartedAt=0,readingProgressDuration=0,readingProgressAudio=null,readingProgressAudioHandler=null;
function clearReadingTimers(){if(readingPoll!==null){global.clearInterval(readingPoll);readingPoll=null;}if(readingGap!==null){global.clearTimeout(readingGap);readingGap=null;}}
function resetCharacterProgress(){if(readingProgressAudio&&readingProgressAudioHandler)readingProgressAudio.removeEventListener('timeupdate',readingProgressAudioHandler);if(readingProgressUtterance&&readingProgressUtterance.removeEventListener&&readingProgressBoundaryHandler)readingProgressUtterance.removeEventListener('boundary',readingProgressBoundaryHandler);readingProgressAudio=null;readingProgressAudioHandler=null;readingProgressUtterance=null;readingProgressBoundaryHandler=null;if(readingProgressFrame!==null){global.cancelAnimationFrame(readingProgressFrame);readingProgressFrame=null;}if(readingProgressTimer!==null){global.clearInterval(readingProgressTimer);readingProgressTimer=null;}if(readingProgressCard)readingProgressCard.querySelectorAll('.reading-char').forEach(node=>node.classList.remove('is-read','is-current'));readingProgressCard=null;}
let readingProgressBoundaryHandler=null;
function paintCharacterProgress(ratio){if(!readingProgressCard)return;const safeRatio=Math.max(0,Math.min(1,ratio));readingProgressCard.querySelectorAll('.reading-char-line').forEach(line=>{const chars=line.querySelectorAll('.reading-char');const current=safeRatio>=1?chars.length:Math.min(chars.length-1,Math.floor(safeRatio*chars.length));chars.forEach((node,index)=>{node.classList.toggle('is-read',index<current);node.classList.toggle('is-current',safeRatio<1&&index===current);});});}
function startCharacterProgress(card,sentence){resetCharacterProgress();if(!card||!sentence)return;readingProgressCard=card;const primary=preferences.jp?sentence.jp:sentence.kana;readingProgressDuration=Math.max(1,Array.from(String(primary||'')).length/(7.2*(global.KotonohaAudio?.getRate?.()||1)));readingProgressStartedAt=0;readingProgressBoundarySeen=false;const updateFromAudio=()=>{const duration=readingProgressAudio&&readingProgressAudio.duration;if(duration&&Number.isFinite(duration)&&duration>0)paintCharacterProgress(readingProgressAudio.currentTime/duration);};const target=global.KotonohaAudio?.getPlaybackTarget?.();if(target&&target.audio){readingProgressAudio=target.audio;readingProgressAudioHandler=updateFromAudio;readingProgressAudio.addEventListener('timeupdate',readingProgressAudioHandler);}
const bindUtterance=utterance=>{if(!utterance||readingProgressUtterance===utterance)return;readingProgressUtterance=utterance;readingProgressStartedAt=Date.now();readingProgressBoundaryHandler=event=>{if(!event||typeof event.charIndex!=='number')return;readingProgressBoundarySeen=true;if(readingProgressTimer!==null){global.clearInterval(readingProgressTimer);readingProgressTimer=null;}const length=Math.max(1,Array.from(String(primary||'')).length);paintCharacterProgress(event.charIndex/length);};if(utterance.addEventListener)utterance.addEventListener('boundary',readingProgressBoundaryHandler);else{const previous=utterance.onboundary;utterance.onboundary=event=>{if(typeof previous==='function')previous.call(utterance,event);readingProgressBoundaryHandler(event);};}readingProgressTimer=global.setInterval(()=>{if(readingProgressBoundarySeen)return;const event=global.KotonohaAudio?.getDiagnostics?.().lastPlaybackEvent;if(event!=='playing'){readingProgressStartedAt=Date.now();return;}const rate=global.KotonohaAudio?.getRate?.()||1;const duration=Math.max(1,Array.from(String(primary||'')).length/(7.2*rate));paintCharacterProgress((Date.now()-readingProgressStartedAt)/1000/duration);},50);};
const tick=()=>{if(!readingProgressCard)return;const playback=global.KotonohaAudio?.getPlaybackTarget?.();if(playback&&playback.audio&&playback.audio!==readingProgressAudio){readingProgressAudio=playback.audio;readingProgressAudioHandler=updateFromAudio;readingProgressAudio.addEventListener('timeupdate',readingProgressAudioHandler);}if(playback&&playback.utterance)bindUtterance(playback.utterance);if(readingProgressAudio)updateFromAudio();readingProgressFrame=global.requestAnimationFrame(tick);};readingProgressFrame=global.requestAnimationFrame(tick);}
function setPlayLabel(b,t){const l=b&&b.querySelector('.reading-play-label');if(l)l.textContent=t;else if(b)b.textContent=t;}
function resetReadingButtons(){document.querySelectorAll('.reading-play-button').forEach(b=>{setPlayLabel(b,'播放');b.classList.remove('is-queue-playing');b.setAttribute('aria-pressed','false');});document.querySelectorAll('.reading-sentence-card.is-speaking').forEach(card=>card.classList.remove('is-speaking'));}

// Direct reading player (old-site path): one dedicated HTMLAudio element,
// MP3s preloaded as blobs on article open, play() called synchronously in
// the tap handler. Bypasses the engine+bridge: no 2.5s timeout dropping to
// silent iOS TTS (highlight walked, no sound), no watchdog re-invoke.
let directAudio=null,directToken=0,directManifest=null,directManifestPromise=null;
const directBlobs=new Map(),directLoading=new Map(),directDurations=new Map();
/* iOS 录音会话压低播放音量 (Quinn 2026-12-31 两报「声音越来越小/
   又是突然变得很小声」): SpeechRecognition 运行时系统把音频会话切到
   录音档, 播放被 ducking 变小; abort() 后识别异步结束, 麦克风没真正
   释放就 play() 会以压低音量播. 第一轮修复只跟踪单个会话 + 等900ms
   超时就放行 + __micReleased 绕过复检, 仍有旁路: 续听多轮会话重叠时
   旧 end 误清/新会话没被等、end 迟到超过900ms、等待期间新开识别、
   词汇点读/答错音不走闸门、别的板块用过麦克风后会话仍停在录音档.
   第二轮系统化: 所有短文播放入口统一走 afterShadowMicRelease 闸门——
   跟踪全部在跑的识别会话 (Set), 等它们全部 end + 600ms 沉降, 会话
   类型仍是录音档就切回 playback 再等一拍恢复, 每次满音量; 无识别
   在跑且会话正常时同步直通零延迟 (保住点击手势内同步播). */
const MIC_SETTLE_MS=600,MIC_END_WAIT_MS=2000;
const shadowMicActive=new Map(); /* rec -> {promise,finish} */
let shadowMicSettleUntil=0,directWaitToken=0;
/* 页面重入嫌疑 (Quinn 2026-12-31 确认: 切到其他软件再切回来/刷新后
   声音变小): 切后台时其他 App/系统可能把音频会话打断或停在录音档,
   切回后 audioSession.type 未必读得出异常 (可能仍是 auto), 只查类型
   会漏. 所以刷新首次加载、切后台再切回, 都标记一次嫌疑: 下一次短文
   播放先切回 playback 档 + 等600ms 恢复再满音量播, 只等这一次,
   之后零延迟; 不要求 Quinn 再刷新. */
let audioReturnSuspect=true; /* 刷新/首次加载后的第一次播放也走恢复 */
function markAudioReturnSuspect(){audioReturnSuspect=true;}
function recoverAudioSessionOnReturn(){
 if(!shadowMicActive.size)setPlaybackAudioSession();
 try{global.KotonohaSfx?.activate?.();}catch(error){}
}
function audioSessionType(){try{return (global.navigator&&global.navigator.audioSession&&global.navigator.audioSession.type)||'';}catch(error){return '';}}
function setPlaybackAudioSession(){try{if(global.navigator&&global.navigator.audioSession)global.navigator.audioSession.type='playback';}catch(error){}}
function micSessionSuspect(){const t=audioSessionType();return t==='play-and-record'||t==='transient'||t==='transient-solo';}
function trackShadowRecognition(rec){
 if(shadowMicActive.has(rec))return shadowMicActive.get(rec).promise;
 let finish;const promise=new Promise(resolve=>{finish=()=>{
  if(!shadowMicActive.has(rec))return;
  shadowMicActive.delete(rec);
  shadowMicSettleUntil=Date.now()+MIC_SETTLE_MS;
  setPlaybackAudioSession(); /* end 一到立刻切回播放档, 让系统早恢复 */
  resolve();
 };});
 shadowMicActive.set(rec,{promise,finish});
 try{rec.addEventListener('end',finish,{once:true});}catch(error){finish();}
 return promise;
}
function finishShadowRecognition(rec){const entry=shadowMicActive.get(rec);if(entry)entry.finish();}
function abortShadowRecognition(rec){
 if(!rec)return;
 try{rec.abort();}catch(error){try{rec.stop();}catch(_){}}
 /* iOS 偶发 abort 后迟迟不发 end: 2秒还没 end 就当已释放, 沉降后放行,
    不让播放无限等; 迟到的 end 再来 finish 也是空操作. */
 global.setTimeout(()=>finishShadowRecognition(rec),MIC_END_WAIT_MS);
}
function micGateNeeded(){return shadowMicActive.size>0||Date.now()<shadowMicSettleUntil||micSessionSuspect()||audioReturnSuspect;}
function afterShadowMicRelease(callback,isValid){
 if(!micGateNeeded()){callback();return;} /* 无识别: 同步直通, 保手势 */
 let suspectRecovered=false;
 const check=()=>{
  if(isValid&&!isValid())return;
  if(shadowMicActive.size>0){
   const waits=[...shadowMicActive.values()].map(e=>e.promise);
   Promise.race([Promise.all(waits),new Promise(r=>global.setTimeout(r,MIC_END_WAIT_MS+MIC_SETTLE_MS))]).then(check);
   return;
  }
  const settleWait=shadowMicSettleUntil-Date.now();
  if(settleWait>0){global.setTimeout(check,settleWait);return;}
  if((micSessionSuspect()||audioReturnSuspect)&&!suspectRecovered){
   /* 会话停在录音档/刚切回或刷新: 切回播放档等一拍恢复再播 */
   suspectRecovered=true;audioReturnSuspect=false;setPlaybackAudioSession();
   global.setTimeout(check,MIC_SETTLE_MS);return;
  }
  setPlaybackAudioSession();
  try{global.KotonohaSfx?.activate?.();}catch(error){} /* 顺带恢复 AudioContext */
  if(isValid&&!isValid())return;
  callback();
 };
 check();
}
function primeDirectDuration(entryId){if(!entryId||directDurations.has(entryId))return;const url=directBlobs.get(entryId);if(!url)return;try{const probe=new global.Audio();probe.preload='metadata';probe.onloadedmetadata=()=>{if(probe.duration&&Number.isFinite(probe.duration))directDurations.set(entryId,probe.duration);probe.removeAttribute('src');};probe.src=url;}catch(error){}}
function directPlayer(){if(!directAudio){directAudio=new global.Audio();directAudio.preload='auto';directAudio.playsInline=true;directAudio.volume=1;directAudio.muted=false;try{directAudio.preservesPitch=true;}catch(error){}}return directAudio;}
function loadDirectManifest(force){if(directManifest&&!force)return Promise.resolve(directManifest);if(force){directManifest=null;directManifestPromise=null;}if(!directManifestPromise)directManifestPromise=fetch('./audio-manifest.json?v=20261219-audio-fill-1',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(m=>{directManifest=m;return m;}).catch(()=>null);return directManifestPromise;}
function directEntryUrl(entry){const u=new URL(entry.src,document.baseURI);u.searchParams.set('v','20261211-industry-v1');return u.href;}
function decodeB64Audio(text){const bin=atob(text.trim());const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new Blob([bytes],{type:'audio/mpeg'});}
function preloadDirect(ids){loadDirectManifest().then(manifest=>{const entries=manifest?.entries||{};let chain=Promise.resolve();(ids||[]).forEach(id=>{const entry=entries[id];if(!entry||directBlobs.has(id)||directLoading.has(id))return;const task=chain.then(()=>fetch(directEntryUrl(entry),{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return entry.src.endsWith('.b64')?r.text().then(decodeB64Audio):r.blob();}).then(blob=>{directBlobs.set(id,URL.createObjectURL(blob));}).catch(()=>{}).finally(()=>directLoading.delete(id)));directLoading.set(id,task);chain=task;});});}
function stopDirect(){directToken++;directWaitToken++;if(directAudio){try{directAudio.pause();}catch(error){}directAudio.onended=null;directAudio.onerror=null;directAudio.ontimeupdate=null;directAudio.onloadedmetadata=null;directAudio.onplaying=null;}}
function playDirect(entryId,handlers,attempt){
 const entry=directManifest?.entries?.[entryId];
 if(!entry){loadDirectManifest(true).then(()=>{if(directManifest?.entries?.[entryId])playDirect(entryId,handlers,attempt);else if(handlers?.onError)handlers.onError();});return;}
 /* 麦克风还没释放完就先等: abort 正在跑的识别, 等 end + 沉降再播,
    避免 iOS 录音会话把这次播放压小. 无识别在跑时零延迟直通. */
 if(micGateNeeded()){
  /* 点播放打断跟读: 全部在跑的识别都 abort, 等闸门放行后重新走
     playDirect 全流程复检 (不再用标记绕过, 等待期间新开的识别也会被等) */
  [...shadowMicActive.keys()].forEach(abortShadowRecognition);
  if(shadowRec&&!shadowMicActive.has(shadowRec))abortShadowRecognition(shadowRec);
  const waitToken=++directWaitToken;
  afterShadowMicRelease(()=>playDirect(entryId,handlers,attempt),()=>waitToken===directWaitToken);
  return;
 }
 setPlaybackAudioSession();
 try{global.KotonohaAudio?.stop();}catch(error){}
 try{global.speechSynthesis?.cancel();}catch(error){}
 if(entry.src.endsWith('.b64')&&!directBlobs.has(entryId)&&!attempt){preloadDirect([entryId]);const wait=directLoading.get(entryId);if(wait){wait.then(()=>playDirect(entryId,handlers,attempt));return;}}
 const audio=directPlayer();const token=++directToken;
 try{audio.pause();}catch(error){}
 audio.muted=false;audio.volume=1;audio.playbackRate=slowRate?0.8:1;
 audio.src=(attempt?null:directBlobs.get(entryId))||directEntryUrl(entry);
 /* 分段播放 (跟读提示「听一下后半句」): 仍是原句音频, 按假名长度比例
    定位到接下来那一块, 播到块尾自动停. 时长提前 prime 好, 点击手势内
    同步 seek+play, 不换系统嗓、不动原音频. */
 const segment=handlers?.segment;let segmentDone=false;
 const finishSegment=()=>{if(segmentDone||token!==directToken)return;segmentDone=true;try{audio.pause();}catch(error){}if(handlers?.onEnded)handlers.onEnded();};
 if(segment){
  const known=directDurations.get(entryId);
  if(known){try{audio.currentTime=Math.max(0,segment.startRatio*known);}catch(error){}}
  audio.onloadedmetadata=()=>{if(token!==directToken)return;if(audio.duration&&Number.isFinite(audio.duration)){directDurations.set(entryId,audio.duration);if(!known&&audio.currentTime<segment.startRatio*audio.duration-0.05){try{audio.currentTime=Math.max(0,segment.startRatio*audio.duration);}catch(error){}}}};
 }else audio.onloadedmetadata=()=>{if(audio.duration&&Number.isFinite(audio.duration))directDurations.set(entryId,audio.duration);};
 audio.ontimeupdate=()=>{if(token!==directToken)return;if(micSessionSuspect()||audio.volume!==1||audio.muted){setPlaybackAudioSession();audio.muted=false;audio.volume=1;}if(segment&&audio.duration&&Number.isFinite(audio.duration)&&audio.currentTime>=segment.endRatio*audio.duration){finishSegment();return;}if(handlers?.onTime)handlers.onTime(audio);};
 audio.onended=()=>{if(token===directToken&&!segmentDone){segmentDone=true;if(handlers?.onEnded)handlers.onEnded();}};
 audio.onerror=()=>{if(token!==directToken)return;if(!attempt)playDirect(entryId,handlers,1);else if(handlers?.onError)handlers.onError();};
 audio.onplaying=()=>{if(token!==directToken)return;setPlaybackAudioSession();audio.muted=false;audio.volume=1;};
 const promise=audio.play();
 if(promise&&promise.catch)promise.catch(()=>{if(token!==directToken)return;if(!attempt)playDirect(entryId,handlers,1);else if(handlers?.onError)handlers.onError();});
}

function stopReadingQueue(stopAudio=true){stopReadingShadow();clearReadingTimers();resetCharacterProgress();readingQueue=null;readingQueueMode=null;readingIndex=-1;resetReadingButtons();stopDirect();if(stopAudio&&global.KotonohaAudio)global.KotonohaAudio.stop();syncResumeRow();}
function playQueuedSentence(index){if(!readingQueue||!activeArticle)return;const sentences=activeArticle.sentences||[];if(index>=sentences.length){if(readingQueueMode==='full'&&preferences.autoNext&&advanceToNextArticle())return;markArticleFinished(activeArticle);stopReadingQueue(false);return;}readingIndex=index;markSentenceStarted(activeArticle,index);resetReadingButtons();const host=document.getElementById('readingSentenceList');const card=host&&host.children[index];if(!card){stopReadingQueue(false);return;}const playButton=card.querySelector('.reading-play-button');card.classList.add('is-speaking');if(playButton){setPlayLabel(playButton,'再生中');playButton.classList.add('is-queue-playing');playButton.setAttribute('aria-pressed','true');}card.scrollIntoView({behavior:'auto',block:'center'});resetCharacterProgress();readingProgressCard=card;const sentence=sentences[index];const estDuration=Math.max(1.2,Array.from(String(sentence.kana||sentence.jp||'')).length/(7.2*(slowRate?0.8:1)));let highlightStart=0,lastRatio=0,audioStarted=false;const paintFromAudio=(audio,fromEvent)=>{if(fromEvent)audioStarted=true;let ratio=null;if(audioStarted&&audio&&audio.duration&&Number.isFinite(audio.duration)&&audio.duration>0)ratio=audio.currentTime/audio.duration;else if(audioStarted&&audio&&audio.currentTime>0)ratio=audio.currentTime/estDuration;if(ratio===null){if(!highlightStart)highlightStart=Date.now();ratio=((Date.now()-highlightStart)/1000)/estDuration;}ratio=Math.max(lastRatio,Math.min(1,ratio));lastRatio=ratio;paintCharacterProgress(ratio);};readingProgressTimer=global.setInterval(()=>paintFromAudio(directAudio),50);playDirect(sentence.audioId,{onTime:audio=>paintFromAudio(audio,true),onEnded:()=>{paintCharacterProgress(1);markSentenceEnded(activeArticle,index,readingQueueMode);clearReadingTimers();readingGap=global.setTimeout(()=>{readingGap=null;resetCharacterProgress();if(readingQueue)playQueuedSentence(index+1);},400);},onError:()=>stopReadingQueue(true)});}
function readingPlaylist(){return currentArticles().filter(article=>article.pinned&&(article.sentences||[]).length);}
function nextPlaylistArticle(){const list=readingPlaylist();const at=list.findIndex(article=>activeArticle&&article.id===activeArticle.id);return at<0||list.length<2?null:list[(at+1)%list.length];}
function advanceToNextArticle(){const next=nextPlaylistArticle();if(!next)return false;renderArticle(next);try{global.dispatchEvent(new CustomEvent('kotonoha:reading-article-rendered',{detail:{articleId:next.id}}));}catch(error){}readingQueue=true;readingQueueMode='full';const following=nextPlaylistArticle();if(following)preloadDirect((following.sentences||[]).map(x=>x.audioId).filter(Boolean));clearReadingTimers();readingGap=global.setTimeout(()=>{readingGap=null;if(readingQueue&&readingQueueMode==='full')playQueuedSentence(0);},900);return true;}
function startReadingQueue(index,mode){stopReadingQueue(true);readingQueue=true;readingQueueMode=mode||'sentence';if(readingQueueMode==='full'&&preferences.autoNext){const next=nextPlaylistArticle();if(next)preloadDirect((next.sentences||[]).map(x=>x.audioId).filter(Boolean));}playQueuedSentence(index);}
function toggleReadingQueue(index){if(readingQueue&&readingIndex===index){stopReadingQueue(true);return;}startReadingQueue(index);}
function loadPreferences(){try{const saved=JSON.parse(global.localStorage.getItem(PREF_KEY)||'null');if(saved&&typeof saved==='object')preferences={...DEFAULTS,...saved};}catch(error){}}
function savePreferences(){try{global.localStorage.setItem(PREF_KEY,JSON.stringify(preferences));}catch(error){}}

// 短文记忆 (2026-12-19): 每篇最远听到第几句/已听完 + 续听指针,
// 一个 localStorage 键; 刷牙/睡前听中断后从上次那句继续.
const MEMORY_KEY='kotonoha.shortReading.memory.v1';
function loadMemory(){try{const m=JSON.parse(global.localStorage.getItem(MEMORY_KEY)||'null');if(m&&typeof m==='object'&&m.articles&&typeof m.articles==='object')return m;}catch(error){}return{articles:{},last:null};}
function saveMemory(m){try{global.localStorage.setItem(MEMORY_KEY,JSON.stringify(m));}catch(error){}}
function memoryEntry(m,article){const total=(article.sentences||[]).length;const e=m.articles[article.id]||(m.articles[article.id]={furthest:0,total:total,done:false,doneCount:0,lastIndex:-1,lastAt:0});e.total=total;return e;}
function markSentenceStarted(article,index){if(!article)return;const m=loadMemory();const e=memoryEntry(m,article);e.lastIndex=index;e.lastAt=Date.now();m.last={articleId:article.id,index:index,at:e.lastAt};saveMemory(m);syncResumeRow();}
function markSentenceEnded(article,index,mode){if(!article)return;const m=loadMemory();const e=memoryEntry(m,article);e.furthest=Math.max(e.furthest,index+1);e.lastAt=Date.now();if(e.furthest>=e.total&&e.total>0){e.done=true;e.completedAt=e.lastAt;if(mode==='full'&&index===e.total-1)e.doneCount=(e.doneCount||0)+1;}saveMemory(m);syncResumeRow();}
function markArticleFinished(article){if(!article)return;const m=loadMemory();const e=memoryEntry(m,article);m.last={articleId:article.id,index:e.total,at:Date.now()};saveMemory(m);syncResumeRow();}
function resumePoint(article){if(!article)return null;const total=(article.sentences||[]).length;if(!total)return null;const m=loadMemory();const e=m.articles[article.id];if(m.last&&m.last.articleId===article.id&&m.last.index>0&&m.last.index<total)return m.last.index;if(e&&e.furthest>0&&e.furthest<total)return e.furthest;return null;}
function syncResumeRow(){const row=document.getElementById('readingResumeRow');if(!row||!activeArticle)return;const total=(activeArticle.sentences||[]).length;const m=loadMemory();const e=m.articles[activeArticle.id];const point=resumePoint(activeArticle);row.replaceChildren();let show=false;
 if(e&&e.done){const t=document.createElement('span');t.className='reading-memory-status is-done';t.textContent=(e.doneCount>1?'听完'+e.doneCount+'次 ✓':'已听完 ✓');row.append(t);show=true;}
 else if(e&&e.furthest>0){const t=document.createElement('span');t.className='reading-memory-status';t.textContent='已听到第'+e.furthest+'/'+total+'句';row.append(t);show=true;}
 if(point!==null&&!readingQueue){const b=button('▶ 从第'+(point+1)+'句继续听','reading-resume-button',()=>startReadingQueue(point,'full'));row.append(b);show=true;}
 row.hidden=!show;}
function button(label,className,handler){const b=document.createElement('button');b.type='button';b.className=className||'secondary';b.textContent=label;b.addEventListener('click',handler);return b;}
function currentSource(){return SOURCES[activeSource]||{};}
function currentArticles(){const articles=currentSource().articles||[];return activeSource==='free_culture'?articles.slice().sort((a,b)=>(Number(Boolean(b.pinned))-Number(Boolean(a.pinned)))||((Number(a.pinnedOrder)||999)-(Number(b.pinnedOrder)||999))):articles;}
function renderTabs(){const host=document.getElementById('readingChapterTabs');if(!host)return;host.replaceChildren();CHAPTERS.forEach(ch=>{const b=button(ch.label,'reading-chapter-tab',()=>{activeSource=ch.key;activeArticle=null;renderList();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(activeSource===ch.key));b.classList.toggle('active',activeSource===ch.key);b.dataset.source=ch.key;host.append(b);});}
function renderIntro(){const host=document.getElementById('readingChapterIntro');if(!host)return;const source=currentSource(),chapter=CHAPTERS.find(x=>x.key===activeSource);host.replaceChildren();const title=document.createElement('strong');title.textContent=source.title||chapter.label;const sub=document.createElement('p');sub.textContent=source.subtitle||chapter.description;host.append(title,sub);if(activeSource==='chapter1_prep'){const credit=document.createElement('p');credit.className='reading-voice-credit';credit.textContent='音声：VOICEVOX（青山龍星・四国めたん・玄野武宏）';host.append(credit);}if(activeSource==='chapter1_prep'&&source.protagonist){const bio=document.createElement('details');bio.className='chapter-protagonist';const summary=document.createElement('summary');summary.textContent='主人公プロフィール・人生路线';const body=document.createElement('div');const p=document.createElement('p');p.textContent='1997年生まれの29歳・男性。性格は稳重踏实。';const list=document.createElement('ol');source.protagonist.route.forEach(route=>{const li=document.createElement('li');li.textContent=route;list.append(li);});body.append(p,list);bio.append(summary,body);host.append(bio);}}
function renderList(){renderTabs();renderIntro();const list=document.getElementById('readingList');if(!list)return;list.replaceChildren();const source=currentSource();if(source.status==='preparing'||!Array.isArray(source.articles)){renderPlaceholder(list,source);return;}const articles=currentArticles();if(!articles.length){renderPlaceholder(list,source);return;}articles.forEach(article=>{const card=button('','reading-story-card',()=>openArticle(article.id));const body=document.createElement('div');body.className='reading-story-body';const number=document.createElement('span');number.className='reading-story-number';number.textContent=article.number||article.id;const title=document.createElement('strong');title.textContent=article.title;const sub=document.createElement('span');sub.textContent=article.subtitle||'';const status=document.createElement('em');status.textContent='読む';body.append(number,title,sub,status);const scene=document.createElement('p');scene.className='reading-story-scene';scene.textContent=article.scene||'';card.append(body,scene);list.append(card);});}
function renderPlaceholder(host,source){const card=document.createElement('article');card.className='reading-placeholder-card';const badge=document.createElement('span');badge.className='reading-placeholder-badge';badge.textContent=source.notice||'準備中';const title=document.createElement('h3');title.textContent=source.title||'準備中';const text=document.createElement('p');text.textContent=source.placeholder?.zh||'敬请期待，内容正在准备中。';card.append(badge,title,text);if(source.bilingual){const ja=document.createElement('p');ja.className='reading-placeholder-ja';ja.lang='ja';ja.textContent=source.bilingual.ja;const en=document.createElement('p');en.className='reading-placeholder-en';en.lang='en';en.textContent=source.bilingual.en;const zh=document.createElement('p');zh.className='reading-placeholder-zh';zh.textContent=source.bilingual.zh;card.append(ja,en,zh);}host.append(card);}
function renderControls(){const host=document.getElementById('readingDisplayControls');if(!host)return;host.replaceChildren();const lab=document.createElement('span');lab.className='reading-controls-label';lab.textContent='显示';host.append(lab);[['jp','原文'],['zh','中文訳'],['kana','ひらがな'],['romaji','ローマ字']].forEach(([key,label])=>{const b=button(label,'reading-toggle',()=>{preferences[key]=!preferences[key];savePreferences();renderControls();renderSentences(activeArticle);if(readingQueue&&readingIndex>=0){const currentCard=document.getElementById('readingSentenceList')?.children[readingIndex];startCharacterProgress(currentCard,activeArticle.sentences[readingIndex]);}});b.classList.toggle('is-on',preferences[key]);b.setAttribute('aria-pressed',String(preferences[key]));b.dataset.key=key;host.append(b);});}
function play(entryId,control){if(!entryId)return;playDirect(entryId,{onEnded:()=>resetReadingButtons(),onError:()=>resetReadingButtons()});}
const READING_LEGO={
'ご乗車、ありがとうございました。':[['ご乗車','ごじょうしゃ','名词・乘坐','place'],['ありがとうございました','ありがとうございました','谓语・感谢','predicate']],
'まもなく、大阪、大阪です。':[['まもなく','まもなく','副词・马上','adverb'],['大阪','おおさか','地点','place'],['大阪','おおさか','地点','place'],['です','です','谓语','predicate']],
'お出口は右側です。':[['お出口','おでぐち','话题・出口','topic'],['は','は','话题助词','particle'],['右側','みぎがわ','地点・右侧','place'],['です','です','谓语','predicate']],
'大阪環状線、阪急線、阪神線、地下鉄線はお乗り換えです。':[['大阪環状線・阪急線・阪神線・地下鉄線','おおさかかんじょうせん・はんきゅうせん・はんしんせん・ちかてつせん','话题・各线路','topic'],['は','は','话题助词','particle'],['お乗り換え','おのりかえ','名词・换乘','place'],['です','です','谓语','predicate']],
'今日も、JR西日本をご利用くださいまして、ありがとうございました。':[['今日も','きょうも','时间・今天也','time'],['JR西日本','じぇいあーるにしにほん','对象','object'],['を','を','对象助词','particle'],['ご利用くださいまして','ごりようくださいまして','谓语・承蒙使用','predicate'],['ありがとうございました','ありがとうございました','感谢','predicate']],
'次は、東京、東京。':[['次','つぎ','话题・下一站','topic'],['は','は','话题助词','particle'],['東京','とうきょう','地点','place'],['東京','とうきょう','地点','place']],
'お出口は左側です。':[['お出口','おでぐち','话题・出口','topic'],['は','は','话题助词','particle'],['左側','ひだりがわ','地点・左侧','place'],['です','です','谓语','predicate']],
'朝、商店街の八百屋へ行きます。':[['朝','あさ','时间・早上','time'],['商店街の八百屋','しょうてんがいのやおや','地点・蔬菜水果店','place'],['へ','へ','方向助词','particle'],['行きます','いきます','谓语','predicate']],
'店の前に、赤いりんごと黄色いみかんがたくさんあります。':[['店の前','みせのまえ','地点・店前','place'],['に','に','地点助词','particle'],['赤いりんごと黄色いみかん','あかいりんごときいろいみかん','主语・苹果和橘子','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate']],
'店員さんは「おはようございます。今日のりんごは安いですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「今日のりんごは安いですよ」','きょうのりんごはやすいですよ','引用・今天苹果便宜','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「りんごは一ついくらですか」と聞きます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「りんごは一ついくらですか」','りんごはひとついくらですか','引用・一个多少钱','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'「一つ百円です。トマトは一つ百五十円です」と店員さんは答えます。':[['「一つ百円です」','ひとつひゃくえんです','引用・一个一百日元','object'],['と','と','引用助词','particle'],['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['答えます','こたえます','谓语','predicate']],
'トマトは新鮮で、大きくて赤いです。':[['トマト','トマト','话题・番茄','topic'],['は','は','话题助词','particle'],['新鮮で','しんせんで','状态・新鲜','modifier'],['大きくて赤いです','おおきくてあかいです','谓语','predicate']],
'私はりんごを三つと、トマトを二つ買います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['りんごを三つと','りんごをみっつと','对象・三个苹果','object'],['トマトを二つ','トマトをふたつ','对象・两个番茄','object'],['買います','かいます','谓语','predicate']],
'「みかんも五つください。みかんは一つ六十円ですね」と言います。':[['「みかんも五つください」','みかんもいつつください','引用・请给五个橘子','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは野菜と果物を袋に入れます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['野菜と果物','やさいとくだもの','对象・蔬菜和水果','object'],['を','を','对象助词','particle'],['袋に','ふくろに','地点・袋子里','place'],['入れます','いれます','谓语','predicate']],
'全部で九百円です。私は千円を払います。':[['全部で九百円です','ぜんぶできゅうひゃくえんです','谓语・一共九百日元','predicate'],['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['千円','せんえん','对象・一千日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate']],
'店員さんは「百円のおつりです。ありがとうございました」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「百円のおつりです」','ひゃくえんのおつりです','引用・找零一百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'家に帰って、りんごを食べます。甘くて、とてもおいしいです。':[['家','いえ','地点・家','place'],['に','に','方向助词','particle'],['帰って','かえって','动作・回去','modifier'],['りんご','りんご','对象・苹果','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['甘くておいしいです','あまくておいしいです','谓语','predicate']],
'夜九時、家の近くのコンビニへ行きます。':[['夜九時','よるくじ','时间・晚上九点','time'],['家の近くのコンビニ','いえのちかくのコンビニ','地点・家附近的便利店','place'],['へ','へ','方向助词','particle'],['行きます','いきます','谓语','predicate']],
'店の中は明るくて、おにぎりやパンがたくさんあります。':[['店の中','みせのなか','话题・店里','topic'],['は','は','话题助词','particle'],['明るくて','あかるくて','状态・明亮','modifier'],['おにぎりやパン','おにぎりやパン','主语・饭团和面包','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate']],
'私は鮭のおにぎりを一つ取ります。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['鮭のおにぎり','さけのおにぎり','对象・鲑鱼饭团','object'],['を','を','对象助词','particle'],['一つ','ひとつ','数量・一个','modifier'],['取ります','とります','谓语','predicate']],
'店員さんは「いらっしゃいませ。おでんも温かいですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「おでんも温かいですよ」','おでんもあたたかいですよ','引用・关东煮也热乎','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「大根と卵を一つずつください」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「大根と卵を一つずつください」','だいこんとたまごをひとつずつください','引用・各给我一个','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。おにぎりは温めますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「おにぎりは温めますか」','おにぎりはあたためますか','引用・饭团要加热吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'「お願いします。それから、ポテトチップスも買います」と答えます。':[['「ポテトチップスも買います」','ポテトチップスもかいます','引用・也买薯片','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「全部で六百円です。袋は要りますか」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で六百円です」','ぜんぶでろっぴゃくえんです','引用・一共六百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「袋は大丈夫です」と言って、千円を払います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「袋は大丈夫です」','ふくろはだいじょうぶです','引用・不用袋子','object'],['と言って','といって','动作・说完','modifier'],['千円','せんえん','对象・一千日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate']],
'店員さんは「四百円のおつりです。温かいので、気をつけてください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「四百円のおつりです」','よんひゃくえんのおつりです','引用・找零四百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'家に帰って、おでんを食べます。大根は柔らかくて、とてもおいしいです。':[['家','いえ','地点・家','place'],['に','に','方向助词','particle'],['帰って','かえって','动作・回去','modifier'],['おでん','おでん','对象・关东煮','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['大根は柔らかくておいしいです','だいこんはやわらかくておいしいです','谓语','predicate']],
'おにぎりも温かくて、鮭の味がします。夜のコンビニは本当に便利です。':[['おにぎり','おにぎり','话题・饭团','topic'],['も','も','助词・也','particle'],['温かくて','あたたかくて','状态・热乎','modifier'],['鮭の味','さけのあじ','主语・鲑鱼的味道','subject'],['が','が','主语助词','particle'],['します','します','谓语','predicate'],['夜のコンビニは便利です','よるのコンビニはべんりです','谓语','predicate']],
'夕方七時、近くのスーパーへ晩ごはんを買いに行きます。':[['夕方七時','ゆうがたしちじ','时间・傍晚七点','time'],['近くのスーパー','ちかくのスーパー','地点・附近的超市','place'],['へ','へ','方向助词','particle'],['晩ごはんを買いに行きます','ばんごはんをかいにいきます','谓语','predicate']],
'お弁当の棚には、魚や肉のお弁当がたくさんあります。':[['お弁当の棚','おべんとうのたな','地点・便当货架','place'],['には','には','助词・在','particle'],['魚や肉のお弁当','さかなやにくのおべんとう','主语・鱼肉便当','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate']],
'鶏肉のお弁当に赤いシールがあります。六百円が半額で三百円です。':[['鶏肉のお弁当','とりにくのおべんとう','地点・鸡肉便当上','place'],['に','に','助词・在','particle'],['赤いシール','あかいシール','主语・红色贴纸','subject'],['が','が','主语助词','particle'],['あります','あります','谓语','predicate'],['六百円が半額で三百円です','ろっぴゃくえんがはんがくでさんびゃくえんです','谓语','predicate']],
'店員さんは「いらっしゃいませ。今日のお弁当は半額ですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「今日のお弁当は半額ですよ」','きょうのおべんとうははんがくですよ','引用・今天便当半价','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「すみません。冷たいウーロン茶はどこですか」と聞きます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「冷たいウーロン茶はどこですか」','つめたいウーロンちゃはどこですか','引用・冰乌龙茶在哪里','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'店員さんは「飲み物はあちらです。冷たいお茶もありますよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「飲み物はあちらです」','のみものはあちらです','引用・饮料在那边','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私はお弁当と、百五十円のウーロン茶を一本取ります。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['お弁当とウーロン茶','おべんとうとウーロンちゃ','对象・便当和乌龙茶','object'],['を','を','对象助词','particle'],['一本','いっぽん','数量・一瓶','modifier'],['取ります','とります','谓语','predicate']],
'店員さんは「全部で四百五十円です。袋は要りますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で四百五十円です」','ぜんぶでよんひゃくごじゅうえんです','引用・一共四百五十日元','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「袋は大丈夫です。千円でお願いします」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「袋は大丈夫です」','ふくろはだいじょうぶです','引用・不用袋子','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「五百五十円のおつりです。ありがとうございました」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「五百五十円のおつりです」','ごひゃくごじゅうえんのおつりです','引用・找零五百五十日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'家に帰って、お弁当を温めて食べます。鶏肉は柔らかくて、おいしいです。':[['家','いえ','地点・家','place'],['に','に','方向助词','particle'],['帰って','かえって','动作・回去','modifier'],['お弁当','おべんとう','对象・便当','object'],['を','を','对象助词','particle'],['温めて食べます','あたためてたべます','谓语','predicate'],['鶏肉は柔らかくておいしいです','とりにくはやわらかくておいしいです','谓语','predicate']],
'冷たいウーロン茶もおいしいです。半額のお弁当で、とてもうれしいです。':[['冷たいウーロン茶','つめたいウーロンちゃ','话题・冰乌龙茶','topic'],['も','も','助词・也','particle'],['おいしいです','おいしいです','谓语','predicate'],['半額のお弁当でうれしいです','はんがくのおべんとうでうれしいです','谓语','predicate']],
'朝十時、商店街の魚屋へ刺身を買いに行きます。':[['朝十時','あさじゅうじ','时间・早上十点','time'],['商店街の魚屋','しょうてんがいのさかなや','地点・商店街的鱼店','place'],['へ','へ','方向助词','particle'],['刺身を買いに行きます','さしみをかいにいきます','谓语','predicate']],
'店の前には、新鮮な魚がたくさんあります。氷の上に鮭やまぐろがあります。':[['店の前','みせのまえ','地点・店前','place'],['には','には','助词・在','particle'],['新鮮な魚','しんせんなさかな','主语・新鲜的鱼','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate'],['氷の上に鮭やまぐろがあります','こおりのうえにさけやまぐろがあります','谓语','predicate']],
'私はまぐろの刺身を見ます。赤くて、とてもきれいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['まぐろの刺身','まぐろのさしみ','对象・金枪鱼刺身','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['赤くてきれいです','あかくてきれいです','谓语','predicate']],
'店員さんは「いらっしゃいませ。今日のまぐろは新鮮ですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「今日のまぐろは新鮮ですよ」','きょうのまぐろはしんせんですよ','引用・今天的金枪鱼新鲜','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「すみません。まぐろの刺身を一つください」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「まぐろの刺身を一つください」','まぐろのさしみをひとつください','引用・请给一份金枪鱼刺身','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。鮭の刺身もおいしいですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「鮭の刺身もおいしいですよ」','さけのさしみもおいしいですよ','引用・三文鱼刺身也好吃','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は鮭の刺身も一つ取ります。まぐろは七百円、鮭は五百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['鮭の刺身','さけのさしみ','对象・三文鱼刺身','object'],['も','も','助词・也','particle'],['一つ','ひとつ','数量・一份','modifier'],['取ります','とります','谓语','predicate'],['まぐろは七百円、鮭は五百円です','まぐろはななひゃくえん、さけはごひゃくえんです','谓语','predicate']],
'店員さんは「全部で千二百円です。袋は要りますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千二百円です」','ぜんぶでせんにひゃくえんです','引用・一共一千二百日元','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「袋をお願いします。二千円です」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「袋をお願いします」','ふくろをおねがいします','引用・请给我袋子','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「八百円のおつりです。ありがとうございました」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「八百円のおつりです」','はっぴゃくえんのおつりです','引用・找零八百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'家に帰って、刺身を食べます。まぐろは柔らかくて、とてもおいしいです。':[['家','いえ','地点・家','place'],['に','に','方向助词','particle'],['帰って','かえって','动作・回去','modifier'],['刺身','さしみ','对象・刺身','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['まぐろは柔らかくておいしいです','まぐろはやわらかくておいしいです','谓语','predicate']],
'鮭も新鮮で、ごはんとよく合います。新鮮な刺身で、とてもうれしいです。':[['鮭','さけ','话题・三文鱼','topic'],['も','も','助词・也','particle'],['新鮮で','しんせんで','状态・新鲜','modifier'],['ごはんとよく合います','ごはんとよくあいます','谓语','predicate'],['新鮮な刺身でうれしいです','しんせんなさしみでうれしいです','谓语','predicate']],
'昼十二時、駅の近くの牛丼屋へ昼ごはんを食べに行きます。':[['昼十二時','ひるじゅうにじ','时间・中午十二点','time'],['駅の近くの牛丼屋','えきのちかくのぎゅうどんや','地点・车站附近的牛丼店','place'],['へ','へ','方向助词','particle'],['昼ごはんを食べに行きます','ひるごはんをたべにいきます','谓语','predicate']],
'店の中は明るくて、カウンターの席がたくさんあります。':[['店の中','みせのなか','话题・店里','topic'],['は','は','话题助词','particle'],['明るくて','あかるくて','状态・明亮','modifier'],['カウンターの席','カウンターのせき','主语・柜台座位','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate']],
'私はカウンターに座って、メニューを見ます。牛丼は五百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['カウンターに座って','カウンターにすわって','动作・坐在柜台前','modifier'],['メニュー','メニュー','对象・菜单','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['牛丼は五百円です','ぎゅうどんはごひゃくえんです','谓语','predicate']],
'店員さんは「いらっしゃいませ。ご注文はお決まりですか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「ご注文はお決まりですか」','ごちゅうもんはおきまりですか','引用・决定好点什么了吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「牛丼を一つください。並盛りでお願いします」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「牛丼を一つください」','ぎゅうどんをひとつください','引用・请给一份牛丼','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。味噌汁と卵も付けますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「味噌汁と卵も付けますか」','みそしるとたまごもつけますか','引用・要加味噌汤和鸡蛋吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「味噌汁と卵もお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「味噌汁と卵もお願いします」','みそしるとたまごもおねがいします','引用・也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で七百円です。少々お待ちください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で七百円です」','ぜんぶでななひゃくえんです','引用・一共七百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'少し待つと、温かい牛丼が来ます。牛肉と玉ねぎがたくさんあります。':[['少し待つと','すこしまつと','时间・等一会儿','time'],['温かい牛丼','あたたかいぎゅうどん','主语・热乎乎的牛丼','subject'],['が','が','主语助词','particle'],['来ます','きます','谓语','predicate'],['牛肉と玉ねぎがたくさんあります','ぎゅうにくとたまねぎがたくさんあります','谓语','predicate']],
'店員さんは「お待たせしました。牛丼と味噌汁です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「牛丼と味噌汁です」','ぎゅうどんとみそしるです','引用・牛丼和味噌汤','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は卵を入れて、牛丼と味噌汁を食べます。牛肉は柔らかくて、とてもおいしいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['卵を入れて','たまごをいれて','动作・放进鸡蛋','modifier'],['牛丼と味噌汁','ぎゅうどんとみそしる','对象・牛丼和味噌汤','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['牛肉は柔らかくておいしいです','ぎゅうにくはやわらかくておいしいです','谓语','predicate']],
'食べ終わって、七百円を払います。お腹がいっぱいで、とてもうれしいです。':[['食べ終わって','たべおわって','动作・吃完','modifier'],['七百円','ななひゃくえん','对象・七百日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate'],['お腹がいっぱいでうれしいです','おなかがいっぱいでうれしいです','谓语','predicate']],
'夜七時、商店街の中華料理屋へ晩ごはんを食べに行きます。':[['夜七時','よるしちじ','时间・晚上七点','time'],['商店街の中華料理屋','しょうてんがいのちゅうかりょうりや','地点・商店街的中华料理店','place'],['へ','へ','方向助词','particle'],['晩ごはんを食べに行きます','ばんごはんをたべにいきます','谓语','predicate']],
'店の中は明るくて、赤い提灯がたくさんあります。テーブルもたくさんあります。':[['店の中','みせのなか','话题・店里','topic'],['は','は','话题助词','particle'],['明るくて','あかるくて','状态・明亮','modifier'],['赤い提灯','あかいちょうちん','主语・红灯笼','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate'],['テーブルもたくさんあります','テーブルもたくさんあります','谓语','predicate']],
'私はテーブルに座って、メニューを見ます。チャーハンは八百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['テーブルに座って','テーブルにすわって','动作・坐在桌边','modifier'],['メニュー','メニュー','对象・菜单','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['チャーハンは八百円です','チャーハンははっぴゃくえんです','谓语','predicate']],
'店員さんは「いらっしゃいませ。ご注文はお決まりですか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「ご注文はお決まりですか」','ごちゅうもんはおきまりですか','引用・决定好点什么了吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「チャーハンを一つください」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「チャーハンを一つください」','チャーハンをひとつください','引用・请给一份炒饭','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。餃子も付けますか。餃子は四百円です」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「餃子も付けますか」','ぎょうざもつけますか','引用・要加饺子吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「餃子もお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「餃子もお願いします」','ぎょうざもおねがいします','引用・也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千二百円です。少々お待ちください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千二百円です」','ぜんぶでせんにひゃくえんです','引用・一共一千二百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'少し待つと、温かいチャーハンと餃子が来ます。いい匂いがします。':[['少し待つと','すこしまつと','时间・等一会儿','time'],['温かいチャーハンと餃子','あたたかいチャーハンとぎょうざ','主语・热乎乎的炒饭和饺子','subject'],['が','が','主语助词','particle'],['来ます','きます','谓语','predicate'],['いい匂いがします','いいにおいがします','谓语','predicate']],
'店員さんは「お待たせしました。チャーハンと餃子です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「チャーハンと餃子です」','チャーハンとぎょうざです','引用・炒饭和饺子','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私はチャーハンと餃子を食べます。餃子は熱くて、とてもおいしいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['チャーハンと餃子','チャーハンとぎょうざ','对象・炒饭和饺子','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['餃子は熱くて、とてもおいしいです','ぎょうざはあつくて、とてもおいしいです','谓语','predicate']],
'食べ終わって、千二百円を払います。お腹がいっぱいで、とてもうれしいです。':[['食べ終わって','たべおわって','动作・吃完','modifier'],['千二百円','せんにひゃくえん','对象・一千二百日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate'],['お腹がいっぱいで、とてもうれしいです','おなかがいっぱいで、とてもうれしいです','谓语','predicate']],
'昼十二時半、駅の近くの洋食屋へ昼ごはんを食べに行きます。':[['昼十二時半','ひるじゅうにじはん','时间・中午十二点半','time'],['駅の近くの洋食屋','えきのちかくのようしょくや','地点・车站附近的洋食店','place'],['へ','へ','方向助词','particle'],['昼ごはんを食べに行きます','ひるごはんをたべにいきます','谓语','predicate']],
'店の中は明るくて、木のテーブルと椅子がたくさんあります。':[['店の中','みせのなか','话题・店里','topic'],['は','は','话题助词','particle'],['明るくて','あかるくて','状态・明亮','modifier'],['木のテーブルと椅子','きのテーブルといす','主语・木桌子和椅子','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate']],
'私はテーブルに座って、メニューを見ます。カツカレーは九百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['テーブルに座って','テーブルにすわって','动作・坐在桌边','modifier'],['メニュー','メニュー','对象・菜单','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['カツカレーは九百円です','カツカレーはきゅうひゃくえんです','谓语','predicate']],
'店員さんは「いらっしゃいませ。何にしますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「何にしますか」','なににしますか','引用・您要什么','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「カツカレーを一つください。辛さは普通でお願いします」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「カツカレーを一つください」','カツカレーをひとつください','引用・请给一份炸猪排咖喱饭','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。サラダも付けますか。サラダは二百円です」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「サラダも付けますか」','サラダもつけますか','引用・要加沙拉吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「サラダもお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「サラダもお願いします」','サラダもおねがいします','引用・沙拉也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千百円です。少々お待ちください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千百円です」','ぜんぶでせんひゃくえんです','引用・一共一千一百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'少し待つと、温かいカツカレーが来ます。いい匂いがします。':[['少し待つと','すこしまつと','时间・等一会儿','time'],['温かいカツカレー','あたたかいカツカレー','主语・热乎乎的炸猪排咖喱饭','subject'],['が','が','主语助词','particle'],['来ます','きます','谓语','predicate'],['いい匂いがします','いいにおいがします','谓语','predicate']],
'店員さんは「お待たせしました。カツカレーとサラダです。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「カツカレーとサラダです」','カツカレーとサラダです','引用・炸猪排咖喱饭和沙拉','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私はカツカレーを食べます。カツは熱くて、サクサクで、とてもおいしいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['カツカレー','カツカレー','对象・炸猪排咖喱饭','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['カツは熱くて、サクサクで、とてもおいしいです','カツはあつくて、サクサクで、とてもおいしいです','谓语','predicate']],
'食べ終わって、千百円を払います。お腹がいっぱいで、とてもうれしいです。':[['食べ終わって','たべおわって','动作・吃完','modifier'],['千百円','せんひゃくえん','对象・一千一百日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate'],['お腹がいっぱいで、とてもうれしいです','おなかがいっぱいで、とてもうれしいです','谓语','predicate']],
'夕方六時、駅の近くの寿司屋へ晩ごはんを食べに行きます。':[['夕方六時','ゆうがたろくじ','时间・傍晚六点','time'],['駅の近くの寿司屋','えきのちかくのすしや','地点・车站附近的寿司店','place'],['へ','へ','方向助词','particle'],['晩ごはんを食べに行きます','ばんごはんをたべにいきます','谓语','predicate']],
'店の中は明るくて、木のカウンターと椅子がたくさんあります。':[['店の中','みせのなか','话题・店里','topic'],['は','は','话题助词','particle'],['明るくて','あかるくて','状态・明亮','modifier'],['木のカウンターと椅子','きのカウンターといす','主语・木柜台和椅子','subject'],['が','が','主语助词','particle'],['たくさんあります','たくさんあります','谓语','predicate']],
'私はカウンターに座って、メニューを見ます。まぐろの寿司は六百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['カウンターに座って','カウンターにすわって','动作・坐在柜台边','modifier'],['メニュー','メニュー','对象・菜单','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['まぐろの寿司は六百円です','まぐろのすしはろっぴゃくえんです','谓语','predicate']],
'店員さんは「いらっしゃいませ。何にしますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「何にしますか」','なににしますか','引用・您要什么','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「まぐろの寿司を一つください。わさびは少しでお願いします」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「まぐろの寿司を一つください」','まぐろのすしをひとつください','引用・请给一份金枪鱼寿司','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。えびの寿司も付けますか。えびの寿司は四百円です」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「えびの寿司も付けますか」','えびのすしもつけますか','引用・要加虾寿司吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「えびの寿司もお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「えびの寿司もお願いします」','えびのすしもおねがいします','引用・虾寿司也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千円です。少々お待ちください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千円です」','ぜんぶでせんえんです','引用・一共一千日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'少し待つと、新鮮な寿司が来ます。魚はつやつやで、とてもきれいです。':[['少し待つと','すこしまつと','时间・等一会儿','time'],['新鮮な寿司','しんせんなすし','主语・新鲜的寿司','subject'],['が','が','主语助词','particle'],['来ます','きます','谓语','predicate'],['魚はつやつやで、とてもきれいです','さかなはつやつやで、とてもきれいです','谓语','predicate']],
'店員さんは「お待たせしました。まぐろとえびの寿司です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「まぐろとえびの寿司です」','まぐろとえびのすしです','引用・金枪鱼和虾寿司','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は寿司を食べます。まぐろは柔らかくて、とてもおいしいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['寿司','すし','对象・寿司','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['まぐろは柔らかくて、とてもおいしいです','まぐろはやわらかくて、とてもおいしいです','谓语','predicate']],
'食べ終わって、千円を払います。お腹がいっぱいで、とてもうれしいです。':[['食べ終わって','たべおわって','动作・吃完','modifier'],['千円','せんえん','对象・一千日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate'],['お腹がいっぱいで、とてもうれしいです','おなかがいっぱいで、とてもうれしいです','谓语','predicate']],
'夜九時、駅の近くのラーメン屋へ晩ごはんを食べに行きます。':[['夜九時','よるくじ','时间・夜里九点','time'],['駅の近くのラーメン屋','えきのちかくのラーメンや','地点・车站附近的拉面店','place'],['へ','へ','方向助词','particle'],['晩ごはんを食べに行きます','ばんごはんをたべにいきます','谓语','predicate']],
'店の前には赤い提灯があります。店の中は明るくて、いい匂いがします。':[['店の前','みせのまえ','地点・店门前','place'],['には','には','助词','particle'],['赤い提灯','あかいちょうちん','主语・红灯笼','subject'],['が','が','主语助词','particle'],['あります','あります','谓语','predicate'],['店の中は明るくて、いい匂いがします','みせのなかはあかるくて、いいにおいがします','谓语','predicate']],
'私はカウンターに座って、メニューを見ます。しょうゆラーメンは八百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['カウンターに座って','カウンターにすわって','动作・坐在柜台边','modifier'],['メニュー','メニュー','对象・菜单','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['しょうゆラーメンは八百円です','しょうゆラーメンははっぴゃくえんです','谓语','predicate']],
'私は「しょうゆラーメンを一つください。麺は硬めでお願いします」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「しょうゆラーメンを一つください」','しょうゆラーメンをひとつください','引用・请给一份酱油拉面','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。味玉も付けますか。味玉は百円です」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「味玉も付けますか」','あじたまもつけますか','引用・要加味玉吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「味玉もお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「味玉もお願いします」','あじたまもおねがいします','引用・味玉也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で九百円です。少々お待ちください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で九百円です」','ぜんぶできゅうひゃくえんです','引用・一共九百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'少し待つと、熱いラーメンが来ます。スープはいい匂いで、湯気がたくさん出ます。':[['少し待つと','すこしまつと','时间・等一会儿','time'],['熱いラーメン','あついラーメン','主语・热腾腾的拉面','subject'],['が','が','主语助词','particle'],['来ます','きます','谓语','predicate'],['スープはいい匂いで、湯気がたくさん出ます','スープはいいにおいで、ゆげがたくさんでます','谓语','predicate']],
'店員さんは「お待たせしました。しょうゆラーメンと味玉です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「しょうゆラーメンと味玉です」','しょうゆラーメンとあじたまです','引用・酱油拉面和味玉','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私はラーメンを食べます。麺は硬くて、スープはとてもおいしいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['ラーメン','ラーメン','对象・拉面','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['麺は硬くて、スープはとてもおいしいです','めんはかたくて、スープはとてもおいしいです','谓语','predicate']],
'食べ終わって、九百円を払います。お腹がいっぱいで、とてもうれしいです。':[['食べ終わって','たべおわって','动作・吃完','modifier'],['九百円','きゅうひゃくえん','对象・九百日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate'],['お腹がいっぱいで、とてもうれしいです','おなかがいっぱいで、とてもうれしいです','谓语','predicate']],
'夜七時、駅の近くの居酒屋へ晩ごはんを食べに行きます。':[['夜七時','よるしちじ','时间・夜里七点','time'],['駅の近くの居酒屋','えきのちかくのいざかや','地点・车站附近的居酒屋','place'],['へ','へ','方向助词','particle'],['晩ごはんを食べに行きます','ばんごはんをたべにいきます','谓语','predicate']],
'店の前には赤い提灯があります。店の中から焼き鳥のいい匂いがします。':[['店の前','みせのまえ','地点・店门前','place'],['には','には','助词','particle'],['赤い提灯','あかいちょうちん','主语・红灯笼','subject'],['が','が','主语助词','particle'],['あります','あります','谓语','predicate'],['店の中から焼き鳥のいい匂いがします','みせのなかからやきとりのいいにおいがします','谓语','predicate']],
'私はカウンターに座って、メニューを見ます。焼き鳥は一本百五十円で、生ビールは六百円です。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['カウンターに座って','カウンターにすわって','动作・坐在柜台边','modifier'],['メニュー','メニュー','对象・菜单','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['焼き鳥は一本百五十円で、生ビールは六百円です','やきとりはいっぽんひゃくごじゅうえんで、なまビールはろっぴゃくえんです','谓语','predicate']],
'店員さんは「いらっしゃいませ。飲み物は何にしますか」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「飲み物は何にしますか」','のみものはなににしますか','引用・饮料要什么','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「生ビールを一つください。焼き鳥も三本お願いします」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「生ビールを一つください」','なまビールをひとつください','引用・请给一杯生啤酒','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「はい。枝豆も付けますか。枝豆は三百円です」と聞きます。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「枝豆も付けますか」','えだまめもつけますか','引用・要加毛豆吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「枝豆もお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「枝豆もお願いします」','えだまめもおねがいします','引用・毛豆也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千三百五十円です。少々お待ちください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千三百五十円です」','ぜんぶでせんさんびゃくごじゅうえんです','引用・一共一千三百五十日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'少し待つと、冷たい生ビールと枝豆が来ます。ビールは泡がたくさんで、とてもきれいです。':[['少し待つと','すこしまつと','时间・等一会儿','time'],['冷たい生ビールと枝豆','つめたいなまビールとえだまめ','主语・冰凉生啤酒和毛豆','subject'],['が','が','主语助词','particle'],['来ます','きます','谓语','predicate'],['ビールは泡がたくさんで、とてもきれいです','ビールはあわがたくさんで、とてもきれいです','谓语','predicate']],
'店員さんは「お待たせしました。焼き鳥です。熱いので、気をつけてください」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「焼き鳥です」','やきとりです','引用・这是烤鸡串','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は焼き鳥を食べます。肉は柔らかくて、とてもおいしいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['焼き鳥','やきとり','对象・烤鸡串','object'],['を','を','对象助词','particle'],['食べます','たべます','谓语','predicate'],['肉は柔らかくて、とてもおいしいです','にくはやわらかくて、とてもおいしいです','谓语','predicate']],
'食べ終わって、千三百五十円を払います。お腹がいっぱいで、とてもうれしいです。':[['食べ終わって','たべおわって','动作・吃完','modifier'],['千三百五十円','せんさんびゃくごじゅうえん','对象・一千三百五十日元','object'],['を','を','对象助词','particle'],['払います','はらいます','谓语','predicate'],['お腹がいっぱいで、とてもうれしいです','おなかがいっぱいで、とてもうれしいです','谓语','predicate']],
'朝九時、東京の浅草へ観光に行きます。電車は人がたくさんです。':[['朝九時','あさくじ','时间・早上九点','time'],['東京の浅草','とうきょうのあさくさ','地点・东京浅草','place'],['へ','へ','方向助词','particle'],['観光に行きます','かんこうにいきます','谓语','predicate'],['電車は人がたくさんです','でんしゃはひとがたくさんです','谓语','predicate']],
'浅草駅から歩いて五分で、赤い雷門が見えます。大きな提灯が有名です。':[['浅草駅から歩いて五分で','あさくさえきからあるいてごふんで','时间・从浅草站走五分钟','time'],['赤い雷門','あかいかみなりもん','主语・红色雷门','subject'],['が','が','主语助词','particle'],['見えます','みえます','谓语','predicate'],['大きな提灯が有名です','おおきなちょうちんがゆうめいです','谓语','predicate']],
'私は雷門の前で写真を撮ります。空は青くて、天気はとてもいいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['雷門の前','かみなりもんのまえ','地点・雷门前','place'],['で','で','地点助词','particle'],['写真','しゃしん','对象・照片','object'],['を','を','对象助词','particle'],['撮ります','とります','谓语','predicate'],['空は青くて、天気はとてもいいです','そらはあおくて、てんきはとてもいいです','谓语','predicate']],
'仲見世通りの店で、店員さんは「いらっしゃいませ。人形焼きはいかがですか」と聞きます。':[['仲見世通りの店','なかみせどおりのみせ','地点・仲见世通的店','place'],['で','で','地点助词','particle'],['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「人形焼きはいかがですか」','にんぎょうやきはいかがですか','引用・要人形烧吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「人形焼きを一つください。いくらですか」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「人形焼きを一つください」','にんぎょうやきをひとつください','引用・请给一份人形烧','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「一つ三百円です。抹茶のアイスも五百円です」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「一つ三百円です」','ひとつさんびゃくえんです','引用・一份三百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「アイスもお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「アイスもお願いします」','アイスもおねがいします','引用・冰淇淋也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で八百円です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で八百円です」','ぜんぶではっぴゃくえんです','引用・一共八百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'人形焼きは熱くて甘いです。抹茶のアイスは冷たくて、とてもおいしいです。':[['人形焼き','にんぎょうやき','话题・人形烧','topic'],['は','は','话题助词','particle'],['熱くて甘いです','あつくてあまいです','谓语','predicate'],['抹茶のアイスは冷たくて、とてもおいしいです','まっちゃのアイスはつめたくて、とてもおいしいです','谓语','predicate']],
'店員さんは「浅草寺はこの道の先です。気をつけてどうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「浅草寺はこの道の先です」','せんそうじはこのみちのさきです','引用・浅草寺在路前面','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は仲見世通りを歩いて、お寺へ行きます。お土産の店がたくさんあります。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['仲見世通りを歩いて','なかみせどおりをあるいて','动作・走过仲见世通','modifier'],['お寺','おてら','地点・寺庙','place'],['へ','へ','方向助词','particle'],['行きます','いきます','谓语','predicate'],['お土産の店がたくさんあります','おみやげのみせがたくさんあります','谓语','predicate']],
'夕方、東京タワーを見て、ホテルへ帰ります。今日はとても楽しい一日でした。':[['夕方','ゆうがた','时间・傍晚','time'],['東京タワーを見て','とうきょうタワーをみて','动作・看了东京塔','modifier'],['ホテル','ホテル','地点・酒店','place'],['へ','へ','方向助词','particle'],['帰ります','かえります','谓语','predicate'],['今日はとても楽しい一日でした','きょうはとてもたのしいいちにちでした','谓语','predicate']],
'朝十時、大阪の道頓堀へ観光に行きます。川のそばは人がたくさんです。':[['朝十時','あさじゅうじ','时间・早上十点','time'],['大阪の道頓堀','おおさかのどうとんぼり','地点・大阪道顿堀','place'],['へ','へ','方向助词','particle'],['観光に行きます','かんこうにいきます','谓语','predicate'],['川のそばは人がたくさんです','かわのそばはひとがたくさんです','谓语','predicate']],
'なんば駅から歩いて五分で、大きな橋が見えます。川の水はきらきらしています。':[['なんば駅から歩いて五分で','なんばえきからあるいてごふんで','时间・从难波站走五分钟','time'],['大きな橋','おおきなはし','主语・大桥','subject'],['が','が','主语助词','particle'],['見えます','みえます','谓语','predicate'],['川の水はきらきらしています','かわのみずはきらきらしています','谓语','predicate']],
'私は橋の上で写真を撮ります。空は青くて、天気はとてもいいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['橋の上','はしのうえ','地点・桥上','place'],['で','で','地点助词','particle'],['写真','しゃしん','对象・照片','object'],['を','を','对象助词','particle'],['撮ります','とります','谓语','predicate'],['空は青くて、天気はとてもいいです','そらはあおくて、てんきはとてもいいです','谓语','predicate']],
'道頓堀の店で、店員さんは「いらっしゃいませ。たこ焼きはいかがですか」と聞きます。':[['道頓堀の店','どうとんぼりのみせ','地点・道顿堀的店','place'],['で','で','地点助词','particle'],['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「たこ焼きはいかがですか」','たこやきはいかがですか','引用・要章鱼烧吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「たこ焼きを一つください。いくらですか」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「たこ焼きを一つください」','たこやきをひとつください','引用・请给一份章鱼烧','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「一つ五百円です。お好み焼きも八百円です」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「一つ五百円です」','ひとつごひゃくえんです','引用・一份五百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「お好み焼きもお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「お好み焼きもお願いします」','おこのみやきもおねがいします','引用・大阪烧也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千三百円です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千三百円です」','ぜんぶでせんさんびゃくえんです','引用・一共一千三百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'たこ焼きは熱くて柔らかいです。お好み焼きは大きくて、とてもおいしいです。':[['たこ焼き','たこやき','话题・章鱼烧','topic'],['は','は','话题助词','particle'],['熱くて柔らかいです','あつくてやわらかいです','谓语','predicate'],['お好み焼きは大きくて、とてもおいしいです','おこのみやきはおおきくて、とてもおいしいです','谓语','predicate']],
'店員さんは「大阪城は電車で十五分です。気をつけてどうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「大阪城は電車で十五分です」','おおさかじょうはでんしゃでじゅうごふんです','引用・大阪城电车十五分钟','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は商店街を歩いて、駅へ行きます。お土産の店がたくさんあります。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['商店街を歩いて','しょうてんがいをあるいて','动作・走过商店街','modifier'],['駅','えき','地点・车站','place'],['へ','へ','方向助词','particle'],['行きます','いきます','谓语','predicate'],['お土産の店がたくさんあります','おみやげのみせがたくさんあります','谓语','predicate']],
'夕方、大阪城を見て、ホテルへ帰ります。今日はとても楽しい一日でした。':[['夕方','ゆうがた','时间・傍晚','time'],['大阪城を見て','おおさかじょうをみて','动作・看了大阪城','modifier'],['ホテル','ホテル','地点・酒店','place'],['へ','へ','方向助词','particle'],['帰ります','かえります','谓语','predicate'],['今日はとても楽しい一日でした','きょうはとてもたのしいいちにちでした','谓语','predicate']],
'朝九時、京都の祇園へ観光に行きます。今日は雨です。':[['朝九時','あさくじ','时间・早上九点','time'],['京都の祇園','きょうとのぎおん','地点・京都祇园','place'],['へ','へ','方向助词','particle'],['観光に行きます','かんこうにいきます','谓语','predicate'],['今日は雨です','きょうはあめです','谓语','predicate']],
'駅からバスで十五分で、古い町が見えます。道は雨で光っています。':[['駅からバスで十五分で','えきからバスでじゅうごふんで','时间・从车站坐巴士十五分钟','time'],['古い町','ふるいまち','主语・古老的街道','subject'],['が','が','主语助词','particle'],['見えます','みえます','谓语','predicate'],['道は雨で光っています','みちはあめでひかっています','谓语','predicate']],
'私は傘を持って、写真を撮ります。五重塔は雨の中でとてもきれいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['傘を持って','かさをもって','动作・撑着伞','modifier'],['写真','しゃしん','对象・照片','object'],['を','を','对象助词','particle'],['撮ります','とります','谓语','predicate'],['五重塔は雨の中でとてもきれいです','ごじゅうのとうはあめのなかでとてもきれいです','谓语','predicate']],
'祇園の店で、店員さんは「いらっしゃいませ。温かい抹茶はいかがですか」と聞きます。':[['祇園の店','ぎおんのみせ','地点・祇园的店','place'],['で','で','地点助词','particle'],['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「温かい抹茶はいかがですか」','あたたかいまっちゃはいかがですか','引用・要热抹茶吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「抹茶を一つください。いくらですか」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「抹茶を一つください」','まっちゃをひとつください','引用・请给一杯抹茶','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「一つ六百円です。抹茶のケーキも五百円です」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「一つ六百円です」','ひとつろっぴゃくえんです','引用・一杯六百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「ケーキもお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「ケーキもお願いします」','ケーキもおねがいします','引用・蛋糕也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千百円です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千百円です」','ぜんぶでせんひゃくえんです','引用・一共一千一百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'抹茶は温かくて、とてもおいしいです。ケーキは甘くて柔らかいです。':[['抹茶','まっちゃ','话题・抹茶','topic'],['は','は','话题助词','particle'],['温かくて、とてもおいしいです','あたたかくて、とてもおいしいです','谓语','predicate'],['ケーキは甘くて柔らかいです','ケーキはあまくてやわらかいです','谓语','predicate']],
'店員さんは「清水寺は歩いて十分です。雨ですから、気をつけてどうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「清水寺は歩いて十分です」','きよみずでらはあるいてじゅっぷんです','引用・清水寺走路十分钟','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は雨の道を歩いて、お寺へ行きます。お土産の店がたくさんあります。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['雨の道を歩いて','あめのみちをあるいて','动作・走在雨中的路上','modifier'],['お寺','おてら','地点・寺庙','place'],['へ','へ','方向助词','particle'],['行きます','いきます','谓语','predicate'],['お土産の店がたくさんあります','おみやげのみせがたくさんあります','谓语','predicate']],
'夕方、雨は止みました。ホテルへ帰ります。今日はとても楽しい一日でした。':[['夕方','ゆうがた','时间・傍晚','time'],['雨は止みました','あめはやみました','谓语','predicate'],['ホテル','ホテル','地点・酒店','place'],['へ','へ','方向助词','particle'],['帰ります','かえります','谓语','predicate'],['今日はとても楽しい一日でした','きょうはとてもたのしいいちにちでした','谓语','predicate']],
'秋の朝十時、奈良公園へ観光に行きます。今日は晴れです。':[['秋の朝十時', 'あきのあさじゅうじ', '时间・秋天早上十点', 'time'], ['奈良公園', 'ならこうえん', '地点・奈良公园', 'place'], ['へ', 'へ', '方向助词', 'particle'], ['観光に行きます', 'かんこうにいきます', '谓语', 'predicate'], ['今日は晴れです', 'きょうははれです', '谓语', 'predicate']],
'駅から歩いて十五分で、公園が見えます。木は赤くて黄色いです。':[['駅から歩いて十五分で', 'えきからあるいてじゅうごふんで', '时间・从车站走路十五分钟', 'time'], ['公園', 'こうえん', '主语・公园', 'subject'], ['が', 'が', '主语助词', 'particle'], ['見えます', 'みえます', '谓语', 'predicate'], ['木は赤くて黄色いです', 'きはあかくてきいろいです', '谓语', 'predicate']],
'公園に鹿がたくさんいます。私は写真を撮ります。':[['公園', 'こうえん', '地点・公园', 'place'], ['に', 'に', '地点助词', 'particle'], ['鹿がたくさんいます', 'しかがたくさんいます', '谓语', 'predicate'], ['私', 'わたし', '话题・我', 'topic'], ['は', 'は', '话题助词', 'particle'], ['写真', 'しゃしん', '对象・照片', 'object'], ['を', 'を', '对象助词', 'particle'], ['撮ります', 'とります', '谓语', 'predicate']],
'店で、店員さんは「いらっしゃいませ。鹿せんべいはいかがですか」と聞きます。':[['店', 'みせ', '地点・店里', 'place'], ['で', 'で', '地点助词', 'particle'], ['店員さん', 'てんいんさん', '话题・店员', 'topic'], ['は', 'は', '话题助词', 'particle'], ['「鹿せんべいはいかがですか」', 'しかせんべいはいかがですか', '引用・要鹿仙贝吗', 'object'], ['と', 'と', '引用助词', 'particle'], ['聞きます', 'ききます', '谓语', 'predicate']],
'私は「鹿せんべいを二つください。いくらですか」と言います。':[['私', 'わたし', '话题・我', 'topic'], ['は', 'は', '话题助词', 'particle'], ['「鹿せんべいを二つください」', 'しかせんべいをふたつください', '引用・请给两份鹿仙贝', 'object'], ['と', 'と', '引用助词', 'particle'], ['言います', 'いいます', '谓语', 'predicate']],
'店員さんは「一つ二百円です。二つで四百円です」と言います。':[['店員さん', 'てんいんさん', '话题・店员', 'topic'], ['は', 'は', '话题助词', 'particle'], ['「一つ二百円です」', 'ひとつにひゃくえんです', '引用・一份二百日元', 'object'], ['と', 'と', '引用助词', 'particle'], ['言います', 'いいます', '谓语', 'predicate']],
'私は「はい、四百円です」と答えます。':[['私', 'わたし', '话题・我', 'topic'], ['は', 'は', '话题助词', 'particle'], ['「はい、四百円です」', 'はい、よんひゃくえんです', '引用・好的四百日元', 'object'], ['と', 'と', '引用助词', 'particle'], ['答えます', 'こたえます', '谓语', 'predicate']],
'店員さんは「ありがとうございます。鹿は優しいです。どうぞ」と言います。':[['店員さん', 'てんいんさん', '话题・店员', 'topic'], ['は', 'は', '话题助词', 'particle'], ['「鹿は優しいです」', 'しかはやさしいです', '引用・鹿很温顺', 'object'], ['と', 'と', '引用助词', 'particle'], ['言います', 'いいます', '谓语', 'predicate']],
'鹿はせんべいを食べて、頭を下げます。とてもかわいいです。':[['鹿', 'しか', '话题・鹿', 'topic'], ['は', 'は', '话题助词', 'particle'], ['せんべいを食べて', 'せんべいをたべて', '动作・吃着仙贝', 'modifier'], ['頭を下げます', 'あたまをさげます', '谓语', 'predicate'], ['とてもかわいいです', 'とてもかわいいです', '谓语', 'predicate']],
'店員さんは「東大寺は歩いて五分です。大きいお寺ですよ」と言います。':[['店員さん', 'てんいんさん', '话题・店员', 'topic'], ['は', 'は', '话题助词', 'particle'], ['「東大寺は歩いて五分です」', 'とうだいじはあるいてごふんです', '引用・东大寺走路五分钟', 'object'], ['と', 'と', '引用助词', 'particle'], ['言います', 'いいます', '谓语', 'predicate']],
'私は公園を歩いて、東大寺へ行きます。紅葉がとてもきれいです。':[['私', 'わたし', '话题・我', 'topic'], ['は', 'は', '话题助词', 'particle'], ['公園を歩いて', 'こうえんをあるいて', '动作・走过公园', 'modifier'], ['東大寺', 'とうだいじ', '地点・东大寺', 'place'], ['へ', 'へ', '方向助词', 'particle'], ['行きます', 'いきます', '谓语', 'predicate'], ['紅葉がとてもきれいです', 'もみじがとてもきれいです', '谓语', 'predicate']],
'夕方、ホテルへ帰ります。今日はとても楽しい一日でした。':[['夕方', 'ゆうがた', '时间・傍晚', 'time'], ['ホテル', 'ホテル', '地点・酒店', 'place'], ['へ', 'へ', '方向助词', 'particle'], ['帰ります', 'かえります', '谓语', 'predicate'], ['今日はとても楽しい一日でした', 'きょうはとてもたのしいいちにちでした', '谓语', 'predicate']],
'夏の朝十時、神戸の港へ観光に行きます。今日は晴れです。':[['夏の朝十時','なつのあさじゅうじ','时间・夏天早上十点','time'],['神戸の港','こうべのみなと','地点・神户的港口','place'],['へ','へ','方向助词','particle'],['観光に行きます','かんこうにいきます','谓语','predicate'],['今日は晴れです','きょうははれです','谓语','predicate']],
'駅から歩いて十分で、海が見えます。船がたくさんあります。':[['駅から歩いて十分で','えきからあるいてじゅっぷんで','时间・从车站走路十分钟','time'],['海','うみ','主语・海','subject'],['が','が','主语助词','particle'],['見えます','みえます','谓语','predicate'],['船がたくさんあります','ふねがたくさんあります','谓语','predicate']],
'私は港で写真を撮ります。空は青くて、海はきらきらしています。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['港','みなと','地点・港口','place'],['で','で','地点助词','particle'],['写真','しゃしん','对象・照片','object'],['を','を','对象助词','particle'],['撮ります','とります','谓语','predicate'],['空は青くて、海はきらきらしています','そらはあおくて、うみはきらきらしています','谓语','predicate']],
'店で、店員さんは「いらっしゃいませ。冷たいジュースはいかがですか」と聞きます。':[['店','みせ','地点・店里','place'],['で','で','地点助词','particle'],['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「冷たいジュースはいかがですか」','つめたいジュースはいかがですか','引用・要冰凉的果汁吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「ジュースを一つください。いくらですか」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「ジュースを一つください」','ジュースをひとつください','引用・请给一杯果汁','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「一つ四百円です。プリンも三百円です」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「一つ四百円です」','ひとつよんひゃくえんです','引用・一杯四百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「プリンもお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「プリンもお願いします」','プリンもおねがいします','引用・布丁也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で七百円です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で七百円です」','ぜんぶでななひゃくえんです','引用・一共七百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'ジュースは冷たくて、とてもおいしいです。プリンは甘くて柔らかいです。':[['ジュース','ジュース','话题・果汁','topic'],['は','は','话题助词','particle'],['冷たくて、とてもおいしいです','つめたくて、とてもおいしいです','谓语','predicate'],['プリンは甘くて柔らかいです','プリンはあまくてやわらかいです','谓语','predicate']],
'店員さんは「船は三十分に一回です。海の風は気持ちがいいですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「船は三十分に一回です」','ふねはさんじゅっぷんにいっかいです','引用・船三十分钟一班','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は港を歩いて、船を見ます。夏の海はとてもきれいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['港を歩いて','みなとをあるいて','动作・走在港口','modifier'],['船','ふね','对象・船','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['夏の海はとてもきれいです','なつのうみはとてもきれいです','谓语','predicate']],
'夕方、船を見て、ホテルへ帰ります。今日はとても楽しい一日でした。':[['夕方','ゆうがた','时间・傍晚','time'],['船を見て','ふねをみて','动作・看着船','modifier'],['ホテル','ホテル','地点・酒店','place'],['へ','へ','方向助词','particle'],['帰ります','かえります','谓语','predicate'],['今日はとても楽しい一日でした','きょうはとてもたのしいいちにちでした','谓语','predicate']],
'冬の朝十時、名古屋城へ観光に行きます。今日は曇りです。':[['冬の朝十時','ふゆのあさじゅうじ','时间・冬天早上十点','time'],['名古屋城','なごやじょう','地点・名古屋城','place'],['へ','へ','方向助词','particle'],['観光に行きます','かんこうにいきます','谓语','predicate'],['今日は曇りです','きょうはくもりです','谓语','predicate']],
'駅から歩いて十分で、大きいお城が見えます。雲がたくさんあります。':[['駅から歩いて十分で','えきからあるいてじゅっぷんで','时间・从车站走路十分钟','time'],['大きいお城','おおきいおしろ','主语・大城堡','subject'],['が','が','主语助词','particle'],['見えます','みえます','谓语','predicate'],['雲がたくさんあります','くもがたくさんあります','谓语','predicate']],
'私はお城の前で写真を撮ります。冬の風は冷たいです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['お城の前','おしろのまえ','地点・城堡前面','place'],['で','で','地点助词','particle'],['写真','しゃしん','对象・照片','object'],['を','を','对象助词','particle'],['撮ります','とります','谓语','predicate'],['冬の風は冷たいです','ふゆのかぜはつめたいです','谓语','predicate']],
'店で、店員さんは「いらっしゃいませ。温かいうどんはいかがですか」と聞きます。':[['店','みせ','地点・店里','place'],['で','で','地点助词','particle'],['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「温かいうどんはいかがですか」','あたたかいうどんはいかがですか','引用・要热乌冬面吗','object'],['と','と','引用助词','particle'],['聞きます','ききます','谓语','predicate']],
'私は「味噌うどんを一つください。いくらですか」と言います。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「味噌うどんを一つください」','みそうどんをひとつください','引用・请给一碗味噌乌冬面','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'店員さんは「一つ九百円です。お茶も二百円です」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「一つ九百円です」','ひとつきゅうひゃくえんです','引用・一碗九百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私は「お茶もお願いします」と答えます。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['「お茶もお願いします」','おちゃもおねがいします','引用・茶也请给我','object'],['と','と','引用助词','particle'],['答えます','こたえます','谓语','predicate']],
'店員さんは「かしこまりました。全部で千百円です。どうぞ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「全部で千百円です」','ぜんぶでせんひゃくえんです','引用・一共一千一百日元','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'うどんは温かくて、とてもおいしいです。体が温かくなります。':[['うどん','うどん','话题・乌冬面','topic'],['は','は','话题助词','particle'],['温かくて、とてもおいしいです','あたたかくて、とてもおいしいです','谓语','predicate'],['体が温かくなります','からだがあたたかくなります','谓语','predicate']],
'店員さんは「名古屋城は歩いて五分です。金色の魚が有名ですよ」と言います。':[['店員さん','てんいんさん','话题・店员','topic'],['は','は','话题助词','particle'],['「名古屋城は歩いて五分です」','なごやじょうはあるいてごふんです','引用・名古屋城走路五分钟','object'],['と','と','引用助词','particle'],['言います','いいます','谓语','predicate']],
'私はお城を歩いて、金色の魚を見ます。冬のお城は静かです。':[['私','わたし','话题・我','topic'],['は','は','话题助词','particle'],['お城を歩いて','おしろをあるいて','动作・走在城堡里','modifier'],['金色の魚','きんいろのさかな','对象・金色的鱼','object'],['を','を','对象助词','particle'],['見ます','みます','谓语','predicate'],['冬のお城は静かです','ふゆのおしろはしずかです','谓语','predicate']],
'夕方、お城を見て、ホテルへ帰ります。今日はとても楽しい一日でした。':[['夕方','ゆうがた','时间・傍晚','time'],['お城を見て','おしろをみて','动作・看着城堡','modifier'],['ホテル','ホテル','地点・酒店','place'],['へ','へ','方向助词','particle'],['帰ります','かえります','谓语','predicate'],['今日はとても楽しい一日でした','きょうはとてもたのしいいちにちでした','谓语','predicate']],
'新幹線、東海道線、横須賀線、総武快速線、京葉線、地下鉄丸ノ内線はお乗り換えです。':[['新幹線・東海道線・横須賀線・総武快速線・京葉線・地下鉄丸ノ内線','しんかんせん・とうかいどうせん・よこすかせん・そうぶかいそくせん・けいようせん・ちかてつまるのうちせん','话题・各线路','topic'],['は','は','话题助词','particle'],['お乗り換え','おのりかえ','名词・换乘','place'],['です','です','谓语','predicate']]
};
const SPEAKER_SVG='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8.5 8.5 0 0 1 0 12"/></svg>';
function renderLego(sentence){
 const raw=READING_LEGO[sentence.jp];if(!raw)return null;
 // 谓语合并 (Quinn 19:25): 右側+です -> 右側です 一块谓语; 连续谓语合并; 标注缩短
 const blocks=[];
 raw.forEach(([text,reading,label,type])=>{
  const prev=blocks[blocks.length-1];
  const pureEnding=/^(です|でした|ではありません|じゃありません|ます|ません|ました|ませんでした|ください)$/.test(text);
  if(type==='predicate'&&prev&&((pureEnding&&prev[3]!=='particle'&&prev[3]!=='predicate')||(prev[3]==='predicate'&&!/[、,]$/.test(prev[0])))){
   prev[0]+=text;prev[1]=(prev[1]===prev[0].slice(0,-text.length)?prev[0]:prev[1]+reading);prev[2]='谓语';prev[3]='predicate';return;
  }
  const short=type==='predicate'?'谓语':type==='particle'?'助词':String(label).split('・')[0];
  blocks.push([text,reading,short,type]);
 });
 const wrap=document.createElement('div');wrap.className='reading-lego';wrap.hidden=true;
 const row=document.createElement('div');row.className='reading-lego-blocks';const totalChars=blocks.reduce((n,b)=>n+String(b[0]).length,0);row.style.setProperty('--lego-font',(totalChars<=12?18:totalChars<=16?16:totalChars<=22?14:totalChars<=30?12:10.5)+'px');row.dataset.count=String(blocks.length);
 blocks.forEach(([text,reading,label,type],i)=>{
  if(i>0){const arrow=document.createElement('span');arrow.className='reading-lego-arrow';arrow.textContent='›';row.append(arrow);}
  const item=document.createElement('span');item.className='reading-lego-item reading-lego--'+type;item.style.flexGrow=String(text.length+1.4);
  const rd=document.createElement('small');rd.className='reading-lego-reading';rd.textContent=reading===text?'':reading;
  const chip=document.createElement('b');chip.className='reading-lego-chip'+(text.length>10?' reading-lego-chip--long':'');chip.textContent=text;
  const lb=document.createElement('small');lb.className='reading-lego-label';lb.textContent=label;
  item.append(rd,chip,lb);row.append(item);
 });
 wrap.append(row);return wrap;
}

/* 每句跟读 (Quinn 2026-12-30): 听一句 -> 点跟读念一遍 -> 念对夸奖过关,
   自动滑到下一句 (麦克风需手势启动, 不自动开). 判定同仓鼠/词汇:
   ja-JP 5候选 + KotonohaSpeechMatch 放宽比对; 识别误判有「念对了，过」兜底.
   切页/切后台/播放时自动释放麦克风灭灯. 过关进度存短文记忆. */
let shadowRec=null,shadowBtn=null,shadowTimer=null,shadowRestartTimer=null,shadowSilenceTimer=null,shadowToken=0,shadowCard=null,shadowPassBtn=null,shadowFinishBtn=null,shadowResume=null,shadowHintBox=null,shadowHintCard=null;
const SHADOW_SILENCE_MS=10000; /* 停顿静默等待窗口约10秒, 不是无限等 */
function shadowPassedSet(article){const m=loadMemory();const e=m.articles[article?.id];return new Set(Array.isArray(e?.shadowPassed)?e.shadowPassed:[]);}
function markShadowPassed(article,index){if(!article)return;const m=loadMemory();const e=memoryEntry(m,article);const set=new Set(Array.isArray(e.shadowPassed)?e.shadowPassed:[]);set.add(index);e.shadowPassed=[...set].sort((a,b)=>a-b);saveMemory(m);}
function resetShadowBtn(){if(shadowBtn){shadowBtn.disabled=false;shadowBtn.querySelector('.reading-shadow-label').textContent=shadowBtn.dataset.passed==='1'?'已跟读 ✓':'跟读';shadowBtn.setAttribute('aria-pressed','false');}shadowBtn=null;shadowCard=null;if(shadowFinishBtn)shadowFinishBtn.hidden=true;shadowPassBtn=null;shadowFinishBtn=null;}
function stopReadingShadow(){shadowToken++;if(shadowHintCard)shadowHintCard.querySelectorAll('.reading-char.is-shadow-hint').forEach(n=>n.classList.remove('is-shadow-hint'));if(shadowHintBox)shadowHintBox.hidden=true;shadowHintCard=null;if(shadowTimer){clearTimeout(shadowTimer);shadowTimer=null;}if(shadowRestartTimer){clearTimeout(shadowRestartTimer);shadowRestartTimer=null;}if(shadowSilenceTimer){clearTimeout(shadowSilenceTimer);shadowSilenceTimer=null;}const rec=shadowRec;shadowRec=null;abortShadowRecognition(rec);resetShadowBtn();}
global.__kotoStopReadingMic=stopReadingShadow;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){markAudioReturnSuspect();stopReadingShadow();}
 else recoverAudioSessionOnReturn();
});
global.addEventListener('pagehide',()=>{markAudioReturnSuspect();stopReadingShadow();});
global.addEventListener('pageshow',recoverAudioSessionOnReturn);
global.addEventListener('focus',recoverAudioSessionOnReturn);
/* 停顿续听 (Quinn 2026-12-31): 不分长短句, 只要识别到明确的前半段、
   还没念到句尾就不判错, 保留已识别部分自动续听后半段, 多段拼起来再
   比对整句; 一次念完整立即判定, 明显念错/无关内容仍提示重试. 停顿后
   静默等约10秒, 仍没声音就温和结束释放麦克风, 保留前半段可接着念. */
/* 忘记后半句提示 (Quinn 2026-12-31): 念到一半停住时, 把接下来该念
   的那一小块醒目显示 (日文+假名+罗马音) 并在原句高亮; 「听一下后半句」
   用原句音频按假名比例定位只播这一块, 播完点「接着念」续上. 分块按
   逗号/句号自然停顿, 长块再按助词切一刀 (如 JR西日本を|ご利用くださいまして). */
function shadowNorm(value){return global.KotonohaSpeechMatch?global.KotonohaSpeechMatch.normalize(value):String(value||'').replace(/[\s。、！？!?・「」『』]/g,'');}
const SHADOW_ROMAJI={'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho','ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo','りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo','じぇ':'je','ちぇ':'che','しぇ':'she','じゃ':'ja','じゅ':'ju','じょ':'jo','ぢゃ':'ja','ぢゅ':'ju','ぢょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo','ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo','あ':'a','い':'i','う':'u','え':'e','お':'o','か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko','さ':'sa','し':'shi','す':'su','せ':'se','そ':'so','た':'ta','ち':'chi','つ':'tsu','て':'te','と':'to','な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no','は':'wa','ひ':'hi','ふ':'fu','へ':'e','ほ':'ho','ま':'ma','み':'mi','む':'mu','め':'me','も':'mo','や':'ya','ゆ':'yu','よ':'yo','ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro','わ':'wa','を':'o','ん':'n','が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go','ざ':'za','じ':'ji','ず':'zu','ぜ':'ze','ぞ':'zo','だ':'da','ぢ':'ji','づ':'zu','で':'de','ど':'do','ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo','ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'};
function shadowKanaRomaji(kana){const k=String(kana||'');let out='';for(let i=0;i<k.length;i++){const two=k.slice(i,i+2);if(SHADOW_ROMAJI[two]){out+=SHADOW_ROMAJI[two];i++;continue;}const c=k[i];if(c==='っ'){const n=SHADOW_ROMAJI[k.slice(i+1,i+3)]||SHADOW_ROMAJI[k[i+1]]||'';out+=n[0]||'';continue;}if(c==='ー'){out=out.replace(/([aiueo])([^aiueo]*)$/,(m,v,t)=>({a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'}[v])+t);continue;}if(c==='ん'&&'あいうえおへは'.includes(k[i+1]||'')){out+="n'";continue;}out+=SHADOW_ROMAJI[c]||'';}return out.replace(/ou/g,'ō').replace(/ei/g,'ē');}
function shadowSplitParts(text,separators){
 const s=String(text||''),parts=[];let start=0;
 for(let i=0;i<s.length;i++){if(separators.includes(s[i])){if(i>start)parts.push({text:s.slice(start,i),start:start,end:i});start=i+1;}}
 if(start<s.length)parts.push({text:s.slice(start),start:start,end:s.length});
 return parts.filter(p=>p.text.trim());
}
function shadowChunks(sentence){
 const jpParts=shadowSplitParts(sentence?.jp,'、。！？!?');
 const kanaParts=shadowSplitParts(sentence?.kana,'、。！？!?');
 const romajiParts=shadowSplitParts(sentence?.romaji,',.!?');
 const aligned=kanaParts.length===jpParts.length;
 const kanaTotal=Math.max(1,String(sentence?.kana||'').length);
 let chunks=jpParts.map((p,i)=>{
  const kp=aligned?kanaParts[i]:null;
  return {jp:p.text,jpStart:p.start,jpEnd:p.end,
   kana:kp?kp.text:'',kanaStart:kp?kp.start:Math.round(p.start/Math.max(1,String(sentence?.jp||'').length)*kanaTotal),
   kanaEnd:kp?kp.end:Math.round(p.end/Math.max(1,String(sentence?.jp||'').length)*kanaTotal),
   romaji:romajiParts.length===jpParts.length?romajiParts[i].text.trim():''};
 });
 /* 长块按助词再切一刀: 助词在 jp/kana 各出现一次才切, 对齐才可靠 */
 const splitLong=chunk=>{
  if(shadowNorm(chunk.kana).length<8)return[chunk]; /* 短句也分块: お出口は|左側です */
  for(const particle of ['を','は','が','に','へ','と','で','も']){
   const ji=chunk.jp.indexOf(particle),ki=chunk.kana.indexOf(particle);
   if(ji>0&&ki>=2&&ji<chunk.jp.length-1&&chunk.kana.length-ki-1>=3&&chunk.jp.indexOf(particle,ji+1)<0&&chunk.kana.indexOf(particle,ki+1)<0){
    const a={jp:chunk.jp.slice(0,ji+1),jpStart:chunk.jpStart,jpEnd:chunk.jpStart+ji+1,kana:chunk.kana.slice(0,ki+1),kanaStart:chunk.kanaStart,kanaEnd:chunk.kanaStart+ki+1,romaji:''};
    const b={jp:chunk.jp.slice(ji+1),jpStart:chunk.jpStart+ji+1,jpEnd:chunk.jpEnd,kana:chunk.kana.slice(ki+1),kanaStart:chunk.kanaStart+ki+1,kanaEnd:chunk.kanaEnd,romaji:''};
    return[...splitLong(a),...splitLong(b)];
   }
  }
  return[chunk];
 };
 chunks=chunks.flatMap(splitLong);
 chunks.forEach(c=>{c.startRatio=c.kanaStart/kanaTotal;c.endRatio=Math.min(1,c.kanaEnd/kanaTotal);if(!c.romaji)c.romaji=shadowKanaRomaji(c.kana);});
 return chunks;
}
function shadowGroupChunks(chunks,from){
 const first=chunks[from];if(!first)return null;
 let group=[first];
 /* 两个小块并成一块提示 (阪急線、阪神線), 长块单独提示 */
 if(chunks[from+1]&&shadowNorm(first.kana).length<=8&&shadowNorm(chunks[from+1].kana).length<=8)group=[first,chunks[from+1]];
 const last=group[group.length-1];
 let gjp=group[0].jp,gkana=group[0].kana,gromaji=group[0].romaji||'';
 for(let i=1;i<group.length;i++){const contiguous=group[i].jpStart<=group[i-1].jpEnd;gjp+=(contiguous?'':'、')+group[i].jp;gkana+=(contiguous?'':'、')+group[i].kana;gromaji+=(contiguous?' ':', ')+(group[i].romaji||'');}
 return {jp:gjp,kana:gkana,romaji:gromaji.trim(),
  jpStart:first.jpStart,jpEnd:last.jpEnd,startRatio:first.startRatio,endRatio:(from+group.length>=chunks.length?1:last.endRatio),chunkIndex:from};
}
function shadowCommonPrefix(a,b){let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i;}
/* 停顿续听宽容判定 (Quinn 2026-12-31「停下来的话经常会失灵」):
   识别常把「九時」写成「9時」、「十五分」写成「15分」, 或汉字/假名
   混写、漏助词、易混音。旧判定只认共同前缀, 第一个数字写法不同就
   直接判重试。现改为: 数字读法归一化 (数字/汉字数字/假名读法互转)
   + 汉字/假名分块混写变体 + 模糊前缀对齐 (编辑距离+LCS覆盖),
   明显是原句前半截就续听提示下一块; 无关内容仍走重试+兜底。 */
const SHADOW_COUNTER_RE='時間|週間|分間|時|分|秒|円|人|つ|個|本|枚|台|歳|才|年|月|日|回|階|番|重|割|度|匹|頭|杯|皿|足|軒|店';
const SHADOW_DIGIT_KANA={0:['れい','ゼロ'],1:['いち'],2:['に'],3:['さん'],4:['よん','し'],5:['ご'],6:['ろく'],7:['なな','しち'],8:['はち'],9:['きゅう','く']};
function shadowNumberKana(n){
 if(n===0)return SHADOW_DIGIT_KANA[0].slice();
 if(n>=10000){const man=Math.floor(n/10000),rest=n%10000;return shadowNumberKana(man).flatMap(m=>rest?shadowNumberKana(rest).map(r=>m+'まん'+r):[m+'まん']);}
 if(n>=1000){const d=Math.floor(n/1000),rest=n%1000;const head=d===1?['せん']:d===3?['さんぜん']:d===8?['はっせん']:SHADOW_DIGIT_KANA[d].map(x=>x+'せん');return head.flatMap(h=>rest?shadowNumberKana(rest).map(r=>h+r):[h]);}
 if(n>=100){const d=Math.floor(n/100),rest=n%100;const head={1:'ひゃく',2:'にひゃく',3:'さんびゃく',4:'よんひゃく',5:'ごひゃく',6:'ろっぴゃく',7:'ななひゃく',8:'はっぴゃく',9:'きゅうひゃく'}[d];return rest?shadowNumberKana(rest).map(r=>head+r):[head];}
 if(n>=10){const d=Math.floor(n/10),rest=n%10;const head=d===1?['じゅう']:SHADOW_DIGIT_KANA[d].map(x=>x+'じゅう');return head.flatMap(h=>rest?SHADOW_DIGIT_KANA[rest].map(r=>h+r):[h]);}
 return SHADOW_DIGIT_KANA[n].slice();
}
function shadowNumberKanji(n){
 const d='〇一二三四五六七八九';
 if(n===0)return'〇';
 if(n>=10000)return shadowNumberKanji(Math.floor(n/10000))+'万'+(n%10000?shadowNumberKanji(n%10000):'');
 if(n>=1000)return (Math.floor(n/1000)>1?d[Math.floor(n/1000)]:'')+'千'+(n%1000?shadowNumberKanji(n%1000):'');
 if(n>=100)return (Math.floor(n/100)>1?d[Math.floor(n/100)]:'')+'百'+(n%100?shadowNumberKanji(n%100):'');
 if(n>=10)return (Math.floor(n/10)>1?d[Math.floor(n/10)]:'')+'十'+(n%10?d[n%10]:'');
 return d[n];
}
function shadowParseKanjiNumber(s){
 const d={'〇':0,'零':0,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
 let total=0,section=0,current=null;
 for(const ch of s){
  if(ch in d){current=d[ch];continue;}
  if(ch==='十'||ch==='百'||ch==='千'){const unit=ch==='十'?10:ch==='百'?100:1000;section+=(current===null?1:current)*unit;current=null;continue;}
  if(ch==='万'){total+=(section+(current||0)||1)*10000;section=0;current=null;continue;}
  return null;
 }
 return total+section+(current||0);
}
function shadowCounterKana(n,counter){
 if(!counter)return shadowNumberKana(n);
 const special={'1人':['ひとり'],'2人':['ふたり'],'20歳':['はたち'],'20才':['はたち'],
  '1つ':['ひとつ'],'2つ':['ふたつ'],'3つ':['みっつ'],'4つ':['よっつ'],'5つ':['いつつ'],'6つ':['むっつ'],'7つ':['ななつ'],'8つ':['やっつ'],'9つ':['ここのつ'],'10つ':['とお'],
  '1日':['ついたち'],'2日':['ふつか'],'3日':['みっか'],'4日':['よっか'],'5日':['いつか'],'6日':['むいか'],'7日':['なのか'],'8日':['ようか'],'9日':['ここのか'],'10日':['とおか'],'14日':['じゅうよっか'],'20日':['はつか'],'24日':['にじゅうよっか'],
  '4時':['よじ'],'9時':['くじ','きゅうじ'],'7時':['しちじ','ななじ'],'4時間':['よじかん'],'9時間':['くじかん','きゅうじかん']};
 if(special[n+counter])return special[n+counter].slice();
 const suffix={'時':'じ','時間':'じかん','分':'ふん','分間':'ふんかん','秒':'びょう','円':'えん','人':'にん','個':'こ','本':'ほん','枚':'まい','台':'だい','歳':'さい','才':'さい','年':'ねん','月':'がつ','日':'にち','回':'かい','階':'かい','番':'ばん','重':'じゅう','割':'わり','度':'ど','匹':'ひき','頭':'とう','杯':'はい','皿':'さら','足':'そく','軒':'けん','店':'てん','週間':'しゅうかん'}[counter]||'';
 /* 音便: 1分いっぷん 3分さんぷん 6分ろっぷん 8分はっぷん 10分じゅっぷん 等 */
 const euphony={'分':[1,6,8,10],'分間':[1,6,8,10],'本':[1,6,8,10],'匹':[1,6,8,10],'杯':[1,6,8,10],'階':[1,6,8,10],'回':[1,6,8,10],'足':[1,8,10]};
 const voiced={'分':[3],'分間':[3],'本':[3],'匹':[3],'杯':[3],'階':[3],'足':[3],'軒':[3]};
 const last=n%10;
 return shadowNumberKana(n).map(v=>{
  let base=v,suf=suffix;
  if(euphony[counter]&&(euphony[counter].includes(last)||(n===10&&euphony[counter].includes(10)))){
   base=base.replace(/いち$/,'いっ').replace(/ろく$/,'ろっ').replace(/はち$/,'はっ').replace(/じゅう$/,'じゅっ');
   suf=suf.replace(/^ふ/,'ぷ').replace(/^ほ/,'ぽ').replace(/^ひ/,'ぴ').replace(/^は/,'ぱ').replace(/^か/,'か').replace(/^そ/,'そ');
  }else if(voiced[counter]&&voiced[counter].includes(last)){
   suf=suf.replace(/^ふ/,'ぷ').replace(/^ほ/,'ぼ').replace(/^ひ/,'び').replace(/^は/,'ば').replace(/^か/,'が').replace(/^そ/,'ぞ').replace(/^け/,'げ');
  }
  if(counter==='人'&&n===4)base='よ';
  return base+suf;
 });
}
/* 数字写法变体: 9時->九時/くじ, 九時->9時/くじ, 15分->十五分/じゅうごふん,
   十五分->15分/じゅうごふん, 100円->百円/ひゃくえん 等 */
function shadowNumeralVariants(text){
 const base=shadowNorm(text);
 const out=new Set([base]);
 if(!base)return[...out];
 const digitRe=new RegExp('(\\d+)('+SHADOW_COUNTER_RE+')?','g');
 const digitMatches=[...base.matchAll(digitRe)];
 if(digitMatches.length){
  out.add(base.replace(digitRe,(m,num,counter)=>shadowNumberKanji(parseInt(num,10))+(counter||'')));
  let variants=[base];
  digitMatches.forEach(m=>{
   const readings=shadowCounterKana(parseInt(m[1],10),m[2]||'');
   const next=[];
   variants.forEach(v=>readings.slice(0,3).forEach(r=>next.push(v.replace(m[0],r))));
   variants=[...new Set(next)].slice(0,8);
  });
  variants.forEach(v=>out.add(v));
 }
 const kanjiRe=new RegExp('([一二三四五六七八九十百千万〇零]+)('+SHADOW_COUNTER_RE+')','g');
 const kanjiMatches=[...base.matchAll(kanjiRe)].filter(m=>shadowParseKanjiNumber(m[1])!==null);
 if(kanjiMatches.length){
  out.add(base.replace(kanjiRe,(m,num,counter)=>{const n=shadowParseKanjiNumber(num);return n===null?m:String(n)+counter;}));
  let variants=[base];
  kanjiMatches.forEach(m=>{
   const n=shadowParseKanjiNumber(m[1]);if(n===null)return;
   const readings=shadowCounterKana(n,m[2]);
   const next=[];
   variants.forEach(v=>readings.slice(0,3).forEach(r=>next.push(v.replace(m[0],r))));
   variants=[...new Set(next)].slice(0,8);
  });
  variants.forEach(v=>out.add(v));
 }
 return[...out].filter(Boolean).slice(0,10);
}
function shadowLcs(a,b){
 let prev=new Array(b.length+1).fill(0);
 for(let i=1;i<=a.length;i++){const cur=[0];for(let j=1;j<=b.length;j++)cur[j]=a[i-1]===b[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]);prev=cur;}
 return prev[b.length];
}
const shadowTargetCache=new Map();
function shadowTargetVariants(sentence){
 const key=String(sentence?.jp||'')+'|'+String(sentence?.kana||'');
 if(shadowTargetCache.has(key))return shadowTargetCache.get(key);
 const out=new Set();
 [sentence?.jp,sentence?.kana,String(sentence?.jp||'').replace(/JR|ＪＲ/g,'ジェイアール')].filter(Boolean)
  .forEach(t=>shadowNumeralVariants(t).forEach(v=>out.add(v)));
 /* 汉字/假名分块混写变体: 识别可能写「きょうとの祇園へ」这类半汉字半假名 */
 let units=null;
 const lego=READING_LEGO[sentence?.jp];
 if(lego&&shadowNorm(lego.map(b=>b[0]).join(''))===shadowNorm(sentence.jp))units=lego.map(b=>[b[0],b[1]]);
 else{
  const chunks=shadowChunks(sentence);
  if(chunks.length&&chunks.every(c=>c.kana))units=chunks.map(c=>[c.jp,c.kana]);
 }
 if(units&&units.length>=2&&units.length<=6){
  for(let mask=0;mask<(1<<units.length);mask++){
   out.add(shadowNorm(units.map((u,i)=>shadowNorm(mask&(1<<i)?u[1]:u[0])).join('')));
  }
 }
 const variants=[...out].filter(Boolean);
 if(shadowTargetCache.size>400)shadowTargetCache.clear();
 shadowTargetCache.set(key,variants);
 return variants;
}
function shadowHeardVariants(heardText){
 const out=new Set();
 shadowNumeralVariants(heardText).forEach(v=>{
  out.add(v);
  const stripped=v.replace(/^(えっと|あのう|あの|うーん|んー)+/,'');
  if(stripped&&stripped!==v)out.add(stripped);
 });
 return[...out].filter(Boolean);
}
/* 模糊前缀对齐: heard 对 target 的某个前缀, 允许数字写法/漏助词/易混音.
   返回最佳对齐信息或 null (明显无关/已念完整句时返回 null 走判定). */
function shadowPrefixInfo(sentence,heardText){
 const heardVariants=shadowHeardVariants(heardText);
 const targets=shadowTargetVariants(sentence);
 if(heardVariants.some(h=>targets.includes(h)))return null; /* 已念完整句, 走整句判定不续听 */
 let best=null;
 heardVariants.forEach(heard=>{
  if(heard.length<2)return;
  targets.forEach(target=>{
   if(target.length<3)return;
   for(let len=Math.max(2,heard.length-2);len<=Math.min(target.length-1,heard.length+3);len++){
    const slice=target.slice(0,len);
    const dist=global.KotonohaSpeechMatch?.editDistance?global.KotonohaSpeechMatch.editDistance(heard,slice)
     :(heard===slice?0:Math.abs(heard.length-len)+1);
    if(dist>Math.max(1,heard.length*0.34))continue;
    const lcs=shadowLcs(heard,slice);
    if(lcs<Math.ceil(heard.length*0.62))continue;
    if(shadowCommonPrefix(heard,slice)<1&&lcs<3)continue;
    const score=(1-dist/Math.max(heard.length,len))*100+(len/target.length)*10-dist;
    if(!best||score>best.score)best={score,dist,lcs,endPos:len,targetLen:target.length,coverage:len/target.length,heard,target};
   }
  });
 });
 return best;
}
function shadowIsHeardPrefix(sentence,heardText){return !!shadowPrefixInfo(sentence,heardText);}
/* heard 是否已覆盖到 cumulative (某块末尾): 允许漏一两个助词/数字写法 */
function shadowCovers(heardVariants,cumulativeTexts){
 const targets=new Set();
 cumulativeTexts.filter(Boolean).forEach(t=>shadowNumeralVariants(t).forEach(v=>targets.add(v)));
 return heardVariants.some(heard=>[...targets].some(target=>{
  if(heard.length<target.length-2)return false;
  for(let len=Math.max(2,target.length-2);len<=Math.min(heard.length,target.length+2);len++){
   const slice=heard.slice(0,len);
   const dist=global.KotonohaSpeechMatch?.editDistance?global.KotonohaSpeechMatch.editDistance(slice,target)
    :(slice===target?0:99);
   if(dist<=Math.max(1,target.length*0.25)&&shadowLcs(slice,target)>=Math.ceil(target.length*0.7))return true;
  }
  return false;
 }));
}
/* 分块切不出来的句子兜底: 按已念比例给出剩余尾巴作提示 */
function shadowRemainingChunk(sentence,heardText){
 const info=shadowPrefixInfo(sentence,heardText);
 if(!info)return null;
 const kana=String(sentence?.kana||''),jp=String(sentence?.jp||'');
 let ratio=Math.min(0.9,Math.max(0.1,info.coverage));
 const kanaCut=Math.min(Math.max(1,kana.length-2),Math.max(1,Math.round(kana.length*ratio)));
 const jpCut=Math.min(Math.max(1,jp.length-1),Math.max(1,Math.round(jp.length*ratio)));
 const kanaRest=kana.slice(kanaCut).replace(/^[、。！？!?]/,''),jpRest=jp.slice(jpCut).replace(/^[、。！？!?]/,'');
 if(shadowNorm(kanaRest).length<2||!jpRest)return null;
 return {jp:jpRest,kana:kanaRest,romaji:shadowKanaRomaji(kanaRest),jpStart:jpCut,jpEnd:jp.length,startRatio:ratio,endRatio:1,chunkIndex:0,partial:true};
}
function shadowJoinChunks(group){
 const first=group[0],last=group[group.length-1];
 let jp=first.jp,kana=first.kana,romaji=first.romaji||'';
 for(let i=1;i<group.length;i++){
  const prev=group[i-1],c=group[i];
  const contiguous=c.jpStart<=prev.jpEnd;
  jp+=(contiguous?'':'、')+c.jp;
  kana+=(contiguous?'':'、')+c.kana;
  romaji+=(contiguous?' ':', ')+(c.romaji||'');
 }
 return {jp,kana,romaji:romaji.trim(),jpStart:first.jpStart,jpEnd:last.jpEnd,
  startRatio:first.startRatio,endRatio:last.endRatio,chunkIndex:first.chunkIndex??0};
}
function shadowNextChunk(sentence,heardText){
 const chunks=shadowChunks(sentence);
 chunks.forEach((c,i)=>{c.chunkIndex=i;});
 if(chunks.length<2)return shadowRemainingChunk(sentence,heardText);
 const heardVariants=shadowHeardVariants(heardText);
 if(!heardVariants.length||!shadowNorm(heardText))return shadowGroupChunks(chunks,0);
 /* 按累计覆盖找停住的块: 数字写法/漏助词也算念过这一块 */
 let cumJp='',cumKana='',nextIndex=chunks.length;
 for(let i=0;i<chunks.length;i++){
  cumJp+=chunks[i].jp;cumKana+=chunks[i].kana;
  if(!shadowCovers(heardVariants,[cumJp,cumKana])){nextIndex=i;break;}
 }
 if(nextIndex>=chunks.length)return null;
 const chunk=chunks[nextIndex];
 /* 停在块中间: 找已念到的块内前缀 (含数字变体), 提示剩余尾巴 */
 let bestPartial=null;
 const consider=(ratio,jpCut,kanaCut)=>{
  if(ratio<=0||ratio>=1)return;
  if(!bestPartial||ratio>bestPartial.ratio)bestPartial={ratio,jpCut,kanaCut};
 };
 [chunk.jp,chunk.kana].forEach((text,ti)=>{
  if(!text)return;
  for(let len=text.length-1;len>=1;len--){
   const prefix=text.slice(0,len);
   const prefixVariants=shadowNumeralVariants(prefix);
   if(heardVariants.some(h=>prefixVariants.some(p=>p.length>=2&&h.endsWith(p)))){
    const ratio=len/text.length;
    consider(ratio,ti===0?len:Math.round(chunk.jp.length*ratio),ti===1?len:Math.round(chunk.kana.length*ratio));
    break;
   }
  }
 });
 if(bestPartial){
  const jpCut=Math.min(chunk.jp.length-1,Math.max(0,bestPartial.jpCut));
  const kanaCut=Math.min(Math.max(0,chunk.kana.length-1),Math.max(0,bestPartial.kanaCut));
  const jpRest=chunk.jp.slice(jpCut),kanaRest=chunk.kana.slice(kanaCut);
  if(jpRest.length>=1&&kanaRest.length>=2){
   const rest={jp:jpRest,kana:kanaRest,romaji:shadowKanaRomaji(kanaRest),
    jpStart:chunk.jpStart+jpCut,jpEnd:chunk.jpEnd,kanaStart:chunk.kanaStart+kanaCut,kanaEnd:chunk.kanaEnd,
    startRatio:chunk.startRatio+(chunk.endRatio-chunk.startRatio)*bestPartial.ratio,
    endRatio:chunk.endRatio,chunkIndex:nextIndex,partial:true};
   /* 尾巴太短就带上下一块一起提示 (祇園へ+観光に), 一眼看全接下来念什么 */
   const following=chunks[nextIndex+1];
   if(following&&shadowNorm(kanaRest).length<=6){
    const joined=shadowJoinChunks([rest,following]);
    joined.partial=true;
    if(nextIndex+2>=chunks.length)joined.endRatio=1;
    return joined;
   }
   return rest;
  }
 }
 const grouped=shadowGroupChunks(chunks,nextIndex);
 if(grouped&&nextIndex+2>=chunks.length&&grouped.jpEnd>=String(sentence.jp||'').length-1)grouped.endRatio=1;
 return grouped;
}

/* 可以过, 但提醒关键差别 (Quinn 2026-12-31): 判定保持宽松, 念得接近
   就过; 但动词词形/时态/否定/助词/数字这类意思会变的关键差别, 过关后
   温和提醒一句, 知道自己念错在哪。汉字假名数字写法、同义 (いい/良い)、
   清浊长短促音听混、漏不影响意思的音, 都不提醒, 宁可少提醒不挑刺。 */
function shadowLooseNorm(value){
 let s=shadowNorm(value).toLowerCase();
 s=s.replace(/良い|よい/g,'いい').replace(/ジェイアール/g,'jr');
 const fold={'が':'か','ぎ':'き','ぐ':'く','げ':'け','ご':'こ','ざ':'さ','じ':'し','ず':'す','ぜ':'せ','ぞ':'そ','だ':'た','ぢ':'ち','づ':'つ','で':'て','ど':'と','ば':'は','び':'ひ','ぶ':'ふ','べ':'へ','ぼ':'ほ','ぱ':'は','ぴ':'ひ','ぷ':'ふ','ぺ':'へ','ぽ':'ほ','を':'お','づ':'つ'};
 s=[...s].map(c=>fold[c]||c).join('').replace(/[ーっ]/g,'').replace(/えい/g,'え').replace(/おう/g,'お');
 return s;
}
const SHADOW_KEY_PAIRS=[
 ['いきます','行きます','去','います','います','在'],
 ['いきました','行きました','去了','いました','いました','在'],
 ['きます','来ます','来','います','います','在'],
 ['いきます','行きます','去','きます','来ます','来'],
 ['きます','来ます','来','いきます','行きます','去'],
 ['かいます','買います','买','あいます','会います','见面'],
 ['あいます','会います','见面','かいます','買います','买'],
 ['たべます','食べます','吃','のみます','飲みます','喝'],
 ['のみます','飲みます','喝','たべます','食べます','吃'],
 ['あけます','開けます','打开','しめます','閉めます','关上'],
 ['しめます','閉めます','关上','あけます','開けます','打开'],
 ['おきます','起きます','起床','ねます','寝ます','睡觉'],
 ['ねます','寝ます','睡觉','おきます','起きます','起床'],
 ['はいります','入ります','进去','でます','出ます','出来'],
 ['でます','出ます','出来','はいります','入ります','进去'],
 ['のります','乗ります','乘坐','おります','降ります','下车'],
 ['おります','降ります','下车','のります','乗ります','乘坐'],
 ['あります','あります','有(东西)','います','います','有(人/动物)'],
 ['います','います','有(人/动物)','あります','あります','有(东西)']
];
function shadowNumberMentions(text){
 const out=[];const base=shadowNorm(text);
 const re=new RegExp('(\\d+|[一二三四五六七八九十百千万〇零]+)('+SHADOW_COUNTER_RE+')','g');
 for(const m of base.matchAll(re)){
  const n=/^\d+$/.test(m[1])?parseInt(m[1],10):shadowParseKanjiNumber(m[1]);
  if(n!==null&&n!==undefined)out.push({n,counter:m[2],label:m[0]});
 }
 return out;
}
function shadowPassReminder(sentence,heardText){
 const heardRaw=shadowNorm(heardText);
 if(!heardRaw||!sentence)return null;
 const targetKana=shadowNorm(sentence.kana),targetJp=shadowNorm(sentence.jp);
 const heardVariants=shadowHeardVariants(heardText);
 /* 写法/同义/听混层面的差别不提醒: 宽松归一后相同就安静过关 */
 const looseTargets=new Set([targetKana,targetJp,...shadowTargetVariants(sentence)].map(shadowLooseNorm));
 if(heardVariants.some(h=>looseTargets.has(shadowLooseNorm(h))))return null;
 if(heardVariants.some(h=>shadowLooseNorm(h).includes(shadowLooseNorm(targetKana))))return null;
 const heardKana=heardVariants.slice().sort((a,b)=>Math.abs(a.length-targetKana.length)-Math.abs(b.length-targetKana.length))[0]||heardRaw;
 /* 数字读错 */
 const tNums=shadowNumberMentions(sentence.jp),hNums=shadowNumberMentions(heardText);
 for(const t of tNums){const h=hNums.find(x=>x.counter===t.counter);
  if(h&&h.n!==t.n)return '小提醒：原句是「'+t.label+'」，听到的是「'+h.label+'」，数字不一样啦。';}
 /* 否定有无 */
 const negRe=/(ませんでした|ません|ありません|じゃない|ではない|なかった|くない|ないです|ない)/;
 const tNeg=negRe.test(targetKana),hNeg=negRe.test(heardKana)||negRe.test(heardRaw);
 if(tNeg&&!hNeg)return '小提醒：原句是否定说法，听到的是肯定，意思正好反啦。';
 if(!tNeg&&hNeg)return '小提醒：原句是肯定说法，听到了否定，意思正好反啦。';
 /* 时态: 过去 vs 现在 */
 const pastRe=/(ました|でした|かった)/;
 const tPast=pastRe.test(targetKana),hPast=pastRe.test(heardKana)||pastRe.test(heardRaw);
 if(tPast&&!hPast&&/(ます|です)/.test(heardKana))return '小提醒：原句是过去的事，听到的是现在时，句尾差一点啦。';
 if(!tPast&&hPast&&/(ます|です)/.test(targetKana))return '小提醒：原句是现在/将来的事，听到了过去时，句尾差一点啦。';
 /* 动词词形关键差别。真机识别常截断词尾 (行きます 念成 います,
    识别只给「いま」), 所以错形残形 (词干+ま/ます/まし/ました) 出现在
    句尾也算听到错形; 但正确形残形 (行きま/いきま, 有「き」) 在句尾
    是念对了只是识别截断, 不提醒。 */
 const stemOf=s=>s.replace(/(ました|ます)$/,'');
 const tailForms=(kana,jp)=>[stemOf(kana),stemOf(jp)].flatMap(stem=>['ま','ます','まし','ました'].map(t=>stem+t));
 const heardEndsWith=cands=>heardVariants.concat(heardRaw).some(h=>{const end=h.replace(/[かねよ]+$/,'');return cands.some(c=>c.length>=2&&end.endsWith(c));});
 for(const [tKana,tJp,tMean,hKana,hJp,hMean] of SHADOW_KEY_PAIRS){
  const targetHas=targetKana.includes(tKana);
  if(!targetHas)continue;
  if(heardEndsWith(tailForms(tKana,tJp)))continue; /* 正确形 (含截断残形) 在句尾 */
  const heardHas=heardKana.includes(hKana)||heardRaw.includes(hJp)||heardEndsWith(tailForms(hKana,hJp));
  const heardHasTarget=heardKana.includes(tKana)||heardRaw.includes(tJp);
  if(heardHas&&!heardHasTarget){
   let missing='';
   if(tKana.length===hKana.length+1){for(let i=0;i<tKana.length;i++){if(tKana.slice(0,i)+tKana.slice(i+1)===hKana){missing='，少了个「'+tKana[i]+'」';break;}}}
   return '小提醒：原句是「'+tJp+'（'+tKana+'，'+tMean+'）」，听到的是「'+hJp+'（'+hKana+'，'+hMean+'）」'+missing+'，意思就不一样啦。';
  }
 }
 /* 助词换错: 其余完全相同、只差一个助词才提醒, 避免误报 */
 const particleMean={'は':'话题','が':'主语','を':'宾语','に':'到/在/时间','へ':'向','で':'在…做/用','と':'和','も':'也'};
 if(heardKana.length===targetKana.length){
  const diffs=[];
  for(let i=0;i<targetKana.length;i++)if(targetKana[i]!==heardKana[i])diffs.push(i);
  if(diffs.length===1&&particleMean[targetKana[diffs[0]]]&&particleMean[heardKana[diffs[0]]]){
   const t=targetKana[diffs[0]],h=heardKana[diffs[0]];
   return '小提醒：这里原句用「'+t+'（'+particleMean[t]+'）」，听到的是「'+h+'（'+particleMean[h]+'）」，助词差一点啦。';
  }
 }
 return null;
}
global.KotonohaReadingShadow={chunks:shadowChunks,nextChunk:shadowNextChunk,isHeardPrefix:shadowIsHeardPrefix,prefixInfo:shadowPrefixInfo,numeralVariants:shadowNumeralVariants,passReminder:shadowPassReminder,_micGate:{track:trackShadowRecognition,abort:abortShadowRecognition,finish:finishShadowRecognition,after:afterShadowMicRelease,needed:micGateNeeded,activeCount:()=>shadowMicActive.size,markReturn:markAudioReturnSuspect,returnSuspect:()=>audioReturnSuspect}};
function startReadingShadow(sentence,index,card,btn,status,passBtn,finishBtn,hint){
 const Recognition=global.SpeechRecognition||global.webkitSpeechRecognition;
 const textEl=status.querySelector('.reading-shadow-text')||status;
 const setStatus=(text,cls)=>{status.hidden=false;textEl.textContent=text;status.className='reading-shadow-status'+(cls?' '+cls:'');};
 let currentHint=null;
 const clearHintHighlight=()=>{card.querySelectorAll('.reading-char.is-shadow-hint').forEach(n=>n.classList.remove('is-shadow-hint'));};
 const hideHint=()=>{currentHint=null;clearHintHighlight();if(hint)hint.box.hidden=true;};
 const showHint=(heardText,showResume)=>{
  if(!hint)return;
  const next=shadowNextChunk(sentence,heardText);
  if(!next){hideHint();return;}
  currentHint=next;shadowHintCard=card;shadowHintBox=hint.box;
  hint.jp.textContent=next.jp;hint.kana.textContent=next.kana;hint.romaji.textContent=next.romaji||'';
  hint.box.hidden=false;hint.listen.hidden=false;hint.listen.disabled=false;hint.listen.textContent='听一下后半句';
  hint.resume.hidden=!showResume;
  clearHintHighlight();
  card.querySelectorAll('.reading-japanese .reading-char').forEach(n=>{const at=Number(n.dataset.charIndex);if(at>=next.jpStart&&at<next.jpEnd)n.classList.add('is-shadow-hint');});
  primeDirectDuration(sentence.audioId);
 };
 if(hint){
  hint.listen.onclick=event=>{
   event.stopPropagation();if(!currentHint)return;
   const seg=currentHint;
   /* 播提示先停识别释放麦克风, 前半段保留; 播完点「接着念」手势续上 */
   done=true;pendingContinue=false;clearSilence();
   if(shadowRestartTimer){clearTimeout(shadowRestartTimer);shadowRestartTimer=null;}
   if(shadowTimer){clearTimeout(shadowTimer);shadowTimer=null;}
   shadowResume=segments.length?{articleId,index,jp:sentence.jp,segments:[...segments]}:null;
   const rec=currentRec;currentRec=null;if(shadowRec===rec)shadowRec=null;
   abortShadowRecognition(rec);
   shadowToken++;
   if(shadowBtn===btn)resetShadowBtn();
   hint.listen.disabled=true;hint.listen.textContent='正在播这一块…';hint.resume.hidden=true;
   setStatus('先听这一块，听完点「接着念」从这里继续。','is-listening');hint.box.hidden=false;
   const afterPlay=()=>{hint.listen.disabled=false;hint.listen.textContent='听一下后半句';hint.resume.hidden=false;hint.box.hidden=false;setStatus('听好了吗？点「接着念」，从这一块继续。','is-listening');};
   playDirect(sentence.audioId,{segment:{startRatio:Math.max(0,seg.startRatio-0.015),endRatio:Math.min(1,seg.endRatio+0.02)},onEnded:afterPlay,onError:afterPlay});
  };
  hint.resume.onclick=event=>{
   event.stopPropagation();
   if(!shadowResume&&segments.length)shadowResume={articleId,index,jp:sentence.jp,segments:[...segments]};
   startReadingShadow(sentence,index,card,btn,status,passBtn,finishBtn,hint);
  };
 }
 if(!Recognition){if(hint)hint.box.hidden=true;setStatus('这台设备不支持语音识别，先点播放听一句，再自己读一遍。','is-retry');return;}
 stopReadingQueue(true);stopReadingShadow();
 try{global.KotonohaSfx?.activate?.();global.KotonohaSfx?.preloadPraise?.();global.KotonohaSfx?.stopPraise?.();}catch(_){}
 const token=++shadowToken;shadowBtn=btn;shadowCard=card;shadowPassBtn=passBtn;shadowFinishBtn=finishBtn;shadowHintBox=hint?.box||null;
 const targets=[...new Set([sentence.jp,sentence.kana,String(sentence.jp||'').replace(/JR|ＪＲ/g,'ジェイアール'),
  ...shadowNumeralVariants(sentence.jp),...shadowNumeralVariants(sentence.kana)].filter(Boolean))]; /* 整句判定也认 9時/15分 等数字写法 */
 const norm=value=>global.KotonohaSpeechMatch?global.KotonohaSpeechMatch.normalize(value):String(value||'').replace(/[\s。、！？!?・「」『』]/g,'');
 const targetNorm=norm(sentence.kana||sentence.jp);
 const articleId=activeArticle?.id||'';
 /* 续念状态按篇目+句号+原句认领, 换篇不串; 不匹配的保留等回原篇 */
 const resumeMatches=!!(shadowResume&&shadowResume.index===index&&shadowResume.jp===sentence.jp&&(!shadowResume.articleId||shadowResume.articleId===articleId));
 const resumed=resumeMatches?shadowResume.segments:[];
 if(resumeMatches)shadowResume=null;
 const segments=[...resumed];let done=false,passed=false,heard=segments.join(''),rounds=0,manualFinish=false,pendingContinue=false,currentRec=null,silenceDeadline=0,silentRestarted=false;
 btn.disabled=true;btn.querySelector('.reading-shadow-label').textContent='● 正在听…';btn.setAttribute('aria-pressed','true');
 setStatus(resumed.length?('前半句已保留：'+heard+'　停一下没关系，接着念后半句。'):('请读这句：'+(sentence.jp||'')+'（念到一半停一下没关系，我会接着听）'),'is-listening');
 passBtn.hidden=true;if(finishBtn)finishBtn.hidden=!resumed.length;
 if(resumed.length)showHint(heard,false);else hideHint();
 const combinedList=alts=>alts.map(a=>segments.join('')+a);
 const isMatch=alts=>global.KotonohaSpeechMatch?global.KotonohaSpeechMatch.matches(alts,targets)
  :alts.some(a=>{const n=norm(a);return targets.some(g=>{const t=norm(g);return t&&(n===t||n.includes(t));});});
 const pickBest=alts=>{
  let best=alts[0]||'',bestScore=-1;
  alts.forEach(a=>{const combined=segments.join('')+a;const info=shadowPrefixInfo(sentence,combined);const n=norm(combined);let common=0;while(common<n.length&&common<targetNorm.length&&n[common]===targetNorm[common])common++;const score=(info?10000+info.score*10:common*100)+n.length;if(score>bestScore){bestScore=score;best=a;}});
  return best;
 };
 const cleanupRec=()=>{abortShadowRecognition(currentRec);};
 const clearSilence=()=>{if(shadowSilenceTimer){clearTimeout(shadowSilenceTimer);shadowSilenceTimer=null;}silenceDeadline=0;};
 const gentleEnd=()=>{
  if(done||token!==shadowToken)return;done=true;pendingContinue=false;clearSilence();
  heard=segments.join('');shadowResume=segments.length?{articleId,index,jp:sentence.jp,segments:[...segments]}:null;
  setStatus((heard?'前半句听到了：'+heard+'　':'')+'停得有点久，这次先停在这里，不算错。看下面这一块，点「接着念」继续，也可以点「跟读」从头念一遍。','is-listening');
  showHint(heard,true);
  passBtn.hidden=!segments.length;if(finishBtn)finishBtn.hidden=true;
  const rec=currentRec;currentRec=null;if(shadowRec===rec)shadowRec=null;
  abortShadowRecognition(rec);
  if(shadowBtn===btn)resetShadowBtn();
 };
 const armSilence=extend=>{
  if(done||!segments.length)return;
  const now=Date.now();
  if(extend||!silenceDeadline||silenceDeadline<=now)silenceDeadline=now+SHADOW_SILENCE_MS;
  if(shadowSilenceTimer)clearTimeout(shadowSilenceTimer);
  shadowSilenceTimer=setTimeout(()=>{shadowSilenceTimer=null;gentleEnd();},Math.max(0,silenceDeadline-now));
 };
 const finishPass=(manual=false)=>{
  if(passed)return;passed=true;done=true;pendingContinue=false;clearSilence();if(shadowResume&&shadowResume.index===index&&shadowResume.jp===sentence.jp)shadowResume=null;markShadowPassed(activeArticle,index);btn.dataset.passed='1';card.classList.add('is-shadow-passed');
  let reminder=null;try{reminder=manual?null:shadowPassReminder(sentence,heard);}catch(_){reminder=null;}
  setStatus((heard?'听到：'+heard+'　':'')+'读对了，过 ✓'+(reminder?'　'+reminder:''),reminder?'is-passed is-passed-reminder':'is-passed');hideHint();passBtn.hidden=true;if(finishBtn)finishBtn.hidden=true;
  cleanupRec();
  afterShadowMicRelease(()=>{try{global.KotonohaSfx?.playPraise?.();}catch(_){}},()=>token===shadowToken);
  shadowTimer=setTimeout(()=>{shadowTimer=null;if(token!==shadowToken)return;const next=card.nextElementSibling;if(next&&next.classList.contains('reading-sentence-card')){next.scrollIntoView({behavior:'smooth',block:'center'});next.classList.add('is-shadow-next');setTimeout(()=>next.classList.remove('is-shadow-next'),1800);}else if(!reminder){setStatus('这一篇跟读完成 ✓','is-passed');}},reminder?4500:1600); /* 有提醒时多停一会儿, 看清再滑下一句 */
 };
 const judge=()=>{
  if(done)return;
  if(isMatch([segments.join('')])){heard=segments.join('');finishPass();return;}
  done=true;pendingContinue=false;clearSilence();if(shadowResume&&shadowResume.index===index&&shadowResume.jp===sentence.jp)shadowResume=null;
  setStatus((heard?'听到：'+heard+'　':'')+'再对照原句读一次，识别不准也可以点「念对了，过」。','is-retry');hideHint();
  passBtn.hidden=false;if(finishBtn)finishBtn.hidden=true;
  cleanupRec();
  afterShadowMicRelease(()=>{try{global.KotonohaSfx?.playAnswer?.(false);}catch(_){}},()=>token===shadowToken);
 };
 passBtn.onclick=event=>{event.stopPropagation();if(!heard)heard=segments.join('');finishPass(true);}; /* 手动兜底不提醒, 他自己知道 */
 if(finishBtn)finishBtn.onclick=event=>{event.stopPropagation();manualFinish=true;pendingContinue=false;clearSilence();if(currentRec&&shadowRec===currentRec){try{currentRec.stop();}catch(_){judge();}}else judge();};
 const startRound=()=>{
  if(done||token!==shadowToken)return;
  rounds++;pendingContinue=false;
  const rec=new Recognition();currentRec=rec;shadowRec=rec;trackShadowRecognition(rec);
  rec.lang='ja-JP';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=5;
  let roundFinal=false,lastInterim='',roundEvent=false,watchdog=null;
  try{if(global.navigator&&global.navigator.audioSession)global.navigator.audioSession.type='play-and-record';}catch(_){}
  watchdog=setTimeout(()=>{
   if(done||roundEvent||shadowRec!==rec)return;
   if(!silentRestarted&&!segments.length){
    silentRestarted=true;pendingContinue=true;
    setStatus('还没听到声音，我重新打开麦克风，你再念一遍这一句。','is-listening');
    try{rec.stop();}catch(_){}
    setTimeout(()=>{if(!done&&pendingContinue&&shadowRec===rec){pendingContinue=false;startRound();}},1500);
   }else{
    setStatus('还没听到声音，靠近一点再念一遍；一直没反应的话，检查这个网站的麦克风权限有没有打开。','is-listening');
   }
  },8000);
  if(segments.length)armSilence(false); /* 续听重启不延长静默窗口 */
  rec.onresult=e=>{
   roundEvent=true;if(watchdog){clearTimeout(watchdog);watchdog=null;}
   if(shadowRec!==rec||token!==shadowToken||done)return;
   const alts=[];let final=false;
   Array.from(e.results||[]).forEach(r=>{if(r.isFinal)final=true;Array.from(r).forEach(a=>{if(a.transcript)alts.push(a.transcript);});});
   if(!alts.length)return;
   if(segments.length)armSilence(true); /* 有声音就重新计10秒静默窗口 */
   if(isMatch(combinedList(alts))){heard=segments.join('')+pickBest(alts);finishPass();return;}
   if(!final){lastInterim=pickBest(alts);setStatus('听到：'+segments.join('')+alts[0]+'…停一下没关系，接着念后半句。','is-listening');return;}
   if(roundFinal)return;roundFinal=true;
   segments.push(pickBest(alts));heard=segments.join('');
   if(isMatch([heard])){finishPass();return;}
   /* 不分长短: 明确念了前半段就续听拼整句; 明显念错/无关才判定重试 */
   if(!manualFinish&&shadowIsHeardPrefix(sentence,heard)){
    if(rounds>=6){gentleEnd();return;}
    pendingContinue=true;
    setStatus('前半句听到了：'+heard+'　停一下没关系，接着念后半句。忘了怎么读就看下面这一块，也可以点「听一下后半句」。','is-listening');showHint(heard,false);armSilence(true);
    passBtn.hidden=false;if(finishBtn)finishBtn.hidden=false;
    return;
   }
   judge();
  };
  rec.onerror=e=>{
   roundEvent=true;if(watchdog){clearTimeout(watchdog);watchdog=null;}
   if(shadowRec!==rec||token!==shadowToken||done)return;
   const interimCandidate=segments.join('')+((lastInterim&&!segments.join('').endsWith(lastInterim))?lastInterim:'');
   if(e.error==='no-speech'&&!manualFinish&&(segments.length||lastInterim)&&shadowIsHeardPrefix(sentence,interimCandidate)){
    if(lastInterim&&!segments.join('').endsWith(lastInterim)){segments.push(lastInterim);heard=segments.join('');}
    if(isMatch([heard])){finishPass();return;}
    if(rounds>=6){gentleEnd();return;}
    pendingContinue=true;
    setStatus('前半句听到了：'+segments.join('')+'　停一下没关系，接着念后半句。忘了怎么读就看下面这一块，也可以点「听一下后半句」。','is-listening');showHint(segments.join(''),false);
    passBtn.hidden=false;if(finishBtn)finishBtn.hidden=false;armSilence(false);
    return;
   }
   if(e.error==='no-speech'&&manualFinish){judge();return;}
   done=true;pendingContinue=false;clearSilence();
   const msgs={'not-allowed':'这个网站的麦克风权限还没打开。点地址栏左边的图标，把麦克风改成允许，再点跟读。','service-not-allowed':'这个网站的语音识别权限还没打开。点地址栏左边的图标，把麦克风改成允许，再点跟读。','no-speech':'没听清，再点跟读试一次。','audio-capture':'没有检测到麦克风，检查一下再点跟读。','network':'语音识别网络连接失败，检查网络后再试。','language-not-supported':'这台设备不支持日语语音识别。','aborted':'这次识别中断了，再点跟读试一次。'};
   setStatus(msgs[e.error]||'没听清，再点跟读试一次。','is-retry');
   passBtn.hidden=false;if(finishBtn)finishBtn.hidden=true;
  };
  rec.onend=()=>{
   const wasCurrent=shadowRec===rec;
   if(watchdog){clearTimeout(watchdog);watchdog=null;}
   if(shadowRec===rec)shadowRec=null;
   if(currentRec===rec)currentRec=null;
   if(token!==shadowToken)return;
   if(pendingContinue&&!done){
    shadowRestartTimer=setTimeout(()=>{shadowRestartTimer=null;if(token===shadowToken&&!done)startRound();},350);
    return;
   }
   if(shadowBtn===btn)resetShadowBtn();
   if(wasCurrent&&!done&&!roundEvent){
    done=true;clearSilence();
    setStatus('这次没收到声音，识别自己停了。再点一次「跟读」念一遍；一直这样的话，点地址栏左边的图标，确认这个网站的麦克风是允许的。','is-retry');
    passBtn.hidden=false;if(finishBtn)finishBtn.hidden=true;
   }
  };
  if(shadowTimer)clearTimeout(shadowTimer);
  shadowTimer=setTimeout(()=>{shadowTimer=null;if(shadowRec===rec&&!done){try{rec.stop();}catch(_){}}},targetNorm.length>=18?25000:20000);
  try{rec.start();}catch(_){finishShadowRecognition(rec);if(shadowRec===rec)shadowRec=null;currentRec=null;resetShadowBtn();setStatus('录音没启动，再点一次跟读。','is-retry');}
 };
 startRound();
}

function renderSentence(sentence,index,singlePlayback=false){
 const card=document.createElement('article');card.className='reading-sentence-card';
 const number=document.createElement('span');number.className='reading-sentence-number';number.textContent=String(index+1).padStart(2,'0');
 const body=document.createElement('div');body.className='reading-sentence-body';
 const playButton=button('','reading-play-button',event=>{event.stopPropagation();if(singlePlayback){stopReadingQueue(true);play(sentence.audioId,playButton);}else toggleReadingQueue(index);});
 playButton.innerHTML=SPEAKER_SVG;const pl=document.createElement('span');pl.className='reading-play-label';pl.textContent='播放';playButton.append(pl);
 playButton.setAttribute('aria-label','播放第'+(index+1)+'句');
 const order=[['jp','reading-japanese'],['zh','reading-chinese'],['kana','reading-kana'],['romaji','reading-romaji']];
 order.forEach(([key,className])=>{
  if(!preferences[key])return;
  const line=document.createElement('div');line.className='reading-dimension '+className;
  const text=document.createElement('p');
  if(key==='jp'||key==='kana'){
   text.classList.add('reading-char-line');
   const chars=Array.from(String(sentence[key]||''));
   const keywordEnd=key==='jp'?chars.indexOf('、'): -1;
   chars.forEach((character,charIndex)=>{
    const span=document.createElement('span');span.className='reading-char'+(keywordEnd>0&&charIndex<keywordEnd?' is-keyword':'');
    span.dataset.charIndex=String(charIndex);span.textContent=character;text.append(span);
   });
  }else{text.textContent=sentence[key]||'';}
  line.append(text);body.append(line);
 });
 const lego=renderLego(sentence);
 let hint=null;
 if(lego){
  hint=document.createElement('span');hint.className='reading-lego-hint';hint.setAttribute('aria-hidden','true');
  hint.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="9" width="7" height="7" rx="2"/><rect x="14" y="9" width="7" height="7" rx="2"/><path d="M10 12.5h4"/></svg>';
  body.append(hint);
  card.classList.add('has-lego');
  card.addEventListener('click',()=>{
   const open=lego.hidden;lego.hidden=!open;card.classList.toggle('is-open',open);
  });
 }
 const actions=document.createElement('div');actions.className='reading-sentence-actions';actions.append(playButton);
 let shadowStatus=null;
 if(!singlePlayback){
  const passed=shadowPassedSet(activeArticle).has(index);
  if(passed)card.classList.add('is-shadow-passed');
  const shadowButton=button('','reading-shadow-button',event=>event.stopPropagation());
  shadowButton.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const sl=document.createElement('span');sl.className='reading-shadow-label';sl.textContent=passed?'已跟读 ✓':'跟读';shadowButton.append(sl);
  shadowButton.dataset.passed=passed?'1':'0';shadowButton.setAttribute('aria-label','跟读第'+(index+1)+'句');shadowButton.setAttribute('aria-pressed','false');
  shadowStatus=document.createElement('div');shadowStatus.className='reading-shadow-status';shadowStatus.setAttribute('aria-live','polite');shadowStatus.hidden=true;
  const shadowText=document.createElement('span');shadowText.className='reading-shadow-text';
  const hintBox=document.createElement('div');hintBox.className='reading-shadow-hint';hintBox.hidden=true;
  const hintLabel=document.createElement('span');hintLabel.className='reading-shadow-hint-label';hintLabel.textContent='接下来念这一块';
  const hintJp=document.createElement('strong');hintJp.className='reading-shadow-hint-jp';hintJp.lang='ja';
  const hintKana=document.createElement('span');hintKana.className='reading-shadow-hint-kana';hintKana.lang='ja';
  const hintRomaji=document.createElement('span');hintRomaji.className='reading-shadow-hint-romaji';
  const listenButton=button('听一下后半句','reading-shadow-listen',event=>event.stopPropagation());
  const resumeButton=button('接着念','reading-shadow-resume',event=>event.stopPropagation());resumeButton.hidden=true;
  const hintButtons=document.createElement('span');hintButtons.className='reading-shadow-hint-buttons';hintButtons.append(listenButton,resumeButton);
  hintBox.append(hintLabel,hintJp,hintKana,hintRomaji,hintButtons);
  const finishButton=button('念完了，判定','reading-shadow-finish',event=>event.stopPropagation());finishButton.hidden=true;
  const passButton=button('念对了，过','reading-shadow-pass',event=>event.stopPropagation());passButton.hidden=true;
  const hint={box:hintBox,jp:hintJp,kana:hintKana,romaji:hintRomaji,listen:listenButton,resume:resumeButton};
  shadowButton.addEventListener('click',()=>startReadingShadow(sentence,index,card,shadowButton,shadowStatus,passButton,finishButton,hint));
  actions.append(shadowButton);
  shadowStatus.append(shadowText,hintBox,finishButton,passButton);
 }
 card.append(number,body,actions);
 if(shadowStatus)card.append(shadowStatus);
 if(lego)card.append(lego);
 return card;
}
function renderSentences(article){const host=document.getElementById('readingSentenceList');if(!host)return;host.replaceChildren();(article.sentences||[]).forEach((sentence,index)=>host.append(renderSentence(sentence,index)));if(article.interaction)host.append(renderInteraction(article.interaction,(article.sentences||[]).length+1));}
function renderInteraction(interaction,index){
 const card=document.createElement('article');card.className='reading-sentence-card reading-interaction-card';
 const label=document.createElement('span');label.className='reading-interaction-kicker';label.textContent='INTERACTIVE CHOICE';
 const question=renderSentence({jp:interaction.question,kana:interaction.kana,romaji:interaction.romaji,zh:interaction.zh,audioId:interaction.audioId},index-1,true);question.classList.remove('reading-sentence-card');question.classList.add('reading-interaction-question-card');
 const options=document.createElement('div');options.className='reading-choice-options';
 const feedback=document.createElement('p');feedback.className='reading-choice-feedback';feedback.setAttribute('aria-live','polite');
 interaction.options.forEach(option=>{
  const b=button('','reading-choice-button',()=>{feedback.textContent=option.feedback;feedback.classList.toggle('is-correct',!!option.correct);feedback.classList.toggle('is-correction',!option.correct);afterShadowMicRelease(()=>{if(global.KotonohaSfx)global.KotonohaSfx.playAnswer(!!option.correct);});play(option.audioId,b);});
  b.dataset.choice=option.id;
  if(preferences.jp){const jp=document.createElement('strong');jp.textContent=option.id+'｜'+option.jp;b.append(jp);}
  [['kana','reading-choice-kana'],['romaji','reading-choice-romaji'],['zh','reading-choice-zh']].forEach(([key,className])=>{if(!preferences[key])return;const p=document.createElement('p');p.className='reading-choice-dimension '+className;p.textContent=option[key]||'';b.append(p);});
  options.append(b);
 });
 card.append(label,question,options,feedback);return card;
}
const SCENE_BANNERS={
'free-osaka-01':{label:'JR大阪駅・右側开门与换乘',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="大阪站列车右侧开门与换乘示意"><rect x="0.5" y="0.5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><rect x="18" y="20" width="90" height="44" rx="10" fill="#FFFFFF" stroke="#4D5B4F" stroke-width="2"/><rect x="26" y="27" width="36" height="16" rx="4" fill="#E6ECE5" stroke="#4D5B4F" stroke-width="1.5"/><rect x="70" y="26" width="24" height="32" rx="3" fill="#F9EFE7" stroke="#C98A5B" stroke-width="1.8"/><line x1="82" y1="26" x2="82" y2="58" stroke="#C98A5B" stroke-width="1.2"/><path d="M98 42H104M104 42L101 39M104 42L101 45" stroke="#C98A5B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="63" y="75" text-anchor="middle" fill="#6E786F" font-size="10" font-family="sans-serif">右側のドア</text><line x1="126" y1="42" x2="232" y2="42" stroke="#4D5B4F" stroke-width="2.2" stroke-linecap="round"/><circle cx="136" cy="42" r="4.5" fill="#4D5B4F"/><circle cx="179" cy="42" r="6" fill="#C98A5B"/><circle cx="222" cy="42" r="4.5" fill="#4D5B4F"/><text x="179" y="28" text-anchor="middle" fill="#4D5B4F" font-size="11" font-weight="600" font-family="sans-serif">大阪</text><text x="179" y="61" text-anchor="middle" fill="#8A7968" font-size="9.5" font-family="sans-serif">環状線・阪急・阪神</text><rect x="252" y="22" width="90" height="44" rx="8" fill="#4D5B4F"/><rect x="260" y="29" width="74" height="16" rx="3" fill="#F7F5F0"/><text x="297" y="40.5" text-anchor="middle" fill="#4D5B4F" font-size="9.5" font-weight="600" font-family="sans-serif">OSAKA</text><line x1="262" y1="54" x2="314" y2="54" stroke="#DCE2DA" stroke-width="2" stroke-linecap="round"/><circle cx="328" cy="54" r="3" fill="#E3A87B"/></svg>'},
'free-tokyo-02':{label:'JR東京駅・山手線 JY01 左側开门',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="东京站山手线JY01列车左侧开门示意"><rect x="0.5" y="0.5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><rect x="18" y="14" width="54" height="60" rx="13" fill="#FFFFFF" stroke="#6E9A5E" stroke-width="2.8"/><text x="45" y="36" text-anchor="middle" fill="#4D5B4F" font-size="11" font-weight="700" font-family="sans-serif">JY</text><text x="45" y="57" text-anchor="middle" fill="#4D5B4F" font-size="17" font-weight="700" font-family="sans-serif">01</text><rect x="87" y="16" width="112" height="56" rx="12" fill="#FFFFFF" stroke="#4D5B4F" stroke-width="2"/><rect x="100" y="25" width="24" height="30" rx="4" fill="#E6ECE5" stroke="#6E9A5E" stroke-width="1.5"/><rect x="128" y="25" width="24" height="30" rx="4" fill="#E6ECE5" stroke="#6E9A5E" stroke-width="1.5"/><rect x="160" y="27" width="28" height="25" rx="5" fill="#E6ECE5" stroke="#4D5B4F" stroke-width="1.5"/><path d="M98 40H91M91 40L95 36M91 40L95 44" stroke="#6E9A5E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="143" y="82" text-anchor="middle" fill="#6E786F" font-size="10" font-family="sans-serif">左側のドア</text><rect x="216" y="20" width="126" height="48" rx="10" fill="#4D5B4F"/><rect x="224" y="27" width="110" height="18" rx="4" fill="#F7F5F0"/><text x="279" y="40" text-anchor="middle" fill="#4D5B4F" font-size="10" font-weight="700" font-family="sans-serif">TOKYO・東京</text><line x1="225" y1="55" x2="300" y2="55" stroke="#DCE2DA" stroke-width="2" stroke-linecap="round"/><circle cx="313" cy="55" r="3.5" fill="#6E9A5E"/><circle cx="324" cy="55" r="3.5" fill="#C98A5B"/><circle cx="335" cy="55" r="3.5" fill="#E6ECE5"/></svg>'},
'free-conbini-03':{label:'便利店收银台・便当加热、咖啡与购物袋',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="便利店便当加热、咖啡和购物袋示意"><rect x="0.5" y="0.5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><path d="M42 18Q42 12 45 8M56 18Q56 12 59 8M70 18Q70 12 73 8" stroke="#C98A5B" stroke-width="2" stroke-linecap="round"/><rect x="24" y="27" width="94" height="36" rx="10" fill="#FFFFFF" stroke="#4D5B4F" stroke-width="2"/><path d="M71 28V62" stroke="#4D5B4F" stroke-width="1.8"/><rect x="31" y="34" width="34" height="22" rx="3" fill="#E6ECE5"/><rect x="77" y="34" width="34" height="22" rx="3" fill="#F9EFE7"/><text x="71" y="78" text-anchor="middle" fill="#6E786F" font-size="10" font-family="sans-serif">温めますか</text><circle cx="145" cy="45" r="3" fill="#D2CEC2"/><circle cx="155" cy="45" r="3" fill="#D2CEC2"/><path d="M181 25H214L210 62H185L181 25Z" fill="#FFFFFF" stroke="#4D5B4F" stroke-width="2"/><path d="M177 23H218V28H177Z" fill="#4D5B4F"/><path d="M184 43H211L209 54H186Z" fill="#E6ECE5"/><text x="198" y="78" text-anchor="middle" fill="#6E786F" font-size="10" font-family="sans-serif">コーヒー</text><circle cx="239" cy="45" r="3" fill="#D2CEC2"/><circle cx="249" cy="45" r="3" fill="#D2CEC2"/><path d="M287 27V19Q287 12 295 12H309Q317 12 317 19V27" stroke="#4D5B4F" stroke-width="2" fill="none"/><path d="M275 27H329L337 63H267L275 27Z" fill="#FFFFFF" stroke="#4D5B4F" stroke-width="2"/><path d="M286 43H318" stroke="#C98A5B" stroke-width="2" stroke-linecap="round"/><text x="302" y="78" text-anchor="middle" fill="#6E786F" font-size="10" font-family="sans-serif">レジ袋</text></svg>'},
'free-asakusa-04':{label:'浅草の商店街・仲見世、食べ歩き与散策',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x=".5" y=".5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><path d="M56 14v8" stroke="#4D5B4F" stroke-width="2"/><rect x="34" y="22" width="44" height="40" rx="16" fill="#fff" stroke="#C98A5B" stroke-width="2"/><path d="M36 34h40M36 50h40" stroke="#E5C4AA" stroke-width="1.4"/><rect x="44" y="19" width="24" height="4" rx="1.5" fill="#4D5B4F"/><rect x="44" y="61" width="24" height="4" rx="1.5" fill="#4D5B4F"/><text x="56" y="77" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">仲見世・提灯</text><rect x="104" y="22" width="144" height="42" rx="8" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><rect x="112" y="28" width="38" height="16" rx="3" fill="#E6ECE5"/><rect x="157" y="28" width="38" height="16" rx="3" fill="#F9EFE7"/><rect x="202" y="28" width="38" height="16" rx="3" fill="#E6ECE5"/><path d="M112 53h128" stroke="#4D5B4F" stroke-width="1.8"/><text x="176" y="77" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">食べ歩き・散策</text><path d="M296 22v40" stroke="#4D5B4F" stroke-width="2"/><circle cx="296" cy="28" r="6.5" fill="#E6ECE5" stroke="#4D5B4F" stroke-width="1.6"/><circle cx="296" cy="42" r="6.5" fill="#F9EFE7" stroke="#C98A5B" stroke-width="1.6"/><circle cx="296" cy="56" r="6.5" fill="#6E9A5E" stroke="#4D5B4F" stroke-width="1.6"/><text x="296" y="77" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">おやつ</text></svg>'},
'free-ramen-05':{label:'ラーメン屋・食券機、食券注文与热汤拉面',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x=".5" y=".5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><rect x="22" y="18" width="72" height="50" rx="8" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><rect x="29" y="24" width="39" height="14" rx="3" fill="#E6ECE5" stroke="#4D5B4F" stroke-width="1.2"/><rect x="73" y="24" width="14" height="14" rx="3" fill="#F9EFE7" stroke="#4D5B4F" stroke-width="1.2"/><rect x="29" y="43" width="18" height="9" rx="2" fill="#C98A5B"/><rect x="51" y="43" width="18" height="9" rx="2" fill="#6E9A5E"/><rect x="73" y="43" width="14" height="16" rx="2" fill="#F9EFE7" stroke="#C98A5B" stroke-width="1.2"/><text x="58" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">食券機</text><path d="M108 43h29m0 0-6-5m6 5-6 5" stroke="#C98A5B" stroke-width="2"/><text x="122" y="62" text-anchor="middle" fill="#5A665C" font-size="9.5">注文</text><path d="M151 36h56q-2 29-28 29t-28-29z" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><path d="M151 36q14-6 28 0 14-6 28 0" stroke="#4D5B4F" stroke-width="2"/><path d="M164 31q-3-6 1-11m14 10q-3-6 1-12m14 13q-3-6 1-11" stroke="#C98A5B" stroke-width="2" stroke-linecap="round"/><path d="M162 43q15-5 32 0" stroke="#C98A5B" stroke-width="2"/><text x="179" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">ラーメン</text><rect x="231" y="18" width="108" height="50" rx="10" fill="#4D5B4F"/><text x="285" y="38" text-anchor="middle" fill="#F7F5F0" font-size="10" font-weight="700">麺・スープ</text><text x="285" y="53" text-anchor="middle" fill="#E6ECE5" font-size="9.5">着席して渡す</text><text x="285" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">カウンター</text></svg>'},
'free-onsen-06':{label:'銭湯と温泉・温泉标识、水面波纹与泡汤',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x=".5" y=".5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><circle cx="55" cy="42" r="27" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><path d="M43 25q-3-6 2-11m10 11q-3-6 2-11m10 11q-3-6 2-11" stroke="#C98A5B" stroke-width="2"/><path d="M37 43q9-6 18 0t18 0M37 51q9-6 18 0t18 0" stroke="#6E9A5E" stroke-width="2" fill="none"/><text x="55" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">温泉・銭湯</text><rect x="101" y="18" width="151" height="50" rx="12" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><path d="M115 49q11-6 22 0t22 0 22 0 22 0 22 0 22 0" stroke="#6E9A5E" stroke-width="1.8"/><path d="M143 30q-4-6 1-11m30 11q-4-6 1-11m30 11q-4-6 1-11" stroke="#C98A5B" stroke-width="2"/><text x="176" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">お湯・リラックス</text><rect x="276" y="24" width="64" height="42" rx="8" fill="#4D5B4F"/><rect x="284" y="30" width="48" height="11" rx="3" fill="#E6ECE5"/><rect x="284" y="46" width="48" height="12" rx="3" fill="#C98A5B"/><text x="308" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">タオル</text></svg>'},
'free-izakaya-07':{label:'居酒屋・焼き鳥、乾杯与菜单',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x=".5" y=".5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><path d="M49 17v44" stroke="#4D5B4F" stroke-width="2"/><rect x="37" y="20" width="24" height="10" rx="4" fill="#C98A5B" stroke="#4D5B4F"/><rect x="37" y="35" width="24" height="10" rx="4" fill="#E5C4AA" stroke="#4D5B4F"/><rect x="37" y="50" width="24" height="10" rx="4" fill="#C98A5B" stroke="#4D5B4F"/><text x="49" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">焼き鳥</text><rect x="111" y="18" width="138" height="48" rx="12" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><rect x="129" y="26" width="35" height="28" rx="8" fill="#F9EFE7" stroke="#4D5B4F" stroke-width="1.5"/><path d="M164 32h6q8 0 4 11h-10M135 32h23" stroke="#C98A5B" stroke-width="2" fill="none"/><rect x="187" y="26" width="35" height="28" rx="8" fill="#E6ECE5" stroke="#4D5B4F" stroke-width="1.5"/><path d="M222 32h6q8 0 4 11h-10M193 32h23" stroke="#6E9A5E" stroke-width="2" fill="none"/><text x="180" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">乾杯・ドリンク</text><rect x="274" y="18" width="70" height="48" rx="9" fill="#4D5B4F"/><text x="309" y="38" text-anchor="middle" fill="#F7F5F0" font-size="10" font-weight="700">居酒屋</text><text x="309" y="52" text-anchor="middle" fill="#E5C4AA" font-size="9.5">おつまみ</text><text x="309" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">メニュー</text></svg>'},
'free-katsu-08':{label:'洋食屋・餐具、咖喱饭与套餐',svg:'<svg viewBox="0 0 360 88" width="100%" height="88" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x=".5" y=".5" width="359" height="87" rx="14" fill="#F4F2EC" stroke="#E2DDD2"/><path d="M44 18v43M37 18v13m7-13v13m7-13v13M37 31q7 7 14 0" stroke="#4D5B4F" stroke-width="2" fill="none" stroke-linecap="round"/><text x="44" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">洋食</text><circle cx="180" cy="42" r="29" fill="#fff" stroke="#4D5B4F" stroke-width="2"/><circle cx="180" cy="42" r="22" fill="#F7F5F0" stroke="#D9D8CE" stroke-width="1.2"/><path d="M162 39q8-10 19-5 13-3 18 8-7 11-22 10-12-2-15-13" fill="#C98A5B"/><circle cx="197" cy="31" r="5" fill="#6E9A5E"/><path d="M161 49q8 8 22 6" stroke="#E6ECE5" stroke-width="2"/><text x="180" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">プレート</text><path d="M260 18v43m0-43q15 0 15 14v8h-15" stroke="#4D5B4F" stroke-width="2" fill="none"/><text x="267" y="80" text-anchor="middle" fill="#5A665C" font-size="10" font-weight="600">ランチ</text><rect x="290" y="18" width="54" height="44" rx="8" fill="#4D5B4F"/><text x="317" y="36" text-anchor="middle" fill="#F7F5F0" font-size="10" font-weight="700">洋食屋</text><text x="317" y="50" text-anchor="middle" fill="#E5C4AA" font-size="9.5">セット・定食</text></svg>'}
};
function renderSceneBanner(article){
 const scene=SCENE_BANNERS[article&&article.id];
 if(!scene)return null;
 const host=document.createElement('div');
 host.className='reading-scene-banner';
 host.setAttribute('role','img');
 host.setAttribute('aria-label',scene.label);
 host.innerHTML=scene.svg;
 return host;
}
const READING_VOCAB={
'free-osaka-01':[['乗車','じょうしゃ','乘车'],['出口','でぐち','出口'],['右側','みぎがわ','右侧'],['乗り換え','のりかえ','换乘'],['利用','りよう','使用']],
'free-yaoya-03':[['八百屋','やおや','蔬菜水果店'],['商店街','しょうてんがい','商店街'],['店員','てんいん','店员'],['野菜','やさい','蔬菜'],['果物','くだもの','水果'],['新鮮','しんせん','新鲜'],['袋','ふくろ','袋子'],['おつり','おつり','找零']],
'free-sushi-10':[['寿司屋','すしや','寿司店'],['寿司','すし','寿司'],['まぐろ','まぐろ','金枪鱼'],['えび','えび','虾'],['わさび','わさび','芥末'],['新鮮','しんせん','新鲜'],['注文','ちゅうもん','点餐'],['柔らかい','やわらかい','柔软']],
'free-ramen-11':[['ラーメン屋','ラーメンや','拉面店'],['ラーメン','ラーメン','拉面'],['しょうゆ','しょうゆ','酱油'],['麺','めん','面条'],['味玉','あじたま','味玉'],['提灯','ちょうちん','灯笼'],['注文','ちゅうもん','点餐'],['熱い','あつい','烫・热']],
'free-izakaya-12':[['居酒屋','いざかや','居酒屋'],['焼き鳥','やきとり','烤鸡串'],['生ビール','なまビール','生啤酒'],['枝豆','えだまめ','毛豆'],['提灯','ちょうちん','灯笼'],['飲み物','のみもの','饮料'],['注文','ちゅうもん','点餐'],['冷たい','つめたい','冰凉的']],
'free-tokyo-13':[['観光','かんこう','观光'],['浅草','あさくさ','浅草'],['雷門','かみなりもん','雷门'],['提灯','ちょうちん','灯笼'],['人形焼き','にんぎょうやき','人形烧'],['抹茶','まっちゃ','抹茶'],['お土産','おみやげ','纪念品'],['東京タワー','とうきょうタワー','东京塔']],
'free-osaka-14':[['観光','かんこう','观光'],['道頓堀','どうとんぼり','道顿堀'],['たこ焼き','たこやき','章鱼烧'],['お好み焼き','おこのみやき','大阪烧'],['橋','はし','桥'],['川','かわ','河'],['お土産','おみやげ','纪念品'],['大阪城','おおさかじょう','大阪城']],
'free-kyoto-15':[['観光','かんこう','观光'],['祇園','ぎおん','祇园'],['雨','あめ','雨'],['傘','かさ','伞'],['五重塔','ごじゅうのとう','五重塔'],['抹茶','まっちゃ','抹茶'],['清水寺','きよみずでら','清水寺'],['お土産','おみやげ','纪念品']],
'free-nara-16':[['観光','かんこう','观光'],['奈良公園','ならこうえん','奈良公园'],['鹿','しか','鹿'],['鹿せんべい','しかせんべい','鹿仙贝'],['秋','あき','秋天'],['紅葉','もみじ','红叶'],['東大寺','とうだいじ','东大寺'],['優しい','やさしい','温顺的']],
'free-kobe-17':[['観光','かんこう','观光'],['神戸','こうべ','神户'],['港','みなと','港口'],['海','うみ','海'],['船','ふね','船'],['ジュース','ジュース','果汁'],['プリン','プリン','布丁'],['夏','なつ','夏天']],
'free-nagoya-18':[['観光','かんこう','观光'],['名古屋城','なごやじょう','名古屋城'],['冬','ふゆ','冬天'],['曇り','くもり','阴天'],['味噌うどん','みそうどん','味噌乌冬面'],['お茶','おちゃ','茶'],['金色','きんいろ','金色'],['お城','おしろ','城堡']],
'free-curry-09':[['洋食屋','ようしょくや','洋食店'],['カツカレー','カツカレー','炸猪排咖喱饭'],['カツ','カツ','炸猪排'],['カレー','カレー','咖喱'],['辛い','からい','辣'],['サラダ','サラダ','沙拉'],['注文','ちゅうもん','点餐'],['熱い','あつい','烫']],
'free-chuka-08':[['中華料理屋','ちゅうかりょうりや','中华料理店'],['チャーハン','チャーハン','炒饭'],['餃子','ぎょうざ','饺子'],['提灯','ちょうちん','灯笼'],['注文','ちゅうもん','点餐'],['テーブル','テーブル','桌子'],['匂い','におい','香味'],['熱い','あつい','烫']],
'free-gyudon-07':[['牛丼屋','ぎゅうどんや','牛丼店'],['牛丼','ぎゅうどん','牛丼'],['並盛り','なみもり','普通份量'],['注文','ちゅうもん','点餐'],['カウンター','カウンター','柜台'],['味噌汁','みそしる','味噌汤'],['卵','たまご','鸡蛋'],['玉ねぎ','たまねぎ','洋葱']],
'free-sakana-06':[['魚屋','さかなや','鱼店'],['刺身','さしみ','刺身'],['まぐろ','まぐろ','金枪鱼'],['鮭','さけ','三文鱼'],['新鮮','しんせん','新鲜'],['氷','こおり','冰'],['商店街','しょうてんがい','商店街'],['おつり','おつり','找零']],
'free-supermarket-05':[['スーパー','スーパー','超市'],['お弁当','おべんとう','便当'],['半額','はんがく','半价'],['シール','シール','贴纸'],['鶏肉','とりにく','鸡肉'],['ウーロン茶','ウーロンちゃ','乌龙茶'],['冷たい','つめたい','冰凉的'],['おつり','おつり','找零']],
'free-konbini-04':[['コンビニ','コンビニ','便利店'],['おにぎり','おにぎり','饭团'],['鮭','さけ','鲑鱼'],['おでん','おでん','关东煮'],['大根','だいこん','萝卜'],['卵','たまご','鸡蛋'],['温める','あたためる','加热'],['おつり','おつり','找零']],
'free-tokyo-02':[['次','つぎ','下一站'],['出口','でぐち','出口'],['左側','ひだりがわ','左侧'],['新幹線','しんかんせん','新干线'],['乗り換え','のりかえ','换乘']]
};
function renderArticle(article){
 stopReadingQueue(true);activeArticle=article;
 const host=document.getElementById('readingArticle');if(!host)return;host.replaceChildren();
 const source=currentSource(),chapter=CHAPTERS.find(x=>x.key===activeSource);
 const READING_HERO={'free-osaka-01':['./images/covers/cover-osaka.svg','JR大阪駅・ホーム','车内广播・'],'free-tokyo-02':['./images/covers/cover-tokyo.svg','JR東京駅・山手線ホーム','车内广播・'],'free-yaoya-03':['./images/covers/cover-yaoya.svg','商店街の八百屋・朝','文化・美食・'],'free-konbini-04':['./images/covers/cover-konbini.svg','夜のコンビニ・おにぎりとおでん','文化・美食・'],'free-supermarket-05':['./images/covers/cover-supermarket.svg','夕方のスーパー・半額のお弁当','文化・美食・'],'free-sakana-06':['./images/covers/cover-sakana.svg','朝の魚屋・まぐろと鮭の刺身','文化・美食・'],'free-gyudon-07':['./images/covers/cover-gyudon.svg','昼の牛丼屋・牛丼と味噌汁','文化・美食・'],'free-chuka-08':['./images/covers/cover-chuka.svg','夜の中華料理屋・チャーハンと餃子','文化・美食・'],'free-curry-09':['./images/covers/cover-curry.svg','昼の洋食屋・カツカレーとサラダ','文化・美食・'],'free-sushi-10':['./images/covers/cover-sushi.svg','夕方の寿司屋・まぐろとえびの寿司','文化・美食・'],'free-ramen-11':['./images/covers/cover-ramen.svg','夜のラーメン屋・しょうゆラーメンと味玉','文化・美食・'],'free-izakaya-12':['./images/covers/cover-izakaya.svg','夜の居酒屋・焼き鳥と生ビール','文化・美食・'],'free-tokyo-13':['./images/covers/cover-asakusa.svg','朝の浅草・雷門と仲見世通り','旅行・街歩き・'],'free-osaka-14':['./images/covers/cover-dotonbori.svg','昼の道頓堀・川と橋とたこ焼き','旅行・街歩き・'],'free-kyoto-15':['./images/covers/cover-gion.svg','雨の祇園・五重塔と抹茶','旅行・街歩き・'],'free-nara-16':['./images/covers/cover-nara.svg','秋の奈良公園・鹿と紅葉','旅行・街歩き・'],'free-kobe-17':['./images/covers/cover-kobe.svg','夏の神戸の港・海と船','旅行・街歩き・'],'free-nagoya-18':['./images/covers/cover-nagoya.svg','冬の名古屋城・味噌うどんとお茶','旅行・街歩き・'],'free-ouchigohan-19':['./images/covers/cover-ouchigohan.svg','おうちごはん・豚足とカニと青菜','文化・美食・'],'free-densha-20':['./images/covers/cover-densha.svg','朝の駅・電車とホーム','旅行・街歩き・'],'free-hotel-21':['./images/covers/cover-hotel.svg','夕方のホテル・フロント','旅行・街歩き・'],'free-shiken-22':['./images/covers/cover-shiken.svg','朝の空港・飛行機と窓','旅行・街歩き・'],'free-kojo-23':['./images/covers/cover-kojo.svg','食品工場・パンのライン','仕事・日常・'],'free-asa-24':['./images/covers/cover-asa.svg','朝の部屋・起きる','日常・やさしい・'],'free-gohan-25':['./images/covers/cover-gohan.svg','台所・朝ご飯','日常・やさしい・'],'free-kaimono-26':['./images/covers/cover-kaimono.svg','スーパー・買い物','日常・やさしい・'],'free-yoru-27':['./images/covers/cover-yoru.svg','夜の部屋・寝る','日常・やさしい・'],'free-koen-28':['./images/covers/cover-koen.svg','公園・散歩','日常・やさしい・'],'free-konbini-29':['./images/covers/cover-konbini-easy.svg','夜のコンビニ・買い物','日常・やさしい・'],'free-ryori-30':['./images/covers/cover-ryori.svg','台所・料理','日常・やさしい・'],'free-densha-easy-31':['./images/covers/cover-densha-easy.svg','駅・電車','日常・やさしい・'],'free-ame-32':['./images/covers/cover-ame.svg','雨・傘','日常・やさしい・'],'free-tomodachi-33':['./images/covers/cover-tomodachi.svg','友達・お茶','日常・やさしい・'],'free-heya-34':['./images/covers/cover-heya.svg','部屋・掃除','日常・やさしい・'],'free-yasumi-35':['./images/covers/cover-yasumi.svg','休み・自転車','日常・やさしい・']};const hero=READING_HERO[article.id];const isTrain=!!hero;
 const eyebrow=document.createElement('p');eyebrow.className='reading-article-eyebrow';
 if(isTrain){
  const pill=document.createElement('span');pill.className='reading-level-pill';pill.textContent='N5';
  const sep=document.createElement('span');sep.textContent='/ 短文阅读';
  eyebrow.append(pill,sep);
 }else{eyebrow.textContent=(chapter?.label||'')+' · '+(article.number||article.id);}
 const title=document.createElement('h2');title.className='section reading-article-title';
 if(isTrain){
  const num=document.createElement('span');num.className='reading-title-num';num.textContent=article.number||'';
  const rest=document.createElement('span');rest.className='reading-title-rest';
  const parts=String(article.title||'').split('・');
  rest.textContent=parts[0]+(parts.length>1?'・':'');
  const line2=document.createElement('span');line2.className='reading-title-line2';line2.textContent=parts.slice(1).join('・');
  title.append(num,rest,line2);
 }else{title.textContent=article.title;}
 const controls=document.createElement('div');controls.id='readingDisplayControls';controls.className='reading-display-controls';
 const speed=document.createElement('div');speed.className='reading-speed-control';
 const label=document.createElement('span');label.className='reading-controls-label';label.textContent='播放速度';
 const normal=button('1.0x','reading-speed-button',()=>{slowRate=false;global.KotonohaAudio?.setRate(1);if(directAudio)directAudio.playbackRate=1;syncSpeed();});
 const slow=button('0.8x','reading-speed-button',()=>{slowRate=true;global.KotonohaAudio?.setRate(0.8);if(directAudio)directAudio.playbackRate=0.8;syncSpeed();});
 normal.dataset.rate='1';slow.dataset.rate='0.8';
 const speedGroup=document.createElement('span');speedGroup.className='reading-speed-group';speedGroup.append(normal,slow);
 const full=button('','reading-fullplay',()=>{if(readingQueue)stopReadingQueue(true);else startReadingQueue(0,'full');});
 full.innerHTML='<span class="reading-fullplay-icon">▶</span>';
 const fullText=document.createElement('span');fullText.className='reading-fullplay-text';
 const fullMain=document.createElement('b');fullMain.textContent='全文を聞く';
 const fullSub=document.createElement('small');fullSub.textContent='通读全文';
 fullText.append(fullMain,fullSub);full.append(fullText);
 speed.append(label,speedGroup,full);
 const autoRow=document.createElement('div');autoRow.className='reading-autonext-row';
 const autoLabel=document.createElement('span');autoLabel.className='reading-autonext-label';autoLabel.textContent='播完自动下一篇';
 const autoToggle=button('','reading-autonext-toggle',()=>{preferences.autoNext=!preferences.autoNext;savePreferences();syncAutoNext();});
 const syncAutoNext=()=>{autoToggle.textContent=preferences.autoNext?'开':'关';autoToggle.classList.toggle('is-on',!!preferences.autoNext);autoToggle.setAttribute('aria-pressed',String(!!preferences.autoNext));autoToggle.setAttribute('aria-label','播完自动下一篇 '+(preferences.autoNext?'开':'关'));};
 syncAutoNext();autoRow.append(autoLabel,autoToggle);
 const list=document.createElement('div');list.id='readingSentenceList';list.className='reading-sentence-list';
 host.append(eyebrow,title);
 if(isTrain){
  const banner=document.createElement('div');banner.className='reading-scene-banner';
  const img=document.createElement('img');img.className='koto-reading-hero';
  img.src=hero[0];img.alt='';img.decoding='async';try{img.fetchPriority='high';}catch(error){}
  const caption=document.createElement('span');caption.className='reading-banner-caption';
  caption.textContent=hero[1];
  const dur=document.createElement('span');dur.className='reading-banner-duration';
  dur.textContent=hero[2]+(article.sentences?.length||0)+'句';
  banner.append(img,caption,dur);host.append(banner);
 }else{
  const intro=document.createElement('p');intro.className='sub reading-article-intro';intro.textContent=article.scene||source.subtitle||'';
  host.append(intro);
  const sceneBanner=renderSceneBanner(article);if(sceneBanner)host.append(sceneBanner);
 }
 host.append(controls,speed);if(nextPlaylistArticle())host.append(autoRow);const resumeRow=document.createElement('div');resumeRow.id='readingResumeRow';resumeRow.className='reading-resume-row';resumeRow.hidden=true;host.append(resumeRow);host.append(list);syncResumeRow();renderControls();renderSentences(article);preloadDirect((article.sentences||[]).map(x=>x.audioId).filter(Boolean));
 const vocab=READING_VOCAB[article.id];
 if(vocab){
  const sec=document.createElement('section');sec.className='reading-vocab';
  const h=document.createElement('h3');h.className='reading-vocab-title';h.textContent='本课词汇';
  const row=document.createElement('div');row.className='reading-vocab-row';
  vocab.forEach(([word,kana,zh],i)=>{
   const chip=button('','reading-vocab-chip reading-vocab-chip--'+(i%3),()=>{afterShadowMicRelease(()=>global.KotonohaAudio?.playText(word));});
   const k=document.createElement('small');k.textContent=kana;
   const w=document.createElement('b');w.textContent=word;
   const z=document.createElement('span');z.textContent=zh;
   chip.append(k,w,z);row.append(chip);
  });
  sec.append(h,row);host.append(sec);
  const footer=document.createElement('p');footer.className='reading-footer';footer.textContent='— ゆっくり、確実に。 —';
  host.append(footer);
 }
 if(article.vocabulary?.length||article.grammar?.length){
  const notes=document.createElement('section');notes.className='reading-study-notes';
  const h=document.createElement('h3');h.textContent='重点词汇与句型';notes.append(h);
  if(article.vocabulary?.length){const vh=document.createElement('h4');vh.textContent='重点词汇｜东京音声调';const vg=document.createElement('div');vg.className='reading-vocab-grid';article.vocabulary.forEach(w=>{const c=document.createElement('article');c.className='reading-vocab-card';const t=document.createElement('strong');t.textContent=w.jp+' '+w.accent;const k=document.createElement('span');k.textContent=w.kana;const z=document.createElement('p');z.textContent=w.zh;c.append(t,k,z);vg.append(c);});notes.append(vh,vg);}
  if(article.grammar?.length){const gh=document.createElement('h4');gh.textContent='句型解析';const gl=document.createElement('div');gl.className='reading-grammar-list';article.grammar.forEach(g=>{const c=document.createElement('article');c.className='reading-grammar-card';const pp=document.createElement('strong');pp.textContent=g.pattern;const e=document.createElement('p');e.textContent=g.explanation;const x=document.createElement('p');x.className='reading-grammar-example';x.textContent=g.example+'｜'+g.translation;c.append(pp,e,x);gl.append(c);});notes.append(gh,gl);}
  host.append(notes);
 }
 syncSpeed();
}
function syncSpeed(){document.querySelectorAll('.reading-speed-button').forEach(b=>b.classList.toggle('active',Number(b.dataset.rate)===(slowRate?0.8:1)));}
function openArticle(id){const article=currentArticles().find(item=>item.id===id);if(!article)return;renderArticle(article);global.go('readingDetail');}
loadDirectManifest();global.openReadingArticle=openArticle;global.stopReadingQueue=stopReadingQueue;global.startReadingQueueAt=function(index){startReadingQueue(Math.max(0,Number(index)||0),'full');};global.getReadingMemory=loadMemory;
global.openReadingSource=function(key){if(!CHAPTERS.some(ch=>ch.key===key))return;activeSource=key;activeArticle=null;global.go('shortReading');renderList();};
loadPreferences();renderList();
})(window);
