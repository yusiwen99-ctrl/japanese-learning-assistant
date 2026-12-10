(function(global){
'use strict';
const state={context:null,enabled:true};
function getContext(){if(state.context)return state.context;const Constructor=global.AudioContext||global.webkitAudioContext;if(!Constructor)return null;try{state.context=new Constructor();}catch(error){return null;}return state.context;}
function activate(){const ctx=getContext();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});}
function playTone(ctx,frequency,start,duration,volume,wave,endFrequency){const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type=wave||'sine';oscillator.frequency.setValueAtTime(frequency,start);if(endFrequency)oscillator.frequency.exponentialRampToValueAtTime(endFrequency,start+duration);gain.gain.setValueAtTime(0.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+0.012);gain.gain.exponentialRampToValueAtTime(0.0001,start+duration);oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start(start);oscillator.stop(start+duration+0.02);}
function playAnswer(correct){if(!state.enabled)return false;const ctx=getContext();if(!ctx)return false;if(ctx.state!=='running'){ctx.resume().then(()=>playAnswer(correct)).catch(()=>{});return true;}const start=ctx.currentTime+0.015;if(correct){playTone(ctx,659.25,start,0.16,0.042,'sine');playTone(ctx,880,start+0.105,0.2,0.036,'sine');playTone(ctx,1318.51,start+0.17,0.17,0.018,'triangle');}else{playTone(ctx,293.66,start,0.24,0.022,'sine',246.94);}return true;}
document.addEventListener('pointerdown',activate,{passive:true});document.addEventListener('touchend',activate,{passive:true});document.addEventListener('keydown',activate);
global.KotonohaSfx=Object.freeze({playAnswer,setEnabled(value){state.enabled=value!==false;},activate});
})(window);
