(function(global){'use strict';
 const groups=[{"title":"清音","items":[["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"],["か","ka"],["き","ki"],["く","ku"],["け","ke"],["こ","ko"],["さ","sa"],["し","shi"],["す","su"],["せ","se"],["そ","so"],["た","ta"],["ち","chi"],["つ","tsu"],["て","te"],["と","to"],["な","na"],["に","ni"],["ぬ","nu"],["ね","ne"],["の","no"],["は","ha"],["ひ","hi"],["ふ","fu"],["へ","he"],["ほ","ho"],["ま","ma"],["み","mi"],["む","mu"],["め","me"],["も","mo"],["や","ya"],["ゆ","yu"],["よ","yo"],["ら","ra"],["り","ri"],["る","ru"],["れ","re"],["ろ","ro"],["わ","wa"],["を","wo"],["ん","n"]]},{"title":"浊音","items":[["が","ga"],["ぎ","gi"],["ぐ","gu"],["げ","ge"],["ご","go"],["ざ","za"],["じ","ji"],["ず","zu"],["ぜ","ze"],["ぞ","zo"],["だ","da"],["ぢ","di"],["づ","du"],["で","de"],["ど","do"],["ば","ba"],["び","bi"],["ぶ","bu"],["べ","be"],["ぼ","bo"]]},{"title":"半浊音","items":[["ぱ","pa"],["ぴ","pi"],["ぷ","pu"],["ぺ","pe"],["ぽ","po"]]},{"title":"拗音","items":[["きゃ","kya"],["きゅ","kyu"],["きょ","kyo"],["しゃ","sha"],["しゅ","shu"],["しょ","sho"],["ちゃ","cha"],["ちゅ","chu"],["ちょ","cho"],["にゃ","nya"],["にゅ","nyu"],["にょ","nyo"],["ひゃ","hya"],["ひゅ","hyu"],["ひょ","hyo"],["みゃ","mya"],["みゅ","myu"],["みょ","myo"],["りゃ","rya"],["りゅ","ryu"],["りょ","ryo"],["ぎゃ","gya"],["ぎゅ","gyu"],["ぎょ","gyo"],["じゃ","ja"],["じゅ","ju"],["じょ","jo"],["びゃ","bya"],["びゅ","byu"],["びょ","byo"],["ぴゃ","pya"],["ぴゅ","pyu"],["ぴょ","pyo"]]}];
 function render(){
  const host=document.getElementById('kanaArea');if(!host)return;
  host.innerHTML='';
  groups.forEach(group=>{
   const card=document.createElement('div');card.className='card kana-card';
   const heading=document.createElement('h3');heading.textContent=group.title;card.append(heading);
   const grid=document.createElement('div');grid.className='kana-grid';
   group.items.forEach(([kana,romaji])=>{
    const button=document.createElement('button');button.type='button';button.className='kana-cell';
    const main=document.createElement('b');const katakana=Array.from(kana).map(ch=>String.fromCharCode(ch.charCodeAt(0)+0x60)).join('');main.textContent=kana+' / '+katakana;
    const sub=document.createElement('small');sub.textContent=romaji;
    button.append(main,sub);
    button.addEventListener('click',()=>{
     const fallback=()=>{if(typeof global.speak==='function')global.speak(kana);};
     if(global.KotonohaAudio)global.KotonohaAudio.playFile('./audio/kana/kana_'+romaji+'.mp3',fallback);else fallback();
    });
    grid.append(button);
   });
   card.append(grid);host.append(card);
  });
  const note=document.createElement('p');note.className='sub';note.textContent='促音「っ」和长音「ー」不单独发音，需放在单词中练习。';host.append(note);
 }
 global.KotonohaKana=Object.freeze({render});
})(window);
