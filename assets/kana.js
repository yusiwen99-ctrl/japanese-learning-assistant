(function(global){'use strict';
 const groups=[{"title":"清音","items":[["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"],["か","ka"],["き","ki"],["く","ku"],["け","ke"],["こ","ko"],["さ","sa"],["し","shi"],["す","su"],["せ","se"],["そ","so"],["た","ta"],["ち","chi"],["つ","tsu"],["て","te"],["と","to"],["な","na"],["に","ni"],["ぬ","nu"],["ね","ne"],["の","no"],["は","ha"],["ひ","hi"],["ふ","fu"],["へ","he"],["ほ","ho"],["ま","ma"],["み","mi"],["む","mu"],["め","me"],["も","mo"],["や","ya"],["ゆ","yu"],["よ","yo"],["ら","ra"],["り","ri"],["る","ru"],["れ","re"],["ろ","ro"],["わ","wa"],["を","wo"],["ん","n"]]},{"title":"濁音","items":[["が","ga"],["ぎ","gi"],["ぐ","gu"],["げ","ge"],["ご","go"],["ざ","za"],["じ","ji"],["ず","zu"],["ぜ","ze"],["ぞ","zo"],["だ","da"],["ぢ","di"],["づ","du"],["で","de"],["ど","do"],["ば","ba"],["び","bi"],["ぶ","bu"],["べ","be"],["ぼ","bo"]]},{"title":"半濁音","items":[["ぱ","pa"],["ぴ","pi"],["ぷ","pu"],["ぺ","pe"],["ぽ","po"]]},{"title":"拗音","items":[["きゃ","kya"],["きゅ","kyu"],["きょ","kyo"],["しゃ","sha"],["しゅ","shu"],["しょ","sho"],["ちゃ","cha"],["ちゅ","chu"],["ちょ","cho"],["にゃ","nya"],["にゅ","nyu"],["にょ","nyo"],["ひゃ","hya"],["ひゅ","hyu"],["ひょ","hyo"],["みゃ","mya"],["みゅ","myu"],["みょ","myo"],["りゃ","rya"],["りゅ","ryu"],["りょ","ryo"],["ぎゃ","gya"],["ぎゅ","gyu"],["ぎょ","gyo"],["じゃ","ja"],["じゅ","ju"],["じょ","jo"],["びゃ","bya"],["びゅ","byu"],["びょ","byo"],["ぴゃ","pya"],["ぴゅ","pyu"],["ぴょ","pyo"]]}];
 let kanaPageObserver=null;
 function syncKanaPageState(){
  const page=document.getElementById('kana');
  if(!page||!document.body)return;
  const isKanaPage=!page.classList.contains('hide');
  document.body.classList.toggle('is-kana-page',isKanaPage);
  document.documentElement.classList.toggle('is-kana-page',isKanaPage);
  if(!kanaPageObserver&&typeof global.MutationObserver==='function'){
   kanaPageObserver=new global.MutationObserver(syncKanaPageState);
   kanaPageObserver.observe(page,{attributes:true,attributeFilter:['class']});
  }
 }
 function render(){
  syncKanaPageState();
  const host=document.getElementById('kanaArea');if(!host)return;
  if(global.KotonohaAudio&&typeof global.KotonohaAudio.preloadKana==='function')global.KotonohaAudio.preloadKana();
  host.innerHTML='';
  groups.forEach(group=>{
   const card=document.createElement('div');card.className='card kana-card';
   const heading=document.createElement('h3');heading.textContent=group.title;card.append(heading);
   const grid=document.createElement('div');grid.className='kana-grid'+(group.title==='拗音'?' kana-grid--yoon':'');
   group.items.forEach(([kana,romaji])=>{
    const cardButton=document.createElement('div');cardButton.className='kana-cell';
    cardButton.setAttribute('role','button');cardButton.setAttribute('tabindex','-1');
    cardButton.setAttribute('aria-pressed','false');
    const main=document.createElement('b');main.className='kana-main';const katakana=Array.from(kana).map(ch=>String.fromCharCode(ch.charCodeAt(0)+0x60)).join('');main.textContent=kana;
    const sub=document.createElement('small');sub.className='kana-meta';sub.textContent=katakana+' · '+romaji;
    cardButton.setAttribute('aria-label',kana+'、'+katakana+'、'+romaji+'，播放发音');
    const speaker=document.createElementNS('http://www.w3.org/2000/svg','svg');speaker.setAttribute('viewBox','0 0 24 24');speaker.setAttribute('aria-hidden','true');speaker.classList.add('speaker-icon','kana-audio-icon');const shape=document.createElementNS('http://www.w3.org/2000/svg','path');shape.setAttribute('d','M4 10v4h4l5 4V6l-5 4H4z');const waves=document.createElementNS('http://www.w3.org/2000/svg','path');waves.setAttribute('d','M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12');speaker.append(shape,waves);
    cardButton.append(main,sub,speaker);
    cardButton.dataset.audioEntry='kana_'+romaji;
    cardButton.addEventListener('pointerdown',event=>{event.preventDefault();},{passive:false});
    cardButton.addEventListener('click',event=>{
     event.preventDefault();
     event.stopPropagation();
     // iOS Safari may focus-scroll the tapped tile / resize the visual
     // viewport when audio starts; pin scrollY across the tap.
     const pinnedY=window.scrollY;
     const restore=()=>{if(Math.abs(window.scrollY-pinnedY)>1)window.scrollTo({top:pinnedY,behavior:'instant'});};
     requestAnimationFrame(restore);global.setTimeout(restore,60);global.setTimeout(restore,180);
     if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
     if(global.KotonohaAudio)global.KotonohaAudio.playEntry('kana_'+romaji,null,event.currentTarget,kana);
     else{cardButton.classList.add('is-audio-error');global.setTimeout(()=>cardButton.classList.remove('is-audio-error'),650);}
    });
    cardButton.addEventListener('keydown',event=>{
     if(event.key==='Enter'||event.key===' '){event.preventDefault();cardButton.click();}
    });
    grid.append(cardButton);
   });
   card.append(grid);host.append(card);
  });
  const note=document.createElement('p');note.className='sub kana-sokuon-note';note.textContent='促音「っ」和长音「ー」不单独发音，需放在单词中练习。';host.append(note);
 }
 global.KotonohaKana=Object.freeze({render});
})(window);
