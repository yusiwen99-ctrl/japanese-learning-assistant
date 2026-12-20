(function(global){
'use strict';
/* 提示音 + 女生夸奖音 (Quinn 2026-12-21 优化)
   夸奖音旧版是 iOS 系统 TTS 现场合成, 仓鼠跟读处只听到提示音、女生声弱或被丢.
   新版: edge-tts Nanami 女声预生成 6 句轮换, loudnorm, .mp3.b64 入库,
   预载解码 blob 直通播放 (照短文播法), 识别回调里也能播.
   全站跟读答对统一走 playPraise: 听力三练/助词/课程乐高/仓鼠/词卡/情景对话.
   点击提示音 playTap 与答错低音 playAnswer(false) 保持不变. */
const PRAISE=[
 {phrase:'すごい！',file:'01-sugoi',volume:0.80},
 {phrase:'やったね！',file:'02-yattane',volume:0.76},
 {phrase:'その調子！',file:'03-sonochoushi',volume:0.80},
 {phrase:'バッチリだよ！',file:'04-batchiri',volume:0.78},
 {phrase:'さすがだね！',file:'05-sasuga',volume:0.78},
 {phrase:'かわいい発音！',file:'06-kawaii',volume:0.78}
];
const PRAISE_VERSION='20261221-praise-3';
const state={context:null,enabled:true,praiseTimer:null,praiseGeneration:0,lastPhrase:'',praiseAudio:null,praiseUnlocked:false};
const praiseBlobs=new Map(),praiseLoading=new Map();
function getContext(){if(state.context)return state.context;const Constructor=global.AudioContext||global.webkitAudioContext;if(!Constructor)return null;try{state.context=new Constructor();}catch(error){return null;}return state.context;}
function preloadPraise(){
 PRAISE.forEach(item=>{
  if(praiseBlobs.has(item.file)||praiseLoading.has(item.file))return;
  const task=fetch('./audio/praise/'+item.file+'.mp3.b64?v='+PRAISE_VERSION,{cache:'force-cache'})
   .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text();})
   .then(text=>{
    const bin=atob(text.trim());const bytes=new Uint8Array(bin.length);
    for(let k=0;k<bin.length;k++)bytes[k]=bin.charCodeAt(k);
    praiseBlobs.set(item.file,URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})));
   }).catch(()=>{}).finally(()=>praiseLoading.delete(item.file));
  praiseLoading.set(item.file,task);
 });
}
function getPraiseAudio(){if(!state.praiseAudio){state.praiseAudio=new Audio();state.praiseAudio.preload='auto';}return state.praiseAudio;}
function activate(){
 const ctx=getContext();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});
 preloadPraise();
 if(!state.praiseUnlocked){
  const url=praiseBlobs.get(PRAISE[0].file);
  if(url){
   state.praiseUnlocked=true;
   const audio=getPraiseAudio();
   try{audio.muted=true;audio.src=url;const p=audio.play();const reset=()=>{audio.pause();audio.currentTime=0;audio.muted=false;};if(p&&p.then)p.then(reset).catch(()=>{audio.muted=false;});else reset();}catch(error){state.praiseUnlocked=false;}
  }
 }
}
function playTone(ctx,frequency,start,duration,volume,wave,endFrequency){const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type=wave||'sine';oscillator.frequency.setValueAtTime(frequency,start);if(endFrequency)oscillator.frequency.exponentialRampToValueAtTime(endFrequency,start+duration);gain.gain.setValueAtTime(0.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+0.012);gain.gain.exponentialRampToValueAtTime(0.0001,start+duration);oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start(start);oscillator.stop(start+duration+0.02);}
function playAnswer(correct){if(!state.enabled)return false;const ctx=getContext();if(!ctx)return false;if(ctx.state!=='running'){ctx.resume().then(()=>playAnswer(correct)).catch(()=>{});return true;}const start=ctx.currentTime+0.015;if(correct){playTone(ctx,659.25,start,0.16,0.042,'sine');playTone(ctx,880,start+0.105,0.2,0.036,'sine');playTone(ctx,1318.51,start+0.17,0.17,0.018,'triangle');}else{playTone(ctx,293.66,start,0.24,0.022,'sine',246.94);}return true;}
document.addEventListener('pointerdown',activate,{passive:true});document.addEventListener('touchend',activate,{passive:true});document.addEventListener('keydown',activate);
if(global.requestIdleCallback)global.requestIdleCallback(()=>preloadPraise(),{timeout:3000});else setTimeout(preloadPraise,1200);
function playTap(){if(!state.enabled)return false;const ctx=getContext();if(!ctx)return false;if(ctx.state!=='running'){ctx.resume().then(()=>playTap()).catch(()=>{});return true;}playTone(ctx,1046.5,ctx.currentTime+0.01,0.09,0.02,'sine');return true;}
function stopPraise(){
 state.praiseGeneration++;
 if(state.praiseTimer){clearTimeout(state.praiseTimer);state.praiseTimer=null;}
 if(state.praiseAudio){try{state.praiseAudio.pause();}catch(error){}}
 if(global.speechSynthesis){try{global.speechSynthesis.cancel();}catch(error){}}
}
function pickPraise(phrase){
 if(phrase){const found=PRAISE.find(item=>item.phrase===phrase);if(found)return found;}
 let item=PRAISE[Math.floor(Math.random()*PRAISE.length)];
 if(item.phrase===state.lastPhrase)item=PRAISE[(PRAISE.indexOf(item)+1)%PRAISE.length];
 return item;
}
function speakPraiseFallback(phrase,generation){
 return new Promise(resolve=>{
  if(generation!==state.praiseGeneration||!global.speechSynthesis||typeof global.SpeechSynthesisUtterance!=='function'){resolve();return;}
  try{
   const utterance=new global.SpeechSynthesisUtterance(phrase);
   utterance.lang='ja-JP';utterance.pitch=1.25;utterance.rate=1.05;utterance.volume=1;
   const voices=global.speechSynthesis.getVoices?global.speechSynthesis.getVoices():[];
   const japanese=voices.filter(v=>/^ja[-_]/i.test(v.lang||''));
   const female=japanese.find(v=>/kyoko|o-ren|oren|female|woman/i.test(v.name||''));
   if(female||japanese[0])utterance.voice=female||japanese[0];
   let settled=false;const finish=()=>{if(!settled){settled=true;resolve();}};
   utterance.onend=finish;utterance.onerror=finish;
   global.speechSynthesis.cancel();global.speechSynthesis.speak(utterance);
   setTimeout(finish,3000);
  }catch(error){resolve();}
 });
}
function playPraisePhrase(phrase,options){
 if(!state.enabled)return Promise.resolve(false);
 const opts=options||{};
 if(opts.tone!==false)playAnswer(true);
 stopPraise();
 const generation=state.praiseGeneration;
 const item=pickPraise(phrase);
 state.lastPhrase=item.phrase;
 preloadPraise();
 return new Promise(resolve=>{
  let settled=false;const finish=value=>{if(!settled){settled=true;resolve(value);}};
  const playBlob=()=>{
   if(generation!==state.praiseGeneration){finish(false);return;}
   const url=praiseBlobs.get(item.file);
   if(!url){
    const task=praiseLoading.get(item.file);
    if(task){task.then(()=>{if(generation===state.praiseGeneration&&praiseBlobs.has(item.file))playBlob();else speakPraiseFallback(item.phrase,generation).then(()=>finish(true));});return;}
    speakPraiseFallback(item.phrase,generation).then(()=>finish(true));return;
   }
   const audio=getPraiseAudio();
   try{
    audio.pause();audio.muted=false;audio.volume=item.volume||0.8;audio.src=url;audio.currentTime=0;
    audio.onended=()=>finish(true);
    const p=audio.play();
    if(p&&p.catch)p.catch(()=>speakPraiseFallback(item.phrase,generation).then(()=>finish(true)));
    setTimeout(()=>finish(true),3500);
   }catch(error){speakPraiseFallback(item.phrase,generation).then(()=>finish(true));}
  };
  state.praiseTimer=setTimeout(()=>{state.praiseTimer=null;playBlob();},opts.tone===false?220:300);
 });
}
function playPraise(){return playPraisePhrase('');}
global.KotonohaSfx=Object.freeze({playAnswer,playTap,playPraise,playPraisePhrase,stopPraise,preloadPraise,praisePhrases:PRAISE.map(item=>item.phrase),setEnabled(value){state.enabled=value!==false;},activate});
})(window);
