/* Batch 3: scene-dialogue shadowing and course-example practice. */
(function(){
'use strict';
const SCENES=[
{id:'pharmacy',title:'药店买药',subtitle:'症状描述・感冒药・服用方法',turns:[
{role:'staff',jp:'いらっしゃいませ。今日はどうされましたか。',kana:'いらっしゃいませ。きょうはどうされましたか。',zh:'欢迎光临。今天哪里不舒服？',keywords:['どうされました','きょう']},
{role:'user',jp:'昨日から熱があって、のども痛いです。',kana:'きのうからねつがあって、のどもいたいです。',zh:'从昨天开始发烧，喉咙也痛。',keywords:['熱','のど','痛い']},
{role:'staff',jp:'せきや鼻水は出ますか。',kana:'せきやはなみずはでますか。',zh:'有咳嗽或流鼻涕吗？',keywords:['せき','鼻水']},
{role:'user',jp:'少しせきが出ます。熱を下げる薬はありますか。',kana:'すこしせきがでます。ねつをさげるくすりはありますか。',zh:'有一点咳嗽。有退烧药吗？',keywords:['せき','熱','薬']},
{role:'staff',jp:'こちらの風邪薬はいかがですか。',kana:'こちらのかぜぐすりはいかがですか。',zh:'这款感冒药怎么样？',keywords:['風邪薬']},
{role:'user',jp:'この薬は一日に何回飲めばいいですか。',kana:'このくすりはいちにちになんかいのめばいいですか。',zh:'这个药一天要吃几次？',keywords:['薬','一日に','何回','飲めば']},
{role:'staff',jp:'一日三回、食事のあとに飲んでください。',kana:'いちにちさんかい、しょくじのあとにのんでください。',zh:'一天三次，请在饭后服用。',keywords:['一日三回','食事','あと','飲んで']},
{role:'user',jp:'分かりました。ありがとうございます。',kana:'わかりました。ありがとうございます。',zh:'明白了。谢谢。',keywords:['分かりました','ありがとうございます']}
]},
{id:'airport',title:'机场坐飞机',subtitle:'值机托运・登机口・机上请求',turns:[
{role:'staff',jp:'パスポートと航空券を見せてください。',kana:'ぱすぽーととこうくうけんをみせてください。',zh:'请出示护照和机票。',keywords:['パスポート','航空券']},
{role:'user',jp:'はい。荷物を一つ預けたいです。',kana:'はい。にもつをひとつあずけたいです。',zh:'好的。我想托运一件行李。',keywords:['荷物','一つ','預けたい']},
{role:'staff',jp:'お荷物をこちらに置いてください。搭乗券はこちらです。',kana:'おにもつをこちらにおいてください。とうじょうけんはこちらです。',zh:'请把行李放在这里。这是您的登机牌。',keywords:['荷物','置いて','搭乗券']},
{role:'user',jp:'ありがとうございます。搭乗口は何番ですか。',kana:'ありがとうございます。とうじょうぐちはなんばんですか。',zh:'谢谢。登机口是几号？',keywords:['搭乗口','何番']},
{role:'staff',jp:'三番ゲートです。出発の三十分前までにお越しください。',kana:'さんばんげーとです。しゅっぱつのさんじゅっぷんまえまでにおこしください。',zh:'是三号登机口。请在起飞前30分钟到达。',keywords:['三番','ゲート','三十分前']},
{role:'user',jp:'機内で飲み物をもらえますか。',kana:'きないでのみものをもらえますか。',zh:'在飞机上可以提供饮料吗？',keywords:['機内','飲み物']},
{role:'staff',jp:'はい。お飲み物と毛布をご用意できます。',kana:'はい。おのみものともうふをごよういできます。',zh:'可以。我们可以为您准备饮料和毛毯。',keywords:['飲み物','毛布']},
{role:'user',jp:'では、水と毛布をお願いします。',kana:'では、みずともうふをおねがいします。',zh:'那么，请给我水和毛毯。',keywords:['水','毛布','お願いします']}
]},
{id:'restaurant',title:'餐厅点餐',subtitle:'人数告知・招牌推荐・点单结账',turns:[
{role:'staff',jp:'いらっしゃいませ。何名様ですか。',kana:'いらっしゃいませ。なんめいさまですか。',zh:'欢迎光临。请问几位？',keywords:['何名様']},
{role:'user',jp:'二人です。禁煙の席をお願いします。',kana:'ふたりです。きんえんのせきをおねがいします。',zh:'两位。请安排禁烟座位。',keywords:['二人','禁煙','席']},
{role:'staff',jp:'こちらへどうぞ。メニューはこちらです。',kana:'こちらへどうぞ。めにゅーはこちらです。',zh:'这边请。这是菜单。',keywords:['メニュー']},
{role:'user',jp:'この店の一番人気の料理は何ですか。',kana:'このみせのいちばんにんきのりょうりはなんですか。',zh:'这家店最受欢迎的菜是什么？',keywords:['店','一番人気','料理']},
{role:'staff',jp:'本日のおすすめは焼き魚定食です。',kana:'ほんじつのおすすめはやきざかなていしょくです。',zh:'今日的推荐是烤鱼套餐。',keywords:['おすすめ','焼き魚定食']},
{role:'user',jp:'では、それを一つと、ご飯をもう一つください。',kana:'では、それをひとつと、ごはんをもうひとつください。',zh:'那么，请来一份那个，再加一份米饭。',keywords:['それ','一つ','ご飯']},
{role:'staff',jp:'かしこまりました。お会計は二千円です。',kana:'かしこまりました。おかいけいはにせんえんです。',zh:'好的。总共两千日元。',keywords:['お会計','二千円']},
{role:'user',jp:'カードで払えますか。',kana:'かーどではらえますか。',zh:'可以刷卡吗？',keywords:['カード','払えます']}
]},
{id:'subway',title:'地铁出行',subtitle:'问路购票・换乘确认・下车确认',turns:[
{role:'staff',jp:'どちらまで行かれますか。',kana:'どちらまでいかれますか。',zh:'请问您要去哪里？',keywords:['どちら','行かれます']},
{role:'user',jp:'新宿駅まで行きたいです。切符はどこで買えますか。',kana:'しんじゅくえきまでいきたいです。きっぷはどこでかえますか。',zh:'我想去新宿站。车票在哪里可以买？',keywords:['新宿駅','切符','どこ']},
{role:'staff',jp:'あちらの券売機で買えます。',kana:'あちらのけんばいきでかえます。',zh:'可以在那边的售票机购买。',keywords:['券売機','買えます']},
{role:'user',jp:'新宿へは何線に乗ればいいですか。',kana:'しんじゅくへはなんせんにのればいいですか。',zh:'去新宿应该乘坐哪条线？',keywords:['新宿','何線','乗れば']},
{role:'staff',jp:'山手線に乗って、渋谷で乗り換えてください。',kana:'やまのてせんにのって、しぶやでのりかえてください。',zh:'请乘坐山手线，在涩谷换乘。',keywords:['山手線','渋谷','乗り換え']},
{role:'user',jp:'渋谷で降りて、乗り換えるんですね。',kana:'しぶやでおりて、のりかえるんですね。',zh:'是在涩谷下车再换乘，对吧？',keywords:['渋谷','降りて','乗り換え']},
{role:'staff',jp:'はい。新宿の次の駅は池袋です。',kana:'はい。しんじゅくのつぎのえきはいけぶくろです。',zh:'是的。新宿的下一站是池袋。',keywords:['新宿','次','池袋']},
{role:'user',jp:'分かりました。新宿で降ります。',kana:'わかりました。しんじゅくでおります。',zh:'明白了。我在新宿下车。',keywords:['新宿','降ります']}
]},
{id:'suica',title:'Suica 充值与精算',subtitle:'充值操作・余额不足・精算机补票',turns:[
{role:'staff',jp:'チャージですか。金額を選んでください。',kana:'ちゃーじですか。きんがくをえらんでください。',zh:'您要充值吗？请选择金额。',keywords:['チャージ','金額']},
{role:'user',jp:'Suicaに三千円チャージしたいです。',kana:'すいかにさんぜんえんちゃーじしたいです。',zh:'我想给 Suica 充值三千日元。',keywords:['Suica','三千円','チャージ']},
{role:'staff',jp:'カードを入れて、こちらのボタンを押してください。',kana:'かーどをいれて、こちらのぼたんをおしてください。',zh:'请放入卡片，然后按这个按钮。',keywords:['カード','ボタン','押して']},
{role:'user',jp:'これでチャージできましたか。',kana:'これでちゃーじできましたか。',zh:'这样就充值成功了吗？',keywords:['チャージ','できました']},
{role:'staff',jp:'はい、三千円入りました。残高をご確認ください。',kana:'はい、さんぜんえんはいりました。ざんだかをごかくにんください。',zh:'是的，已充值三千日元。请确认余额。',keywords:['三千円','残高','確認']},
{role:'user',jp:'ありがとうございます。改札で残高が足りない場合はどうしますか。',kana:'ありがとうございます。かいさつでざんだかがたりないばあいはどうしますか。',zh:'谢谢。如果检票口余额不足怎么办？',keywords:['改札','残高','足りない']},
{role:'staff',jp:'改札の近くにある精算機で不足分を払ってください。',kana:'かいさつのちかくにあるせいさんきでふそくぶんをはらってください。',zh:'请在检票口附近的精算机补足差额。',keywords:['精算機','不足分','払って']},
{role:'user',jp:'精算機が見つからないときは、駅員さんに聞けばいいですか。',kana:'せいさんきがみつからないときは、えきいんさんにきけばいいですか。',zh:'如果找不到精算机，问站务员就可以吗？',keywords:['精算機','駅員','聞けば']}
]},
{id:'bank',title:'银行办理业务',subtitle:'开户汇款・填表确认・号码牌等待',turns:[
{role:'staff',jp:'本日はどのようなご用件でしょうか。',kana:'ほんじつはどのようなごようけんでしょうか。',zh:'请问今天需要办理什么业务？',keywords:['用件']},
{role:'user',jp:'口座を開きたいです。必要な書類を教えてください。',kana:'こうざをひらきたいです。ひつようなしょるいをおしえてください。',zh:'我想开设账户。请告诉我需要哪些材料。',keywords:['口座','開きたい','書類']},
{role:'staff',jp:'在留カードとパスポート、印鑑をお持ちですか。',kana:'ざいりゅうかーどとぱすぽーと、いんかんをおもちですか。',zh:'您带了在留卡、护照和印章吗？',keywords:['在留カード','パスポート','印鑑']},
{role:'user',jp:'在留カードとパスポートはあります。印鑑は必要ですか。',kana:'ざいりゅうかーどとぱすぽーとはあります。いんかんはひつようですか。',zh:'我带了在留卡和护照。印章是必须的吗？',keywords:['在留カード','パスポート','印鑑']},
{role:'staff',jp:'こちらの申込書に名前と住所、電話番号を記入してください。',kana:'こちらのもうしこみしょになまえとじゅうしょ、でんわばんごうをきにゅうしてください。',zh:'请在这张申请表上填写姓名、地址和电话号码。',keywords:['申込書','名前','住所','電話番号']},
{role:'user',jp:'ここに住所を書けばいいですか。',kana:'ここにじゅうしょをかけばいいですか。',zh:'在这里填写地址就可以吗？',keywords:['住所','書けば']},
{role:'staff',jp:'はい。記入が終わったら、番号札を取ってお待ちください。',kana:'はい。きにゅうがおわったら、ばんごうふだをとっておまちください。',zh:'是的。填写完成后请取号码牌等待。',keywords:['記入','番号札','待って']},
{role:'user',jp:'分かりました。振り込みについても相談できますか。',kana:'わかりました。ふりこみについてもそうだんできますか。',zh:'明白了。也可以咨询汇款业务吗？',keywords:['振り込み','相談']}
]}
];
const state={mode:'short',scene:0,index:0,roleplay:false,session:0,recorder:null,stream:null,recognition:null,blob:null,playing:false,passed:false,recordingPending:false,playToken:0,playbackResolve:null,playbackButtonId:'scenePlay',courseButton:null,courseStatus:null};
const $=id=>document.getElementById(id);
const clean=s=>String(s||'').normalize('NFC').replace(/[\s。、！？!?.,，．・「」『』（）()]/g,'');
const hira=s=>clean(s).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
function variants(s){let out=new Set([s]);[['は','わ'],['わ','は'],['へ','え'],['え','へ'],['を','お'],['お','を']].forEach(([a,b])=>{if(s.includes(a))out.add(s.replaceAll(a,b));});return out;}
const originalShadowMatcher=window.shadowSpeechMatches;
window.shadowSpeechMatches=function(transcript,line){return (typeof originalShadowMatcher==='function'&&originalShadowMatcher(transcript,line))||matches(transcript,line);};
function lcsRatio(a,b){if(!a||!b)return 0;let prev=new Array(b.length+1).fill(0);for(let i=1;i<=a.length;i++){let row=new Array(b.length+1).fill(0);for(let j=1;j<=b.length;j++)row[j]=a[i-1]===b[j-1]?prev[j-1]+1:Math.max(prev[j],row[j-1]);prev=row;}return prev[b.length]/Math.max(a.length,b.length);}
function matches(transcript,target){const a=clean(transcript),b=clean(target.jp),ar=hira(transcript),br=hira(target.kana||target.jp);if(!a)return false;if(a===b||ar===br)return true;for(const x of variants(ar))for(const y of variants(br))if(x===y)return true;const ratio=Math.max(lcsRatio(ar,br),lcsRatio(br,ar),lcsRatio(a,b));const keys=(target.keywords||[]).map(hira).filter(x=>x.length>=2);const hits=keys.filter(k=>ar.includes(k)||clean(transcript).includes(clean(k))).length;const coverage=keys.length?hits/keys.length:0;return (ratio>=0.76)||(coverage>=0.6&&ratio>=0.54)||(coverage>=0.8&&ratio>=0.48);}
function stopSpeech(){
 const token=++state.playToken;state.playing=false;
 if(state.playbackResolve){const resolve=state.playbackResolve;state.playbackResolve=null;resolve();}
 const button=$(state.playbackButtonId||'scenePlay');if(button){button.textContent=button.id==='courseShadowPlay'?'听标准音':'听这一句';button.setAttribute('aria-pressed','false');button.classList.remove('is-playing');}
 state.playbackButtonId='scenePlay';
 Promise.resolve().then(()=>{if(token!==state.playToken)return;if(typeof flashcardEncouragementPlaying!=='undefined'&&flashcardEncouragementPlaying)return;try{if(window.KotonohaAudio)window.KotonohaAudio.stop();}catch(e){}try{if('speechSynthesis'in window)window.speechSynthesis.cancel();}catch(e){}});
}
function stopCapture(){
 const recognition=state.recognition,recorder=state.recorder,stream=state.stream;
 state.recognition=null;state.recorder=null;state.stream=null;state.recordingPending=false;
 const sceneButton=$('sceneRecord'),courseButton=state.courseButton;
 if(sceneButton){sceneButton.textContent='开始录音';sceneButton.disabled=false;sceneButton.setAttribute('aria-pressed','false');}
 if(courseButton){courseButton.textContent='开始录音';courseButton.disabled=false;courseButton.setAttribute('aria-pressed','false');courseButton.textContent=courseButton.dataset.passed==='true'?'✅ 已通关':'🎤 跟读通关';}
 Promise.resolve().then(()=>{
  if(recognition){try{recognition.abort();}catch(e){}}
  let stopRequested=false,tracksReleased=false;
  if(recorder&&recorder.state!=='inactive'){
   try{recorder.stop();stopRequested=true;}
   catch(e){if(stream){stream.getTracks().forEach(t=>t.stop());tracksReleased=true;}}
  }
  if(stream&&!stopRequested&&!tracksReleased)stream.getTracks().forEach(t=>t.stop());
 },0);
}
function speak(text,buttonId='scenePlay'){
 if(typeof window.unlockFlashcardAudioFromGesture==='function')window.unlockFlashcardAudioFromGesture();
 if(typeof window.unlockFlashcardSpeechFromGesture==='function')window.unlockFlashcardSpeechFromGesture();
 stopSpeech();const token=state.playToken;state.playbackButtonId=buttonId;state.playing=true;
 const button=$(buttonId);if(button){button.textContent='停止播放';button.setAttribute('aria-pressed','true');button.classList.add('is-playing');}
 return new Promise(resolve=>{
  let done=false;const finish=()=>{if(done)return;done=true;if(state.playbackResolve===finish)state.playbackResolve=null;if(token===state.playToken){state.playing=false;const active=$(buttonId);if(active){active.textContent=buttonId==='courseShadowPlay'?'听标准音':'听这一句';active.setAttribute('aria-pressed','false');active.classList.remove('is-playing');}state.playbackButtonId='scenePlay';}resolve();};
  state.playbackResolve=finish;
  window.setTimeout(()=>{
   if(token!==state.playToken){finish();return;}
   if(!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance){finish();return;}
   const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=0.96;u.pitch=1.05;
   const voice=typeof window.chooseFlashcardJapaneseVoice==='function'?window.chooseFlashcardJapaneseVoice():null;if(voice)u.voice=voice;
   u.onend=finish;u.onerror=finish;
   try{window.speechSynthesis.speak(u);window.setTimeout(finish,Math.max(7000,text.length*500));}catch(e){finish();}
  },0);
 });
}
async function praise(){const phrase=typeof window.chooseFlashcardEncouragementPhrase==='function'?window.chooseFlashcardEncouragementPhrase():'よくできました！';try{if(typeof window.playFlashcardPassTone==='function')window.playFlashcardPassTone();if(typeof window.speakFlashcardEncouragement==='function'){await Promise.race([window.speakFlashcardEncouragement(phrase),new Promise(resolve=>window.setTimeout(resolve,22000))]);}else await speak(phrase);}catch(e){}}
function current(){return SCENES[state.scene].turns[state.index];}
function renderScene(){const scene=SCENES[state.scene],turn=current();$('sceneTitle').textContent=scene.title;$('sceneSubtitle').textContent=scene.subtitle;$('sceneProgress').textContent='第 '+(state.index+1)+' / '+scene.turns.length+' 句';$('sceneRole').textContent=turn.role==='staff'?'店员 / 工作人员':'我 / 顾客';$('sceneRole').className='scene-role '+turn.role;$('sceneJapanese').textContent=turn.jp;$('sceneKana').textContent='假名：'+turn.kana;$('sceneChinese').textContent=turn.zh;$('sceneStatus').textContent=state.roleplay?(turn.role==='staff'?'系统提问回合':'轮到你了，请用日语回答。'):'逐句练习：点击朗读或录音跟读。';$('sceneRecord').textContent=state.roleplay&&turn.role==='staff'?'工作人员台词无需录音':'开始录音';$('sceneRecord').disabled=state.roleplay&&turn.role==='staff';$('scenePlay').disabled=false;$('scenePrev').disabled=state.index===0;$('sceneNext').disabled=state.index===scene.turns.length-1;}
function renderScenePicker(){const host=$('scenePicker');host.replaceChildren();SCENES.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='scene-chip'+(i===state.scene?' active':'');b.textContent=s.title;b.setAttribute('aria-pressed',String(i===state.scene));b.addEventListener('click',()=>{state.session++;stopCapture();stopSpeech();state.scene=i;state.index=0;state.roleplay=false;renderScenePicker();renderScene();});host.append(b);});}
function showSceneMode(){state.session++;stopCapture();stopSpeech();if(typeof window.stopShadowRecording==='function')window.stopShadowRecording();state.mode='scene';$('shadowModeShort').classList.remove('active');$('shadowModeScene').classList.add('active');document.querySelectorAll('.shadowing-controls,.shadowing-sentence-card,.shadowing-record-card').forEach(x=>x.classList.add('hide'));$('scenePractice').classList.remove('hide');renderScenePicker();renderScene();}
function showShortMode(){state.session++;state.mode='short';$('shadowModeShort').classList.add('active');$('shadowModeScene').classList.remove('active');stopCapture();stopSpeech();$('scenePractice').classList.add('hide');document.querySelectorAll('.shadowing-controls,.shadowing-sentence-card,.shadowing-record-card').forEach(x=>x.classList.remove('hide'));$('shadowModeShort').classList.add('active');$('shadowModeScene').classList.remove('active');}
async function playCurrent(){if(state.playing){stopSpeech();return;}const t=current();await speak(t.jp,'scenePlay');}
async function playRoleplay(){state.session++;stopCapture();stopSpeech();state.roleplay=true;state.index=0;renderScene();while(state.roleplay&&state.index<SCENES[state.scene].turns.length){const t=current();if(t.role==='staff'){await speak(t.jp);if(!state.roleplay)return;state.index++;if(state.index>=SCENES[state.scene].turns.length){state.roleplay=false;renderScene();$('sceneStatus').textContent='本场对话完成！';return;}renderScene();$('sceneStatus').textContent='工作人员已说完，轮到你了。点击录音回答。';return;}else{renderScene();return;}}}
async function nextRoleplay(){if(!state.roleplay)return;const scene=SCENES[state.scene];if(state.index>=scene.turns.length){state.roleplay=false;return;}const t=current();if(t.role==='staff'){await speak(t.jp);if(!state.roleplay)return;state.index++;renderScene();$('sceneStatus').textContent='轮到你了，请用日语回答。';}else{renderScene();}}
function beginRecognition(target,token){const C=window.SpeechRecognition||window.webkitSpeechRecognition;if(!C){$('sceneStatus').textContent='当前浏览器不支持日语语音识别；请使用支持 ja-JP 的 Safari 或 Chrome。';return;}const r=new C();state.recognition=r;r.lang='ja-JP';r.interimResults=false;r.continuous=false;r.maxAlternatives=5;r.onresult=async e=>{if(token!==state.session||state.passed)return;const al=Array.from(e.results[e.results.length-1]||[]).map(x=>String(x.transcript||''));const good=al.find(x=>matches(x,target));if(!good){$('sceneStatus').textContent='识别结果：'+(al[0]||'未识别')+'。请再试一次，注意核心词。';return;}state.passed=true;stopCapture();$('sceneStatus').textContent='表达准确！正在播放新之助鼓励语音。';await praise();if(token!==state.session)return;$('sceneStatus').textContent='通关成功！';if(state.roleplay){state.index++;if(state.index<SCENES[state.scene].turns.length){renderScene();$('sceneStatus').textContent='新之助鼓励结束，工作人员即将继续提问。';await nextRoleplay();}else{state.roleplay=false;$('sceneStatus').textContent='本场对话全部完成！';}}};r.onerror=e=>{if(token===state.session)$('sceneStatus').textContent=e.error==='not-allowed'?'麦克风或语音识别权限未开启。':'语音识别未完成，请重新录音。';};r.onend=()=>{if(state.recognition===r)state.recognition=null;};try{r.start();}catch(e){state.recognition=null;$('sceneStatus').textContent='无法启动语音识别，请重新点击录音。';}}
async function recordCurrent(){
 if(typeof window.unlockFlashcardAudioFromGesture==='function')window.unlockFlashcardAudioFromGesture();if(typeof window.unlockFlashcardSpeechFromGesture==='function')window.unlockFlashcardSpeechFromGesture();
 const target=current();if(state.roleplay&&target.role==='staff')return;if(state.recordingPending||state.recorder)return;
 stopCapture();const token=++state.session;state.passed=false;state.recordingPending=true;
 const button=$('sceneRecord');button.disabled=true;button.textContent='正在启动…';button.setAttribute('aria-pressed','true');$('sceneStatus').textContent='正在申请麦克风…';
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){state.recordingPending=false;button.disabled=false;button.textContent='开始录音';$('sceneStatus').textContent='录音需要 HTTPS 与支持 MediaRecorder 的浏览器。';return;}
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==state.session||!document.getElementById('scenePractice').isConnected){stream.getTracks().forEach(t=>t.stop());return;}
  state.recordingPending=false;state.stream=stream;
  const opts=MediaRecorder.isTypeSupported?.('audio/mp4')?{mimeType:'audio/mp4'}:{};const rec=new MediaRecorder(stream,opts),chunks=[];state.recorder=rec;
  rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
  rec.onstop=()=>{if(chunks.length)state.blob=new Blob(chunks,{type:rec.mimeType||'audio/mp4'});stream.getTracks().forEach(t=>t.stop());if(state.stream===stream)state.stream=null;};
  rec.start();beginRecognition(target,token);button.disabled=false;button.textContent='停止录音';button.setAttribute('aria-pressed','true');$('sceneStatus').textContent='正在录音并识别，请完整说出日语。';
 }catch(e){if(token!==state.session)return;state.recordingPending=false;button.disabled=false;button.textContent='开始录音';button.setAttribute('aria-pressed','false');$('sceneStatus').textContent='无法开启麦克风，请检查权限设置。';}
}
function stopRecording(){
 if(!state.recognition&&!state.recorder&&!state.stream&&!state.recordingPending)return;
 state.session++;stopCapture();
 const sceneStatus=$('sceneStatus');if(sceneStatus)sceneStatus.textContent='录音已停止，麦克风正在释放…';

}
function injectCourseButtons(root){
 if(!root)return;
 const addButton=(card,jpOverride)=>{
  if(card.querySelector('.course-shadow-pass'))return;
  const p=card.querySelector('p');if(!p&&!jpOverride)return;
  const jp=(jpOverride||((p.textContent||'').split('｜')[0])).trim();if(!/[ぁ-んァ-ヶ一-龯]/.test(jp))return;
  const button=document.createElement('button');button.type='button';button.className='secondary course-shadow-pass';button.textContent='🎤 跟读通关';button.dataset.shadowText=jp;
  const status=document.createElement('p');status.className='sub course-shadow-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;
  button.addEventListener('click',()=>{if(state.courseButton===button&&(state.recorder||state.recordingPending)){stopCourseRecording();return;}recordCourse({jp,kana:jp,keywords:[]},button,status);});
  card.append(button,status);
 };
 root.querySelectorAll('.example-audio').forEach(card=>addButton(card));
 root.querySelectorAll('.lesson .row > div > b').forEach(node=>{const card=node.closest('.lesson');if(card)addButton(card,node.textContent.trim());});
}
function stopCourseRecording(){
 const recognition=state.recognition,recorder=state.recorder;
 if(state.recordingPending&&!recorder){state.session++;state.recordingPending=false;state.courseButton.disabled=false;state.courseButton.textContent='🎤 跟读通关';state.courseStatus.textContent='已取消录音启动。';return;}
 if(recognition){try{recognition.stop();}catch(e){}}
 if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch(e){}}
 state.recordingPending=false;
 if(state.courseButton){state.courseButton.disabled=true;state.courseButton.textContent='正在判分…';}
 if(state.courseStatus)state.courseStatus.textContent='正在结束录音并核对识别结果…';
}
async function recordCourse(target,button,status){
 if(state.recordingPending||state.recorder)return;
 if(typeof window.unlockFlashcardAudioFromGesture==='function')window.unlockFlashcardAudioFromGesture();
 if(typeof window.unlockFlashcardSpeechFromGesture==='function')window.unlockFlashcardSpeechFromGesture();
 stopCapture();stopSpeech();
 const token=++state.session;state.passed=false;state.recordingPending=true;state.courseButton=button;state.courseStatus=status;
 button.dataset.passed='false';button.classList.remove('is-passed');button.disabled=true;button.textContent='正在启动…';button.setAttribute('aria-pressed','true');
 status.hidden=false;status.textContent='正在申请麦克风…';
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){state.recordingPending=false;button.disabled=false;button.textContent='🎤 跟读通关';button.setAttribute('aria-pressed','false');status.textContent='当前浏览器无法录音，请确认使用 HTTPS、允许麦克风并更新 Safari。';return;}
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==state.session){stream.getTracks().forEach(t=>t.stop());return;}
  state.stream=stream;const recorder=new MediaRecorder(stream);state.recorder=recorder;
  recorder.ondataavailable=()=>{};recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(state.stream===stream)state.stream=null;if(state.recorder===recorder)state.recorder=null;};
  recorder.start();state.recordingPending=false;
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){status.textContent='当前浏览器不支持日语语音识别；请使用支持 ja-JP 识别的 Safari。';stopCapture();return;}
  const recognition=new Recognition();state.recognition=recognition;recognition.lang='ja-JP';recognition.interimResults=false;recognition.continuous=false;recognition.maxAlternatives=5;
  recognition.onresult=async event=>{
   if(token!==state.session||state.passed)return;
   const alternatives=Array.from(event.results[event.results.length-1]||[]).map(item=>item.transcript||'');
   const matched=alternatives.find(value=>matches(value,target));
   if(!matched){status.textContent='识别结果：'+(alternatives[0]||'未识别')+'。请再次点击重练。';stopCapture();return;}
   state.passed=true;stopCapture();button.disabled=true;button.textContent='通关确认中…';status.textContent='识别正确！正在播放新之助风格通关提示音与鼓励语音。';
   await praise();if(token!==state.session)return;
   if(status.isConnected){button.dataset.passed='true';button.classList.add('is-passed');button.disabled=false;button.textContent='✅ 已通关';button.setAttribute('aria-pressed','false');status.textContent='✓ 识别通过！可以再次点击重练。';}
  };
  recognition.onerror=event=>{if(token!==state.session||state.passed)return;const messages={'no-speech':'没有检测到清晰语音，请再次点击重练。','not-allowed':'麦克风或语音识别权限未开启。','network':'语音识别网络连接失败，请检查网络后重试。','audio-capture':'没有检测到麦克风。'};status.textContent=messages[event.error]||'语音识别未完成，请再次点击重练。';stopCapture();};
  recognition.onend=()=>{if(state.recognition===recognition)state.recognition=null;if(token===state.session&&!state.passed&&button.isConnected){if(state.recorder||state.recordingPending)stopCapture();button.disabled=false;button.textContent='🎤 跟读通关';button.setAttribute('aria-pressed','false');if(status.textContent==='正在录音并识别……请清晰朗读这条例句。')status.textContent='识别已结束，未判定通过；请再次点击重练。';}};
  button.disabled=false;button.textContent='⏹ 停止并判分';status.textContent='正在录音并识别……请清晰朗读这条例句。';recognition.start();
 }catch(error){if(token!==state.session)return;state.recordingPending=false;stopCapture();button.disabled=false;button.textContent='🎤 跟读通关';button.setAttribute('aria-pressed','false');status.textContent='无法启动麦克风：请检查 iPhone 网站麦克风权限后重试。';}
}
function mount(){const page=$('shadowing');if(!page||$('shadowModeShort'))return;const bar=document.createElement('div');bar.className='shadow-mode-switch';bar.innerHTML='<button type="button" id="shadowModeShort" class="active">生存短句（50句）</button><button type="button" id="shadowModeScene">情景对话（6大场景）</button>';page.insertBefore(bar,page.children[2]||null);const scene=document.createElement('section');scene.id='scenePractice';scene.className='hide';scene.innerHTML='<div class="card scene-card"><div class="row scene-head"><div><h3 id="sceneTitle"></h3><p id="sceneSubtitle" class="sub"></p></div><span id="sceneProgress" class="pill"></span></div><div id="scenePicker" class="scene-picker"></div><div class="scene-dialogue"><span id="sceneRole" class="scene-role"></span><h2 id="sceneJapanese" class="scene-japanese"></h2><p id="sceneKana" class="sub"></p><p id="sceneChinese" class="scene-chinese"></p></div><p id="sceneStatus" class="scene-status" role="status" aria-live="polite"></p><div class="scene-actions"><button type="button" class="btn" id="scenePlay">听这一句</button><button type="button" class="btn" id="sceneRecord">开始录音</button></div><div class="scene-actions scene-nav"><button type="button" class="secondary" id="scenePrev">上一句</button><button type="button" class="secondary" id="sceneNext">下一句</button><button type="button" class="secondary" id="sceneRoleplay">角色接龙</button></div></div>';page.append(scene);$('shadowModeShort').onclick=showShortMode;$('shadowModeScene').onclick=showSceneMode;$('scenePlay').onclick=playCurrent;$('sceneRecord').onclick=()=>state.recorder||state.recordingPending?stopRecording():recordCurrent();$('scenePrev').onclick=()=>{state.session++;stopCapture();stopSpeech();state.index=Math.max(0,state.index-1);state.roleplay=false;renderScene();};$('sceneNext').onclick=()=>{state.session++;stopCapture();stopSpeech();state.index=Math.min(SCENES[state.scene].turns.length-1,state.index+1);state.roleplay=false;renderScene();};$('sceneRoleplay').onclick=playRoleplay;const modal=$('modalContent');if(modal)new MutationObserver(()=>injectCourseButtons(modal)).observe(modal,{childList:true,subtree:true});injectCourseButtons(modal);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){state.session++;stopCapture();stopSpeech();state.roleplay=false;}});
window.addEventListener('pagehide',()=>{state.session++;stopCapture();stopSpeech();state.roleplay=false;});
const oldGo=window.go;if(typeof oldGo==='function')window.go=function(page){if(page!=='shadowing'){state.session++;stopCapture();stopSpeech();state.roleplay=false;}const result=oldGo.apply(this,arguments);if(page==='shadowing')mount();return result;};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.KotonohaBatch3={scenes:SCENES,matches,stop:()=>{stopCapture();stopSpeech();state.roleplay=false;}};
})();
