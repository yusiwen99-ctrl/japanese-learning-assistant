(function(global){
'use strict';
const root=document.getElementById('grammarDictionaryPanel');
const launch=document.getElementById('openGrammarDictionary');
if(!root||!launch)return;
const groups=[
{id:'particles',label:'助词角色图鉴',items:[
['を · 动作靶心','动作落在谁／什么身上？','把动作的目标圈出来。它回答“做什么”，不是“在哪里做”。','本①を 読む⓪。','读书。','「本①を読む⓪」中，本是阅读对象；「学校⓪で読む⓪」中，学校才是动作舞台。'],
['に · 落脚点／时间点','动作到达的点，或事情发生的时间点。','把「に」想成地图定位针：到达哪里、存在在哪里、几点发生。','学校⓪に 行く⓪。','去学校。','「学校⓪に行く⓪」强调目的地；「学校⓪で勉強⓪する⓪」强调学习发生的地点。'],
['で · 动作舞台／工具','事情在哪里发生？用什么做？','给动作搭一个舞台，也可以指出完成动作所用的工具或手段。','家⓪で ご飯⓪を 食べる②。','在家吃饭。','「学校⓪にいる⓪」说存在地点；「学校⓪で勉強⓪する⓪」说动作地点。'],
['は · 话题聚光灯','先告诉对方“今天我们谈谁／什么”。','把话题放到聚光灯下，后面补充关于它的说明；它不一定是动作主角。','私⓪は 学生⓪です。','我是学生。','「私は学生です」是在介绍“我”；「私は行く」可以带有“至于我，我会去”的对照语感。'],
['が · 主角特写','把新出现、需要强调或回答疑问的主角凸显出来。','像镜头突然推近：谁来了、什么发生了、到底是谁／什么。','雨①が 降る⓪。','下雨了。','「雨が降る」聚焦“雨”这个现象；「今日は雨は降らない」则把雨作为话题或对照。']
]},
{id:'switches',label:'句尾开关对照',items:[
['肯定 ↔ 否定','把句尾开关拨到“是”或“不是”。','名词／な形容词常在句尾切换「です／ではありません」；动词则切换「ます／ません」。','学生⓪です。 ↔ 学生⓪ではありません。','是学生。↔ 不是学生。','「ではありません」是否定判断；动词否定要换成「ません」，不能把两种句尾混用。'],
['现在／将来 ↔ 过去','句尾决定事情落在现在／将来，还是已经发生。','礼貌体动词把「ます」换成「ました」表达过去；名词／な形容词把「です」换成「でした」。','学校⓪へ 行きます⓪。 ↔ 学校⓪へ 行きました⓪。','去学校。↔ 去了学校。','「行きます」可表达习惯或将来的安排；「行きました」表示动作已发生。'],
['礼貌体 ↔ 简体','同一件事，换成正式或日常聊天的语气。','对不熟悉的人、工作场合优先用礼貌体；熟人之间或普通体文章常用简体。','学生⓪です。 ↔ 学生⓪だ。／読む⓪。 ↔ 読みます⓪。','是学生。↔ 是学生（简体）。／读。↔ 读（礼貌体）。','名词／な形容词常见「です ↔ だ」；动词常见「ます ↔ 辞书形」，不是所有词都统一加「だ」。']
]},
{id:'sound',label:'五段动词音变',items:[
['う・つ・る → って','词尾收成促音，再接て。','嘴巴先短暂停一下：う／つ／る 这一组变成「って」。','買う⓪ → 買って⓪ ／ 待つ① → 待って① ／ 作る⓪ → 作って⓪。','买、等待、制作的て形。','口诀：嘴巴“卡一下”，看到う・つ・る，先想「って」。'],
['む・ぶ・ぬ → んで','鼻音接力，变成「んで」。','む・ぶ・ぬ 这一组统一变成「んで」。','飲む① → 飲んで① ／ 遊ぶ⓪ → 遊んで⓪ ／ 死ぬ① → 死んで①。','喝、玩、死的て形。','口诀：む・ぶ・ぬ，鼻音连起来，统一「んで」。'],
['く → いて','清脆的 k 变成「いて」。','词尾「く」在て形里换成「いて」。','書く⓪ → 書いて⓪。','写的て形。','口诀：单独的「く」，先记「いて」；不要套到「行く」。'],
['ぐ → いで','浊音 g 变成「いで」。','和「く」成对记忆，浊音组用「いで」。','泳ぐ⓪ → 泳いで⓪。','游泳的て形。','口诀：く清、ぐ浊；く→いて，ぐ→いで。'],
['す → して','词尾直接换成「して」。','「す」这组不走前面两套，直接变成「して」。','話す⓪ → 話して⓪。','说话的て形。','口诀：看到「す」，就记「して」。'],
['例外：行く → 行って','看起来像「く」，但要单独记。','「行く」的て形不是「行いて」，而是「行って」。','行く⓪ → 行って⓪。','去的て形。','口诀：常用动词「行く」单独记：く组里它走「って」。']
]}
];
let active='particles',query='';
function make(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
function render(){
 root.replaceChildren();
 const head=make('div','grammar-dictionary-head');
 const heading=make('div');heading.append(make('b','', '文法ロジック辞典'),make('p','sub','不背术语，先理解日语句子里的角色和动作逻辑。'));
 const search=make('input','field');search.type='search';search.placeholder='搜索助词、句型、动词词尾…';search.value=query;search.setAttribute('aria-label','搜索语法逻辑');
 search.addEventListener('input',()=>{query=search.value;renderCards();});
 head.append(heading,search);
 const tabs=make('div','grammar-dictionary-tabs');tabs.setAttribute('role','tablist');
 groups.forEach(group=>{const b=make('button','grammar-dictionary-tab'+(active===group.id?' is-active':''),group.label);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(active===group.id));b.addEventListener('click',()=>{active=group.id;render();});tabs.append(b);});
 const cards=make('div','grammar-dictionary-cards');cards.id='grammarDictionaryCards';
 const note=make('p','sub','声调数字标注东京式词汇声调核；⓪表示平板型。助词通常不独立标注声调核，而与前面的词组成声调短语。句中实际音高还会受焦点和语调影响。');
 root.append(head,tabs,note,cards);renderCards();
}
function renderCards(){
 const cards=document.getElementById('grammarDictionaryCards');if(!cards)return;cards.replaceChildren();
 const group=groups.find(g=>g.id===active);
 const items=group.items.filter(item=>item.join(' ').toLowerCase().includes(query.toLowerCase()));
 if(!items.length){cards.append(make('div','empty','没有找到相关内容，试试其他关键词。'));return;}
 items.forEach(item=>{
  const details=make('details','grammar-logic-card');
  const summary=make('summary');summary.append(make('b','',item[0]),make('span','grammar-logic-role',item[1]));
  const body=make('div','grammar-logic-body');body.append(make('p','',item[2]),make('p','grammar-logic-example',item[3]),make('p','sub',item[4]),make('p','grammar-logic-compare','对比记忆：'+item[5]));
  details.append(summary,body);cards.append(details);
 });
}
launch.addEventListener('click',()=>{root.hidden=false;root.scrollIntoView({behavior:'smooth',block:'start'});});
render();
})(window);
