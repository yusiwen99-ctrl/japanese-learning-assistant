/* 跟读识别容错比对 (Quinn 2026-12-21: 念对迎えます被识别为向かいます判错).
全站统一: 词汇/仓鼠/听力三练/助词乐高/课程例句/情景对话.
5 候选全比对; 汉字经词库转假名; 假名归一化后加权编辑距离容错,
阈值按目标长度分档, 明显不同词仍判错. */
(function(global){
'use strict';
const KANJI_MAP=[['お婆さん','おばあさん'],['小母さん','おばさん'],['分かります','わかります'],['見ました','みました'],['日本語','にほんご'],['雑誌','ざっし'],['切手','きって'],['来て','きて'],['昨日','きのう'],['友達','ともだち'],['映画','えいが'],['少し','すこし'],['何人','なんにん'],['私','わたし'],['雨','あめ'],['飴','あめ'],['橋','はし'],['箸','はし'],['花','はな'],['鼻','はな'],['本','ほん'],['何','なん']];
let dictCache=null,dictCacheSize=-1;
function dictionary(){
const words=(global&&Array.isArray(global.KOTONOHA_WORDS))?global.KOTONOHA_WORDS:[];
if(dictCache&&dictCacheSize===words.length)return dictCache;
const pairs=[];
words.forEach(w=>{
if(!w||!w.jp||!w.kana||/[/／]/.test(w.kana))return;
if(/[一-鿿]/.test(w.jp))pairs.push([w.jp,w.kana]);
/* ます形等活用形: 词干汉字+假名词尾, 用辞书形读音推词干读音 */
if(w.dictionary&&w.kana&&w.dictionary!==w.jp){
const stem=w.dictionary.replace(/[るうくぐすつぬぶむ]$/,'');
if(stem&&/[一-鿿]/.test(stem)){
/* 读音词干 = kana 去掉末尾一个假名 (一段) 或按五段行推, 近似即可, 只用于识别归一化 */
pairs.push([stem,w.kana.slice(0,-1)]);
}
}
});
pairs.sort((a,b)=>b[0].length-a[0].length);
dictCache=pairs;dictCacheSize=words.length;
return pairs;
}
function normalize(value){
let text=String(value??'').normalize('NFKC');
text=text.replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0x60));
KANJI_MAP.forEach(([k,v])=>{text=text.split(k).join(v);});
dictionary().forEach(([k,v])=>{if(text.includes(k))text=text.split(k).join(v);});
text=text.replace(/[\s\p{P}\p{S}［］〈〉《》〔〕「」『』・]/gu,'');
return text;
}
/* 易混假名对: 替换代价低 (识别器常把え听成い、清浊不分、大小假名混) */
const CONFUSE=new Set();
[['い','え'],['う','お'],['か','が'],['き','ぎ'],['く','ぐ'],['け','げ'],['こ','ご'],
['さ','ざ'],['し','じ'],['す','ず'],['せ','ぜ'],['そ','ぞ'],['た','だ'],['ち','ぢ'],
['つ','づ'],['て','で'],['と','ど'],['は','ば'],['は','ぱ'],['ば','ぱ'],['ひ','び'],
['ふ','ぶ'],['へ','べ'],['ほ','ぼ'],['ゃ','や'],['ゅ','ゆ'],['ょ','よ'],['っ','つ'],
['ぁ','あ'],['ぃ','い'],['ぅ','う'],['ぇ','え'],['ぉ','お'],['ゎ','わ'],['ん','む'],
['ん','ぬ'],['を','お'],['へ','え'],['は','わ'],['づ','ず'],['ぢ','じ'],['ー','う'],
['ー','お'],['ー','い'],['ー','え'],['ー','あ']].forEach(([a,b])=>{CONFUSE.add(a+b);CONFUSE.add(b+a);});
const LIGHT=new Set(['っ','ん','ゃ','ゅ','ょ','ぁ','ぃ','ぅ','ぇ','ぉ','ゎ']);
const indelCost=ch=>ch==='ー'?0.25:(LIGHT.has(ch)?0.5:1);
function subCost(a,b){
if(a===b)return 0;
if(CONFUSE.has(a+b))return 0.4;
return 1;
}
function editDistance(a,b){
const m=a.length,n=b.length;
let prev=new Array(n+1),cur=new Array(n+1);
for(let j=0;j<=n;j++)prev[j]=j===0?0:prev[j-1]+indelCost(b[j-1]);
for(let i=1;i<=m;i++){
cur[0]=prev[0]+indelCost(a[i-1]);
for(let j=1;j<=n;j++){
cur[j]=Math.min(
prev[j]+indelCost(a[i-1]),
cur[j-1]+indelCost(b[j-1]),
prev[j-1]+subCost(a[i-1],b[j-1])
);
}
[prev,cur]=[cur,prev];
}
return prev[n];
}
/* 阈值按目标假名长度分档: 短词严 (防放水), 长句宽 (识别必有出入) */
function allowedDistance(len){
if(len<=2)return 0.4; /* 只容忍易混替换, 整字不同仍判错 */
if(len<=4)return 0.5;
if(len<=6)return 1;
if(len<=10)return 1.5;
if(len<=16)return 2.5;
return Math.max(2.5,len*0.15);
}
function close(heard,target){
const a=normalize(heard),b=normalize(target);
if(!a||!b)return false;
if(a===b)return true;
if(a.includes(b))return true; /* 念全了还带尾巴 */
if(b.includes(a)&&b.length>=8&&a.length>=b.length*0.8)return true; /* 长句念了八成 */
return editDistance(a,b)<=allowedDistance(b.length);
}
/* heardList: 识别 5 候选; targets: 目标的汉字/假名等多种写法, 任一接近即判对 */
function matches(heardList,targets){
const heard=(Array.isArray(heardList)?heardList:[heardList]).filter(Boolean);
const goals=(Array.isArray(targets)?targets:[targets]).filter(Boolean);
return heard.some(h=>goals.some(g=>close(h,g)));
}
const api={normalize,editDistance,allowedDistance,close,matches};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(global)global.KotonohaSpeechMatch=api;
})(typeof window!=='undefined'?window:globalThis);
