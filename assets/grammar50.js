(function(global){'use strict';
/* N5 语法 50 条 (Quinn 2026-12-20, 内容来自他发的 5 张图, 逐条核对无误)
   首页学習ツール入口 -> 全屏页, 5 组 x 10 条, 每条: 句型/例句/假名/中文/朗读.
   朗读走 KotonohaAudio.playText(仓库音频优先, 无则 iPhone 日语 TTS 兜底). */
const GROUPS=[
 {title:'判断句',note:'这一组全是判断句，先掌握「は・の・も・と」',items:[
  ['〜は〜です','私は学生です。','わたしはがくせいです。','我是学生。'],
  ['〜ではありません','これは本ではありません。','これはほんではありません。','这不是书。'],
  ['〜ですか','あなたは学生ですか。','あなたはがくせいですか。','你是学生吗？'],
  ['〜の（所属）','これは私の本です。','これはわたしのほんです。','这是我的书。'],
  ['〜の（修饰）','これは日本語の本です。','これはにほんごのほんです。','这是日语书。'],
  ['〜も','私も学生です。','わたしもがくせいです。','我也是学生。'],
  ['〜と','父と母は日本人です。','ちちとはははにほんじんです。','父亲和母亲是日本人。'],
  ['〜か','これは何ですか。','これはなんですか。','这是什么？'],
  ['〜ね','いい天気ですね。','いいてんきですね。','天气真好啊。'],
  ['〜よ','これは私のですよ。','これはわたしのですよ。','这是我的哦。']]},
 {title:'指示词与疑问词',note:'こ・そ・あ・ど 四组，先记「この・その・あの」加名词',items:[
  ['これ','これはペンです。','これはぺんです。','这是笔。'],
  ['それ','それは何ですか。','それはなんですか。','那是什么？'],
  ['あれ','あれは学校です。','あれはがっこうです。','那是学校。'],
  ['この','この本は私のです。','このほんはわたしのです。','这本书是我的。'],
  ['ここ','ここは駅です。','ここはえきです。','这里是车站。'],
  ['だれ','あの人はだれですか。','あのひとはだれですか。','那个人是谁？'],
  ['いつ','いつ日本へ行きますか。','いつにほんへいきますか。','什么时候去日本？'],
  ['どこ','トイレはどこですか。','といれはどこですか。','厕所在哪？'],
  ['どうして','どうして来ませんでしたか。','どうしてきませんでしたか。','为什么没来？'],
  ['いくら','これはいくらですか。','これはいくらですか。','这个多少钱？']]},
 {title:'动词与助词',note:'ます形的四种时态：ます・ません・ました・ませんでした',items:[
  ['〜ます','毎日日本語を勉強します。','まいにちにほんごをべんきょうします。','每天学日语。'],
  ['〜ません','お酒は飲みません。','おさけはのみません。','不喝酒。'],
  ['〜ました','昨日映画を見ました。','きのうえいがをみました。','昨天看了电影。'],
  ['〜ませんでした','今朝は何も食べませんでした。','けさはなにもたべませんでした。','今天早上什么都没吃。'],
  ['〜を','本を読みます。','ほんをよみます。','读书。'],
  ['〜に（時間）','七時に起きます。','しちじにおきます。','七点起床。'],
  ['〜で（工具）','バスで行きます。','ばすでいきます。','坐公交去。'],
  ['〜へ','学校へ行きます。','がっこうへいきます。','去学校。'],
  ['〜から','九時から働きます。','くじからはたらきます。','从九点开始工作。'],
  ['〜まで','五時まで働きます。','ごじまではたらきます。','工作到五点。']]},
 {title:'存在与好恶',note:'あります / います 分开记：东西用 あります，活物用 います',items:[
  ['〜があります','机の上に本があります。','つくえのうえにほんがあります。','桌上有书。'],
  ['〜がいます','部屋に猫がいます。','へやにねこがいます。','房间里有猫。'],
  ['〜が好きです','日本料理が好きです。','にほんりょうりがすきです。','喜欢日本料理。'],
  ['〜が嫌いです','納豆が嫌いです。','なっとうがきらいです。','讨厌纳豆。'],
  ['〜が上手です','彼は日本語が上手です。','かれはにほんごがじょうずです。','他日语很好。'],
  ['〜が下手です','私は歌が下手です。','わたしはうたがへたです。','我唱歌不好。'],
  ['〜たいです','日本へ行きたいです。','にほんへいきたいです。','想去日本。'],
  ['〜ほしいです','新しい車がほしいです。','あたらしいくるまがほしいです。','想要新车。'],
  ['〜たくさん','本がたくさんあります。','ほんがたくさんあります。','有很多书。'],
  ['〜ください','水をください。','みずをください。','请给我水。']]},
 {title:'形容词与て形',note:'い形容词和な形容词的否定不一样，て形是后面所有句型的基础',items:[
  ['い形容詞','この本は高いです。','このほんはたかいです。','这本书贵。'],
  ['い形容詞否定','この本は高くないです。','このほんはたかくないです。','这本书不贵。'],
  ['な形容詞','この町は静かです。','このまちはしずかです。','这个城市安静。'],
  ['な形容詞否定','この町は静かではありません。','このまちはしずかではありません。','这个城市不安静。'],
  ['〜より','日本は中国より小さいです。','にほんはちゅうごくよりちいさいです。','日本比中国小。'],
  ['〜いちばん','日本で一番高い山は富士山です。','にほんでいちばんたかいやまはふじさんです。','日本最高的山是富士山。'],
  ['〜ている','今、本を読んでいます。','いま、ほんをよんでいます。','正在读书。'],
  ['〜てください','ここに座ってください。','ここにすわってください。','请坐这里。'],
  ['〜てもいいです','ここに座ってもいいですか。','ここにすわってもいいですか。','可以坐这里吗？'],
  ['〜てはいけません','ここで写真を撮ってはいけません。','ここでしゃしんをとってはいけません。','这里不能拍照。']]}
];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let overlay=null,filter=-1;
function card(no,item){
  return '<article class="g50-card"><span class="g50-no">'+String(no).padStart(2,'0')+'</span>'
    +'<div class="g50-main"><p class="g50-pattern">'+esc(item[0])+'</p>'
    +'<p class="g50-example">'+esc(item[1])+'</p>'
    +'<p class="g50-kana">'+esc(item[2])+'</p>'
    +'<p class="g50-zh">'+esc(item[3])+'</p></div>'
    +'<button type="button" class="g50-play" data-g50-play="'+esc(item[1])+'" aria-label="听例句">🔊</button></article>';
}
function render(){
  const host=overlay.querySelector('#g50-body');if(!host)return;
  overlay.querySelectorAll('[data-g50-filter]').forEach(b=>b.classList.toggle('is-active',Number(b.dataset.g50Filter)===filter));
  host.innerHTML=GROUPS.map((g,gi)=>{
    if(filter>=0&&gi!==filter)return'';
    return '<section class="g50-group"><h3>'+(gi+1)+' · '+esc(g.title)+'</h3>'
      +'<div class="g50-grid">'+g.items.map((item,i)=>card(gi*10+i+1,item)).join('')+'</div>'
      +'<p class="g50-note">'+esc(g.note)+'</p></section>';
  }).join('');
  host.querySelectorAll('[data-g50-play]').forEach(b=>b.addEventListener('click',()=>{
    if(global.KotonohaAudio)global.KotonohaAudio.playText(b.dataset.g50Play,null,b);
  }));
}
function ensureOverlay(){
  if(overlay)return overlay;
  overlay=document.createElement('div');overlay.id='koto-grammar50-overlay';overlay.hidden=true;
  overlay.innerHTML='<div class="g50-box"><div class="g50-head"><h2>N5 语法 50 条</h2><button type="button" id="g50-close">关闭</button></div>'
    +'<p class="g50-hint">50 条都在这，一共 5 组。点喇叭听例句，慢慢看 🌱</p>'
    +'<div class="g50-filters"><button type="button" data-g50-filter="-1">全部 50</button>'
    +GROUPS.map((g,i)=>'<button type="button" data-g50-filter="'+i+'">'+esc(g.title)+'</button>').join('')+'</div>'
    +'<div id="g50-body"></div></div>';
  document.body.append(overlay);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  overlay.querySelector('#g50-close').addEventListener('click',close);
  overlay.querySelectorAll('[data-g50-filter]').forEach(b=>b.addEventListener('click',()=>{
    filter=Number(b.dataset.g50Filter);render();
    overlay.querySelector('.g50-box')?.scrollTo({top:0});
  }));
  render();
  return overlay;
}
function close(){if(overlay)overlay.hidden=true;try{global.KotonohaAudio?.stop();}catch(_){}}
function open(){ensureOverlay();overlay.hidden=false;}
document.addEventListener('click',e=>{
  const row=e.target.closest?.('[data-koto-open="tool-grammar50"]');
  if(row){e.preventDefault();open();}
});
global.KotonohaGrammar50=Object.freeze({open,groups:GROUPS});
})(window);
