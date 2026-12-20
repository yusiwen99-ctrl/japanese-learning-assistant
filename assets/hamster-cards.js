(function(global){'use strict';
/* 仓鼠日语・今日の一句 (Quinn 2026-12-20 批准)
   首页学習ツール入口 -> 全屏卡片墙, 12 句生活状态句, 仓鼠演动作.
   一张卡一句: 图/日语大字/假名/中文/播放/乐高拆解(谓语合并, 话题助词).
   音频 edge-tts Nanami .mp3.b64 入库. 打开时预载解码为 blob, 点击手势内同步直通播放
   (照短文播法; 点击后才 fetch 再 play 会脱离 iOS 手势被静默拒绝, Quinn 真机无声根因). */
const CARDS=[
 {jp:'眠い',kana:'ねむい',zh:'困了',img:'hamster-01',audio:'hamster01',file:'01-nemui',blocks:[['眠い','谓语','predicate']]},
 {jp:'疲れた',kana:'つかれた',zh:'累了',img:'hamster-02',audio:'hamster02',file:'02-tsukareta',blocks:[['疲れた','谓语','predicate']]},
 {jp:'お腹が空いた',kana:'おなかがすいた',zh:'肚子饿了',img:'hamster-03',audio:'hamster03',file:'03-onaka',blocks:[['お腹','主语','topic'],['が','助词','particle'],['空いた','谓语','predicate']]},
 {jp:'家にいたい',kana:'いえにいたい',zh:'想待在家',img:'hamster-04',audio:'hamster04',file:'04-ie',blocks:[['家','地点','place'],['に','助词','particle'],['いたい','谓语','predicate']]},
 {jp:'喉が渇いた',kana:'のどがかわいた',zh:'口渴了',img:'hamster-05',audio:'hamster05',file:'05-nodo',blocks:[['喉','主语','topic'],['が','助词','particle'],['渇いた','谓语','predicate']]},
 {jp:'暑い',kana:'あつい',zh:'好热',img:'hamster-06',audio:'hamster06',file:'06-atsui',blocks:[['暑い','谓语','predicate']]},
 {jp:'寒い',kana:'さむい',zh:'好冷',img:'hamster-07',audio:'hamster07',file:'07-samui',blocks:[['寒い','谓语','predicate']]},
 {jp:'忙しい',kana:'いそがしい',zh:'好忙',img:'hamster-08',audio:'hamster08',file:'08-isogashii',blocks:[['忙しい','谓语','predicate']]},
 {jp:'暇だ',kana:'ひまだ',zh:'好闲',img:'hamster-09',audio:'hamster09',file:'09-hima',blocks:[['暇だ','谓语','predicate']]},
 {jp:'嬉しい',kana:'うれしい',zh:'好开心',img:'hamster-10',audio:'hamster10',file:'10-ureshii',blocks:[['嬉しい','谓语','predicate']]},
 {jp:'悲しい',kana:'かなしい',zh:'好难过',img:'hamster-11',audio:'hamster11',file:'11-kanashii',blocks:[['悲しい','谓语','predicate']]},
 {jp:'もう寝たい',kana:'もうねたい',zh:'想睡觉了',img:'hamster-12',audio:'hamster12',file:'12-mou-netai',blocks:[['もう','副词','adverb'],['寝たい','谓语','predicate']]}
];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let overlay=null,current=0;
const LAST_KEY='kotonoha.hamster.last.v1';
function randomIndex(exclude){
  let i=exclude;
  while(i===exclude)i=Math.floor(Math.random()*CARDS.length);
  return i;
}
function openingIndex(){
  let last=-1;
  try{last=Number(localStorage.getItem(LAST_KEY));}catch(_){}
  const i=randomIndex(Number.isInteger(last)&&last>=0&&last<CARDS.length?last:-1);
  try{localStorage.setItem(LAST_KEY,String(i));}catch(_){}
  return i;
}
/* 直通播放器: 预载 .mp3.b64 解码 blob, 点击时同步 play (iOS 手势内) */
const blobUrls=new Map(),blobLoading=new Map();
let directAudio=null;
function preloadAudio(){
  CARDS.forEach(card=>{
    if(blobUrls.has(card.file)||blobLoading.has(card.file))return;
    const task=fetch('./audio/hamster/'+card.file+'.mp3.b64?v=20261220-hamster-2',{cache:'force-cache'})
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
  const blocks=card.blocks.map(b=>'<span class="ham-block ham-block--'+b[2]+'"><b>'+esc(b[0])+'</b><small>'+esc(b[1])+'</small></span>').join('<span class="ham-arrow">→</span>');
  return '<article class="ham-slide"><div class="ham-card">'
    +'<img class="ham-img" src="./images/hamster/'+card.img+'.svg?v=20261220-hamster-1" alt="'+esc(card.zh)+'" loading="'+(i===0?'eager':'lazy')+'" decoding="async" data-ham-play="'+i+'">'
    +'<p class="ham-jp">'+esc(card.jp)+'</p>'
    +'<p class="ham-kana">'+esc(card.kana)+'</p>'
    +'<p class="ham-zh">'+esc(card.zh)+'</p>'
    +'<button type="button" class="ham-play" data-ham-play="'+i+'" aria-label="听发音">听发音</button>'
    +'<div class="ham-lego">'+blocks+'</div>'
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
    +'<p class="ham-hint">左右滑翻卡，点图或按钮听发音 🐹</p>'
    +'<div id="ham-track">'+CARDS.map(cardHtml).join('')+'</div>'
    +'<div class="ham-nav"><span id="ham-progress">1 / '+CARDS.length+'</span><button type="button" id="ham-random">随机换一张</button></div>'
    +'</div>';
  document.body.append(overlay);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  overlay.querySelector('#ham-close').addEventListener('click',close);
  overlay.querySelector('#ham-random').addEventListener('click',()=>goTo(randomIndex(current),true));
  overlay.querySelectorAll('[data-ham-play]').forEach(el=>el.addEventListener('click',()=>play(Number(el.dataset.hamPlay))));
  const track=overlay.querySelector('#ham-track');
  let ticking=false;
  track.addEventListener('scroll',()=>{
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      ticking=false;
      const i=Math.round(track.scrollLeft/Math.max(1,track.clientWidth));
      if(i!==current){current=Math.max(0,Math.min(CARDS.length-1,i));updateProgress();}
    });
  },{passive:true});
  return overlay;
}
function close(){if(overlay)overlay.hidden=true;if(directAudio)directAudio.pause();try{global.KotonohaAudio?.stop();}catch(_){}}
function open(){
  ensureOverlay();overlay.hidden=false;preloadAudio();
  requestAnimationFrame(()=>goTo(openingIndex()));
}
document.addEventListener('click',e=>{
  const row=e.target.closest?.('[data-koto-open="tool-hamster"]');
  if(row){e.preventDefault();open();}
});
global.KotonohaHamster=Object.freeze({open,cards:CARDS});
})(window);
