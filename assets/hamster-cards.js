(function(global){'use strict';
/* 仓鼠日语・今日の一句 (Quinn 2026-12-20 批准)
   首页学習ツール入口 -> 全屏卡片墙, 12 句生活状态句, 仓鼠演动作.
   一张卡一句: 图/日语大字/假名/中文/听发音+跟读(Quinn 2026-12-21 去乐高, 短句重复占地方;
   跟读念对夸奖音后自动下一张).
   音频 edge-tts Nanami .mp3.b64 入库. 打开时预载解码为 blob, 点击手势内同步直通播放
   (照短文播法; 点击后才 fetch 再 play 会脱离 iOS 手势被静默拒绝, Quinn 真机无声根因). */
const CARDS=[
 {jp:'眠い',kana:'ねむい',zh:'困了',img:'hamster-01',audio:'hamster01',file:'01-nemui'},
 {jp:'疲れた',kana:'つかれた',zh:'累了',img:'hamster-02',audio:'hamster02',file:'02-tsukareta'},
 {jp:'お腹が空いた',kana:'おなかがすいた',zh:'肚子饿了',img:'hamster-03',audio:'hamster03',file:'03-onaka'},
 {jp:'家にいたい',kana:'いえにいたい',zh:'想待在家',img:'hamster-04',audio:'hamster04',file:'04-ie'},
 {jp:'喉が渇いた',kana:'のどがかわいた',zh:'口渴了',img:'hamster-05',audio:'hamster05',file:'05-nodo'},
 {jp:'暑い',kana:'あつい',zh:'好热',img:'hamster-06',audio:'hamster06',file:'06-atsui'},
 {jp:'寒い',kana:'さむい',zh:'好冷',img:'hamster-07',audio:'hamster07',file:'07-samui'},
 {jp:'忙しい',kana:'いそがしい',zh:'好忙',img:'hamster-08',audio:'hamster08',file:'08-isogashii'},
 {jp:'暇だ',kana:'ひまだ',zh:'好闲',img:'hamster-09',audio:'hamster09',file:'09-hima'},
 {jp:'嬉しい',kana:'うれしい',zh:'好开心',img:'hamster-10',audio:'hamster10',file:'10-ureshii'},
 {jp:'悲しい',kana:'かなしい',zh:'好难过',img:'hamster-11',audio:'hamster11',file:'11-kanashii'},
 {jp:'もう寝たい',kana:'もうねたい',zh:'想睡觉了',img:'hamster-12',audio:'hamster12',file:'12-mou-netai'}
];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let overlay=null,current=0;
const LAST_KEY='kotonoha.hamster.last.v1';
function randomIndex(exclude){
  let i=exclude;
  while(i===exclude)i=Math.floor(Math.random()*CARDS.length);
  return i;
}
/* 直通播放器: 预载 .mp3.b64 解码 blob, 点击时同步 play (iOS 手势内) */
const blobUrls=new Map(),blobLoading=new Map();
let directAudio=null;
function preloadAudio(){
  CARDS.forEach(card=>{
    if(blobUrls.has(card.file)||blobLoading.has(card.file))return;
    const task=fetch('./audio/hamster/'+card.file+'.mp3.b64?v=20261220-hamster-3',{cache:'force-cache'})
      .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text();})
      .then(text=>{
        const bin=atob(text.trim());const bytes=new Uint8Array(bin.length);
        for(let k=0;k<bin.length;k++)bytes[k]=bin.charCodeAt(k);
        blobUrls.set(card.file,URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})));
      }).catch(()=>{}).finally(()=>blobLoading.delete(card.file));
    blobLoading.set(card.file,task);
  });
}
function cardHtml(card,i){
  return '<article class="ham-slide"><div class="ham-card">'
    +'<img class="ham-img" src="./images/hamster/'+card.img+'.svg?v=20261220-hamster-1" alt="'+esc(card.zh)+'" loading="'+(i===0?'eager':'lazy')+'" decoding="async" data-ham-play="'+i+'">'
    +'<p class="ham-jp">'+esc(card.jp)+'</p>'
    +'<p class="ham-kana">'+esc(card.kana)+'</p>'
    +'<p class="ham-zh">'+esc(card.zh)+'</p>'
    +'<div class="ham-actions"><button type="button" class="ham-btn" data-ham-play="'+i+'" aria-label="听发音">听发音</button>'
    +'<button type="button" class="ham-btn ham-btn--shadow" data-ham-shadow="'+i+'" aria-label="跟读">跟读</button></div>'
    +'<p class="ham-status" data-ham-status="'+i+'" aria-live="polite"></p>'
    +'</div></article>';
}
function play(i){
  const card=CARDS[i];if(!card)return;
  try{global.KotonohaAudio?.stop();}catch(_){}
  if(!directAudio)directAudio=new Audio();
  const url=blobUrls.get(card.file);
  if(url){ /* blob 已预载: 手势内同步播放 */
    directAudio.pause();directAudio.src=url;directAudio.currentTime=0;
    const p=directAudio.play();if(p&&p.catch)p.catch(()=>{});
    return;
  }
  /* 极少数没预载完: 先启动 fetch, 好了再播 (下次点击必有 blob) */
  preloadAudio();
  const task=blobLoading.get(card.file);
  if(task)task.then(()=>{const u=blobUrls.get(card.file);if(u){directAudio.src=u;const p=directAudio.play();if(p&&p.catch)p.catch(()=>{});}});
}

/* 跟读: 与助词跟读 shadowText 同套 (ja-JP, 5候选归一化比对, 读对夸奖音).
   念对短暂停顿自动下一张 (第12张回第一张); 念错留本张重试.
   切卡/关页/切后台自动释放麦克风灭灯. */
let shadowRec=null,shadowBtn=null,shadowTimer=null,shadowToken=0;
const shadowNorm=v=>String(v||'').replace(/[\s。、！？!?・「」『』]/g,'');
function setStatus(i,msg){const el=overlay?.querySelector('[data-ham-status="'+i+'"]');if(el)el.textContent=msg;}
function resetShadowBtn(){if(shadowBtn){shadowBtn.disabled=false;shadowBtn.textContent='再跟读一次';shadowBtn.setAttribute('aria-pressed','false');}shadowBtn=null;}
function stopShadow(){
  shadowToken++;
  if(shadowTimer){clearTimeout(shadowTimer);shadowTimer=null;}
  const rec=shadowRec;shadowRec=null;
  if(rec){try{rec.abort();}catch(_){try{rec.stop();}catch(__){}}}
  resetShadowBtn();
}
global.__kotoStopHamsterMic=stopShadow;
function shadow(i){
  const card=CARDS[i];if(!card)return;
  const Recognition=global.SpeechRecognition||global.webkitSpeechRecognition;
  if(!Recognition){setStatus(i,'这台设备不支持语音识别，先点听发音，再自己读一遍。');return;}
  stopShadow();
  if(directAudio)directAudio.pause();
  try{global.KotonohaAudio?.stop();}catch(_){}
  try{global.KotonohaSfx?.stopPraise?.();}catch(_){}
  const token=++shadowToken;
  const btn=overlay.querySelector('[data-ham-shadow="'+i+'"]');
  const rec=new Recognition();shadowRec=rec;shadowBtn=btn;
  rec.lang='ja-JP';rec.interimResults=false;rec.continuous=false;rec.maxAlternatives=5;
  if(btn){btn.disabled=true;btn.textContent='● 正在听…';btn.setAttribute('aria-pressed','true');}
  setStatus(i,'请读这句：'+card.jp);
  let done=false;
  rec.onresult=e=>{
    if(shadowRec!==rec||token!==shadowToken||done)return;
    const alts=Array.from(e.results?.[0]||[]).map(x=>x.transcript).filter(Boolean);
    const ok=global.KotonohaSpeechMatch?global.KotonohaSpeechMatch.matches(alts,[card.jp,card.kana])
      :alts.some(a=>{const n=shadowNorm(a);return [shadowNorm(card.jp),shadowNorm(card.kana)].some(g=>n===g||n.includes(g));});
    if(ok){
      done=true;
      const last=i===CARDS.length-1;
      setStatus(i,(alts[0]?'听到：'+alts[0]+'　':'')+'读对了。'+(last?'一圈完成，回第一张。':''));
      try{global.KotonohaSfx?.playPraise?.();}catch(_){}
      shadowTimer=setTimeout(()=>{
        shadowTimer=null;
        if(token!==shadowToken||!overlay||overlay.hidden||current!==i)return;
        goTo(last?0:i+1,true);
      },1600);
    }else{
      setStatus(i,(alts[0]?'听到：'+alts[0]+'　':'')+'再对照原句读一次。');
      try{global.KotonohaSfx?.playAnswer?.(false);}catch(_){}
    }
  };
  rec.onerror=e=>{
    if(shadowRec!==rec||token!==shadowToken)return;
    const msgs={'not-allowed':'麦克风权限未开启，允许后再点跟读。','no-speech':'没听清，再点跟读试一次。','audio-capture':'没有检测到麦克风。','network':'语音识别网络连接失败，检查网络后再试。','language-not-supported':'这台设备不支持日语语音识别。'};
    setStatus(i,msgs[e.error]||'没听清，再点跟读试一次。');
  };
  rec.onend=()=>{if(shadowRec===rec)shadowRec=null;if(shadowBtn===btn)resetShadowBtn();};
  try{rec.start();}catch(_){shadowRec=null;resetShadowBtn();setStatus(i,'录音没启动，再点一次。');}
}
function goTo(i,smooth){
  const track=overlay.querySelector('#ham-track');if(!track)return;
  current=Math.max(0,Math.min(CARDS.length-1,i));
  track.scrollTo({left:current*track.clientWidth,behavior:smooth?'smooth':'auto'});
  try{localStorage.setItem(LAST_KEY,String(current));}catch(_){}
  updateProgress();
}
function updateProgress(){
  const el=overlay.querySelector('#ham-progress');if(el)el.textContent=(current+1)+' / '+CARDS.length;
}
function ensureOverlay(){
  if(overlay)return overlay;
  overlay=document.createElement('div');overlay.id='koto-hamster-overlay';overlay.hidden=true;
  overlay.innerHTML='<div class="ham-box"><div class="ham-head"><h2>仓鼠日语</h2><button type="button" id="ham-close">关闭</button></div>'
    +'<p class="ham-hint">左右滑翻卡，点图听发音，点跟读念对自动下一张 🐹</p>'
    +'<div id="ham-track">'+CARDS.map(cardHtml).join('')+'</div>'
    +'<div class="ham-nav"><span id="ham-progress">1 / '+CARDS.length+'</span><button type="button" id="ham-random">随机换一张</button></div>'
    +'</div>';
  document.body.append(overlay);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  overlay.querySelector('#ham-close').addEventListener('click',close);
  overlay.querySelector('#ham-random').addEventListener('click',()=>{stopShadow();goTo(randomIndex(current),true);});
  overlay.querySelectorAll('[data-ham-play]').forEach(el=>el.addEventListener('click',()=>play(Number(el.dataset.hamPlay))));
  overlay.querySelectorAll('[data-ham-shadow]').forEach(el=>el.addEventListener('click',()=>shadow(Number(el.dataset.hamShadow))));
  const track=overlay.querySelector('#ham-track');
  let ticking=false;
  track.addEventListener('scroll',()=>{
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      ticking=false;
      const i=Math.round(track.scrollLeft/Math.max(1,track.clientWidth));
      if(i!==current){current=Math.max(0,Math.min(CARDS.length-1,i));updateProgress();if(!shadowTimer)stopShadow();}
    });
  },{passive:true});
  return overlay;
}
function close(){stopShadow();if(overlay)overlay.hidden=true;if(directAudio)directAudio.pause();try{global.KotonohaAudio?.stop();}catch(_){}}
function open(){
  ensureOverlay();overlay.hidden=false;preloadAudio();
  requestAnimationFrame(()=>goTo(0)); /* 打开固定第一张, 随机按钮负责换 (Quinn) */
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopShadow();});
global.addEventListener('pagehide',stopShadow);
document.addEventListener('click',e=>{
  const row=e.target.closest?.('[data-koto-open="tool-hamster"]');
  if(row){e.preventDefault();open();}
});
global.KotonohaHamster=Object.freeze({open,cards:CARDS});
})(window);
