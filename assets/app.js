
/* A page reload must never inherit a stale modal or scroll-lock state. */
(function(){const modal=document.getElementById('modal');if(!modal)return;modal.classList.remove('is-open','is-closing','menu-modal');modal.classList.add('hide');modal.setAttribute('aria-hidden','true');modal.inert=true;document.documentElement.classList.remove('modal-open');document.body.classList.remove('modal-open');document.documentElement.style.overflow='';document.body.style.overflow='';})();
const WORDS=window.KOTONOHA_WORDS;
function applyJapaneseLanguageAttributes(root=document){
 const selectors='.jp,.kana,.script-jp,.example-audio p,.word-example-jp,.n4-dialogue-content b,.n4-question-options,.n4-question-options label,[data-japanese]';
 const mark=element=>{
  if(!element||element.nodeType!==1)return;
  const explicit=element.matches(selectors);
  const leaf=!element.children.length||Array.from(element.children).every(child=>child.tagName==='BR');
  if(explicit||(leaf&&/[\u3040-\u30ff]/.test(element.textContent||'')))element.setAttribute('lang','ja');
 };
 if(root.nodeType===1)mark(root);
 root.querySelectorAll('*').forEach(mark);
}
applyJapaneseLanguageAttributes();
if(typeof MutationObserver!=='undefined'&&document.documentElement){
 const japaneseLanguageObserver=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)applyJapaneseLanguageAttributes(node);})));
 japaneseLanguageObserver.observe(document.documentElement,{childList:true,subtree:true});
}

if(Array.isArray(WORDS))WORDS.forEach(word=>{if(word&&!word.ttsText&&word.kana&&!/[／/]/.test(word.kana)&&/[\u4e00-\u9fff]/.test(word.jp||''))word.ttsText=word.kana;});const N4_CURRICULUM=Array.isArray(window.KOTONOHA_N4_CURRICULUM)?window.KOTONOHA_N4_CURRICULUM:[];const LESSONS=[{"id":"n5-l01","level":"N5","title":"第1课：名词判断句","topics":["AはBです","ではありません","ですか"],"status":"completed","levelTag":"N5"},{"id":"n5-l02","level":"N5","title":"第2课：疑问词与助词","topics":["何","も","の"],"status":"completed","levelTag":"N5"},{"id":"n5-l03","level":"N5","title":"第3课：物品指示词","topics":["これ／それ／あれ／どれ","この／その／あの／どの"],"status":"completed","levelTag":"N5"},{"id":"n5-l04","level":"N5","title":"第4课：地点指示词","topics":["ここ／そこ／あそこ／どこ"],"status":"completed","levelTag":"N5"},{"id":"n5-l05","level":"N5","title":"第5课：存在表达","topics":["あります／います","に"],"status":"completed","levelTag":"N5"},{"id":"n5-l06","level":"N5","title":"第6课：日常动作与ます形","topics":["ます／ません／ました／ませんでした","を"],"status":"completed","levelTag":"N5"},{"id":"n5-l07","level":"N5","title":"第7课：助词与て形","topics":["に／で／へ","て形"],"status":"completed","levelTag":"N5"},{"id":"n5-l08","level":"N5","title":"第8课：い形容词与な形容词","topics":["形容词肯定、否定、过去","形容词连接"],"status":"review","levelTag":"N5"},{"id":"n5-l09","level":"N5","title":"第9课：喜欢、程度副词与から","topics":["好き／嫌い／上手／下手","よく／たくさん／少し／とても／あまり","から（原因、理由）"],"status":"in_progress","levelTag":"N5"},{"id":"n5-l10","level":"N5","title":"第10课：数量词","topics":["一般物品数量：一つ／二つ／三つ","人数与常用量词：一人／二人、枚・本・冊","数量疑问：いくつ／何人"],"status":"locked","levelTag":"N5"},{"id":"n5-l11","level":"N5","title":"第11课：时间、日期与日程","topics":["日期与星期表达","时刻与时间点に","日程安排与时间询问"],"status":"locked","levelTag":"N5"},{"id":"n5-l12","level":"N5","title":"第12课：频率与日常习惯","topics":["いつも／よく／ときどき","あまり／ぜんぜん＋否定","每周次数等频率表达"],"status":"locked","levelTag":"N5_N4"},{"id":"n5-l13","level":"N5","title":"第13课：位置与方位","topics":["上／下／前／後ろ","右／左／隣／間","近く／向かい与存在句"],"status":"locked","levelTag":"N5_N4"},{"id":"n5-l14","level":"N5","title":"第14课：交通方式与移动路线","topics":["交通工具＋で","地点から＋地点まで","に／へ／で的区别","乗ります／降ります／乗り換えます"],"status":"locked","levelTag":"N5_N4"},{"id":"n5-l15","level":"N5","title":"第15课：移动目的","topics":["ます形去ます＋に行きます／来ます","移动目的与目的地表达"],"status":"locked","levelTag":"N5"},{"id":"n5-l16","level":"N5","title":"第16课：ている","topics":["て形＋います","正在进行的动作","动作后的持续状态基础辨析"],"status":"locked","levelTag":"N5"},{"id":"n5-l17","level":"N5","title":"第17课：てから","topics":["て形＋から","先做某事，再做另一件事","动作先后顺序表达"],"status":"locked","levelTag":"N5"},{"id":"n5-l18","level":"N5","title":"第18课：た形","topics":["五段动词た形","一段动词た形","不规则动词た形","た形在句子中的基本使用"],"status":"locked","levelTag":"N5"},{"id":"n5-l19","level":"N5","title":"第19课：经历与动作列举","topics":["た形＋ことがあります","たり～たりします","经历与代表性动作列举"],"status":"locked","levelTag":"N5_N4"},{"id":"n5-l20","level":"N5","title":"第20课：许可与禁止","topics":["てもいいです／てもいいですか","てはいけません","许可与禁止的场景表达"],"status":"locked","levelTag":"N5_N4"},{"id":"n5-l21","level":"N5","title":"第21课：义务与不必","topics":["ない形＋なければなりません（必须）","ない形去い＋なくてもいいです（不必）","义务与免除的场景判断"],"status":"locked","levelTag":"N5"},{"id":"n5-l22","level":"N5","title":"第22课：辞书形与能力","topics":["五段／一段／不规则动词辞书形","辞书形＋ことができます（能力）","趣味は＋辞书形＋ことです"],"status":"locked","levelTag":"N5"},{"id":"n5-l23","level":"N5","title":"第23课：过去经验与动作列举","topics":["た形＋ことがあります（过去经验）","た形＋ことがありません（否定经验）","た形＋り～たりします（动作列举）"],"status":"locked","levelTag":"N5"},{"id":"n5-l24","level":"N5","title":"第24课：给予与接受","topics":["あげます（我给别人）","もらいます（我从别人处得到）","くれます（别人给我或我方）"],"status":"locked","levelTag":"N5"},{"id":"n5-l25","level":"N5","title":"第25课：条件与假设","topics":["た形＋ら（条件与假设）","て形＋も（即使……也……）","形容词与名词的让步表达"],"status":"locked","levelTag":"N5"}];const $=id=>document.getElementById(id);N4_CURRICULUM.forEach(lesson=>{const target=LESSONS.find(item=>item.id===lesson.id);const metadata={id:lesson.id,level:'N4',title:'N4 '+lesson.title,topics:Array.isArray(lesson.topics)?lesson.topics:[],status:'available',levelTag:'N4',curriculum:lesson};if(target)Object.assign(target,metadata);else LESSONS.push(metadata);});const TEST_MODE=new URLSearchParams(window.location.search).get('mode')==='test';const KEY=TEST_MODE?'jpStudyApp_test_v1':'jpStudyApp_v1';let storageReadError=null;let state={known:[],wrong:{},sessions:[],lessonStatus:{},lessonStatusUpdatedAt:{},courseResults:{},courseWrong:{},courseWrongTombstones:{},activePractice:null,timer:{active:false,startedAt:null,lastActivity:0}};
try{const rawSaved=KotonohaStorage.getItem(KEY);const saved=rawSaved===null?null:JSON.parse(rawSaved);if(rawSaved!==null&&(!saved||typeof saved!=='object'||Array.isArray(saved)))throw Error('本机学习记录结构不正确');if(saved){
const arrayKeys=['known','sessions','listeningSessions','examSessions','industryWrong','industryKnowledgeSessions','industryKnowledgeWrong','industryLanguageSessions','industryRoleplaySessions','industryExamSessions','industrySafetySessions','industryQuizSessions','industryListeningSessions'];
const objectKeys=['wrong','lessonStatus','lessonStatusUpdatedAt','courseResults','courseWrong','courseWrongTombstones','timer','trioResults','reviewSchedule'];
for(const key of arrayKeys){if(saved[key]!==undefined&&(!Array.isArray(saved[key])||(key==='known'?saved[key].some(item=>typeof item!=='string'):saved[key].some(item=>!item||typeof item!=='object'||Array.isArray(item)))))throw Error('本机学习记录字段损坏：'+key);}
for(const key of objectKeys){if(saved[key]!==undefined&&(!saved[key]||typeof saved[key]!=='object'||Array.isArray(saved[key])))throw Error('本机学习记录字段损坏：'+key);}
if(saved.activePractice!==undefined&&saved.activePractice!==null&&(!saved.activePractice||typeof saved.activePractice!=='object'||Array.isArray(saved.activePractice)))throw Error('本机未完成练习记录损坏');
if(saved.industryKnowledgeSessionId!==undefined&&typeof saved.industryKnowledgeSessionId!=='string')throw Error('本机专业考核场次标识损坏');
if(Array.isArray(saved.industryWrong)&&saved.industryWrong.some(item=>typeof item.id!=='string'||!item.id.trim()||typeof item.module!=='string'||typeof item.question!=='string'||typeof item.selected!=='string'||typeof item.answer!=='string'))throw Error('本机食品制造业错题记录损坏');
state={...state,...saved};
}}catch(e){storageReadError=e;console.warn('无法读取本机学习记录，已阻止自动覆盖原始数据。',e);}
['known','sessions','listeningSessions','examSessions','industryWrong','industryKnowledgeSessions','industryKnowledgeWrong','industryLanguageSessions','industryRoleplaySessions','industryExamSessions','industrySafetySessions','industryQuizSessions','industryListeningSessions'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[];else state[k]=state[k].filter(item=>k==='known'?typeof item==='string':item&&typeof item==='object'&&!Array.isArray(item));});state.industryWrong=state.industryWrong.filter(item=>typeof item.id==='string'&&item.id.trim()&&typeof item.module==='string'&&typeof item.question==='string'&&typeof item.selected==='string'&&typeof item.answer==='string').map(item=>({...item,reviewed:item.reviewed===true}));
['wrong','lessonStatus','courseResults','courseWrong','courseWrongTombstones','trioResults','reviewSchedule'].forEach(k=>{if(!state[k]||typeof state[k]!=='object'||Array.isArray(state[k]))state[k]={};});
state.timer=state.timer&&typeof state.timer==='object'&&!Array.isArray(state.timer)?{active:false,startedAt:null,lastActivity:0,...state.timer}:{active:false,startedAt:null,lastActivity:0};
if(typeof state.timer.lastActivity!=='number'||!Number.isFinite(state.timer.lastActivity))state.timer.lastActivity=0;
if(typeof state.timer.startedAt!=='number'||!Number.isFinite(state.timer.startedAt)){state.timer.startedAt=null;state.timer.active=false;}
state.timer.active=state.timer.active===true;
let committedStateSnapshot=JSON.parse(JSON.stringify(state));
// Active study sessions remain active across reloads and app backgrounding.
let activePage='home',ticker=null;
function showStorageNotice(message){const el=$('storageNotice');if(!el)return;el.textContent=message;el.classList.add('storage-notice--error');el.classList.remove('hide');}if(TEST_MODE){const badge=$('modeBadge');if(badge){badge.textContent='[测试沙盒模式 - 数据不计入正式学习]';badge.classList.remove('hide');}}if(storageReadError)showStorageNotice('本机学习记录无法正常读取。为避免覆盖原始数据，本次暂不自动保存；请不要清除浏览器网站数据。请先尝试在原浏览器重新打开网站，若问题持续，请保留当前浏览器环境并联系支持。');function commitState(mutatorFn,options={}){if(typeof mutatorFn!=='function')return false;if(storageReadError&&!options.allowRecovery){showStorageNotice('本机学习记录无法正常读取。为避免覆盖原始数据，本次暂不自动保存；请先导出或恢复有效备份。');stats();return false;}const pendingSnapshot=JSON.stringify(state);const saved=KotonohaStorage.commitState({getState:()=>committedStateSnapshot,setState:next=>{state=next;committedStateSnapshot=JSON.parse(JSON.stringify(next));},mutatorFn:next=>{const pending=JSON.parse(pendingSnapshot);Object.keys(next).forEach(key=>delete next[key]);Object.assign(next,pending);mutatorFn(next);},key:KEY,backupKey:options.backupKey,backupValue:options.backupValue,onError:e=>{console.warn('学习数据事务提交失败，已回滚内存状态：',e);showStorageNotice('学习记录保存失败，已恢复到上一次成功保存的状态。请尽快导出 JSON 备份，并检查浏览器存储空间或隐私设置。');}});stats();return saved;}
// Quinn 2026-12-25: N5 已学完 25 课, 首页停在第25课进度走满 (一次性迁移, 不清其他记录)
if(!storageReadError&&!state.n5HomeResume25Migration){const stamp=new Date().toISOString();commitState(s=>{if(!s.lessonStatus||typeof s.lessonStatus!=='object'||Array.isArray(s.lessonStatus))s.lessonStatus={};if(!s.lessonStatusUpdatedAt||typeof s.lessonStatusUpdatedAt!=='object'||Array.isArray(s.lessonStatusUpdatedAt))s.lessonStatusUpdatedAt={};for(let n=1;n<=24;n++){const id='n5-l'+String(n).padStart(2,'0');s.lessonStatus[id]='completed';s.lessonStatusUpdatedAt[id]=stamp;}s.lessonStatus['n5-l25']='in_progress';s.lessonStatusUpdatedAt['n5-l25']=stamp;if(s.activePractice?.module==='foundationLesson'&&s.activePractice.lessonId!=='n5-l25')s.activePractice=null;s.n5HomeResume25Migration=stamp;});}
function save(){if(storageReadError){showStorageNotice('本机学习记录无法正常读取。为避免覆盖原始数据，本次暂不自动保存；请不要清除浏览器网站数据。请先尝试在原浏览器重新打开网站，若问题持续，请保留当前浏览器环境并联系支持。');stats();return false;}return commitState(()=>{});}
if(window.location.hostname==='127.0.0.1'||window.location.hostname==='localhost'){window.__KOTONOHA_TEST__=Object.freeze({get state(){return state;},get foundationIndex(){return foundationIndex;},get listenIndex(){return listenIndex;},get listenScore(){return listenScore;},get listenAnswered(){return listenAnswered;},get examIndex(){return examIndex;},get examScore(){return examScore;},get examAnswered(){return examAnswered;},get industryLangIndex(){return industryLangIndex;},get industryLangScore(){return industryLangScore;},get industryLangAnswered(){return industryLangAnswered;},get industryPracticalIndex(){return industryPracticalIndex;},get industryPracticalScore(){return industryPracticalScore;},get industryPracticalAnswered(){return industryPracticalAnswered;},get industryPracticalOrder(){return industryPracticalOrder;},openLesson:id=>openLesson(id),save:()=>save()});}
function storeActivePractice(snapshot){const saved=commitState(s=>{s.activePractice={...snapshot,updatedAt:new Date().toISOString()};});if(saved)renderResumePracticeNotice();return saved;}
function clearActivePractice(module){if(!module||state.activePractice?.module===module){if(!commitState(s=>{s.activePractice=null;}))return false;renderResumePracticeNotice();return true;}return false;}
function renderPracticeSaveRetry(host,retry){host.innerHTML='<div class="notice" role="alert">成绩暂时未能保存，本页暂时保留当前答题结果。请勿刷新或关闭页面；检查浏览器存储空间后重试。</div><button class="btn" onclick="'+retry+'()">重试保存成绩</button>';}

function preparePracticeStart(module){const current=state.activePractice;if(current){const titles={foundationLesson:'N5课程练习',mockExam:'N5模拟考试',basicListening:'N5基础听力',industryListening:'食品工厂主管指令听力',industryRoleplay:'食品工厂现场角色扮演',industrySafety:'卫生管理与食品安全情景考试',industryQuiz:'食品工厂基础小测',industryPractical:'食品工厂现场综合测验',industryKnowledge:'食品卫生与质量专业考核',industryLanguage:'日语词汇×食品安全配对'};const oldTitle=titles[current.module]||'当前练习';const sameModule=current.module===module;const message=sameModule?'「'+oldTitle+'」尚未完成。重新开始会丢弃当前未完成进度，但不会影响历史成绩。确定重新开始吗？':'你还有未完成的「'+oldTitle+'」。开始新的练习会替换这条未完成进度，历史成绩不会受影响。确定切换吗？';if(!confirm(message))return false;clearActivePractice();}return true;}
function renderResumePracticeNotice(){const host=$('myResumePracticeCard'),details=$('myResumePracticeDetails'),actionsHost=$('myResumePracticeActions');if(!host||!details||!actionsHost)return;const p=state.activePractice;const titles={foundationLesson:'N5课程练习',mockExam:'N5模拟考试',basicListening:'N5基础听力',industryListening:'食品工厂主管指令听力',industryRoleplay:'食品工厂现场角色扮演',industrySafety:'卫生管理与食品安全情景考试',industryQuiz:'食品工厂基础小测',industryPractical:'食品工厂现场综合测验',industryKnowledge:'食品卫生与质量专业考核',industryLanguage:'日语词汇×食品安全配对'};const actions={foundationLesson:resumeFoundationLesson,mockExam:resumeMockExam,basicListening:resumeBasicListening,industryListening:resumeIndustryListening,industryRoleplay:resumeIndustryRoleplay,industrySafety:resumeIndustrySafetyExam,industryQuiz:resumeIndustryQuiz,industryPractical:resumeIndustryPracticalExam,industryKnowledge:resumeIndustryKnowledgeExam,industryLanguage:resumeIndustryLanguageSafety};if(!p||!titles[p.module]||typeof actions[p.module]!=='function'){host.classList.add('hide');details.textContent='';actionsHost.replaceChildren();return;}const progress=p.answered?'第 '+(p.index+1)+' 题已作答':'准备回答第 '+(p.index+1)+' 题';details.textContent=titles[p.module]+' · '+progress+'（进度保存在本机）';actionsHost.replaceChildren();const resume=document.createElement('button');resume.type='button';resume.className='btn';resume.textContent='继续练习';resume.addEventListener('click',()=>actions[p.module]());const discard=document.createElement('button');discard.type='button';discard.className='secondary';discard.textContent='放弃本次练习';discard.addEventListener('click',discardSavedPractice);actionsHost.append(resume,discard);host.classList.remove('hide');}
function discardSavedPractice(){if(!state.activePractice)return;if(!confirm('确定放弃这次未完成的练习吗？不会计入成绩。'))return;clearActivePractice();examActive=false;examAnswered=false;listenActive=false;listenAnswered=false;renderResumePracticeNotice();renderMockQuestionHomeIfIdle();renderListeningHome();}
function renderMockQuestionHomeIfIdle(){if(state.activePractice?.module!=='mockExam'&&!examActive){$('examArea').innerHTML='<div class="lesson"><p>题库共50题：助词15题、词汇15题、语法10题、阅读与听力10题。</p><button class="btn" onclick="startMockExam(\'random25\')">随机抽题 25 题模拟考</button><button class="secondary" style="margin:10px 0 0 8px" onclick="startMockExam(\'all50\')">全量 50 题顺序刷题</button></div>'; $('examProgress').textContent='尚未开始';}}

function sortPracticeSessionsByCompletion(list){return [...(Array.isArray(list)?list:[])].sort((a,b)=>{const at=Date.parse(a?.completedAt||a?.date||'')||0,bt=Date.parse(b?.completedAt||b?.date||'')||0;return at-bt;});}
function latestPracticeSession(list){return sortPracticeSessionsByCompletion(list).pop()||null;}
function renderIndustryProgress(){
 const host=$('industryProgressSummary');if(!host)return;host.innerHTML='';
 const rows=[
 ['食品卫生与质量专业考核',state.industryKnowledgeSessions||[]],
 ['卫生管理与食品安全情景考试',state.industrySafetySessions||[]],
 ['食品工厂基础小测',state.industryQuizSessions||[]],
 ['日语词汇×食品安全配对',state.industryLanguageSessions||[]],
 ['食品工厂现场角色扮演',state.industryRoleplaySessions||[]],
 ['食品工厂现场综合测验',state.industryExamSessions||[]],
 ['N5基础听力训练',state.listeningSessions||[]],
 ['食品工厂主管指令听力',state.industryListeningSessions||[]]
 ];
 let attempts=0;
 rows.forEach(([label,list])=>{
  attempts+=list.length;const latest=latestPracticeSession(list),row=document.createElement('div');row.className='row';row.style.justifyContent='space-between';row.style.padding='9px 0';row.style.borderBottom='1px solid var(--line)';
  const name=document.createElement('span');name.textContent=label;
  const value=document.createElement('b');value.textContent=latest?(latest.score+'/'+latest.total+'（'+(latest.percent??Math.round(latest.score/latest.total*100))+'%）'):'尚未练习';
  row.append(name,value);host.append(row);
 });
 const foot=document.createElement('p');foot.className='sub';foot.style.marginTop='10px';foot.textContent='专项练习累计 '+attempts+' 次。成绩保存在当前浏览器；更换设备或清除浏览器数据前，请先导出备份。';host.append(foot);
 const allWrong=state.industryKnowledgeWrong||[],wrong=allWrong.filter(item=>!item.reviewed);
 const review=document.createElement('div');review.style.marginTop='12px';
 const heading=document.createElement('b');heading.textContent='食品卫生与质量考核待复习错题（'+wrong.length+'）';review.append(heading);
 if(!wrong.length){const empty=document.createElement('p');empty.className='sub';empty.textContent='目前没有待复习专项错题；历史错题仍保存在学习记录中。';review.append(empty);}
 else{wrong.slice(-10).reverse().forEach(item=>{const card=document.createElement('div');card.className='lesson';const q=document.createElement('b');q.textContent=item.q||'题目内容缺失';const answer=document.createElement('p');answer.textContent='正确答案：'+(item.answer||'未记录');const why=document.createElement('p');why.className='sub';why.textContent=item.why||'';const done=document.createElement('button');done.className='secondary';done.textContent='标记已复习';done.onclick=()=>{item.reviewed=true;save();renderIndustryProgress();};card.append(q,answer,why,done);review.append(card);});if(wrong.length>10){const more=document.createElement('p');more.className='sub';more.textContent='当前显示最近10道；历史错题仍保存在备份数据中。';review.append(more);}}
 host.append(review);
}

let pageExitTimer=null;
function go(page){
 if(page==='practice')page='shadowing';
 if(activePage==='vocab'&&page!=='vocab')cancelFlashcardSpeechCheck(true);
 if(window.KotonohaAudio){const audioEngine=window.KotonohaAudio;Promise.resolve().then(()=>{if(!flashcardEncouragementPlaying)audioEngine.stop();});}
 const previousPage=activePage;
 const outgoing=document.getElementById(previousPage);
 const incoming=document.getElementById(page);
 if(previousPage==='shadowing'&&page!=='shadowing'){shadowSessionToken++;resetShadowRecognition();resetShadowStandardPlayback(false);stopShadowPlayback();if(shadowRecorder&&shadowRecorder.state!=='inactive')stopShadowRecording();if(shadowRecognition){resetShadowRecognition();}speakToken++;if('speechSynthesis'in window&&!flashcardEncouragementPlaying)Promise.resolve().then(()=>{if(!flashcardEncouragementPlaying)window.speechSynthesis.cancel();});}
 else if(activePage!==page&&'speechSynthesis'in window&&!flashcardEncouragementPlaying){speakToken++;Promise.resolve().then(()=>{if(!flashcardEncouragementPlaying)window.speechSynthesis.cancel();});}
 if(pageExitTimer!==null){window.clearTimeout(pageExitTimer);pageExitTimer=null;}
 const sections=[...document.querySelectorAll('main section')];
 sections.forEach(section=>{section.classList.remove('is-exiting');if(section!==outgoing&&section!==incoming)section.classList.add('hide');});
 const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(previousPage!==page&&outgoing&&incoming&&!reduceMotion){
  outgoing.classList.remove('hide');
  outgoing.classList.add('is-exiting');
  incoming.classList.remove('hide');
  pageExitTimer=window.setTimeout(()=>{
   if(activePage===page){outgoing.classList.add('hide');outgoing.classList.remove('is-exiting');}
   pageExitTimer=null;
  },160);
 }else{
  sections.forEach(section=>section.classList.toggle('hide',section.id!==page));
 }
 activePage=page;
 if(previousPage!==page)window.scrollTo(0,0);
 document.querySelectorAll('.tabs button').forEach(button=>button.classList.toggle('active',button.dataset.page===page||(button.dataset.page==='practice'&&['listening','shadowing','vocab','grammar','exam'].includes(page))));document.querySelectorAll('.practice-switcher button').forEach(button=>button.classList.toggle('active',button.dataset.practicePage===page));
 if(page==='vocab'){renderWords();renderFlashcard();}
 if(page==='kana'&&window.KotonohaKana)window.KotonohaKana.render();
 if(page==='courses'){const current=currentCourseLesson();expandedCourseLevel=String(current?.level||'N5').toUpperCase();renderLessons();}
 if(page==='grammar')renderGrammar();
 if(page==='listening')renderListeningHome();
 if(page==='shadowing')renderShadowing();
 if(page==='review')renderWrongReview();
 if(page==='industry')renderIndustryWords('全部');
 if(page==='progress')renderIndustryProgress();
}
window.addEventListener('pagehide',()=>cancelFlashcardSpeechCheck(true));
window.addEventListener('beforeunload',()=>cancelFlashcardSpeechCheck(true));
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>go(b.dataset.page));
 // Kana buttons cancel pointer-down's default focus in assets/kana.js; do not blur after pointer-up,
 // because delayed blur can make iOS Safari recompute the visual viewport and shift the document.
const PRACTICE_PAGES=[['listening','听力'],['shadowing','跟读'],['vocab','词汇'],['grammar','语法'],['exam','模拟考试']];function mountPracticeSwitchers(){PRACTICE_PAGES.forEach(([id])=>{const page=$(id);if(!page||page.querySelector('.practice-switcher'))return;const nav=document.createElement('div');nav.className='practice-switcher';nav.setAttribute('aria-label','练习模块');PRACTICE_PAGES.forEach(([target,label])=>{const button=document.createElement('button');button.type='button';button.dataset.practicePage=target;button.textContent=label;button.classList.toggle('active',target===id);button.onclick=()=>go(target);nav.append(button);});page.insertBefore(nav,page.firstChild);});}mountPracticeSwitchers();
function openJapaneseIntro(){
 const content=document.createElement('div');content.className='home-intro-content';
 content.innerHTML='<style>'+
 '.home-intro-content{display:grid;gap:18px;padding:4px 2px;color:var(--text,#29352c)}'+
 '.home-intro-module{background:var(--surface,#fff);border:1px solid var(--line,#e4e7df);border-radius:18px;padding:18px;box-shadow:0 5px 18px rgba(38,52,40,.045)}'+
 '.home-intro-module h3{font-size:21px;line-height:1.4;font-weight:750;margin:0 0 14px}'+
 '.home-intro-module p,.home-intro-module li{font-size:16px;line-height:1.75;margin:0}'+
 '.home-intro-script-grid{display:grid;gap:12px}'+
 '.home-intro-script{display:grid;gap:4px;padding:12px;border-radius:13px;background:var(--surface-soft,#f7f7f1)}'+
 '.home-intro-script strong{font-size:16px}.home-intro-script .script-jp{font-size:19px;font-weight:700;letter-spacing:.06em}'+
 '.home-intro-memory{display:grid;gap:8px;margin:14px 0 0;padding:0;list-style:none}'+
 '.home-intro-memory li{padding-left:13px;border-left:3px solid var(--accent,#71866f)}'+
 '.home-intro-translation{font-size:15.5px!important;color:var(--muted,#68736a);margin:0 0 12px!important}'+
 '.home-intro-wordline{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:7px 5px;padding:12px 8px;border-radius:14px;background:var(--surface-soft,#f7f7f1);overflow-x:auto}'+
 '.home-intro-word{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start;min-width:46px;gap:5px;vertical-align:top}'+
 '.home-intro-word .capsule{display:inline-flex;align-items:center;justify-content:center;min-height:37px;padding:5px 11px;border:1px solid #d6dfd3;border-radius:999px;background:#fff;font-size:17px;font-weight:700;white-space:nowrap}'+
 '.home-intro-word .tag{display:block;min-height:20px;font-size:12px;line-height:1.4;color:var(--muted,#68736a);text-align:center;white-space:nowrap}'+
 '.home-intro-particle{display:inline-flex;align-items:center;justify-content:center;min-height:37px;padding:5px 5px;font-size:16px;font-weight:650;color:#9a594b;white-space:nowrap}'+
 '</style>'+
 '<section class="home-intro-module"><h3>日本語の文字</h3><div class="home-intro-script-grid">'+
 '<div class="home-intro-script"><strong>平假名</strong><span class="script-jp" lang="ja">あいうえお</span><p>ありがとう</p></div>'+
 '<div class="home-intro-script"><strong>片假名</strong><span class="script-jp" lang="ja">アイウエオ</span><p>コーヒー</p></div>'+
 '<div class="home-intro-script"><strong>汉字</strong><span class="script-jp" lang="ja">私・日本・食べる</span></div></div>'+
 '<ul class="home-intro-memory"><li>平假名常用来写日常句子，先把「あいうえお」读熟。</li><li>片假名常用来写外来词，看到「コーヒー」就想到咖啡。</li><li>汉字帮你快速抓住意思，比如「私」「日本」「食べる」。</li></ul></section>'+
 '<section class="home-intro-module"><h3>日本語の構造</h3>'+
 '<p class="home-intro-translation">例句 A：我吃了寿司</p><div class="home-intro-wordline">'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">私</span><span class="tag">主语</span></span><span class="home-intro-particle">は</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">寿司</span><span class="tag">宾语</span></span><span class="home-intro-particle">を</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">食べました</span><span class="tag">谓语</span></span></div>'+
 '<p class="home-intro-translation" style="margin-top:18px!important">例句 B：我晚上9点和小野在家吃了寿司</p><div class="home-intro-wordline">'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">私</span><span class="tag">主语</span></span><span class="home-intro-particle">は</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">夜9時</span><span class="tag">时间</span></span><span class="home-intro-particle">に</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">小野さん</span><span class="tag">同伴</span></span><span class="home-intro-particle">と</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">家</span><span class="tag">地点</span></span><span class="home-intro-particle">で</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">寿司</span><span class="tag">宾语</span></span><span class="home-intro-particle">を</span>'+
 '<span class="home-intro-word" style="display:inline-flex!important;flex-direction:column;align-items:center;justify-content:flex-start"><span class="capsule">食べました</span><span class="tag">谓语</span></span></div></section>';
 $('modalTitle').textContent='';$('modalContent').replaceChildren(content);showModal();$('modal').classList.add('menu-modal');
}
function openHomeCategoryMenu(){const items=[['about','關於日語｜序章','','about'],['reading','日语短文','分主题日语短文与跟读训练','shortReading']];const icons={about:'<svg viewBox="0 0 32 32" role="img" aria-label="新芽"><path d="M16 27V13" stroke="#71866F" stroke-width="1.8" stroke-linecap="round"/><path d="M16 17C7 17 5 11 6 5c7 0 12 3 12 10" fill="#DCE8D9" stroke="#82917D" stroke-width="1.3"/><path d="M16 13c1-6 6-9 12-8 0 6-4 11-12 11" fill="#E8EDE6" stroke="#82917D" stroke-width="1.3"/></svg>',reading:'<svg viewBox="0 0 32 32" role="img" aria-label="東京タワー"><path d="M16 2.2 14.8 8h2.4L16 2.2Z" fill="#C85A48"/><path d="M15 7.5 12.7 13h6.6L17 7.5Z" fill="#C85A48"/><path d="M12.9 12.2h6.2l1.1 3.1H11.8l1.1-3.1Z" fill="#C85A48"/><path d="M10.8 15h10.4l1.7 4H9.1l1.7-4Z" fill="#C85A48"/><path d="M8.9 18.5h14.2l1.6 4.2H7.3l1.6-4.2Z" fill="#C85A48"/><path d="M7.2 22.2h17.6l2.7 5.4c.2.5-.2 1.1-.8 1.1H5.3c-.6 0-1-.6-.8-1.1l2.7-5.4Z" fill="#C85A48"/><path d="M14.7 8.2h2.6M12.4 13.8h7.2M10 16.2h12M8.2 19.8h15.6M6.4 27.2h19.2" stroke="#FFF8EE" stroke-width="1.35" stroke-linecap="round"/><path d="M5.1 28.5q10.9 2.8 21.8 0" fill="none" stroke="#C85A48" stroke-width="1.6" stroke-linecap="round"/></svg>',dictionary:'<svg viewBox="0 0 32 32" role="img" aria-label="文法辞典"><rect x="4.5" y="4.5" width="23" height="23" rx="6" fill="#E8EDE6" stroke="#C8D4C5"/><path d="M10 11h12M10 16h12M10 21h8" stroke="#526A57" stroke-width="1.8" stroke-linecap="round"/></svg>'};const grid=document.createElement('div');grid.className='home-category-menu';items.forEach(([icon,label,description,page])=>{const button=document.createElement('button');button.type='button';button.className='home-category-option home-category-option--'+icon;button.dataset.categoryPage=page;const mark=document.createElement('span');mark.className='menu-icon menu-icon--'+icon;mark.innerHTML=icons[icon];const title=document.createElement('strong');title.textContent=label;const detail=document.createElement('span');detail.textContent=description;button.append(mark,title,detail);button.addEventListener('click',()=>{closeModal();if(page==='about'){openJapaneseIntro();return;}go(page);if(page==='grammar')document.getElementById('openGrammarDictionary')?.click();});grid.append(button);});$('modalTitle').textContent='';$('modalContent').replaceChildren(grid);showModal();$('modal').classList.add('menu-modal');}
let expandedCourseLevel='N5';
function toggleCourseLevel(level){const list=$(level.toLowerCase()+'LessonList');if(!list)return;const lessons=LESSONS.filter(item=>String(item.level||'N5').toUpperCase()===level&&(level!=='N4'||!!item.curriculum));if(!lessons.length){showCourseLevelPreparing(level);return;}const opening=list.classList.contains('hide');list.classList.toggle('hide',!opening);const trigger=$(level.toLowerCase()+'LevelTrigger');if(trigger)trigger.setAttribute('aria-expanded',String(opening));if(opening)expandedCourseLevel=level;}
function showCourseLevelPreparing(level){if(LESSONS.some(item=>String(item.level||'N5').toUpperCase()===level)){expandedCourseLevel=level;renderLessons();return;}$('modalTitle').textContent=level+'｜準備中';const content=document.createElement('div');content.className='detail';const title=document.createElement('h3');title.textContent=level+' コンテンツ追加予定';const message=document.createElement('p');message.textContent='这个等级的课程内容正在筹备中。当前先按照 N5 学习顺序推进；新内容开放后会直接显示在这里，不会影响已有学习记录。';content.append(title,message);$('modalContent').replaceChildren(content);showModal();}
function currentCourseLesson(){const active=state.activePractice;if(active?.module==='foundationLesson'&&active.lessonId){const found=LESSONS.find(item=>item.id===active.lessonId);if(found)return found;}const inProgress=LESSONS.filter(item=>(state.lessonStatus?.[item.id]||item.status)==='in_progress').sort((a,b)=>(Date.parse(state.lessonStatusUpdatedAt?.[b.id]||'')||0)-(Date.parse(state.lessonStatusUpdatedAt?.[a.id]||'')||0));if(inProgress.length)return inProgress[0];const reviewed=LESSONS.filter(item=>(state.lessonStatus?.[item.id]||item.status)==='review');return reviewed[reviewed.length-1]||LESSONS.find(item=>(state.lessonStatus?.[item.id]||item.status)!=='locked')||LESSONS[0]||null;}
function renderHomeResumeCard(){const title=$('homeResumeTitle');if(!title)return;const lesson=currentCourseLesson();if(!lesson){title.textContent='课程内容准备中';return;}title.textContent=lesson.id==='n5-l09'?'N5・第9课「から」原因与理由表达':(String(lesson.level||'N5')+'・'+lesson.title.replace(/^N5[・\s]*/,'')).replace('：','｜');}
function resumeCurrentLesson(){const lesson=currentCourseLesson();if(!lesson)return;expandedCourseLevel=String(lesson.level||'N5').toUpperCase();go('courses');renderLessons();if(state.activePractice?.module==='foundationLesson'&&state.activePractice.lessonId===lesson.id){resumeFoundationLesson();return;}openLesson(lesson.id);}
function renderLessons(){['N5','N4','N3'].forEach(level=>{const el=level==='N5'?$('lessonList'):$(level.toLowerCase()+'LessonList');if(!el)return;el.innerHTML='';const lessons=LESSONS.filter(item=>String(item.level||'N5').toUpperCase()===level&&(level!=='N4'||!!item.curriculum));lessons.forEach(l=>{const status=state.lessonStatus[l.id]||l.status,locked=!!l.placeholder,levelLabel=({N5:'N5核心候选',N5_N4:'N5/N4边界',N4:'N4衔接',review:'综合复习'})[l.levelTag]||'等级待复核';const d=document.createElement('div');d.className='lesson';d.style.cursor='pointer';d.setAttribute('role','button');d.setAttribute('tabindex','0');d.dataset.lessonId=l.id;const h=document.createElement('h3');h.textContent=l.title;const topics=document.createElement('p');topics.textContent=l.topics.join(' · ')||'课程内容待编排';const meta=document.createElement('p');meta.className='sub';meta.textContent=levelLabel+' · '+(status==='completed'?'已完成':status==='review'?'持续复习':status==='in_progress'?'正在学习':locked?'内容准备中':'待学习');const action=document.createElement('p');action.className='sub';action.style.marginTop='8px';action.textContent=locked?'课程内容准备中':'点击查看课程详情 →';d.append(h,topics,meta,action);d.addEventListener('click',()=>openLesson(l.id));d.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openLesson(l.id);}});el.append(d);});if(level==='N5'){const reviewCard=document.createElement('div');reviewCard.className='n5-review-shortcut';reviewCard.id='n5-review-shortcut';reviewCard.style.cursor='pointer';reviewCard.style.background='var(--surface,#fff)';reviewCard.style.border='1px solid var(--line,#e4e7df)';reviewCard.style.borderRadius='16px';reviewCard.style.padding='16px';reviewCard.style.marginTop='12px';reviewCard.setAttribute('role','button');reviewCard.setAttribute('tabindex','0');const reviewTitle=document.createElement('h3');reviewTitle.textContent='N5 全科目总复习';const reviewText=document.createElement('p');reviewText.textContent='核心助词、五种动词活用速查与20道综合实战测试';const reviewAction=document.createElement('p');reviewAction.className='sub';reviewAction.textContent='打开总复习 →';reviewCard.append(reviewTitle,reviewText,reviewAction);reviewCard.addEventListener('click',openN5ComprehensiveReview);reviewCard.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openN5ComprehensiveReview();}});el.append(reviewCard);}});const n5=$('n5LessonList');if(n5){const open=expandedCourseLevel==='N5';n5.classList.toggle('hide',!open);$('n5LevelTrigger')?.setAttribute('aria-expanded',String(open));}['N4','N3'].forEach(level=>{const list=$(level.toLowerCase()+'LessonList'),trigger=$(level.toLowerCase()+'LevelTrigger');if(list){const open=expandedCourseLevel===level;list.classList.toggle('hide',!open);trigger?.setAttribute('aria-expanded',String(open));}});}
const FOUNDATION_LESSONS={
'n5-l01':{title:'N5 第1课｜名词判断句',intro:'用「は」提出主题，用「です」礼貌地说明身份、职业或属性。',sections:[
['一、基本句型','A は B です。','「は」写作は、读作 wa；提示句子的主题。「です」放在句尾，使表达礼貌。','私は学生です。｜我是学生。','私は中国人です。｜我是中国人。'],
['二、否定句','A は B ではありません。','礼貌否定常用「ではありません」，口语也常说「じゃありません」。','私は先生ではありません。｜我不是老师。','田中さんは学生じゃありません。｜田中不是学生。'],
['三、疑问句','A は B ですか。','句尾加「か」构成一般疑问句。回答可用「はい、そうです」或「いいえ、ちがいます」。','あなたは会社員ですか。｜你是公司职员吗？','はい、会社員です。｜是的，我是公司职员。']],
questions:[
['「私は学生（　）。」选择正确形式。',['です','ます','あります','います'],0,'名词判断句用「名词です」；「ます」用于动词。'],
['「我不是老师。」哪句正确？',['私は先生です。','私は先生ではありません。','私は先生ます。','私は先生あります。'],1,'名词句的礼貌否定是「ではありません」。'],
['把「あなたは中国人です」变成疑问句，应加什么？',['ね','を','か','に'],2,'一般疑问句在句尾加「か」。']]},
'n5-l02':{title:'N5 第2课｜疑问词与助词',intro:'学习用疑问词询问物品、所属与人物，并理解「も」「の」的基本作用。',sections:[
['一、疑问词「何」','何（なん／なに）','「何」表示“什么”。读音会随搭配变化，例如「何ですか」常读なん，「何を」常读なにを。','これは何ですか。｜这是什么？','何を食べますか。｜吃什么？'],
['二、助词「も」','名词 + も','「も」表示“也”，替代原本表示主题或对象的助词。','私も学生です。｜我也是学生。','田中さんも日本人です。｜田中也是日本人。'],
['三、助词「の」','名词 + の + 名词','「の」连接两个名词，表示所属、属性或类别。','これは私の本です。｜这是我的书。','日本語の先生です。｜是日语老师。']],
questions:[
['「这是我的书。」哪句正确？',['これは私の本です。','これは私も本です。','これは私を本です。','これは私に本です。'],0,'「の」连接「私」和「本」，表示“我的”。'],
['「我也是学生。」应使用哪个助词？',['は','も','を','で'],1,'「も」表示“也”，这里替代「は」。'],
['「何を食べますか」中的「何」表示什么？',['谁','哪里','什么','什么时候'],2,'「何」表示“什么”；这里询问吃什么。']]},
'n5-l03':{title:'N5 第3课｜物品指示词',intro:'根据物品与说话双方的距离，选择「これ／それ／あれ」，并掌握连体形式。',sections:[
['一、独立指示物品','これ／それ／あれ／どれ','これ：靠近说话人；それ：靠近听话人或刚提到的物品；あれ：离双方都远；どれ：哪一个。','これは本です。｜这是书。','それは何ですか。｜那是什么？'],
['二、放在名词前','この／その／あの／どの + 名词','这组词必须放在名词前，不能单独代替物品。','この本は私のです。｜这本书是我的。','どのかばんですか。｜是哪一个包？'],
['三、提问与确认','そうですか。','「そうですか」常表示“这样啊／是吗”，用于回应刚听到的信息。','あれは山田さんの車です。｜那是山田的车。','そうですか。｜这样啊。']],
questions:[
['靠近说话人的物品，用哪个词？',['それ','あれ','これ','どれ'],2,'「これ」指靠近说话人的物品。'],
['「（　）本は日本語の本です。」指“这本书”，应选？',['この','これ','ここ','こちら'],0,'名词前使用「この + 名词」，不能单独用「これ」。'],
['「哪一个包？」正确表达是？',['どれかばん','どのかばん','これかばん','そのどれ'],1,'「どの」后面必须接名词：「どのかばん」。']]},
'n5-l04':{title:'N5 第4课｜地点指示词',intro:'用地点指示词询问和说明位置，也学习礼貌的方向表达。',sections:[
['一、地点指示词','ここ／そこ／あそこ／どこ','ここ：说话人所在处；そこ：听话人附近或双方已知的位置；あそこ：离双方都远；どこ：哪里。','ここは教室です。｜这里是教室。','トイレはどこですか。｜洗手间在哪里？'],
['二、礼貌表达','こちら／そちら／あちら／どちら','可用于更礼貌地指示方向、地点或询问方位。','受付はこちらです。｜接待处在这边。','駅はどちらですか。｜车站在哪边？'],
['三、询问地点','地点 + は + どこですか。','询问某个设施或地点在哪里。回答时可用「ここ／そこ／あそこ」或具体地点。','銀行はどこですか。｜银行在哪里？','あそこです。｜在那边。']],
questions:[
['「这里是学校。」正确表达是？',['ここは学校です。','これ学校です。','そこを学校です。','どこは学校です。'],0,'「ここ」表示“这里”，用于地点。'],
['询问“厕所在哪里？”应说？',['トイレは何ですか。','トイレはどこですか。','トイレはだれですか。','トイレはいつですか。'],1,'「どこ」是询问地点的疑问词。'],
['更礼貌地询问“车站在哪边？”应选？',['駅はどちらですか。','駅はどれですか。','駅はどのですか。','駅はなにですか。'],0,'「どちら」是「どこ」较礼貌的方向、地点表达。']]},
'n5-l05':{title:'N5 第5课｜存在表达',intro:'区分无生命物品与人、动物的存在表达，掌握地点助词「に」。',sections:[
['一、物品或植物存在','地点 に あります','「あります」用于物品、植物等无生命事物的存在。','机の上に本があります。｜桌子上有书。','部屋にテレビがあります。｜房间里有电视。'],
['二、人或动物存在','地点 に います','「います」用于人和动物的存在。','教室に先生がいます。｜教室里有老师。','公園に犬がいます。｜公园里有狗。'],
['三、存在句的助词','地点 に + が + あります／います','「に」标记存在的地点；「が」标记存在的人或物。询问存在物常用「何がありますか」。','冷蔵庫に牛乳があります。｜冰箱里有牛奶。','部屋に誰がいますか。｜房间里有谁？']],
questions:[
['桌子上有书，应使用哪个动词？',['います','あります','します','です'],1,'书是物品，用「あります」。'],
['教室里有老师，应使用哪个动词？',['あります','います','なります','します'],1,'老师是人，用「います」。'],
['表示“房间里有猫”，地点后面应使用哪个助词？',['を','で','に','へ'],2,'存在的地点用「に」标记。']]},
'n5-l06':{title:'N5 第6课｜日常动作与ます形',intro:'学习动词礼貌体的现在、否定、过去和过去否定，并掌握动作对象助词「を」。',sections:[
['一、ます形四种形式','ます／ません／ました／ませんでした','ます：现在或习惯；ません：不做；ました：过去做了；ませんでした：过去没做。','毎日水を飲みます。｜每天喝水。','昨日は勉強しませんでした。｜昨天没有学习。'],
['二、动作对象','名词 + を + 动词','「を」写作を，读作 o，标记动作直接作用的对象。','ご飯を食べます。｜吃饭。','日本語を勉強します。｜学习日语。'],
['三、时间表达','时间 + に（具体时刻）','具体钟点等明确时间点常用「に」；「毎日」「今日」等时间词通常不加「に」。','七時に起きます。｜七点起床。','毎日日本語を勉強します。｜每天学习日语。']],
questions:[
['「昨日、本を（　）。」表达“昨天读了书”。',['読みます','読みません','読みました','読みませんでした'],2,'过去肯定使用「ました」：読みました。'],
['「吃苹果」中的苹果后面应使用哪个助词？',['は','を','に','が'],1,'动作对象用「を」：りんごを食べます。'],
['「我昨天没有学习。」正确表达是？',['昨日勉強します。','昨日勉強しました。','昨日勉強しませんでした。','昨日勉強しません。'],2,'过去否定使用「ませんでした」。']]},
'n5-l07':{title:'N5 第7课｜助词与て形',intro:'先判断动词类别，再按词尾变化て形；同时区分「に／で／へ」的地点与移动用法。',sections:[
['一、助词「に」「で」「へ」','地点に／地点で／地点へ','「に」标记到达点或存在地点；「で」标记动作发生场所或手段；「へ」强调移动方向，写作へ、读作 e。','学校に行きます。｜去学校。','図書館で勉強します。｜在图书馆学习。'],
['二、て形的用途','て形＋ください／て形连接动作','て形可连接连续动作，也可接「ください」表达礼貌请求。て形本身不是时态，需结合后续表达理解。','朝ご飯を食べて、学校へ行きます。｜吃完早饭后去学校。','ここに名前を書いてください。｜请在这里写名字。'],
['三、先判断动词类别','五段动词／一段动词／不规则动词','①一段动词：辞书形通常以「る」结尾，且「る」前一拍为い段或え段，如食べる、見る；变化时去る。②五段动词：词尾在う段音（う・く・ぐ・す・つ・ぬ・ぶ・む・る），活用时词尾在う段与其他段之间变化。③不规则动词只有「する」「来る（くる）」。注意：不能只凭「る」判断一段；帰る、入る、走る、切る、知る等是特殊五段动词。','食べる → 一段动词｜去る：食べて。','帰る → 五段动词｜る→って：帰って。'],
['四、五段音变①：う・つ・る','词尾う／つ／る → って','五段动词以「う、つ、る」结尾时，去掉原词尾，改成促音「っ」再加「て」。不要误写成「いて」。','買う → 買って｜买。','待つ → 待って；帰る → 帰って｜等待；回去。'],
['五、五段音变②：む・ぶ・ぬ','词尾む／ぶ／ぬ → んで','五段动词以「む、ぶ、ぬ」结尾时，词尾变成拨音「ん」，再加「で」。','飲む → 飲んで｜喝。','遊ぶ → 遊んで；死ぬ → 死んで｜玩；死。'],
['六、五段音变③：く・ぐ','く → いて；ぐ → いで','五段动词以「く」结尾时通常变「いて」；以「ぐ」结尾时变「いで」。重要例外：「行く」不按一般规则变成「行いて」，而是「行って」。','書く → 書いて｜写。','泳ぐ → 泳いで；行く → 行って｜游泳；去。'],
['七、五段音变④：す','词尾す → して','五段动词以「す」结尾时，把「す」变成「し」再加「て」。注意「話す」是五段动词，不是一段动词。','話す → 話して｜说话。','貸す → 貸して｜借出。'],
['八、一段与不规则动词','一段：去る＋て；する→して；来る→来て（きて）','一段动词去掉「る」直接加「て」。不规则动词「する」变「して」；「来る」变「来て」，读作「きて」。','食べる → 食べて；見る → 見て｜吃；看。','勉強する → 勉強して；来る → 来て（きて）｜学习；来。']],
questions:[
['“在图书馆学习”中的地点助词应选？',['に','で','へ','を'],1,'动作发生的场所用「で」。'],
['「食べる」属于哪一类动词？',['五段动词','一段动词','不规则动词','形容词'],1,'「食べる」的「る」前是え段「べ」，属于一段动词。'],
['「帰る」应判断为哪一类？',['一段动词','不规则动词','特殊五段动词','な形容词'],2,'「帰る」虽然る前是え段，但属于特殊五段动词，て形为帰って。'],
['「買う」的て形是哪一个？',['買いて','買って','買んで','買して'],1,'五段动词う结尾：う→って，買う→買って。'],
['「飲む」的て形是哪一个？',['飲みて','飲んで','飲って','飲いて'],1,'五段动词む结尾：む→んで，飲む→飲んで。'],
['「書く」的て形是哪一个？',['書いて','書って','書んで','書して'],0,'五段动词く结尾通常变「いて」：書く→書いて。'],
['「行く」的て形是哪一个？',['行いて','行って','行んで','行して'],1,'「行く」是五段动词て形的特殊例外，必须记作「行って」。'],
['「話す」的て形是哪一个？',['話って','話んで','話して','話いて'],2,'五段动词す结尾：す→して，話す→話して。'],
['「来る」的て形及读音是哪一个？',['来て（きて）','来って（くって）','来いて（きいて）','来んで（くんで）'],0,'不规则动词「来る（くる）」变为「来て」，读作「きて」。'],
['“请在这里写名字。”正确表达是哪一个？',['ここに名前を書いてください。','ここで名前を書きますください。','ここへ名前を書いてください。','ここに名前を書いてです。'],0,'动作发生在这里可用「で」，但本句「ここに名前を書く」中的「に」标记写入位置；请求形式为动词て形＋ください。']
]},'n5-l08':{title:'N5 第8课｜い形容词与な形容词',vocabLesson:'第8课',intro:'本课系统掌握い形容词与な形容词的分类、现在肯定/否定、过去肯定/否定，以及用「～くて／～で」连接性质。特别注意「きれい」虽然以い结尾，仍然是な形容词。',sections:[
['一、い形容词：肯定、否定与过去','い形容词去い＋くない／かった／くなかった','分类：词典形通常以「い」结尾，如おいしい、高い、寒い。肯定礼貌体直接加「です」；否定把词尾「い」变「くないです」（也可说「くありません」）；过去肯定变「かったです」；过去否定变「くなかったです」。','このりんごはおいしいです。｜这个苹果很好吃。','この店は高くないです。｜这家店不贵。',['example_n5_l08_01','example_n5_l08_02','example_n5_l08_04','example_n5_l08_05'],['昨日は寒かったです。｜昨天很冷。','昨日は寒くなかったです。｜昨天不冷。']],
['二、な形容词：肯定、否定与过去','な形容词＋です／ではありません／でした','分类：な形容词在名词前修饰时要加「な」，如静かな部屋、便利な店；作句尾谓语时直接接「です」。否定为「ではありません／じゃありません」；过去肯定为「でした」；过去否定为「ではありませんでした」。易错：「きれい」「ゆうめい」属于な形容词，不按い形容词变化。','この部屋は静かです。｜这个房间很安静。','この部屋は静かではありません。｜这个房间不安静。',['example_n5_l08_03',null]],
['三、形容词连接：～くて／～で','い形容词：去い＋くて；な形容词：＋で','连接两个性质时，い形容词去掉词尾「い」加「くて」；な形容词直接加「で」。后面继续描述同一对象。连接形式不等于过去式。','このりんごはおいしくて、大きいです。｜这个苹果又好吃又大。','この部屋は静かで、きれいです。｜这个房间既安静又漂亮。',['example_n5_l08_07','example_n5_l08_06']]
],dialogue:{id:'dialogue_n5_l08_01',title:'场景对话：评价店铺与房间',text:'この店はどうですか。\n安くて、おいしいです。\n部屋はどうですか。\n静かで、きれいです。\n昨日は寒かったですか。\nはい、寒かったです。',zh:'这家店怎么样？\n又便宜又好吃。\n房间怎么样？\n既安静又漂亮。\n昨天很冷吗？\n是的，很冷。'},listening:[
{id:'listen_n5_l08_01',title:'听力一：形容词连接',text:'このりんごは大きくて、おいしいです。あの店は安いです。',zh:'这个苹果又大又好吃。那家店很便宜。'},
{id:'listen_n5_l08_02',title:'听力二：过去形与な形容词',text:'昨日は寒かったです。部屋は静かで、きれいでした。',zh:'昨天很冷。房间既安静又漂亮。'}
],questions:[
['「おいしい」的礼貌否定形式是哪一个？',['おいしいくないです','おいしくないです','おいしではありません','おいしかったです'],1,'い形容词否定：去掉い，加くないです。'],
['「高い」的过去肯定形式是哪一个？',['高いでした','高くでした','高かったです','高くないです'],2,'い形容词过去肯定：い→かった，高い→高かったです。'],
['「寒い」的过去否定形式是哪一个？',['寒いではありませんでした','寒くなかったです','寒かったくないです','寒くありませんでしたです'],1,'い形容词过去否定：去い加くなかったです。'],
['「静か」在句尾作礼貌肯定谓语，应说？',['静かいです','静かなです','静かです','静かくです'],2,'な形容词作谓语时直接接です；名词前才用静かな＋名词。'],
['「きれい」属于哪一类形容词？',['い形容词','な形容词','五段动词','不规则动词'],1,'「きれい」虽以い结尾，但属于な形容词，否定是きれいではありません。'],
['「便利」的过去肯定形式是哪一个？',['便利かったです','便利でした','便利くでした','便利ではありません'],1,'な形容词过去肯定：词干＋でした。'],
['「この店は高く（　）。」表达“这家店不贵”。',['ないです','でした','で','かったです'],0,'い形容词否定：高い→高くないです。'],
['“房间既安静又漂亮。”正确表达是哪一个？',['静かくて、きれいです','静かで、きれいです','静かく、きれいです','静かに、きれいです'],1,'な形容词连接用「で」：静か＋で。'],
['“苹果又好吃又大。”正确表达是哪一个？',['おいしいで、大きいです','おいしくて、大きいです','おいしで、大きいです','おいしいくて、大きいです'],1,'い形容词连接：去掉い加くて，おいしい→おいしくて。']
]},
'n5-l09':{title:'N5 第9课｜好き・嫌い・程度副词・から',vocabLesson:'第9课',intro:'学习表达喜欢与不喜欢、擅长与不擅长，掌握五种程度副词的肯定／否定搭配，并用「から」说明原因和理由。',sections:[
['一、好き／嫌い・上手／下手','名词が好きです／嫌いです；名词が上手です／下手です','「好き・嫌い・上手・下手」都是な形容词。描述喜好或擅长对象时，常用「对象が＋好き／嫌い／上手／下手です」。不要把「好き」当作动词；「大好き」表示非常喜欢。','日本語が好きです。｜我喜欢日语。','納豆はあまり好きではありません。｜我不太喜欢纳豆。',['example_n5_l09_01','example_n5_l09_02','example_n5_l09_03',null],['私は料理が上手です。｜我擅长做饭。','私は歌が下手です。｜我不擅长唱歌。']],
['二、程度副词','よく・たくさん・少し・とても・あまり','よく表示经常或频率高；たくさん表示数量多；少し表示少量；とても修饰肯定程度；あまり通常与否定搭配，表示“不太……”。よく、たくさん、少し可用于肯定句；あまり＋否定是本课重点。','英語が少しわかります。｜我懂一点英语。','毎日、日本語を四時間勉強します。｜每天学习日语四小时。',['example_n5_l09_04','example_n5_l09_06','example_n5_l09_07',null,null,null],['水をよく飲みます。｜经常喝水。','日本語をたくさん勉強します。｜大量学习日语。','今日はあまりテレビを見ません。｜今天不怎么看电视。','この料理はとてもおいしいです。｜这道菜非常好吃。']],
['三、原因・理由「から」','原因句＋から、结果句','「から」放在原因或理由句之后，表示“因为……所以……”。礼貌体中，名词／な形容词可用「ですから」，动词可用「ますから」；い形容词可用「ですから」。原因放在前面，后半句说明结果、判断或行动。','日本語が好きですから、毎日勉強します。｜因为喜欢日语，所以每天学习。','今日は雨ですから、出かけません。｜因为今天下雨，所以不出门。',['example_n5_l09_05','example_n5_l09_kara_01','example_n5_l09_kara_02','example_n5_l09_kara_03'],['日本語が好きですから、毎日勉強します。｜因为喜欢日语，所以每天学习。','昨日は寒かったですから、窓を開けませんでした。｜因为昨天很冷，所以没有开窗。']]
],dialogue:{id:'dialogue_n5_l09_01',title:'场景对话：喜欢日语的理由',text:'日本語が好きですか。\nはい、大好きです。\nどうして毎日勉強しますか。\n日本語が好きですから、毎日勉強します。\n納豆も好きですか。\nいいえ、納豆はあまり好きではありません。',zh:'你喜欢日语吗？\n是的，非常喜欢。\n为什么每天学习？\n因为喜欢日语，所以每天学习。\n你也喜欢纳豆吗？\n不，我不太喜欢纳豆。'},listening:[
{id:'listen_n5_l09_01',title:'听力一：喜欢与理由',text:'日本語が好きですから、毎日勉強します。英語はあまりわかりません。',zh:'因为喜欢日语，所以每天学习。我不太懂英语。'},
{id:'listen_n5_l09_02',title:'听力二：喜欢与不喜欢',text:'私は寿司が大好きです。納豆はあまり好きではありません。',zh:'我非常喜欢寿司。我不太喜欢纳豆。'}
],questions:[
['「我喜欢日语。」正确表达是哪一个？',['日本語を好きです。','日本語が好きです。','日本語で好きです。','日本語に好きです。'],1,'表达喜欢的对象通常使用「が」：日本語が好きです。'],
['「嫌い」属于哪一类词？',['い形容词','な形容词','五段动词','助词'],1,'好き、嫌い、上手、下手都是な形容词。'],
['「私は料理が（　）です。」表达“我擅长做饭”。',['上手','上手い','上手く','上手な'],0,'「上手」是な形容词，句尾作谓语时直接接「です」。'],
['「あまり」通常与哪种句子搭配？',['肯定句','否定句','命令句','疑问词'],1,'程度副词「あまり」表达“不太……”时，通常与否定形式搭配。'],
['「よく水を飲みます」中的「よく」表示什么？',['很少','经常','完全不','昨天'],1,'「よく」可表示频率高，即“经常”。'],
['“我懂一点英语。”正确表达是哪一个？',['英語が少しわかります。','英語があまりわかります。','英語を少しです。','英語に少しわかります。'],0,'「少し」表示少量；「わかります」前的对象常用「が」。'],
['「今日は雨ですから、出かけません。」中的「から」表示什么？',['比较','原因／理由','时间先后','邀请'],1,'「原因句＋から、结果句」用于说明原因和理由。'],
['「昨日は寒かったですから」中的原因部分使用了哪种形式？',['名词＋ですから','い形容词过去式＋ですから','动词て形＋から','辞书形＋前に'],1,'「寒かったです」是い形容词过去肯定礼貌体，后接「から」说明理由。'],
['“因为喜欢日语，所以每天学习。”正确表达是哪一个？',['日本語が好きですから、毎日勉強します。','日本語が好きです、毎日勉強しますから。','日本語を好きですから、毎日勉強します。','日本語が好きから、毎日勉強しますです。'],0,'礼貌体使用「好きですから」，原因在前、结果在后。']
]},
'n5-l10':{title:'N5 第10课｜数量词',intro:'学习常见物品数量、人数，以及「枚／本／冊」三种常用助数词。',sections:[
 ['一、一般物品数量','一つ／二つ／三つ……','不指定物品类别时，可使用和语数量词：一つ（ひとつ）、二つ（ふたつ）、三つ（みっつ）……十（とお）。询问数量时使用「いくつ」。','りんごを三つください。｜请给我三个苹果。','りんごをいくつ買いましたか。｜买了几个苹果？',['example_n5_l10_01','example_n5_l10_02']],
 ['二、人数','一人（ひとり）／二人（ふたり）／何人（なんにん）','人数的前两项读法特殊：一人读ひとり，二人读ふたり；三人起通常为数字＋にん。询问人数用「何人（なんにん）」。','学生が一人います。｜有一名学生。','学生が二人います。｜有两名学生。',['example_n5_l10_03','example_n5_l10_04','example_n5_l10_05'],['学生は何人いますか。｜有几名学生？']],
 ['三、枚・本・冊','数字 + 助数词','枚用于纸、照片等薄而扁平的物品；本用于笔、瓶、树等细长物；冊用于书和笔记本。注意「一本」读いっぽん、「一冊」读いっさつ。','紙を一枚ください。｜请给我一张纸。','本を二冊買いました。｜买了两本书。',['example_n5_l10_06','example_n5_l10_07']]],
 questions:[
 ['「一つ」的读音是哪一个？',['ひとつ','いちつ','ひとっつ','いっつ'],0,'和语数量词「一つ」读作「ひとつ」。'],
 ['「二つ」的读音是哪一个？',['につ','ふたつ','ふっつ','にっつ'],1,'和语数量词「二つ」读作「ふたつ」。'],
 ['「三つ」的读音是哪一个？',['さんつ','みつ','みっつ','さんっつ'],2,'「三つ」读作「みっつ」，中间有促音。'],
 ['「四つ」的读音是哪一个？',['よんつ','よっつ','しつ','よつ'],1,'「四つ」读作「よっつ」。'],
 ['「五つ」的读音是哪一个？',['いつつ','ごつ','いつっつ','ごっつ'],0,'「五つ」读作「いつつ」。'],
 ['“一个人”的正确读法是哪一个？',['いちにん','ひとり','いっぴと','ひとにん'],1,'人数中「一人」读作「ひとり」，属于特殊读法。'],
 ['“两个人”的正确读法是哪一个？',['ににん','ふたり','ふたにん','にたり'],1,'人数中「二人」读作「ふたり」，属于特殊读法。'],
 ['询问“有几个人？”应使用哪一个？',['いくつ','なんまい','なんにん','なんさつ'],2,'询问人数使用「何人（なんにん）」。'],
 ['「いくつ」主要询问什么？',['几个人','几本书','几个／多少个','几点钟'],2,'「いくつ」用于询问不指定类别的一般物品数量。'],
 ['纸张、照片等薄而扁平的物品通常使用哪个助数词？',['本','枚','冊','人'],1,'「枚（まい）」用于纸张、照片等薄而扁平的物品。'],
 ['笔、瓶等细长物品通常使用哪个助数词？',['冊','人','本','枚'],2,'「本（ほん）」用于笔、瓶等细长物品。'],
 ['书籍通常使用哪个助数词？',['枚','本','人','冊'],3,'「冊（さつ）」用于书籍、笔记本等成册物品。'],
 ['「一本」的正确读音是哪一个？',['いちほん','いっぽん','ひとほん','いちぼん'],1,'「一本」读作「いっぽん」。'],
 ['「一冊」的正确读音是哪一个？',['いちさつ','いっさつ','ひとさつ','いちざつ'],1,'「一冊」读作「いっさつ」。'],
 ['“请给我三个苹果。”哪句正确？',['りんごを三人ください。','りんごを三冊ください。','りんごを三つください。','りんごを三枚ください。'],2,'一般物品没有指定专用助数词时，可以用「三つ（みっつ）」。']]
},
'n5-l11':{"id":"n5-l11","title":"N5 第11课｜时间、日期与日程","intro":"学习日期、星期与具体时刻，掌握时间点「に」及日程询问和安排。","sections":[["第1部分：日期与星期","月・日・曜日","日期用「月＋日」，星期用「月曜日」至「日曜日」。询问日期用「何月何日」，星期用「何曜日」。一日、二日、三日等有特殊读法。","今日は十二月十二日です。｜今天是十二月十二日。","明日は月曜日です。｜明天是星期一。",["example_n5_l11_01","example_n5_l11_02"]],["第2部分：具体时刻与时间点に","时刻＋に＋动作","询问时刻用「何時」「何時に」。具体时刻后加「に」；「今日、明日、毎日」等相对时间通常不加「に」。","毎朝七時に起きます。｜我每天早上七点起床。","日曜日に友達に会います。｜星期日和朋友见面。",["example_n5_l11_03","example_n5_l11_04"]],["第3部分：日程询问与安排","いつ／何時に／何曜日に","询问日程可用「いつ」「何時に」「何曜日に」，回答时说明日期、星期或时刻。","会議は何時に始まりますか。｜会议几点开始？","午後二時に始まります。｜下午两点开始。",["example_n5_l11_05","example_n5_l11_06"]]],"dialogue":{"id":"dialogue_n5_l11_01","title":"场景对话：约定见面时间","text":"来週、いつ会いますか。\n土曜日はどうですか。\n土曜日は大丈夫です。何時に会いますか。\n午前十時に駅で会いましょう。\nわかりました。土曜日の十時ですね。","kana":"らいしゅう、いつ あいますか。\nどようびは どうですか。\nどようびは だいじょうぶです。なんじに あいますか。\nごぜん じゅうじに えきで あいましょう。\nわかりました。どようびの じゅうじですね。","zh":"下周什么时候见面？\n星期六怎么样？\n星期六可以。几点见面？\n上午十点在车站见吧。\n知道了。星期六十点，对吧。"},"questions":[["「今日は十二月十二日です。」正确表达？",["今日は十二月十二日です。","今日に十二月十二です。","今日は十二月十二時です。","今日の十二月十二日です。"],0,"日期用月＋日；「今日」不加に。"],["「何曜日」询问什么？",["几月","几号","星期几","几点"],2,"何曜日询问星期几；何時询问几点。"],["「毎朝七時（　）起きます。」",["で","を","に","へ"],2,"具体时刻后用に。"],["通常不加「に」的是？",["月曜日","七時","毎日","十二月十二日"],2,"毎日是相对时间副词，通常不加に。"],["「会議は何時に始まりますか。」",["会议在哪儿开始？","会议几点开始？","会议哪天结束？","会议是谁主持？"],1,"何時に询问具体时刻。"],["「三月三日」读作？",["さんがつみっか","さんがつさんにち","みつがつみっか","さんげつみっか"],0,"三日读作みっか。"],["「日曜日に友達（　）会います。」",["を","に","で","が"],1,"会います的对象常用に标记。"],["“明天几点出发？”",["明日は何時に出発しますか。","明日は何時で出発しますか。","明日は何時を出発しますか。","明日は何時が出発しますか。"],0,"何時に询问动作发生时刻。"],["「午後二時」中的午後？",["上午","中午","下午","晚上"],2,"午後是中午之后；午前是上午。"]]},
'n5-l12':{"id":"n5-l12","title":"N5 第12课｜频率与日常习惯","intro":"学习用频率副词描述日常习惯，掌握否定搭配及每周次数表达。","sections":[["第1部分：习惯频率副词","いつも／よく／ときどき","いつも表示总是，よく表示经常、ときどき表示有时，通常放在动作动词前。","私はいつも朝ご飯を食べます。｜我总是吃早饭。","週末はよく図書館へ行きます。｜周末我经常去图书馆。",["example_n5_l12_01","example_n5_l12_02"]],["第2部分：否定句中的频率","あまり／ぜんぜん＋否定","あまり＋否定表示不太……；ぜんぜん＋否定表示完全不……。","私はあまりテレビを見ません。｜我不太看电视。","朝はぜんぜんコーヒーを飲みません。｜早上我完全不喝咖啡。",["example_n5_l12_03","example_n5_l12_04"]],["第3部分：周期与次数","一週間に～回／毎日／毎週","每周几次用「一週間に二回」；毎日、毎週直接修饰动作。次数回读作かい，询问用何回。","一週間に三回、日本語を勉強します。｜我每周学习三次日语。","毎晩寝る前に本を読みます。｜我每天晚上睡前读书。",["example_n5_l12_05","example_n5_l12_06"]]],"dialogue":{"id":"dialogue_n5_l12_01","title":"场景对话：聊聊每天的习惯","text":"毎朝、運動しますか。\nはい、よく散歩します。\n一週間に何回ぐらい歩きますか。\n五回ぐらいです。雨の日はあまり歩きません。\n健康にいいですね。","kana":"まいあさ、うんどうしますか。\nはい、よく さんぽします。\nいっしゅうかんに なんかいぐらい あるきますか。\nごかいぐらいです。あめのひは あまり あるきません。\nけんこうに いいですね。","zh":"每天早上运动吗？\n是的，经常散步。\n一周大概走几次？\n大概五次。下雨天不太散步。\n对健康很好呢。"},"questions":[["「いつも」最接近？",["偶尔","总是","完全不","不太"],1,"いつも表示总是。"],["「ときどき映画を見ます」？",["总是看电影","完全不看电影","有时看电影","不太看电影"],2,"ときどき表示有时。"],["あまり表达“不太”通常搭配？",["肯定形","过去形","否定形","命令形"],2,"あまり＋否定表示不太。"],["「ぜんぜん食べません」？",["经常吃","完全不吃","有时吃","总是吃"],1,"ぜんぜん＋否定表示完全不。"],["「一週間に三回」？",["每天三次","一周三次","三周一次","每月三次"],1,"周期＋に＋次数。"],["「週末はよく勉強します」的よく？",["经常","完全不","偶尔","从不"],0,"よく表示经常。"],["表达“不太去”正确的是？",["あまり行きます。","ぜんぜん飲みます。","あまり行きません。","いつも行きません。"],2,"あまり表达不太时用否定形。"],["询问一周运动几次？",["一週間に何回運動しますか。","一週間で何時運動しますか。","毎週に何曜日運動しますか。","一週間を何回運動しますか。"],0,"何回询问次数；一週間に表示周期。"],["毎日与一週間に三回区别？",["两者都表示每天","前者表示每天，后者表示每周三次","前者表示偶尔，后者表示总是","两者都必须接に"],1,"前者每天，后者每周三次。"]]},
'n5-l13':{"id":"n5-l13","title":"N5 第13课｜位置与方位","intro":"学习用方位名词描述位置，掌握存在句及存在地点「に」和动作地点「で」的区别。","sections":[["第1部分：基本方位词","上／下／前／後ろ／中／外","方位词接在名词后，常用「に」表示存在位置。上うえ、下した、前まえ、後ろうしろ、中なか、外そと。","机の上に本があります。｜桌子上有书。","箱の中に猫がいます。｜箱子里有猫。",["example_n5_l13_01","example_n5_l13_02"]],["第2部分：左右、旁边与之间","右／左／隣／間／近く／向かい","右左表示左右，隣表示紧邻旁边，間表示两者之间，近く表示附近，向かい表示对面。","銀行は郵便局の隣にあります。｜银行在邮局旁边。","学校は駅の向かいにあります。｜学校在车站对面。",["example_n5_l13_03","example_n5_l13_04"]],["第3部分：存在句与地点助词","地点に＋人／物が＋あります・います","あります用于无生命物品，います用于人和动物。存在地点用に；动作发生地点用で。","公園に子どもがいます。｜公园里有孩子。","図書館で日本語を勉強します。｜我在图书馆学习日语。",["example_n5_l13_05","example_n5_l13_06"]]],"dialogue":{"id":"dialogue_n5_l13_01","title":"场景对话：询问车站附近的设施","text":"すみません、銀行はどこですか。\n駅の右にあります。\n郵便局の近くですか。\nはい、郵便局の隣です。\nありがとうございます。","kana":"すみません、ぎんこうは どこですか。\nえきの みぎに あります。\nゆうびんきょくの ちかくですか。\nはい、ゆうびんきょくの となりです。\nありがとうございます。","zh":"不好意思，请问银行在哪里？\n在车站的右边。\n在邮局附近吗？\n是的，在邮局旁边。\n谢谢。"},"questions":[["「机の上に本があります」？",["书在桌子下面","桌子上有书","书在桌子旁边","桌子里有书"],1,"上うえ表示上方；存在地点用に。"],["隣表示？",["对面","里面","紧邻旁边","附近（不一定相邻）"],2,"隣是紧邻旁边；近く是附近。"],["駅の向かい？",["车站里面","车站对面","车站后面","车站左边"],1,"向かい表示对面。"],["「箱の中に猫（　）います。」",["を","で","が","へ"],2,"存在主体用が。"],["老师在教室里，存在动词用？",["あります","います","ですあります","いますです"],1,"人和动物用います。"],["「図書館（　）本を読みます。」",["に","で","が","を"],1,"动作发生地点用で；存在地点用に。"],["隣的读音？",["となり","ちかく","むかい","あいだ"],0,"隣读となり。"],["“公园里有狗。”",["公園で犬があります。","公園に犬がいます。","公園を犬にいます。","公園が犬であります。"],1,"狗是动物用います；地点に、主体が。"],["AとBの間？",["A的里面","A的附近","A和B之间","A的对面"],2,"間あいだ表示两者之间。"]]},
'n5-l14':{"id":"n5-l14","title":"N5 第14课｜交通方式与移动路线","intro":"学习交通工具「で」、路线起点「から」与终点「まで」，区分目的地「に／へ」及乘车、下车、换乘表达。","sections":[["第1部分：交通工具＋で","交通工具＋で＋移动动词","交通工具后加で表示乘坐该工具移动。步行通常说「歩いて」。","電車で会社へ行きます。｜我坐电车去公司。","バスで学校に行きます。｜我坐公交车去学校。",["example_n5_l14_01","example_n5_l14_02"]],["第2部分：出发地与目的地范围","地点から＋地点まで","から表示起点、出发地；まで表示终点。两者可同时使用，也可单独使用。","家から駅まで歩きます。｜我从家走到车站。","東京から大阪まで新幹線で行きます。｜我坐新干线从东京去大阪。",["example_n5_l14_03","example_n5_l14_04"]],["第3部分：移动方向与乘车动作","に／へ／で；乗ります・降ります・乗り換えます","に／へ标记目的地或方向；で标记交通工具或动作地点。乘车用「に乗ります」，下车用「を降ります」，换乘用「に乗り換えます」。","駅で電車に乗ります。｜我在车站上电车。","次の駅でバスを降ります。｜我在下一站下公交车。",["example_n5_l14_05","example_n5_l14_06"]]],"dialogue":{"id":"dialogue_n5_l14_01","title":"场景对话：询问去学校的路线","text":"学校までどうやって行きますか。\n駅からバスで行きます。\nどこでバスに乗りますか。\n駅の前で乗ります。学校の近くで降ります。\nありがとうございます。","kana":"がっこうまで どうやって いきますか。\nえきから バスで いきます。\nどこで バスに のりますか。\nえきの まえで のります。がっこうの ちかくで おります。\nありがとうございます。","zh":"怎么去学校？\n从车站坐公交车去。\n在哪里上公交车？\n在车站前上车。在学校附近下车。\n谢谢。"},"questions":[["「電車（　）会社へ行きます。」",["に","を","で","が"],2,"交通工具后用で。"],["家から駅まで的から？",["目的地","出发地／起点","交通工具","动作地点"],1,"から标记起点；まで标记终点。"],["東京から大阪まで？",["从大阪到东京","东京和大阪之间（不含移动）","从东京到大阪","在东京和大阪乘车"],2,"AからBまで表示从A到B。"],["“坐公交去学校。”",["バスに学校で行きます。","バスで学校へ行きます。","バスを学校へ行きます。","バスが学校に行きます。"],1,"交通工具で，目的地へ／に。"],["「駅で電車に乗ります」的で？",["乘车工具","动作发生地点","目的地","出发时间"],1,"駅で标记上车动作地点；电车に是乘坐对象。"],["「バスを降ります」的を搭配？",["乗ります","行きます","降ります","来ます"],2,"下车用交通工具を降ります。"],["乗り換えます？",["上车","下车","换乘","步行"],2,"乗り換えます表示换乘。"],["“在新宿站换乘电车。”",["新宿駅に電車で乗り換えます。","新宿駅で電車に乗り換えます。","新宿駅を電車が乗り換えます。","新宿駅へ電車を乗り換えます。"],1,"换乘地点で，交通工具に。"],["歩いて学校へ行きます？",["坐车去学校","从学校走回来","步行去学校","在学校散步"],2,"歩いて是歩く的て形，表示步行。"]]},
'n5-l15':{"id":"n5-l15","title":"N5 第15课｜正在进行与动作状态","intro":"学习动词て形＋います，描述说话时正在进行的动作，并初步区分动作进行与动作结果状态。","sections":[["一、正在进行的动作","动词て形＋います","表示说话时动作正在进行，常与「今」「ちょうど」等时间词一起使用。先将动词变为て形，再接「います」。","今、日本語を勉強しています。｜现在正在学习日语。","母は台所で料理を作っています。｜妈妈正在厨房做饭。",["example_n5_l15_01","example_n5_l15_02"]],["二、询问与回答正在做什么","何をしていますか／～ています","询问对方正在做什么可说「何をしていますか」。回答时用「动词て形＋います」；否定形式为「ていません」。","田中さんは何を読んでいますか。｜田中正在读什么？","音楽を聞いています。｜正在听音乐。",["example_n5_l15_03","example_n5_l15_04"]],["三、动作进行与结果状态初步辨析","～ています：进行中／持续状态","多数动作动词表示正在进行；部分动词的「ています」会表示动作完成后留下的状态。判断时要结合动词含义和语境，本课先掌握进行中的用法。","雨が降っています。｜正在下雨。","子どもたちは公園で遊んでいます。｜孩子们正在公园玩。",["example_n5_l15_05","example_n5_l15_06"]]],"dialogue":{"id":"dialogue_n5_l15_01","title":"场景对话：午休时聊正在做什么","text":"今、何をしていますか。\\n昼ご飯を食べています。\\nそうですか。私はコーヒーを飲んでいます。\\n午後は何をしますか。\\n日本語を勉強します。","kana":"いま、なにを していますか。\\nひるごはんを たべています。\\nそうですか。わたしは コーヒーを のんでいます。\\nごごは なにを しますか。\\nにほんごを べんきょうします。","zh":"现在在做什么？\\n正在吃午饭。\\n这样啊。我正在喝咖啡。\\n下午做什么？\\n学习日语。"},"questions":[["「今、本を（　）。」表达“现在正在读书”。",["読みます","読んでいます","読んでください","読みたいです"],1,"「読む」的て形是「読んで」，加「います」表示正在进行。"],["「食べる」的て形是哪一个？",["食べて","食べって","食んで","食べた"],0,"一段动词去掉「る」加「て」：食べる→食べて。"],["「何をしていますか」是在询问什么？",["在哪里工作","正在做什么","什么时候出发","做了几次"],1,"「何をしていますか」询问对方此刻正在做的事情。"],["「飲む」的て形加「います」应为？",["飲みています","飲んています","飲んでいます","飲いています"],2,"五段动词「む」结尾变为「んで」：飲む→飲んでいます。"],["「今、雨が降っています」是什么意思？",["昨天下了雨","现在正在下雨","明天会下雨","雨已经停了"],1,"「降っています」在这里表示正在发生的动作。"],["「聞く」的て形是哪一个？",["聞いて","聞んで","聞きて","聞って"],0,"五段动词「く」结尾通常变「いて」：聞く→聞いて。"],["「テレビを見ていません」表示？",["正在看电视","没有在看电视","看完电视了","想看电视"],1,"「ていません」是「ています」的否定形式。"],["选择正确的句子：现在正在做饭。",["今、料理を作りますています。","今、料理を作ってあります。","今、料理を作っています。","今、料理を作るています。"],2,"「作る」的て形是「作って」，再接「います」。"],["下列哪句明确表示正在进行的动作？",["毎朝走ります。","昨日走りました。","今、公園を走っています。","明日走ります。"],2,"「今」与「走っています」共同表达此刻正在进行。"]]},
'n5-l16':{"id":"n5-l16","title":"N5 第16课｜状态持续与职业、居住、持有","intro":"在第15课ている基础上，学习动作完成后持续的状态，掌握居住、婚姻、职业与持有等常见表达。","sections":[["一、居住与婚姻状态","住んでいます／結婚しています","部分动词的「て形＋います」不表示此刻正在做动作，而表示动作完成后持续的结果状态。「住む」「結婚する」常这样使用。","私は大阪に住んでいます。｜我住在大阪。","姉は結婚しています。｜姐姐已经结婚了。",["example_n5_l16_01","example_n5_l16_02"]],["二、职业与所属状态","会社に勤めています／学校で働いています","表达任职、工作状态常用「会社に勤めています」；说明工作的场所或工作动作时可用「で」。不要把所有「ています」都翻译成“正在”。","父は銀行に勤めています。｜父亲在银行工作。","母は病院で働いています。｜母亲在医院工作。",["example_n5_l16_03","example_n5_l16_04"]],["三、持有与状态说明","持っています／知っています","「持つ」的「持っています」常表示持有；「知る」的「知っています」表示已经知道。注意「知りません」是“不知道”，不说「知っていません」作为本课常规答案。","私は日本の友達を持っています。｜我有日本朋友。","その人の名前を知っています。｜我知道那个人的名字。",["example_n5_l16_05","example_n5_l16_06"]]],"dialogue":{"id":"dialogue_n5_l16_01","title":"场景对话：介绍居住地与工作","text":"今、どこに住んでいますか。\\n大阪に住んでいます。\\nどこで働いていますか。\\n駅の近くの会社に勤めています。\\nそうですか。私は東京に住んでいます。","kana":"いま、どこに すんでいますか。\\nおおさかに すんでいます。\\nどこで はたらいていますか。\\nえきの ちかくの かいしゃに つとめています。\\nそうですか。わたしは とうきょうに すんでいます。","zh":"现在住在哪里？\\n住在大阪。\\n在哪里工作？\\n在车站附近的公司任职。\\n这样啊。我住在东京。"},"questions":[["「東京に住んでいます」表示？",["现在正在搬去东京","住在东京这一持续状态","明天去东京","曾经住过东京但现在不住"],1,"「住んでいます」通常表示居住这一持续状态。"],["「結婚しています」通常表示？",["正在举行婚礼","已经结婚并处于婚姻状态","打算结婚","不允许结婚"],1,"「結婚しています」表示已经结婚、婚姻状态持续。"],["表达“父亲在银行任职”应选？",["父は銀行を勤めています。","父は銀行に勤めています。","父は銀行で勤めますています。","父は銀行が勤めています。"],1,"任职单位常用「に勤めています」。"],["「知っています」是什么意思？",["正在寻找","已经知道","完全不知道","想知道"],1,"「知っています」表示知道这一持续状态。"],["「持つ」的て形是哪一个？",["持って","持んで","持いて","持ちて"],0,"五段动词「つ」结尾变「って」：持つ→持って。"],["「母は病院で働いています」中的「で」表示？",["居住地点","工作动作发生的场所","所属单位的对象","时间点"],1,"「病院で」表示工作的动作发生在医院。"],["表示“不知道”通常使用哪一个？",["知っています","知ってください","知りません","知るています"],2,"「知る」的否定常用「知りません」，表示不知道。"],["下列哪句表达“我有车”？",["車を持っています。","車を持ちています。","車が持ってです。","車を持つています。"],0,"「持つ」的て形是「持って」，持有状态用「持っています」。"],["判断「今、結婚しています」的自然含义。",["此刻正在举行婚礼","已经结婚，处于婚姻状态","马上要结婚","正在找结婚对象"],1,"「結婚しています」通常表达婚姻结果状态，不是正在举行婚礼。"]]},
'n5-l17':{"id":"n5-l17","title":"N5 第17课｜动作先后与顺序","intro":"学习用「てから」「前に」「あとで」表达动作顺序，能清楚说明先做什么、之后做什么。","sections":[["一、先做完A再做B","动词て形＋から","「～てから」表示前一个动作完成之后再进行后一个动作，强调动作的先后顺序。","朝ご飯を食べてから、学校へ行きます。｜吃完早饭后去学校。","手を洗ってから、ご飯を食べます。｜洗手之后吃饭。",["example_n5_l17_01","example_n5_l17_02"]],["二、做某事之前","动词辞书形＋前に／名词＋の前に","表示“在……之前”。动词使用辞书形；名词前使用「の」。主句描述之后要做的动作。","寝る前に、歯を磨きます。｜睡觉前刷牙。","授業の前に、宿題をします。｜上课前做作业。",["example_n5_l17_03","example_n5_l17_04"]],["三、做某事之后","动词た形＋あとで／名词＋のあとで","表示“在……之后”。动词使用た形，名词前使用「の」。与「前に」对比：前に之前，あとで之后。","仕事が終わったあとで、買い物をします。｜工作结束后去购物。","食事のあとで、薬を飲みます。｜饭后吃药。",["example_n5_l17_05","example_n5_l17_06"]]],"dialogue":{"id":"dialogue_n5_l17_01","title":"场景对话：说明下班后的安排","text":"仕事のあとで、何をしますか。\\n家に帰ってから、晩ご飯を作ります。\\n晩ご飯を食べる前に、買い物をしますか。\\nいいえ、仕事が終わったあとで買い物をします。\\nそれから家に帰ります。","kana":"しごとの あとで、なにを しますか。\\nいえに かえってから、ばんごはんを つくります。\\nばんごはんを たべる まえに、かいものを しますか。\\nいいえ、しごとが おわった あとで かいものを します。\\nそれから いえに かえります。","zh":"下班后做什么？\\n回家之后做晚饭。\\n吃晚饭之前去购物吗？\\n不，在工作结束后去购物。\\n然后回家。"},"questions":[["「ご飯を食べてから、勉強します」表示？",["先学习再吃饭","吃饭之后学习","边吃边学习","不吃饭也学习"],1,"「て形＋から」表示前一动作完成后再进行后一动作。"],["「寝る前に本を読みます」中的「寝る」使用？",["ます形","て形","辞书形","た形"],2,"「动词辞书形＋前に」表示做某事之前。"],["「仕事が終わったあとで」中的「終わった」是？",["ます形","ない形","て形","た形"],3,"「あとで」前接动词た形，表示动作结束之后。"],["“洗手之后吃饭”正确表达是？",["手を洗うから、ご飯を食べます。","手を洗ってから、ご飯を食べます。","手を洗った前に、ご飯を食べます。","手を洗いますあとで、ご飯を食べます。"],1,"「洗う」的て形是「洗って」，接「から」表达先后。"],["名词“上课前”应说？",["授業前に","授業の前に","授業て前に","授業のあとで前に"],1,"名词接「前に」时使用「名词＋の＋前に」。"],["“吃饭后”使用名词表达应选？",["食事のあとで","食事あとに","食事てからで","食事の前で"],0,"名词接「あとで」时使用「名词＋の＋あとで」。"],["下列哪句表达“睡觉前刷牙”？",["寝た前に歯を磨きます。","寝る前に歯を磨きます。","寝て前に歯を磨きます。","寝ます前に歯を磨きます。"],1,"「前に」前面的动词使用辞书形「寝る」。"],["「てから」与「あとで」的共同点是？",["都表示之前","都可以表达动作先后顺序","都必须接名词","都表示同时进行"],1,"两者都能表达动作先后；「てから」接て形，「あとで」接た形或名词の。"],["选择正确搭配：宿題を（　）、テレビを見ます。",["してから","する前にから","した前に","しますあとで"],0,"「する」的て形是「して」，「してから」表示做完作业后看电视。"]]},
'n5-l18':{"id":"n5-l18","title":"N5 第18课｜经验与经历","intro":"学习用「たことがあります」表达曾经经历，以及用「たり～たりします」列举具有代表性的活动。","sections":[["一、曾经有过某种经历","动词た形＋ことがあります","表示过去某时有过某种经历，常译为“曾经……过”。这里的た形不表示单纯过去时间，而是构成经历表达。","日本へ行ったことがあります。｜我曾经去过日本。","馬に乗ったことがあります。｜我曾经骑过马。",["example_n5_l18_01","example_n5_l18_02"]],["二、询问经历与否定","～たことがありますか／ありません","询问是否有过某种经历时句尾加「か」。回答有经历可说「はい、あります」；没有经历可说「いいえ、ありません」。","富士山を見たことがありますか。｜你见过富士山吗？","いいえ、一度も見たことがありません。｜不，一次也没见过。",["example_n5_l18_03","example_n5_l18_04"]],["三、列举代表性动作","动词た形＋り、动词た形＋りします","「たり～たりします」列举几个有代表性的动作，暗示还有其他活动。句尾常用「します」；列举两个动作时两个动词都使用た形＋り。","週末は映画を見たり、買い物をしたりします。｜周末看看电影、买买东西等。","休みの日は本を読んだり、音楽を聞いたりします。｜休息日读读书、听听音乐等。",["example_n5_l18_05","example_n5_l18_06"]]],"dialogue":{"id":"dialogue_n5_l18_01","title":"场景对话：聊旅行经历和周末活动","text":"北海道へ行ったことがありますか。\\nはい、二回行ったことがあります。\\n何をしましたか。\\n写真を撮ったり、おいしい物を食べたりしました。\\nいいですね。私も行ってみたいです。","kana":"ほっかいどうへ いったことが ありますか。\\nはい、にかい いったことが あります。\\nなにを しましたか。\\nしゃしんを とったり、おいしいものを たべたり しました。\\nいいですね。わたしも いってみたいです。","zh":"你去过北海道吗？\\n去过两次。\\n做了什么？\\n拍了照片，也吃了好吃的东西。\\n真不错。我也想去看看。"},"questions":[["「日本へ行ったことがあります」表示？",["正在去日本","曾经去过日本","打算去日本","必须去日本"],1,"「た形＋ことがあります」表示过去有过某种经历。"],["「食べる」的た形是哪一个？",["食べて","食べます","食べた","食べない"],2,"一段动词去掉「る」加「た」：食べる→食べた。"],["询问“你看过这部电影吗？”应选？",["この映画を見たことがありますか。","この映画を見ていますか。","この映画を見ることですか。","この映画を見てくださいか。"],0,"询问经历使用「た形＋ことがありますか」。"],["「一度も行ったことがありません」表示？",["去过一次","去过很多次","一次也没去过","现在正在去"],2,"「一度も＋否定」表示一次也没有。"],["「たり～たりします」主要用于？",["只列举唯一动作","列举几个代表性活动","表示禁止","询问具体时刻"],1,"「たり～たりします」列举若干代表性动作，暗示还有其他活动。"],["「読む」的た形是哪一个？",["読んだ","読って","読みた","読いた"],0,"五段动词「む」结尾变「んだ」：読む→読んだ。"],["选择正确表达：“周末看看电影、听听音乐等。”",["週末は映画を見たり、音楽を聞いたりします。","週末は映画を見て、音楽を聞くことがあります。","週末は映画を見ますたり、音楽を聞きますたり。","週末は映画を見たり、音楽を聞いてします。"],0,"两个动作都用た形＋り，句尾接「します」。"],["「行く」的た形是哪一个？",["行いた","行った","行んだ","行いて"],1,"「行く」是特殊五段动词，た形为「行った」。"],["“我曾经吃过寿司。”正确表达是？",["すしを食べることがあります。","すしを食べたことがあります。","すしを食べていますことがあります。","すしを食べてことがあります。"],1,"经历表达必须使用「动词た形＋ことがあります」。"]]},
'n5-l19':{"id":"n5-l19","title":"N5 第19课｜请求与委托","intro":"学习礼貌地请求对方做某事、主动提出帮助，以及邀请对方一起行动，区分三种表达的语气和用途。","sections":[["一、礼貌请求","动词て形＋ください","表示“请……”，用于请求对方做某事。语气礼貌而直接，常见于课堂、服务场景和日常委托。","ここに名前を書いてください。｜请在这里写下名字。","ゆっくり話してください。｜请慢一点说。",["example_n5_l19_01","example_n5_l19_02"]],["二、主动提出帮助","动词て形＋ましょうか","用于主动提出“我来……好吗／要不要我……”。说话人表示愿意提供帮助，常用于询问对方是否需要协助。","荷物を持ちましょうか。｜我来帮你拿行李吧？","窓を開けましょうか。｜我来开窗好吗？",["example_n5_l19_03","example_n5_l19_04"]],["三、委婉邀请","动词ます形去ます＋ませんか","用于邀请对方一起做某事，语气比直接命令柔和。回答邀请可说「はい、ぜひ」或礼貌婉拒。注意「ませんか」与「ましょうか」的用途不同。","いっしょに昼ご飯を食べませんか。｜要不要一起吃午饭？","週末、映画を見に行きませんか。｜周末要不要一起去看电影？",["example_n5_l19_05","example_n5_l19_06"]]],"dialogue":{"id":"dialogue_n5_l19_01","title":"场景对话：在车站帮助旅客","text":"すみません、駅はどこですか。\\nあの道をまっすぐ行ってください。\\n荷物を持ちましょうか。\\nありがとうございます。\\nこのあと、いっしょにコーヒーを飲みませんか。","kana":"すみません、えきは どこですか。\\nあの みちを まっすぐ いってください。\\nにもつを もちましょうか。\\nありがとうございます。\\nこのあと、いっしょに コーヒーを のみませんか。","zh":"不好意思，请问车站在哪里？\\n请沿那条路一直走。\\n我帮你拿行李好吗？\\n谢谢。\\n之后要不要一起喝咖啡？"},"questions":[["“请在这里写名字。”正确表达是？",["ここに名前を書きますください。","ここに名前を書いてください。","ここに名前を書いたください。","ここに名前を書くください。"],1,"请求表达使用「动词て形＋ください」。"],["「待つ」的て形＋ください是哪一个？",["待ちてください","待ってください","待んでください","待いてください"],1,"五段动词「つ」结尾变「って」：待つ→待ってください。"],["「荷物を持ちましょうか」表示？",["请你拿行李","我来帮你拿行李好吗","不要拿行李","曾经拿过行李"],1,"「て形＋ましょうか」常用于主动提出帮助。"],["「窓を開けましょうか」的语气是？",["命令对方开窗","主动提出由自己开窗","禁止开窗","询问是否开过窗"],1,"「ましょうか」在此表示说话人主动提出帮忙。"],["「いっしょに映画を見ませんか」是在？",["邀请对方一起看电影","请求对方不要看电影","说明正在看电影","询问看电影的地点"],0,"「ませんか」常用于委婉邀请对方一起做某事。"],["「食べます」变为「てください」形式应为？",["食べてください","食べってください","食んでください","食べたください"],0,"一段动词「食べる」的て形是「食べて」。"],["下列哪句最适合主动提出帮忙？",["ここで写真を撮ってください。","荷物を持ちましょうか。","明日来ませんか。","ここに座ってください。"],1,"「持ちましょうか」表示主动提出帮助；其他句子是请求或邀请。"],["邀请朋友周末去公园，最自然的是？",["週末、公園へ行きませんか。","週末、公園へ行ってください。","週末、公園へ行きましょうか（我替你去）。","週末、公園へ行きませんでしたか。"],0,"「ませんか」是邀请对方一起行动的常见表达。"],["「てください」「ましょうか」「ませんか」的区别正确的是？",["三者都是禁止","ください是请求，ましょうか是主动帮助，ませんか是邀请","ましょうか只用于过去","ませんか只用于询问时间"],1,"三种句型分别表达请求、主动提供帮助和委婉邀请。"]]},
'n5-l20':{"id":"n5-l20","title":"N5 第20课｜许可与禁止","intro":"学习询问或给予许可，以及表达规则和安全上的禁止事项。归位复用原课程许可与禁止讲解，并进一步扩展回答方式与场景应用。","sections":[["一、请求许可","动词て形＋もいいですか","表示“可以……吗？”，用于向对方确认是否允许做某事。回答许可可说「はい、いいです」或「はい、どうぞ」。","ここで写真を撮ってもいいですか。｜可以在这里拍照吗？","この席に座ってもいいですか。｜可以坐这个座位吗？",["example_n5_l20_01","example_n5_l20_02"]],["二、给予许可与婉拒","动词て形＋もいいです","表示允许对方做某事。肯定回答可说「撮ってもいいです」；不方便允许时可委婉说「すみません、ちょっと……」。","窓を開けてもいいです。｜可以开窗。","ここで電話を使ってもいいです。｜可以在这里使用电话。",["example_n5_l20_03","example_n5_l20_04"]],["三、表达禁止","动词て形＋はいけません","表示“不可以……／禁止……”，常用于场所规则、设备操作和安全提醒。与「てもいいです」意思相反。","ここでタバコを吸ってはいけません。｜这里禁止吸烟。","機械に触ってはいけません。｜不可以触碰机器。",["example_n5_l20_05","example_n5_l20_06"]]],"dialogue":{"id":"dialogue_n5_l20_01","title":"场景对话：在图书馆确认规则","text":"すみません、ここで飲み物を飲んでもいいですか。\\n申し訳ありません。ここでは飲んではいけません。\\nでは、外で飲んでもいいですか。\\nはい、外なら大丈夫です。\\nわかりました。ありがとうございます。","kana":"すみません、ここで のみものを のんでも いいですか。\\nもうしわけありません。ここでは のんでは いけません。\\nでは、そとで のんでも いいですか。\\nはい、そとなら だいじょうぶです。\\nわかりました。ありがとうございます。","zh":"不好意思，可以在这里喝饮料吗？\\n非常抱歉，这里不可以喝。\\n那么可以在外面喝吗？\\n可以，在外面的话没问题。\\n我知道了，谢谢。"},"questions":[["询问“可以开窗吗？”应选？",["窓を開けてもいいですか。","窓を開けてはいけません。","窓を開けますもいいですか。","窓を開けるてもいいですか。"],0,"请求许可使用「动词て形＋もいいですか」。"],["“这里禁止拍照。”正确表达是？",["ここで写真を撮ってもいいです。","ここで写真を撮ってはいけません。","ここで写真を撮りますはいけません。","ここで写真を撮るてもいいです。"],1,"禁止表达使用「动词て形＋はいけません」。"],["「入ってもいいですか」是在询问？",["是否禁止进入","是否可以进入","是否已经进入","应该从哪里进入"],1,"「てもいいですか」表示请求许可。"],["「吸う」的て形是哪一个？",["吸いて","吸って","吸んで","吸いてる"],1,"五段动词「う」结尾变「って」：吸う→吸って。"],["「ここでタバコを吸ってはいけません」是什么意思？",["这里可以吸烟","请在这里吸烟","这里禁止吸烟","这里正在吸烟"],2,"「てはいけません」表示禁止做某事。"],["得到许可后，哪种回答自然？",["はい、撮ってもいいです。","はい、撮ってはいけません。","いいえ、撮ってもいいです。","撮るてもいいです。"],0,"「はい、～てもいいです」表示允许对方这样做。"],["“不可以触碰机器”正确表达是？",["機械に触ってもいいです。","機械に触ってはいけません。","機械を触るてもいいです。","機械に触りますはいけません。"],1,"「触る」的て形是「触って」，禁止句接「はいけません」。"],["「てもいいです」与「てはいけません」的区别是？",["前者许可，后者禁止","前者禁止，后者许可","两者都表示请求","两者都表示过去经历"],0,"「てもいいです」表示允许；「てはいけません」表示不允许。"],["在禁止进入的区域，最合适的提示是？",["ここに入ってもいいです。","ここに入ってはいけません。","ここに入ってください。","ここに入ったことがあります。"],1,"场所规则禁止进入时使用「てはいけません」。"]]},
'n5-l21':{"title":"N5 第21课｜义务与不必","intro":"用「なければなりません」说必须做的事，用「なくてもいいです」说不做也可以。","sections":[["一、必须做","动词ない形去掉い＋なければなりません","先变成ない形，再去掉最后的「い」，接「なければなりません」，表示“必须……”。","毎日、薬を飲まなければなりません。｜かな：まいにち、くすりを のまなければなりません。｜Romaji：Mainichi, kusuri o nomanakereba narimasen.｜中文：每天必须吃药。","明日、早く起きなければなりません。｜かな：あした、はやく おきなければなりません。｜Romaji：Ashita, hayaku okinakereba narimasen.｜中文：明天必须早起。",["example_n5_l21_01","example_n5_l21_02"]],["二、不做也可以","动词ない形去掉い＋なくてもいいです","同样从ない形开始，去掉最后的「い」，接「なくてもいいです」，表示“不必……”。","今日は残業しなくてもいいです。｜かな：きょうは ざんぎょうしなくても いいです。｜Romaji：Kyou wa zangyou shinakutemo ii desu.｜中文：今天不必加班。","全部食べなくてもいいです。｜かな：ぜんぶ たべなくても いいです。｜Romaji：Zenbu tabenakutemo ii desu.｜中文：不必全部吃完。",["example_n5_l21_03","example_n5_l21_04"]],["三、区分义务与免除","なければなりません／なくてもいいです","前者表示“必须做”，后者表示“不做也可以”。先看句子是在强调规定，还是在告诉对方可以省略。","工場では帽子をかぶらなければなりません。｜かな：こうじょうでは ぼうしを かぶらなければなりません。｜Romaji：Koujou de wa boushi o kaburanakereba narimasen.｜中文：在工厂必须戴帽子。","日曜日は会社へ行かなくてもいいです。｜かな：にちようびは かいしゃへ いかなくても いいです。｜Romaji：Nichiyoubi wa kaisha e ikanakutemo ii desu.｜中文：星期日不必去公司。",["example_n5_l21_05","example_n5_l21_06"]]],"dialogue":{"id":"dialogue_n5_l21_01","title":"场景对话：确认工作规定","text":"仕事の前に、何をしなければなりませんか。\\n手を洗って、帽子をかぶらなければなりません。\\n毎日、報告書を書かなければなりませんか。\\nいいえ、今日は書かなくてもいいです。\\nわかりました。ありがとうございます。","kana":"しごとの まえに、なにを しなければなりませんか。\\nてを あらって、ぼうしを かぶらなければなりません。\\nまいにち、ほうこくしょを かかなければなりませんか。\\nいいえ、きょうは かかなくても いいです。\\nわかりました。ありがとうございます。","zh":"工作前必须做什么？\\n必须洗手并戴上帽子。\\n每天都必须写报告吗？\\n不，今天不写也可以。\\n我知道了，谢谢。"},"questions":[["“必须每天学习日语。”应选？",["毎日日本語を勉強しなくてもいいです。","毎日日本語を勉強しなければなりません。","毎日日本語を勉強してもいいです。","毎日日本語を勉強したことがあります。"],1,"义务表达使用「ない形去い＋なければなりません」。"],["「食べる」的ない形是哪一个？",["食べない","食べらない","食べって","食べなかった"],0,"一段动词去掉「る」加「ない」：食べない。"],["「行かない」接「なければなりません」应怎样变化？",["行かないなければなりません","行かなければなりません","行かなくてもなりません","行きなければなりません"],1,"ない形去掉最后的「い」再接「なければなりません」。"],["「今日は来なくてもいいです」是什么意思？",["今天必须来","今天不来也可以","今天请不要来","今天已经来了"],1,"「なくてもいいです」表示不做也可以、不必做。"],["「飲む」的义务表达是哪一个？",["飲みなければなりません","飲まなければなりません","飲んでなければなりません","飲むなければなりません"],1,"五段动词「飲む」的ない形是「飲まない」，去い后为「飲まなければ」。"],["「しなければなりません」来自哪个动词？",["来る","する","食べる","見る"],1,"不规则动词「する」的ない形是「しない」，去い后接「なければ」。"],["哪句话表示“明天不必早起”？",["明日早く起きなければなりません。","明日早く起きなくてもいいです。","明日早く起きてください。","明日早く起きたことがあります。"],1,"「なくてもいいです」表达不必做。"],["“请不要在这里拍照”使用哪种结构？",["ない形＋でください","ない形去い＋なければなりません","辞书形＋ことができます","た形＋ことがあります"],0,"「ない形＋でください」是禁止请求；本课重点的义务形式不同。"],["「働かない」变成“必须工作”应选？",["働かなくてもいいです","働かなければなりません","働いてもいいです","働いたことがあります"],1,"働く→働かない→働かなければなりません。"]]},
'n5-l22':{"title":"N5 第22课｜辞书形与能力","intro":"掌握动词辞书形，并用「ことができます」说会做什么、用「趣味は～ことです」介绍兴趣。","sections":[["一、动词辞书形","五段／一段／する・来る","辞书形是动词在词典里的基本样子。五段动词把ます形词尾换回う段；一段动词去掉「ます」加「る」；「します」变「する」，「来ます」变「来る（くる）」。","読みます → 読む｜かな：よみます → よむ｜Romaji：yomimasu → yomu｜中文：读。","食べます → 食べる；します → する｜かな：たべます → たべる；します → する｜Romaji：tabemasu → taberu; shimasu → suru｜中文：吃；做。",["example_n5_l22_01","example_n5_l22_02"]],["二、表达能力","动词辞书形＋ことができます","把动词辞书形加上「ことができます」，表示“能够做……／会做……”。注意不能接ます形或て形。","私は日本語を話すことができます。｜かな：わたしは にほんごを はなすことができます。｜Romaji：Watashi wa nihongo o hanasu koto ga dekimasu.｜中文：我会说日语。","妹は一人で料理を作ることができます。｜かな：いもうとは ひとりで りょうりを つくることができます。｜Romaji：Imouto wa hitori de ryouri o tsukuru koto ga dekimasu.｜中文：妹妹能够独自做饭。",["example_n5_l22_03","example_n5_l22_04"]],["三、介绍兴趣","趣味は＋动词辞书形＋ことです","想介绍自己的兴趣，可以说「趣味は～ことです」。动词用辞书形，再加「こと」，把动作变成“做某事”这件事。","私の趣味は写真を撮ることです。｜かな：わたしの しゅみは しゃしんを とることです。｜Romaji：Watashi no shumi wa shashin o toru koto desu.｜中文：我的兴趣是拍照。","趣味は音楽を聞くことです。｜かな：しゅみは おんがくを きくことです。｜Romaji：Shumi wa ongaku o kiku koto desu.｜中文：兴趣是听音乐。",["example_n5_l22_05","example_n5_l22_06"]]],"dialogue":{"id":"dialogue_n5_l22_01","title":"场景对话：介绍能力和兴趣","text":"日本語を話すことができますか。\\nはい、簡単な会話をすることができます。\\n趣味は何ですか。\\n写真を撮ることです。\\nすてきですね。","kana":"にほんごを はなすことができますか。\\nはい、かんたんな かいわを することができます。\\nしゅみは なんですか。\\nしゃしんを とることです。\\nすてきですね。","zh":"你会说日语吗？\\n是的，我会进行简单的对话。\\n你的兴趣是什么？\\n是拍照。\\n真不错啊。"},"questions":[["「食べます」的辞书形是哪一个？",["食べて","食べた","食べる","食べない"],2,"一段动词「食べます」对应辞书形「食べる」。"],["「書きます」的辞书形是哪一个？",["書く","書きる","書いて","書いた"],0,"五段动词ます形「書きます」恢复う段词尾「く」：書く。"],["「来ます」的辞书形及读音是哪一个？",["来る（くる）","来まする","来て（きて）","来ない（こない）"],0,"不规则动词「来ます」对应「来る」，读作くる。"],["“我会游泳。”正确表达是？",["泳いでことができます。","泳ぎますことができます。","泳ぐことができます。","泳いだことです。"],2,"能力表达使用「辞书形＋ことができます」：泳ぐことができます。"],["「趣味は本を読むことです」是什么意思？",["兴趣是买书","兴趣是读书","正在读书","必须读书"],1,"「趣味は～ことです」用来介绍兴趣，辞书形＋こと表示做某事。"],["「する」的辞书形是哪一个？",["しる","する","します","して"],1,"「する」本身就是辞书形；ます形为「します」。"],["哪一个可以正确接「ことができます」？",["食べます","食べて","食べた","食べる"],3,"「ことができます」前面接动词辞书形。"],["“我的兴趣是做饭。”应选？",["趣味は料理を作ることです。","趣味は料理を作りますことです。","趣味は料理を作ってことです。","趣味は料理を作ったことです。"],0,"动词辞书形「作る」加「ことです」表达兴趣。"],["「泳ぐ」属于哪一类动词？",["一段动词","五段动词","不规则动词","形容词"],1,"「泳ぐ」是五段动词，辞书形词尾为「ぐ」。"]]},
'n5-l23':{"title":"N5 第23课｜过去经验与动作列举","intro":"用「たことがあります」分享曾经做过的事，用「たり～たりします」列举有代表性的日常活动。","sections":[["一、说过去的经验","动词た形＋ことがあります","表示过去曾经有过某种经历。先把动词变成た形，再接「ことがあります」；否定可说「ことがありません」。","日本へ行ったことがあります。｜かな：にほんへ いったことがあります。｜Romaji：Nihon e itta koto ga arimasu.｜中文：我去过日本。","納豆を食べたことがありません。｜かな：なっとうを たべたことがありません。｜Romaji：Nattou o tabeta koto ga arimasen.｜中文：我没有吃过纳豆。",["example_n5_l23_01","example_n5_l23_02"]],["二、列举代表动作","动词た形＋り、动词た形＋りします","从多个动作中挑几个有代表性的来举例，意思是“做做……、做做……等”。每个「たり」前面都用た形，最后用「します」收尾。","週末は本を読んだり、映画を見たりします。｜かな：しゅうまつは ほんを よんだり、えいがを みたりします。｜Romaji：Shuumatsu wa hon o yondari, eiga o mitari shimasu.｜中文：周末会看看书、看看电影等。","休みの日は料理を作ったり、散歩したりします。｜かな：やすみの ひは りょうりを つくったり、さんぽしたりします。｜Romaji：Yasumi no hi wa ryouri o tsukuttari, sanpo shitari shimasu.｜中文：休息日会做做饭、散散步等。",["example_n5_l23_03","example_n5_l23_04"]],["三、区分经验与列举","たことがあります／たり～たりします","「たことがあります」回答有没有过某种经验；「たり～たりします」介绍平时会做哪些代表性活动。一个说“经历过没有”，一个说“会做哪些事”。","富士山を見たことがありますか。｜かな：ふじさんを みたことがありますか。｜Romaji：Fujisan o mita koto ga arimasu ka.｜中文：你见过富士山吗？","旅行では写真を撮ったり、お土産を買ったりします。｜かな：りょこうでは しゃしんを とったり、おみやげを かったりします。｜Romaji：Ryokou de wa shashin o tottari, omiyage o kattari shimasu.｜中文：旅行时会拍拍照、买买纪念品等。",["example_n5_l23_05","example_n5_l23_06"]]],"dialogue":{"id":"dialogue_n5_l23_01","title":"场景对话：聊旅行经历和休息日","text":"日本へ行ったことがありますか。\\nはい、一度あります。\\n休みの日は何をしますか。\\n本を読んだり、料理を作ったりします。\\nいいですね。","kana":"にほんへ いったことが ありますか。\\nはい、いちど あります。\\nやすみの ひは なにを しますか。\\nほんを よんだり、りょうりを つくったりします。\\nいいですね。","zh":"你去过日本吗？\\n是的，去过一次。\\n休息日做什么？\\n看看书、做做饭等。\\n真不错。"},"questions":[["「日本へ行ったことが（　）。」应选？",["します","あります","います","なります"],1,"过去经验的固定结构是「た形＋ことがあります」。"],["「食べる」的た形是哪一个？",["食べて","食べた","食べない","食べる"],1,"一段动词去る加た：食べる→食べた。"],["「飲む」的た形是哪一个？",["飲いた","飲んだ","飲って","飲みた"],1,"五段动词む结尾的た形变「んだ」：飲む→飲んだ。"],["「たり」前面使用哪种形式？",["ます形","辞书形","た形","ない形"],2,"动作列举结构为「た形＋り」。"],["“周末看看电影、读读书等。”正确表达是？",["週末は映画を見たり、本を読んだりします。","週末は映画を見ますたり、本を読みますたりします。","週末は映画を見て、本を読んでです。","週末は映画を見たこと、本を読むです。"],0,"每个动作都用た形＋り，句尾用します。"],["「富士山を見たことがありますか」询问什么？",["现在正在看富士山吗","曾经见过富士山吗","明天去富士山吗","必须看富士山吗"],1,"「たことがありますか」询问过去是否有过某种经历。"],["“我从未坐过飞机。”应选？",["飛行機に乗ることがあります。","飛行機に乗ったことがありません。","飛行機に乗ってことがありません。","飛行機に乗りますことがありません。"],1,"否定经历使用「た形＋ことがありません」。"],["「散歩する」变成列举形式是哪一个？",["散歩しったり","散歩したり","散歩してたりします","散歩しますたり"],1,"する的た形是「した」，接り为「したり」。"],["经验表达与列举表达的区别是？",["两者都表示义务","经验问是否经历过，列举介绍代表性动作","经验表示禁止，列举表示请求","两者都必须接ます形"],1,"「たことがあります」说经历；「たり～たりします」列举动作。"]]},
'n5-l24':{"title":"N5 第24课｜给予与接受","intro":"从谁把东西给出去、谁收到东西来判断方向，分清「あげます」「もらいます」「くれます」。","sections":[["一、我把东西给别人","A は B に 物を あげます","主语把东西给别人，方向从主语指向对方。对方通常用「に」标记。","私は友達に本をあげました。｜かな：わたしは ともだちに ほんを あげました。｜Romaji：Watashi wa tomodachi ni hon o agemashita.｜中文：我送给朋友一本书。","妹は母に花をあげました。｜かな：いもうとは ははに はなを あげました。｜Romaji：Imouto wa haha ni hana o agemashita.｜中文：妹妹送给妈妈花。",["example_n5_l24_01","example_n5_l24_02"]],["二、我从别人那里得到","A は B に／から 物を もらいます","主语是收到东西的人，给予者用「に」或「から」表示。句子重点是“我得到了什么”。","私は先生から辞書をもらいました。｜かな：わたしは せんせいから じしょを もらいました。｜Romaji：Watashi wa sensei kara jisho o moraimashita.｜中文：我从老师那里得到了一本词典。","弟は友達にプレゼントをもらいました。｜かな：おとうとは ともだちに プレゼントを もらいました。｜Romaji：Otouto wa tomodachi ni purezento o moraimashita.｜中文：弟弟从朋友那里收到了礼物。",["example_n5_l24_03","example_n5_l24_04"]],["三、别人给我或我方","别人 は 私／我方 に 物を くれます","别人把东西给说话人或说话人一方时用「くれます」。记住：句子主语是给东西的人，接受者是我或我方。","友達は私に本をくれました。｜かな：ともだちは わたしに ほんを くれました。｜Romaji：Tomodachi wa watashi ni hon o kuremashita.｜中文：朋友送给我一本书。","先生は妹に日本語の辞書をくれました。｜かな：せんせいは いもうとに にほんごの じしょを くれました。｜Romaji：Sensei wa imouto ni nihongo no jisho o kuremashita.｜中文：老师给了妹妹一本日语词典。",["example_n5_l24_05","example_n5_l24_06"]]],"dialogue":{"id":"dialogue_n5_l24_01","title":"场景对话：交换礼物","text":"これは誰からもらいましたか。\\n友達からもらいました。\\n私は妹に本をあげました。\\n先生もあなたに辞書をくれましたか。\\nはい、先生がくれました。","kana":"これは だれから もらいましたか。\\nともだちから もらいました。\\nわたしは いもうとに ほんを あげました。\\nせんせいも あなたに じしょを くれましたか。\\nはい、せんせいが くれました。","zh":"这是从谁那里收到的？\\n从朋友那里收到的。\\n我送给妹妹一本书。\\n老师也给了你词典吗？\\n是的，是老师给的。"},"questions":[["“我送给朋友花。”应使用哪个动词？",["もらいます","くれます","あげます","あります"],2,"我把花给朋友，方向从我指向朋友，使用「あげます」。"],["“我从姐姐那里收到了礼物。”正确表达是？",["私は姉にプレゼントをもらいました。","私は姉にプレゼントをくれました。","私は姉からプレゼントをあげました。","姉は私からプレゼントをもらいました。"],0,"收到礼物的人作主语，用「もらいます」，来源用「に／から」。"],["“朋友送给我书。”应选？",["私は友達に本をあげました。","友達は私に本をくれました。","私は友達から本をあげました。","友達は私から本をもらいました。"],1,"别人给我方东西时用「くれます」。"],["「もらいます」句子的主语通常是谁？",["给予者","收到东西的人","物品","地点"],1,"「もらいます」以收到东西的人为主语。"],["「あげます」中「に」标记什么？",["给予对象","动作地点","时间","动作原因"],0,"「あげます」中「に」标记东西给谁。"],["老师给了我词典，正确表达是？",["先生は私に辞書をくれました。","私は先生に辞書をくれました。","先生は私から辞書をもらいました。","私は先生から辞書をあげました。"],0,"老师是给予者，我是接受者，因此用「くれました」。"],["“我从朋友那里得到票。”应选？",["友達に切符をあげました。","友達から切符をもらいました。","友達は切符をくれますか。","友達を切符にもらいました。"],1,"表达自己收到东西时用「もらいます」，来源可用「から」。"],["哪句表示“妹妹送给妈妈花”？",["妹は母に花をあげました。","母は妹に花をもらいました。","妹は母から花をくれました。","母は妹から花をあげました。"],0,"妹妹把花给妈妈，妹妹作主语，使用「あげました」。"],["「くれます」最适合表达哪种方向？",["我给别人","别人给我或我方","我从别人那里得到","别人向第三方索取"],1,"「くれます」表示别人把东西给说话人或说话人一方。"]]},
'n5-l25':{"title":"N5 第25课｜条件与假设","intro":"用「たら」说“如果……就……”，用「ても」说“即使……也……”。","sections":[["一、如果发生某事","动词た形＋ら","先把动词变成た形，再加「ら」，表示条件或假设，相当于“如果……就……”。","雨が降ったら、家にいます。｜かな：あめが ふったら、いえに います。｜Romaji：Ame ga futtara, ie ni imasu.｜中文：如果下雨，我就待在家里。","仕事が終わったら、電話してください。｜かな：しごとが おわったら、でんわしてください。｜Romaji：Shigoto ga owattara, denwa shite kudasai.｜中文：工作结束后，请给我打电话。",["example_n5_l25_01","example_n5_l25_02"]],["二、即使发生某事","动词て形＋も／い形容词去い＋くても／な形容词・名词＋でも","「ても」表示让步，意思是“即使……也……”。动词用て形＋も；い形容词变くても；な形容词和名词接でも。","雨が降っても、学校へ行きます。｜かな：あめが ふっても、がっこうへ いきます。｜Romaji：Ame ga futte mo, gakkou e ikimasu.｜中文：即使下雨，我也去学校。","高くても、この靴を買います。｜かな：たかくても、この くつを かいます。｜Romaji：Takakute mo, kono kutsu o kaimasu.｜中文：即使贵，我也买这双鞋。",["example_n5_l25_03","example_n5_l25_04"]],["三、条件与让步的区别","～たら／～ても","「たら」提出条件，后面说条件成立后的结果；「ても」表示前面的情况即使成立，后面的结果也不改变。","時間があったら、映画を見ます。｜かな：じかんが あったら、えいがを みます。｜Romaji：Jikan ga attara, eiga o mimasu.｜中文：如果有时间，我就看电影。","忙しくても、毎日日本語を勉強します。｜かな：いそがしくても、まいにち にほんごを べんきょうします。｜Romaji：Isogashikute mo, mainichi nihongo o benkyou shimasu.｜中文：即使忙，我也每天学习日语。",["example_n5_l25_05","example_n5_l25_06"]]],"dialogue":{"id":"dialogue_n5_l25_01","title":"场景对话：讨论周末安排","text":"雨が降ったら、どうしますか。\\n家で本を読みます。\\n雨が降っても、出かけますか。\\nはい、友達と映画を見ます。\\n忙しくても、楽しみましょう。","kana":"あめが ふったら、どうしますか。\\nいえで ほんを よみます。\\nあめが ふっても、でかけますか。\\nはい、ともだちと えいがを みます。\\nいそがしくても、たのしみましょう。","zh":"如果下雨，你怎么办？\\n我在家看书。\\n即使下雨，也出门吗？\\n是的，和朋友看电影。\\n即使忙，也好好享受吧。"},"questions":[["「雨が降ったら、家にいます」中的「たら」表示？",["即使","如果／……之后","必须","正在进行"],1,"动词た形＋ら表示条件或假设，也可表示某事发生之后。"],["「食べる」变成「たら」条件形是哪一个？",["食べてら","食べたら","食べるたら","食べないら"],1,"先变た形「食べた」，再加「ら」：食べたら。"],["「行く」的た形是哪一个？",["行いた","行った","行んだ","行きた"],1,"「行く」的た形是特殊变化「行った」。"],["「雨が降っても、行きます」是什么意思？",["如果下雨就去","即使下雨也去","下雨之前去","下雨后不去"],1,"て形＋も表示即使前项成立，后项也不改变。"],["“即使贵，我也买。”正确表达是？",["高いでも買います。","高くても買います。","高いくても買います。","高かったら買います。"],1,"い形容词去い加「くても」：高い→高くても。"],["「静か」接“即使安静也……”应怎样说？",["静かくても","静かても","静かでも","静かなても"],2,"な形容词接「でも」：静かでも。"],["「忙しい」接「ても」是哪一个？",["忙しいても","忙しくても","忙しでも","忙しかったらも"],1,"い形容词去い加「くても」：忙しい→忙しくても。"],["「時間があったら、電話します」表示什么？",["即使没时间也打电话","如果有时间就打电话","必须有时间","已经打过电话"],1,"「あったら」提出条件：如果有时间。"],["「たら」与「ても」的区别是？",["两者都表示禁止","たら提出条件，ても表示即使如此也……","たら表示经验，ても表示义务","两者都接ます形"],1,"「たら」强调条件成立后的结果；「ても」强调让步。"]]}};

const N5_COMPREHENSIVE_REVIEW={"title":"N5 全科目总复习","quickReferences":[{"title":"核心助词速查","items":[["は","提出主题：私は学生です。"],["が","指出存在的人或物：猫がいます。"],["を","标记动作对象：水を飲みます。"],["に","具体时间、到达点、存在地点：七時に起きます。"],["で","动作地点或手段：家で食べます。"],["へ","移动方向：日本へ行きます。"],["の","所属、连接名词：私の本です。"],["も","也：私も行きます。"],["と","和某人一起／引用：友達と行きます。"],["から／まで","从……到……：九時から五時まで。"]]},{"title":"动词活用速查","items":[["ます形","礼貌表达：食べます／読みます。"],["て形","连接动作、请求、许可：食べて／読んで／行って。"],["ない形","普通否定基础：食べない／読まない。"],["た形","过去普通形，也是经验、列举、条件基础：食べた／読んだ。"],["辞书形","动词基本形：食べる／読む／する／来る。"]]}],"questions":[["“我在图书馆学习。”动作发生地点应选？",["図書館に勉強します。","図書館で勉強します。","図書館を勉強します。","図書館へ勉強します。"],1,"动作发生的场所用「で」。"],["「私は学生（　）。」应选？",["を","が","は","に"],2,"「は」提出句子的主题。"],["「机の上に本（　）あります。」应选？",["を","が","で","へ"],1,"存在句中存在的人或物通常用「が」标记。"],["「水を飲みます」中的「を」表示？",["动作对象","动作地点","时间","移动方向"],0,"「を」标记动作直接作用的对象。"],["「七時（　）起きます。」应选？",["で","に","を","と"],1,"具体时间点后通常使用「に」。"],["「食べます」的て形是哪一个？",["食べて","食べた","食べない","食べる"],0,"一段动词去掉る加て：食べて。"],["「飲みます」的て形是哪一个？",["飲みて","飲んで","飲って","飲いて"],1,"五段动词む结尾变「んで」：飲む→飲んで。"],["「書きます」的て形是哪一个？",["書いて","書って","書んで","書して"],0,"五段动词く结尾通常变「いて」：書く→書いて。"],["「行きます」的て形是哪一个？",["行いて","行って","行んで","行して"],1,"「行く」是て形特殊例外：行って。"],["「食べます」的ない形是哪一个？",["食べない","食べらない","食べって","食べなかった"],0,"一段动词去掉る加ない：食べない。"],["「読みます」的ない形是哪一个？",["読みない","読まない","読んない","読めない"],1,"五段动词「読む」う段变あ段：読まない。"],["「します」的ない形是哪一个？",["しない","さない","すない","しません"],0,"不规则动词する的ない形是しない。"],["「食べます」的た形是哪一个？",["食べて","食べた","食べない","食べる"],1,"一段动词去る加た：食べた。"],["「飲みます」的た形是哪一个？",["飲みた","飲んだ","飲いた","飲って"],1,"五段动词む结尾的た形变「んだ」：飲んだ。"],["「行きます」的た形是哪一个？",["行いた","行った","行んだ","行きた"],1,"「行く」的た形是特殊变化「行った」。"],["「食べます」的辞书形是哪一个？",["食べる","食べて","食べた","食べない"],0,"一段动词ます形去ます后加る：食べる。"],["「読みます」的辞书形是哪一个？",["読みる","読む","読んで","読んだ"],1,"五段动词恢复う段词尾：読む。"],["“我会说日语。”应选？",["日本語を話してことができます。","日本語を話しますことができます。","日本語を話すことができます。","日本語を話したことです。"],2,"能力表达用辞书形＋ことができます。"],["“我曾经去过日本。”应选？",["日本へ行くことがあります。","日本へ行ったことがあります。","日本へ行ってことがあります。","日本へ行きますことがあります。"],1,"过去经验用た形＋ことがあります。"],["“如果下雨，我就待在家。”正确表达是？",["雨が降っても、家にいます。","雨が降ったら、家にいます。","雨が降ることができます。","雨が降らなければなりません。"],1,"た形＋ら表示条件：如果下雨。"],["会議は午後二時（　）始まります。",["に","で","を","へ"],0,"具体时刻「午後二時」后接格助词「に」，表示动作发生的时间点。"],["一週間（　）三回、日本語を勉強します。",["に","で","を","が"],0,"「时间段＋に＋次数」表示频率基准，“每周三次”用「一週間に三回」。"],["朝はぜんぜんコーヒーを（　）。",["飲みます","飲みました","飲みません","飲んでください"],2,"副词「ぜんぜん」必须与否定形式呼应，表示“完全不……”，故选「飲みません」。"],["銀行と郵便局の（　）に店があります。",["横","間","向かい","手前"],1,"「AとBの間に」表示“在A和B之间”。"],["次の駅でバス（　）降ります。",["に","で","を","へ"],2,"表示从交通工具下来时，离开的空间起点用助词「を」，即「バスを降ります」。"],["部屋を出るとき、電気を（　）ください。",["消して","消さない","消した","消す"],0,"礼貌请求对方做某事用「动词て形＋ください」，「消す」的て形为「消して」。"],["私は東京に（　）。",["住みます","住んでいます","住んであります","住みました"],1,"表示长期居住地（动作结果的状态持续）用「住んでいます」。"],["図書館の中で話して（　）。",["もいいです","はいけません","ください","みました"],1,"根据句意“在图书馆里不可以说话”，表示禁止用「〜てはいけません」。"],["明日は日曜日ですから、早く（　）いいです。",["起きなければ","起きても","起きなくても","起きないで"],2,"“明天是星期日，所以不必早起”，表示免除义务用「ない形去い＋なくてもいいです」。"],["ご飯を（　）前に、手を洗います。",["食べる","食べた","食べて","食べない"],0,"「〜前に」前面接动词时必须使用辞书形，即「食べる前に」。"],["去年、富士山に（　）ことがあります。",["登る","登って","登った","登らない"],2,"表示过去的经历（曾经……过）用「动词た形＋ことがあります」。"],["この町はとても便利（　）と思います。",["だ","な","の","に"],0,"な形容词现在肯定简体接「と思います」时，必须保留「だ」，即「便利だと思います」。"],["眼鏡を（　）人が田中先生です。",["かけている","着ている","はいている","かぶっている"],0,"戴眼镜固定搭配动词「かける」，描述人物穿戴状态用「かけている」。"],["先生が私の作文を直して（　）。",["あげました","くれました","もらいました","しました"],1,"主语是「先生が」（别人），为“我”修改作文，表示别人为我方做某事用「〜てくれました」。"],["駅に（　）、電話をください。",["着くと","着いたら","着いても","着く前に"],1,"后项为请求句「電話をください」，不能用「〜と」，应使用「动词た形＋ら（着いたら）」表示“到了之后”。"]]};
let n5ReviewIndex=0,n5ReviewScore=0,n5ReviewAnswered=false;
function openN5ComprehensiveReview(){
 const host=document.createElement('div');host.className='detail n5-comprehensive-review';const h=document.createElement('h2');h.textContent=N5_COMPREHENSIVE_REVIEW.title;host.append(h);
 N5_COMPREHENSIVE_REVIEW.quickReferences.forEach(group=>{const card=document.createElement('div');card.className='lesson';const title=document.createElement('h3');title.textContent=group.title;card.append(title);group.items.forEach(item=>{const row=document.createElement('p');row.innerHTML='<b>'+item[0]+'</b>　'+item[1];card.append(row);});host.append(card);});
 const note=document.createElement('p');note.className='sub';note.textContent='先查助词与动词活用，再完成35道综合测试题。每题提交后显示正确答案和解析。';host.append(note);
 const start=document.createElement('button');start.className='btn';start.textContent='开始综合测试';start.addEventListener('click',startN5ReviewTest);host.append(start);
 $('modalTitle').textContent='';$('modalContent').replaceChildren(host);showModal();$('modal').classList.add('menu-modal');
}
function startN5ReviewTest(){n5ReviewIndex=0;n5ReviewScore=0;n5ReviewAnswered=false;renderN5ReviewQuestion();}
function renderN5ReviewQuestion(){
 const host=$('modalContent');if(!host)return;
 if(n5ReviewIndex>=N5_COMPREHENSIVE_REVIEW.questions.length){host.replaceChildren();const result=document.createElement('div');result.className='detail';const h=document.createElement('h2');h.textContent='综合测试完成';const p=document.createElement('p');p.textContent='答对 '+n5ReviewScore+' / '+N5_COMPREHENSIVE_REVIEW.questions.length+' 题（'+Math.round(n5ReviewScore/N5_COMPREHENSIVE_REVIEW.questions.length*100)+'%）';result.append(h,p);const again=document.createElement('button');again.className='btn';again.textContent='重新测试';again.addEventListener('click',startN5ReviewTest);result.append(again);host.append(result);return;}
 const q=N5_COMPREHENSIVE_REVIEW.questions[n5ReviewIndex];n5ReviewAnswered=false;host.replaceChildren();const card=document.createElement('div');card.className='detail';const progress=document.createElement('p');progress.className='sub';progress.textContent='第 '+(n5ReviewIndex+1)+' / '+N5_COMPREHENSIVE_REVIEW.questions.length+' 题';const prompt=document.createElement('h3');prompt.textContent=q[0];const choices=document.createElement('div');choices.style.display='grid';choices.style.gap='9px';choices.style.marginTop='14px';
 q[1].forEach((option,index)=>{const button=document.createElement('button');button.className='secondary';button.style.textAlign='left';button.style.whiteSpace='normal';button.textContent=String.fromCharCode(65+index)+'. '+option;button.addEventListener('click',()=>answerN5ReviewQuestion(index));choices.append(button);});
 card.append(progress,prompt,choices);host.append(card);
}
function answerN5ReviewQuestion(choice){
 if(n5ReviewAnswered)return;n5ReviewAnswered=true;const q=N5_COMPREHENSIVE_REVIEW.questions[n5ReviewIndex],correct=choice===q[2];if(correct)n5ReviewScore++;
 const host=$('modalContent'),card=host.querySelector('.detail'),buttons=card.querySelectorAll('button.secondary');buttons.forEach((button,index)=>{button.disabled=true;if(index===q[2])button.classList.add('answer-correct');else if(index===choice)button.classList.add('answer-incorrect');});
 const feedback=document.createElement('div');feedback.className='notice';feedback.style.marginTop='12px';feedback.textContent=(correct?'回答正确。':'回答错误。')+' 正确答案：'+q[1][q[2]]+'。'+q[3];const next=document.createElement('button');next.className='btn';next.style.marginTop='12px';next.textContent=n5ReviewIndex===N5_COMPREHENSIVE_REVIEW.questions.length-1?'查看成绩':'下一题';next.addEventListener('click',()=>{n5ReviewIndex++;renderN5ReviewQuestion();});card.append(feedback,next);
}

let foundationIndex=0,foundationScore=0,foundationAnswered=false,foundationCurrent='',foundationLevelScores={};
function speakFoundationExample(id,index,exampleIndex=0){const d=FOUNDATION_LESSONS[id],section=d&&d.sections[index];if(!section)return;const examples=[section[3],section[4],...(Array.isArray(section[6])?section[6]:[])],text=String(examples[exampleIndex]||'').split('｜')[0],audioId=section[5]&&section[5][exampleIndex];speakEntry(audioId||'',text)}
function renderFoundationLesson(id){
 const d=FOUNDATION_LESSONS[id];if(!d)return '';
 const lessonNumber=Number(id.slice(-2)),lessonLabel=d.vocabLesson||('第'+lessonNumber+'课');
 const vocabulary=WORDS.filter(w=>w.lesson===lessonLabel).map(w=>'<div class="word"><div><div class="jp" lang="ja">'+w.jp+'</div><div class="kana" lang="ja">'+w.kana+'</div><div class="meaning">'+w.zh+'</div></div><button class="secondary" aria-label="播放 '+w.jp+'" onclick="speakEntry('+escapeAudioHtml(JSON.stringify(w.id))+','+escapeAudioHtml(JSON.stringify(w.jp))+')"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg></button></div>').join('');
 const exampleButton=(sectionIndex,exampleIndex,section,exampleText)=>{const audioId=section[5]&&section[5][exampleIndex];return '<div class="example-audio"><p lang="ja">'+exampleText+'</p><button class="secondary" type="button" onclick="speakFoundationExample(\''+id+'\','+sectionIndex+','+exampleIndex+')"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> '+(audioId?'播放标准音频':'播放例句')+'</button></div>';};
 const sections=d.sections.map((x,i)=>{const examples=[x[3],x[4],...(Array.isArray(x[6])?x[6]:[])].filter(Boolean);return '<div class="lesson"><h3>'+x[0]+'</h3><p><b>'+x[1]+'</b></p><p>'+x[2]+'</p>'+examples.map((example,j)=>exampleButton(i,j,x,example)).join('')+'</div>';}).join('');
 const dialogue=d.dialogue?'<h3>场景对话</h3><div class="lesson"><b>'+d.dialogue.title+'</b><p>'+d.dialogue.text.replace(/\\n/g,'<br>')+'</p><p class="sub">'+(d.dialogue.kana||d.dialogue.reading||'').replace(/\\n/g,'<br>')+'</p><p>'+d.dialogue.zh.replace(/\\n/g,'<br>')+'</p><button class="secondary" onclick="speakEntry('+escapeAudioHtml(JSON.stringify(d.dialogue.id))+','+escapeAudioHtml(JSON.stringify(d.dialogue.text))+')">播放场景对话</button></div>':'';
 const listening=d.listening?'<h3>听力练习</h3>'+d.listening.map(item=>'<div class="lesson"><b>'+item.title+'</b><p>'+item.text+'</p><p>'+item.zh+'</p><button class="secondary" onclick="speakEntry('+escapeAudioHtml(JSON.stringify(item.id))+','+escapeAudioHtml(JSON.stringify(item.text))+')">播放听力</button></div>').join(''):'';
 return '<div class="detail"><h2>'+d.title+'</h2><p>'+d.intro+'</p><h3>本课词汇（'+WORDS.filter(w=>w.lesson===lessonLabel).length+'）</h3>'+vocabulary+sections+dialogue+listening+'<div class="notice">先学习本课词汇，再阅读语法讲解和例句，最后进行互动练习。答题前不显示提示；提交后会显示正确答案与原因。</div><h3>互动练习</h3><p class="sub">本课'+d.questions.length+'题，逐题作答。</p><div id="foundationPractice"><button class="btn" onclick="startFoundationPractice(\''+id+'\')">开始本课练习</button></div></div>';
}
function startFoundationPractice(id,resuming=false){if(!resuming&&!preparePracticeStart('foundationLesson'))return;if(resuming){const p=state.activePractice;if(!p||p.module!=='foundationLesson'||p.lessonId!==id)return;foundationCurrent=id;foundationIndex=p.index;foundationScore=p.score;foundationLevelScores={...(p.levelScores||{})};foundationAnswered=p.answered===true;}else{foundationCurrent=id;foundationIndex=0;foundationScore=0;foundationLevelScores={};foundationAnswered=false;if(!commitState(s=>{s.activePractice={module:'foundationLesson',lessonId:id,index:0,score:0,levelScores:{},answered:false,selected:null,updatedAt:new Date().toISOString()};}))return;}renderFoundationQuestion()}
function resumeFoundationLesson(){const p=state.activePractice;if(!p||p.module!=='foundationLesson')return;openLesson(p.lessonId);startFoundationPractice(p.lessonId,true);}
function renderFoundationQuestion(){
 const host=$('foundationPractice'),d=FOUNDATION_LESSONS[foundationCurrent];if(!host||!d)return;
 if(foundationIndex>=d.questions.length){const pct=Math.round(foundationScore/d.questions.length*100),levelCounts={};d.questions.forEach((q,levelIndex)=>{const level=d.questionLevelTags?.[levelIndex]||'review';levelCounts[level]=(levelCounts[level]||0)+1;});const levelBreakdown={};Object.entries(levelCounts).forEach(([level,total])=>{const correct=foundationLevelScores[level]||0;levelBreakdown[level]={correct,total,percentage:Math.round(correct/total*100)};});const levelSummary=Object.entries(levelBreakdown).map(([level,result])=>level+' '+result.correct+'/'+result.total+'题（'+result.percentage+'%）').join('；');const result={score:foundationScore,total:d.questions.length,percentage:pct,levelBreakdown,completedAt:new Date().toISOString()};if(!completeLessonAndUnlockNext(foundationCurrent,result)){renderPracticeSaveRetry(host,'renderFoundationQuestion');return;}host.innerHTML='<div class="notice">本课练习完成！答对 '+foundationScore+' / '+d.questions.length+' 题，正确率 '+pct+'%。<br>分级表现：'+levelSummary+'<br>'+(pct===100?'全部答对！':pct>=60?'基础理解基本正确，建议复习错题。':'建议重新阅读讲解，再练习一次。')+'</div><button class="btn" onclick="startFoundationPractice(\''+foundationCurrent+'\')">重新练习</button>';return}
 const q=d.questions[foundationIndex];host.innerHTML='<div class="lesson"><p>第 '+(foundationIndex+1)+' / '+d.questions.length+' 题</p><b>'+q[0]+'</b><div id="foundationChoices" style="display:grid;gap:8px;margin-top:12px">'+q[1].map((c,i)=>'<button class="secondary" style="text-align:left;white-space:normal" onclick="answerFoundation('+i+')">'+String.fromCharCode(65+i)+'. '+c+'</button>').join('')+'</div><div id="foundationFeedback"></div></div>';const checkpoint=state.activePractice;if(checkpoint?.module==='foundationLesson'&&checkpoint.lessonId===foundationCurrent&&checkpoint.index===foundationIndex&&checkpoint.answered){foundationAnswered=true;const correct=checkpoint.selected===q[2];applyAnswerFeedback($('foundationChoices'),q[2],checkpoint.selected,false);$('foundationFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(correct?'回答正确！':'这题答错了。')+'<br>正确答案：'+String.fromCharCode(65+q[2])+'. '+q[1][q[2]]+'<br>'+q[3]+'</div><button class="btn" style="margin-top:10px" onclick="nextFoundationQuestion()">'+(foundationIndex===d.questions.length-1?'查看成绩':'下一题')+'</button>';}
}
function applyAnswerFeedback(container,correctIndex,selectedIndex,playSound=true){
 if(playSound&&window.KotonohaSfx)window.KotonohaSfx.playAnswer(selectedIndex===correctIndex);
 const buttons=container?container.querySelectorAll('button'):[];
 buttons.forEach((button,index)=>{
  button.disabled=true;
  button.classList.remove('answer-correct','answer-incorrect');
  if(index===correctIndex)button.classList.add('answer-correct');
  else if(index===selectedIndex)button.classList.add('answer-incorrect');
 });
}
function answerFoundation(choice){
 if(foundationAnswered)return;const q=FOUNDATION_LESSONS[foundationCurrent].questions[foundationIndex];if(!Number.isInteger(choice)||choice<0||choice>=q[1].length)return;const correct=choice===q[2],level=FOUNDATION_LESSONS[foundationCurrent].questionLevelTags?.[foundationIndex]||'review',wrongKey=foundationCurrent+'-q'+foundationIndex,nextScore=foundationScore+(correct?1:0),nextLevels={...foundationLevelScores};if(correct)nextLevels[level]=(nextLevels[level]||0)+1;const saved=commitState(s=>{if(correct){delete s.courseWrong[wrongKey];if(!s.courseWrongTombstones||typeof s.courseWrongTombstones!=='object'||Array.isArray(s.courseWrongTombstones))s.courseWrongTombstones={};s.courseWrongTombstones[wrongKey]=new Date().toISOString();}else{if(!s.courseWrongTombstones||typeof s.courseWrongTombstones!=='object'||Array.isArray(s.courseWrongTombstones))s.courseWrongTombstones={};delete s.courseWrongTombstones[wrongKey];s.courseWrong[wrongKey]={lessonId:foundationCurrent,question:q[0],selected:q[1][choice],answer:q[1][q[2]],why:q[3],updatedAt:new Date().toISOString()};}s.activePractice={module:'foundationLesson',lessonId:foundationCurrent,index:foundationIndex,score:nextScore,levelScores:nextLevels,answered:true,selected:choice,updatedAt:new Date().toISOString()};});if(!saved)return;foundationAnswered=true;foundationScore=nextScore;foundationLevelScores=nextLevels;
 applyAnswerFeedback($('foundationChoices'),q[2],choice);
 $('foundationFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(correct?'回答正确！':'这题答错了。')+'<br>正确答案：'+String.fromCharCode(65+q[2])+'. '+q[1][q[2]]+'<br>'+q[3]+'</div><button class="btn" style="margin-top:10px" onclick="nextFoundationQuestion()">'+(foundationIndex===FOUNDATION_LESSONS[foundationCurrent].questions.length-1?'查看成绩':'下一题')+'</button>';
}
function nextFoundationQuestion(){const nextIndex=foundationIndex+1;if(nextIndex<FOUNDATION_LESSONS[foundationCurrent].questions.length){if(!commitState(s=>{s.activePractice={module:'foundationLesson',lessonId:foundationCurrent,index:nextIndex,score:foundationScore,levelScores:{...foundationLevelScores},answered:false,selected:null,updatedAt:new Date().toISOString()};}))return;}foundationIndex=nextIndex;foundationAnswered=false;renderFoundationQuestion()}
function escapeAudioHtml(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function renderLessonAudioLibrary(id){const lessonNumber=Number(String(id).slice(-2));if(![8,9,10].includes(lessonNumber)||!window.KotonohaAudio)return '';const label='第'+lessonNumber+'课',entries=window.KotonohaAudio.getLessonEntries(label),wordById=new Map(WORDS.map(w=>[w.id,w]));const rows=entries.map(entry=>{const word=wordById.get(entry.id),title=word?word.jp:entry.text,reading=word?word.kana:(entry.reading||entry.text),meaning=word?word.zh:(entry.zh||'');const jpHtml=escapeAudioHtml(title).replace(/\\n/g,'<br>');return '<div class="word" data-audio-entry-row="'+escapeAudioHtml(entry.id)+'"><div><div class="jp" lang="ja">'+jpHtml+'</div><div class="kana" lang="ja">'+escapeAudioHtml(reading).replace(/\\n/g,'<br>')+'</div><div class="meaning">'+escapeAudioHtml(meaning)+'</div></div><button class="secondary" type="button" data-audio-entry="'+escapeAudioHtml(entry.id)+'" aria-label="播放标准音频 '+escapeAudioHtml(title)+'" data-audio-text="'+escapeAudioHtml(entry.text||title)+'" onclick="speakEntry(this.dataset.audioEntry,this.dataset.audioText)"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg></button></div>';}).join('');return '<section class="lesson-audio-library"><h3>本课标准音频（'+entries.length+'条）</h3><p class="sub">每个播放按钮直接关联独立标准音频。</p>'+rows+'</section>';}

function renderN4ExampleLine(value){const parts=String(value||'').split('｜'),jp=parts.shift()||'',kanaPart=parts.find(part=>part.startsWith('かな：')||part.startsWith('假名：'))||'',zhPart=parts.find(part=>part.startsWith('中文：'))||parts.filter(part=>part!==kanaPart).join('｜'),kana=kanaPart.replace(/^(?:かな|假名)：/,'');const zh=zhPart.replace(/^中文：/,'');return '<div class="lesson"><div class="row" style="align-items:flex-start;justify-content:space-between;gap:10px"><div><b>'+escapeAudioHtml(jp)+'</b>'+(kana?'<p class="kana">假名：'+escapeAudioHtml(kana)+'</p>':'')+(zh?'<p class="sub">'+escapeAudioHtml(zh)+'</p>':'')+'</div><button class="secondary" type="button" data-audio-text="'+escapeAudioHtml(jp)+'" aria-label="朗读日语例句" onclick="speak(this.dataset.audioText)">朗读</button></div></div>';}
// One isolated controller owns the bilingual N4 teacher player and its playback lifecycle.
let playbackToken=0,currentPlaybackToken=0;function beginTeacherPlaybackToken(){currentPlaybackToken=++playbackToken;teacherScriptState.token=currentPlaybackToken;return currentPlaybackToken;}
let teacherJapaneseVoiceCache=null,teacherJapaneseVoiceWarmed=false;
let teacherScriptState={token:0,index:0,rate:1,playing:false,status:'idle',completed:false,utterance:null,segments:[],totalSentences:0,transitionTimer:null,fallbackTimer:null,fallbackCancel:null,audioCancel:null,audioCleanup:null,engine:'',focusTarget:'',startTime:0,karaokeRaf:null,karaokeStartedAt:0,karaokeDuration:0,karaokeProgress:0,karaokeTarget:0};
const teacherSpeechSynthesis='speechSynthesis'in window?window.speechSynthesis:null;
function clearTeacherFocus(){document.querySelectorAll('.n4-grammar-card').forEach(card=>card.classList.remove('n4-grammar-focus'));}
function stopTeacherKaraoke(){if(teacherScriptState.karaokeRaf!==null){window.cancelAnimationFrame(teacherScriptState.karaokeRaf);teacherScriptState.karaokeRaf=null;}}function clearTeacherTimers(){if(teacherScriptState.transitionTimer!==null){window.clearTimeout(teacherScriptState.transitionTimer);teacherScriptState.transitionTimer=null;}if(teacherScriptState.fallbackCancel){const cancel=teacherScriptState.fallbackCancel;teacherScriptState.fallbackCancel=null;cancel();}if(teacherScriptState.audioCancel){const cancel=teacherScriptState.audioCancel;teacherScriptState.audioCancel=null;cancel();}else if(teacherScriptState.audioCleanup){teacherScriptState.audioCleanup();teacherScriptState.audioCleanup=null;}stopTeacherKaraoke();}
function stopTeacherScript(){const wasActive=teacherScriptState.playing||teacherScriptState.status==='paused'||!!teacherScriptState.utterance||!!teacherScriptState.audioCancel;beginTeacherPlaybackToken();teacherScriptState.playing=false;teacherScriptState.status='idle';teacherScriptState.completed=false;teacherScriptState.index=0;teacherScriptState.engine='';teacherScriptState.focusTarget='';clearTeacherTimers();teacherScriptState.utterance=null;window.__kotonohaTeacherUtterance=null;try{window.KotonohaAudio?.stop();}catch(error){}if(wasActive){try{teacherSpeechSynthesis?.cancel();}catch(error){}}clearTeacherFocus();const host=document.getElementById('kotonoha-teacher-player');if(host){const button=host.querySelector('[data-teacher-toggle]');if(button){button.textContent='先生の解説を聞く（听老师讲解）';button.setAttribute('aria-pressed','false');}const restart=host.querySelector('[data-teacher-restart]');if(restart)restart.hidden=true;const caption=host.querySelector('[data-teacher-caption-text]');if(caption){caption.textContent='准备开始双语讲解';caption.classList.remove('teacher-script-ja-caption');caption.removeAttribute('style');}const status=host.querySelector('[data-teacher-status]');if(status){status.textContent='';status.hidden=true;}const progress=host.querySelector('[data-teacher-progress]');if(progress)progress.textContent='0 / '+(teacherScriptState.totalSentences||teacherScriptState.segments.length);}}
function teacherVoiceFor(lang){const voices=teacherSpeechSynthesis?.getVoices?.()||[];if(lang==='zh-CN'){const chinese=voices.filter(v=>/^zh(-|_)?(CN|Hans)/i.test(v.lang)||/^zh/i.test(v.lang));return chinese.find(v=>/yun|ting.?ting|婷婷/i.test(v.name))||chinese.find(v=>/enhanced|premium/i.test(v.name))||chinese.find(v=>/^zh-CN$/i.test(v.lang))||chinese[0]||null;}const exactJapanese=voices.find(v=>/^ja-JP$/i.test(String(v.lang||'')));teacherJapaneseVoiceCache=exactJapanese||voices.find(v=>/^ja(-|_)?JP$/i.test(String(v.lang||'')))||null;return teacherJapaneseVoiceCache;}
function warmTeacherJapaneseEngine(token){if(token!==currentPlaybackToken)return;try{const voice=teacherVoiceFor('ja-JP');if(!teacherSpeechSynthesis||!voice||teacherJapaneseVoiceWarmed)return;const warmup=new window.SpeechSynthesisUtterance('。');warmup.lang='ja-JP';warmup.voice=voice;warmup.rate=1;warmup.onend=()=>{if(token!==currentPlaybackToken)return;teacherJapaneseVoiceWarmed=true;};warmup.onerror=()=>{if(token!==currentPlaybackToken)return;};teacherSpeechSynthesis.speak(warmup);}catch(error){}}
function syncTeacherPlayer(token){if(token!==teacherScriptState.token)return;const host=document.getElementById('kotonoha-teacher-player');if(!host)return;const item=teacherScriptState.segments[teacherScriptState.index];const active=teacherScriptState.status!=='idle';const button=host.querySelector('[data-teacher-toggle]');if(button){button.textContent=teacherScriptState.status==='playing'?'一時停止（暂停讲解）':teacherScriptState.status==='paused'?'解説を再開（继续讲解）':'先生の解説を聞く（听老师讲解）';button.setAttribute('aria-pressed',String(teacherScriptState.status==='playing'));}const restart=host.querySelector('[data-teacher-restart]');if(restart)restart.hidden=!active;const progress=host.querySelector('[data-teacher-progress]');if(progress)progress.textContent=(teacherScriptState.completed?teacherScriptState.totalSentences:active?teacherScriptState.index+1:0)+' / '+(teacherScriptState.totalSentences||teacherScriptState.segments.length);const caption=host.querySelector('[data-teacher-caption-text]');if(caption){const lines=Array.from(caption.querySelectorAll('.kotonoha-sub-line'));if(lines.length){lines.forEach((line,index)=>{const active=teacherScriptState.status!=='idle'&&index===teacherScriptState.index;line.classList.toggle('is-active',active);line.style.background='';line.style.fontWeight=active?'650':'';line.style.borderRadius='';line.style.padding='7px 0';if(!active){line.style.color='#1C3D2E';line.style.webkitTextFillColor='#1C3D2E';line.style.backgroundImage='';line.style.webkitBackgroundClip='';line.style.backgroundClip='';}});paintTeacherKaraoke(teacherScriptState.karaokeProgress||0);scrollTeacherSubtitleLine(caption,teacherScriptState.index);}else caption.textContent=item?item.text:'双语老师讲解已结束';const ja=!!(active&&item?.lang==='ja-JP');caption.classList.toggle('teacher-script-ja-caption',ja);caption.style.fontSize=ja?'1.08em':'';caption.style.fontWeight=ja?'600':'';caption.style.lineHeight=ja?'1.8':'';}const status=host.querySelector('[data-teacher-status]');if(status){const target=teacherScriptState.focusTarget?' / #'+teacherScriptState.focusTarget:'';status.textContent=teacherScriptState.status==='paused'?'· 一時停止中':teacherScriptState.playing?'· '+(teacherScriptState.engine|| (item?.lang==='ja-JP'?'JA / TTS':'ZH / TTS'))+target:'';status.hidden=teacherScriptState.status==='idle';}host.querySelectorAll('[data-teacher-rate]').forEach(b=>b.classList.toggle('is-active',Number(b.dataset.teacherRate)===teacherScriptState.rate));}
function focusTeacherGrammar(item){clearTeacherFocus();teacherScriptState.focusTarget='';if(!item?.focusTarget)return;const card=document.getElementById(String(item.focusTarget));if(!card||!card.classList.contains('n4-grammar-card'))return;teacherScriptState.focusTarget=card.id;card.classList.add('n4-grammar-focus');}
function teacherSegmentRate(lang){return teacherScriptState.rate===0.8?(lang==='zh-CN'?0.78:0.75):(lang==='zh-CN'?0.92:0.88);}
function teacherSegmentFallbackMs(item,rate){const text=String(item.text||'');return item.lang==='ja-JP'?Math.max(1800,text.length*280):Math.max(1200,Math.ceil(Array.from(text).length*260/Math.max(rate,0.5)));}
function finishTeacherScript(token){if(token!==teacherScriptState.token)return;teacherScriptState.playing=false;teacherScriptState.status='idle';teacherScriptState.completed=true;teacherScriptState.index=0;teacherScriptState.engine='';teacherScriptState.focusTarget='';clearTeacherTimers();teacherScriptState.utterance=null;window.__kotonohaTeacherUtterance=null;clearTeacherFocus();syncTeacherPlayer(token);const host=document.getElementById('kotonoha-teacher-player');const caption=host?.querySelector('[data-teacher-caption-text]');if(caption){caption.textContent='本课讲解已完成';caption.classList.remove('teacher-script-ja-caption');caption.removeAttribute('style');}const status=host?.querySelector('[data-teacher-status]');if(status){status.textContent='';status.hidden=true;}}
function paintTeacherKaraoke(progress){const host=document.getElementById('kotonoha-teacher-player'),caption=host?.querySelector('[data-teacher-caption-text]'),line=caption?.querySelector('.kotonoha-sub-line.is-active');if(!line)return;const value=Math.max(0,Math.min(100,progress));line.style.color='#122E21';line.style.webkitTextFillColor='#122E21';line.style.backgroundImage='linear-gradient(90deg,rgba(157,184,154,.45) 0%,rgba(157,184,154,.45) '+value+'%,rgba(157,184,154,0) '+value+'%,rgba(157,184,154,0) 100%)';line.style.backgroundSize='100% 100%';line.style.webkitBackgroundClip='';line.style.backgroundClip='';line.style.borderRadius='8px';}function startTeacherKaraoke(token,duration,rangeStart=0,rangeEnd=100){stopTeacherKaraoke();teacherScriptState.karaokeStartedAt=window.performance?.now?.()||Date.now();teacherScriptState.karaokeDuration=Math.max(900,duration);teacherScriptState.karaokeProgress=rangeStart;teacherScriptState.karaokeTarget=rangeStart;const tick=now=>{if(token!==teacherScriptState.token||!teacherScriptState.playing){teacherScriptState.karaokeRaf=null;return;}const elapsed=Math.max(0,now-teacherScriptState.karaokeStartedAt),timeProgress=rangeStart+Math.min(1,elapsed/teacherScriptState.karaokeDuration)*(rangeEnd-rangeStart),target=Math.max(teacherScriptState.karaokeTarget,timeProgress);teacherScriptState.karaokeProgress+=(target-teacherScriptState.karaokeProgress)*0.24;if(Math.abs(target-teacherScriptState.karaokeProgress)<0.12)teacherScriptState.karaokeProgress=target;paintTeacherKaraoke(teacherScriptState.karaokeProgress);if(teacherScriptState.karaokeProgress<99.9)teacherScriptState.karaokeRaf=window.requestAnimationFrame(tick);else teacherScriptState.karaokeRaf=null;};teacherScriptState.karaokeRaf=window.requestAnimationFrame(tick);}function speakTeacherFallback(token,item,lang,karaokeRange=[0,100]){return new Promise(resolve=>{if(token!==currentPlaybackToken||!teacherScriptState.playing){resolve(false);return;}const text=String(item.text||''),rate=teacherSegmentRate(lang),wait=Math.max(lang==='ja-JP'?2200:1800,Math.ceil(teacherSegmentFallbackMs(item,rate)/Math.max(rate,0.5)));teacherScriptState.engine=lang==='ja-JP'?'JA / TTS':'ZH / TTS';syncTeacherPlayer(token);let settled=false,started=false,startupTimer=null,watchdogTimer=null;const cleanup=()=>{if(startupTimer!==null){window.clearTimeout(startupTimer);startupTimer=null;}if(watchdogTimer!==null){window.clearTimeout(watchdogTimer);watchdogTimer=null;}teacherScriptState.fallbackTimer=null;teacherScriptState.fallbackCancel=null;teacherScriptState.utterance=null;window.__kotonohaTeacherUtterance=null;stopTeacherKaraoke();};const finish=(cancelSpeech)=>{if(token!==currentPlaybackToken)return;if(settled)return;settled=true;teacherScriptState.karaokeTarget=karaokeRange[1];teacherScriptState.karaokeProgress=karaokeRange[1];paintTeacherKaraoke(karaokeRange[1]);cleanup();if(cancelSpeech){try{teacherSpeechSynthesis?.cancel();}catch(error){}}resolve(true);};teacherScriptState.fallbackCancel=()=>{if(token!==currentPlaybackToken)return;if(settled)return;settled=true;cleanup();resolve(false);};if(!teacherSpeechSynthesis||typeof window.SpeechSynthesisUtterance!=='function'){teacherScriptState.engine=lang==='ja-JP'?'JA / 默读停留':'ZH / 默读停留';syncTeacherPlayer(token);const fallbackWait=window.setTimeout(()=>{if(token!==currentPlaybackToken)return;finish(false);},wait);startupTimer=fallbackWait;return;}const utterance=new window.SpeechSynthesisUtterance(text);utterance.lang=lang;utterance.rate=rate;const voice=teacherVoiceFor(lang);if(voice)utterance.voice=voice;teacherScriptState.utterance=utterance;window.__kotonohaTeacherUtterance=utterance;utterance.onstart=()=>{if(token!==currentPlaybackToken)return;if(settled)return;started=true;teacherScriptState.startTime=Date.now();startTeacherKaraoke(token,wait,karaokeRange[0],karaokeRange[1]);watchdogTimer=window.setTimeout(()=>{if(token!==currentPlaybackToken)return;if(settled||!started)return;finish(true);},wait+700);teacherScriptState.fallbackTimer=watchdogTimer;};utterance.onboundary=event=>{if(token!==currentPlaybackToken)return;if(!teacherScriptState.playing)return;const length=text.length,index=Math.max(0,Number(event.charIndex)||0),chunk=Math.max(1,Number(event.charLength)||1);teacherScriptState.karaokeTarget=Math.max(teacherScriptState.karaokeTarget,karaokeRange[0]+Math.min(1,(index+chunk)/Math.max(1,length))*(karaokeRange[1]-karaokeRange[0]));};utterance.onend=()=>{if(token!==currentPlaybackToken)return;if(!started)return;finish(false);};utterance.onerror=()=>{if(token!==currentPlaybackToken)return;finish(true);};const waitForJapaneseStart=()=>{if(token!==currentPlaybackToken)return;if(settled||started)return;startupTimer=window.setTimeout(waitForJapaneseStart,3500);};startupTimer=window.setTimeout(waitForJapaneseStart,3500);try{teacherSpeechSynthesis.speak(utterance);}catch(error){if(token!==currentPlaybackToken)return;finish(true);}});}
function speakTeacherJapaneseWithKotonoha(token,item){const api=window.KotonohaAudio;if(!api||typeof api.playText!=='function')return Promise.resolve(false);let result;try{/* Verified assets/audio.js API: playText(text, fallback, button) returns boolean; it does not expose a Promise or a completion callback. */result=api.playText(String(item.text||''),null,null);}catch(error){try{api.stop?.();}catch(stopError){}return Promise.resolve(false);}if(!result||typeof result.then!=='function'){/* A boolean means the audio module has accepted a request, not that playback completed. Stop its internal MP3/TTS attempt and use the teacher player's owned ja-JP utterance lifecycle instead. */try{api.stop?.();}catch(stopError){}return Promise.resolve(false);}return Promise.resolve(result).then(value=>value===true,()=>false);}
async function speakTeacherSegment(token){if(token!==currentPlaybackToken||!teacherScriptState.playing)return;if(teacherScriptState.index>=teacherScriptState.segments.length){finishTeacherScript(token);return;}const item=teacherScriptState.segments[teacherScriptState.index];teacherScriptState.karaokeProgress=0;teacherScriptState.karaokeTarget=0;focusTeacherGrammar(item);syncTeacherPlayer(token);const parts=Array.isArray(item.speechParts)&&item.speechParts.length?item.speechParts:[{text:item.text,lang:item.lang==='ja-JP'?'ja-JP':'zh-CN'}];const weights=parts.map(part=>Math.max(1,teacherSegmentFallbackMs({text:part.text,lang:part.lang},teacherSegmentRate(part.lang))));const totalWeight=weights.reduce((sum,value)=>sum+value,0);let elapsedWeight=0;for(let index=0;index<parts.length;index++){if(token!==currentPlaybackToken||!teacherScriptState.playing)return;const part=parts[index],lang=part.lang==='ja-JP'?'ja-JP':'zh-CN';if(lang==='ja-JP'&&!teacherJapaneseVoiceCache)teacherVoiceFor('ja-JP');if(lang==='ja-JP'&&parts[index-1]?.lang!=='ja-JP'){try{if(teacherSpeechSynthesis?.speaking||teacherSpeechSynthesis?.pending)teacherSpeechSynthesis.cancel();}catch(error){}}const rangeStart=elapsedWeight/totalWeight*100;elapsedWeight+=weights[index];const rangeEnd=index===parts.length-1?100:elapsedWeight/totalWeight*100;teacherScriptState.engine=lang==='ja-JP'?'JA / TTS':'ZH / TTS';syncTeacherPlayer(token);const completed=await speakTeacherFallback(token,{...item,text:part.text},lang,[rangeStart,rangeEnd]);if(token!==currentPlaybackToken||!teacherScriptState.playing)return;if(!completed)return;}teacherScriptState.utterance=null;teacherScriptState.audioCancel=null;teacherScriptState.transitionTimer=window.setTimeout(()=>{if(token!==currentPlaybackToken)return;teacherScriptState.transitionTimer=null;if(!teacherScriptState.playing)return;teacherScriptState.index++;const nextToken=beginTeacherPlaybackToken();speakTeacherSegment(nextToken);},300);}
function teacherHasChineseGrammarContext(value){return/(?:形容词|形容動詞|词汇|词组|词尾|词干|语法|接续|连接|直接|去掉|删除|变成|变化|活用|规则|例句|说明|中文|日语|日文|意思|读音|发音|表示|结构|形式|名词|动词|副词|助词|句型|过去形|否定形|肯定形|ます形|て形|ない形|た形|辞书形|普通形|去(?=[ぁ-ゖァ-ヺ]))/u.test(String(value||''));}
function splitTeacherMixedSpeechParts(text){const source=String(text||''),pattern=/「([^」]*[ぁ-ゖァ-ヺ][^」]*)」|『([^』]*[ぁ-ゖァ-ヺ][^』]*)』|〜?[ぁ-ゖァ-ヺ]+/gu,parts=[];let cursor=0,match,pending='';const push=(value,lang)=>{const chunk=String(value||'');if(!chunk)return;if(/^[\\s、，,；;。！？!?：:…—–〜～-]+$/u.test(chunk)){if(parts.length)parts[parts.length-1].text+=chunk;else pending+=chunk;return;}const clean=chunk.trim();if(!clean)return;if(parts.length&&parts[parts.length-1].lang===lang)parts[parts.length-1].text+=clean;else parts.push({text:(pending||'')+clean,lang});pending='';};while((match=pattern.exec(source))!==null){const quoted=match[1]??match[2],candidate=quoted??match[0],start=match.index,end=pattern.lastIndex,context=quoted??source.slice(Math.max(0,start-5),Math.min(source.length,end+5)),eligible=/[ぁ-ゖァ-ヺ]/u.test(candidate)&&!teacherHasChineseGrammarContext(context);if(start>cursor)push(source.slice(cursor,start),'zh-CN');if(eligible)push(candidate,'ja-JP');else push(match[0],'zh-CN');cursor=end;}if(cursor<source.length)push(source.slice(cursor),'zh-CN');if(pending&&parts.length)parts[parts.length-1].text+=pending;return parts.filter(part=>part.text.trim()&&!/^[\\s、，,；;。！？!?：:…—–〜～-]+$/u.test(part.text));}
function teacherIsPunctuationOnly(value){return/^[\\s、，,；;。！？!?：:…—–〜～-]+$/u.test(String(value||''));}
function splitTeacherScriptSentences(segments){const output=[];(Array.isArray(segments)?segments:[]).forEach(segment=>{if(!segment||typeof segment.text!=='string')return;const raw=segment.text.match(/[^。！？!?]+[。！？!?]*|[。！？!?]+/gu)||[],sentences=[];raw.forEach(value=>{const text=value.trim();if(!text)return;if(teacherIsPunctuationOnly(text)){if(sentences.length)sentences[sentences.length-1]+=text;else if(output.length){const previous=output[output.length-1];previous.text+=text;const lastPart=previous.speechParts?.[previous.speechParts.length-1];if(lastPart)lastPart.text+=text;}return;}sentences.push(text);});sentences.forEach(text=>{const speechParts=segment.lang==='zh-CN'?splitTeacherMixedSpeechParts(text):[{text,lang:segment.lang==='ja-JP'?'ja-JP':'zh-CN'}];output.push({...segment,text,speechParts});});});return output;}function scrollTeacherSubtitleLine(container,index){if(!container||!container.classList.contains('kotonoha-sub-list'))return;const line=container.querySelector('.kotonoha-sub-line[data-sentence-index="'+String(index)+'"]');if(!line)return;const containerRect=container.getBoundingClientRect(),lineRect=line.getBoundingClientRect(),target=Math.max(0,Math.min(container.scrollHeight-container.clientHeight,container.scrollTop+lineRect.top-containerRect.top-(container.clientHeight-lineRect.height)/2));if(Math.abs(target-container.scrollTop)<3)return;if(typeof container.scrollTo==='function')container.scrollTo({top:target,behavior:'smooth'});else container.scrollTop=target;}function renderTeacherSubtitleLines(host){const caption=host?.querySelector('[data-teacher-caption-text]');if(!caption)return;caption.classList.add('kotonoha-sub-list');caption.replaceChildren();caption.style.height='210px';caption.style.maxHeight='210px';caption.style.boxSizing='border-box';caption.style.padding='90px 0';caption.style.overflowY='auto';caption.style.overscrollBehavior='auto';caption.style.scrollBehavior='smooth';caption.scrollTop=0;teacherScriptState.segments.forEach((item,index)=>{const line=document.createElement('div');line.className='kotonoha-sub-line';line.dataset.sentenceIndex=String(index);line.textContent=item.text;line.style.padding='7px 0';line.style.margin='2px 0';line.style.transition='font-weight .18s ease';line.style.color='';caption.appendChild(line);});}function pauseTeacherScript(event){if(event){event.preventDefault();event.stopPropagation();}if(teacherScriptState.status!=='playing')return;beginTeacherPlaybackToken();teacherScriptState.playing=false;teacherScriptState.status='paused';teacherScriptState.engine='';clearTeacherTimers();teacherScriptState.utterance=null;window.__kotonohaTeacherUtterance=null;try{window.KotonohaAudio?.stop();}catch(error){}try{teacherSpeechSynthesis?.cancel();}catch(error){}syncTeacherPlayer(teacherScriptState.token);}
function resumeTeacherScript(event){if(event){event.preventDefault();event.stopPropagation();}if(teacherScriptState.status!=='paused'||!teacherScriptState.segments.length)return;try{teacherSpeechSynthesis?.cancel();}catch(error){}const token=beginTeacherPlaybackToken();teacherScriptState.status='playing';teacherScriptState.playing=true;teacherScriptState.completed=false;const item=teacherScriptState.segments[teacherScriptState.index];focusTeacherGrammar(item);if(teacherScriptState.segments.some(entry=>entry.lang==='ja-JP')){teacherJapaneseVoiceWarmed=false;warmTeacherJapaneseEngine(token);}syncTeacherPlayer(token);speakTeacherSegment(token);}
function startTeacherScript(event){if(event){event.preventDefault();event.stopPropagation();}if(teacherScriptState.status==='playing'){pauseTeacherScript(event);return;}if(teacherScriptState.status==='paused'){resumeTeacherScript(event);return;}const host=document.getElementById('kotonoha-teacher-player');if(!host)return;let source=[];try{source=JSON.parse(host.dataset.teacherScript);}catch(error){return;}if(!Array.isArray(source)||!source.length)return;stopTeacherScript();teacherScriptState.segments=splitTeacherScriptSentences(source);teacherScriptState.totalSentences=teacherScriptState.segments.length;if(!teacherScriptState.totalSentences)return;renderTeacherSubtitleLines(host);teacherScriptState.index=0;teacherScriptState.completed=false;const token=beginTeacherPlaybackToken();teacherScriptState.status='playing';teacherScriptState.playing=true;if(teacherScriptState.segments.some(item=>item.lang==='ja-JP'))warmTeacherJapaneseEngine(token);syncTeacherPlayer(token);speakTeacherSegment(token);}
function restartTeacherScript(event){if(event){event.preventDefault();event.stopPropagation();}const host=document.getElementById('kotonoha-teacher-player');if(!host)return;stopTeacherScript();startTeacherScript(event);}
function setTeacherScriptRate(rate,event){if(event){event.preventDefault();event.stopPropagation();}if(rate!==1&&rate!==0.8)return;teacherScriptState.rate=rate;if(teacherScriptState.utterance)teacherScriptState.utterance.rate=teacherSegmentRate(teacherScriptState.utterance.lang);try{window.KotonohaAudio?.setRate(rate);}catch(error){}const host=document.getElementById('kotonoha-teacher-player');host?.querySelectorAll('[data-teacher-rate]').forEach(b=>b.classList.toggle('is-active',Number(b.dataset.teacherRate)===rate));}

function renderN4Lesson(lesson){const sections=(lesson.sections||[]).map((section,index)=>'<section><h3>'+escapeAudioHtml(String(section[0]||'').replace(/^[一二三四五六七八九十]+、/,String(index+1)+'. '))+'</h3><div class="lesson"><b>'+escapeAudioHtml(section[1])+'</b><p>'+escapeAudioHtml(section[2])+'</p></div>'+section.slice(3).map(renderN4ExampleLine).join('')+'</section>').join('');
const vocabulary=(lesson.vocabulary||[]).map(word=>'<div class="word"><div><div class="jp" lang="ja">'+escapeAudioHtml(word.word)+'</div><div class="kana" lang="ja">'+escapeAudioHtml(word.reading)+'</div><div class="meaning">'+escapeAudioHtml(word.meaning)+'</div><span class="pill">'+escapeAudioHtml(word.partOfSpeech||'词性')+'</span>'+(word.example?'<p class="sub">'+escapeAudioHtml(word.example)+'</p><p class="sub">'+escapeAudioHtml(word.exampleZh||'')+'</p>':'')+'</div><button class="secondary" type="button" data-audio-entry="'+escapeAudioHtml(word.id)+'" data-audio-text="'+escapeAudioHtml(word.reading||word.word)+'" aria-label="朗读 '+escapeAudioHtml(word.word)+'" onclick="speakEntry(this.dataset.audioEntry,this.dataset.audioText)">朗读</button></div>').join('');
const grammar=(lesson.grammar||[]).map(item=>'<div class="lesson n4-grammar-card" id="'+escapeAudioHtml(item.id||'')+'"><b>'+escapeAudioHtml(item.pattern)+'</b><p>'+escapeAudioHtml(item.meaning)+'</p><p class="sub">接续：'+escapeAudioHtml(item.connection)+'</p>'+(item.commonMistake?'<p class="sub">易混点：'+escapeAudioHtml(item.commonMistake)+'</p>':'')+(item.n5Comparison?'<div class="notice"><b>与 N5 已学语法的区别</b><p>'+escapeAudioHtml(item.n5Comparison)+'</p></div>':'')+(item.examples||[]).map(example=>renderN4ExampleLine(example.ja)+(example.note?'<p class="sub">说明：'+escapeAudioHtml(example.note)+'</p>':'')).join('')+'</div>').join('');
function splitN4DialogueLines(value){return String(value||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{const match=line.match(/^([ABＡＢ])\s*[:：]\s*(.*)$/);return{role:match?match[1].replace('Ａ','A').replace('Ｂ','B'):'',text:match?match[2].trim():line};});}
function renderN4Dialogue(example,exampleIndex){const japanese=splitN4DialogueLines(example.ja),kana=splitN4DialogueLines(example.kana),chinese=splitN4DialogueLines(example.zh);return '<section class="n4-dialogue-group"><h4>'+escapeAudioHtml(example.title||('场景对话 '+(exampleIndex+1)))+'</h4><div class="n4-dialogue-turns">'+japanese.map((turn,index)=>{const kanaText=kana[index]?.text||'',zhText=chinese[index]?.text||'';return '<article class="lesson n4-dialogue-turn" data-dialogue-turn="'+index+'"><div class="row n4-dialogue-row" style="align-items:flex-start;justify-content:space-between;gap:10px"><div class="n4-dialogue-content">'+(turn.role?'<span class="n4-dialogue-role">'+escapeAudioHtml(turn.role)+'</span>':'')+'<b>'+escapeAudioHtml(turn.text)+'</b>'+(kanaText?'<p class="kana">假名：'+escapeAudioHtml(kanaText)+'</p>':'')+(zhText?'<p class="sub">中文：'+escapeAudioHtml(zhText)+'</p>':'')+'</div><button class="secondary" type="button" data-audio-text="'+escapeAudioHtml(turn.text)+'" aria-label="朗读日语对话" onclick="speak(this.dataset.audioText)">朗读</button></div></article>';}).join('')+'</div></section>';}
const dialogues=(lesson.examples||[]).map(renderN4Dialogue).join('');
const questions=(lesson.questions||[]).map((question,index)=>'<article class="lesson n4-question" data-n4-question="'+index+'"><b>'+(index+1)+'. '+escapeAudioHtml(question.question)+'</b><div class="n4-question-options" lang="ja">'+(question.options||[]).map((option,optionIndex)=>'<label><input type="radio" name="n4-'+escapeAudioHtml(lesson.id)+'-'+index+'" value="'+optionIndex+'"> '+String.fromCharCode(65+optionIndex)+'. '+escapeAudioHtml(option)+'</label>').join('')+'</div><button class="secondary" type="button" onclick="checkN4Question(this)">提交答案</button><div class="n4-question-feedback" hidden data-answer="'+Number(question.answer)+'" data-explanation="'+escapeAudioHtml(question.explanation)+'"></div></article>').join('');const teacherScript=Array.isArray(lesson.teacherScript)?lesson.teacherScript.filter(item=>item&&typeof item.text==='string'&&item.text.trim()):[];const teacherPlayer=teacherScript.length?'<section id="kotonoha-teacher-player" class="teacher-script-player" data-teacher-player data-teacher-script="'+escapeAudioHtml(JSON.stringify(teacherScript))+'"><div class="teacher-script-top"><span class="teacher-script-kicker">KOTONOHA · TEACHER VOICE</span><span class="teacher-script-progress" data-teacher-progress>0 / '+splitTeacherScriptSentences(teacherScript).length+'</span></div><button class="teacher-script-toggle" type="button" data-teacher-toggle aria-pressed="false">先生の解説を聞く（听老师讲解）</button><button class="secondary" type="button" data-teacher-restart hidden style="margin:8px 0;padding:7px 12px;border:1px solid #c8d5c8;border-radius:999px;background:#f4f1e8;color:#3f5e48;font-size:13px">最初から（重头开始）</button><div class="teacher-script-caption" data-teacher-caption aria-live="polite"><div data-teacher-caption-text style="max-height:210px;overflow:hidden;overscroll-behavior:none;scroll-behavior:auto">准备开始双语讲解</div><span class="teacher-script-status" data-teacher-status hidden style="font-size:11px;color:var(--muted);margin-left:8px;white-space:nowrap"></span></div><div class="teacher-script-rates"><span>再生速度</span><button type="button" data-teacher-rate="1" class="is-active">1.0x</button><button type="button" data-teacher-rate="0.8">0.8x</button></div></section>':'';return '<div class="detail n4-lesson-detail"><h2>N4 '+escapeAudioHtml(lesson.title)+'</h2><p>'+escapeAudioHtml((lesson.topics||[]).join(' · '))+'</p><div class="notice">N4 正式课程内容 · 本课学习记录独立保存。</div>'+teacherPlayer+'<h3>一、课程讲解</h3>'+sections+'<h3>二、核心词汇（'+(lesson.vocabulary||[]).length+'）</h3><div class="n4-vocabulary-list">'+vocabulary+'</div><h3>三、核心语法（'+(lesson.grammar||[]).length+'）</h3>'+grammar+'<h3>四、情景对话</h3>'+dialogues+'<h3>五、四选一练习（'+(lesson.questions||[]).length+'题）</h3>'+questions+'<div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="secondary" type="button" onclick="setLessonStatus(\''+escapeAudioHtml(lesson.id)+'\',\'in_progress\')">标记为正在学习</button><button class="secondary" type="button" onclick="setLessonStatus(\''+escapeAudioHtml(lesson.id)+'\',\'review\')">加入复习</button></div></div>';}

function checkN4Question(button){const card=button.closest('[data-n4-question]');if(!card)return;const selected=card.querySelector('input[type="radio"]:checked');const feedback=card.querySelector('.n4-question-feedback');if(!selected){feedback.hidden=false;feedback.textContent='请先选择一个答案。';return;}const correct=Number(feedback.dataset.answer);const explanation=feedback.dataset.explanation||'';feedback.hidden=false;feedback.innerHTML='<b>'+(Number(selected.value)===correct?'回答正确。':'正确答案：'+String.fromCharCode(65+correct)+'。')+'</b><p>'+escapeAudioHtml(explanation)+'</p>';card.querySelectorAll('input[type="radio"]').forEach(input=>input.disabled=true);button.disabled=true;}
function bindTeacherPlayer(){const host=document.getElementById('kotonoha-teacher-player');if(!host||host.dataset.bound==='true')return;host.dataset.bound='true';host.addEventListener('click',event=>{event.stopPropagation();const button=event.target?.closest?.('button');if(!button||!host.contains(button))return;event.preventDefault();if(button.hasAttribute('data-teacher-toggle')){startTeacherScript(event);return;}if(button.hasAttribute('data-teacher-restart')){restartTeacherScript(event);return;}if(button.hasAttribute('data-teacher-rate'))setTeacherScriptRate(Number(button.dataset.teacherRate),event);},true);}
function openLesson(id){stopTeacherScript();const l=LESSONS.find(x=>x.id===id);if(!l)return;const status=state.lessonStatus[l.id]||l.status;$('modalTitle').textContent='课程详情';let body='';if(l.placeholder){body=`<div class="detail"><h2>${l.title}</h2><p>这节课的内容还在编排中。</p><p class="sub">课程内容上线后会在这里直接开放。</p></div>`}else if(l.level==='N4'&&l.curriculum){body=renderN4Lesson(l.curriculum)}else if(id==='n5-l09'){body=renderFoundationLesson(id)}else if(id==='n5-l10'){body=`<div class="detail"><h2>N5 第10课｜数量词</h2><p>一般物品数量、人数与常用助数词</p><div class="notice">本课按你的正式课程规划重建；旧版第10课的て形请求内容已移出本课，不影响第7课已学内容。</div><h3>一、一般物品数量</h3><div class="lesson"><b>一つ（ひとつ）／二つ（ふたつ）／三つ（みっつ）……十（とお）</b><p>不指定物品类别时，可用和语数量词；询问数量用「いくつ」。</p><p>りんごを三つください。｜请给我三个苹果。</p><p>りんごをいくつ買いましたか。｜买了几个苹果？</div><h3>二、人数</h3><div class="lesson"><b>一人（ひとり）／二人（ふたり）／三人（さんにん）／何人（なんにん）</b><p>一人、二人是特殊读法；三人起通常为数字＋にん。询问人数用「何人（なんにん）」。</p><p>学生が一人います。｜有一名学生。</p><p>学生は何人いますか。｜有几名学生？</div><h3>三、枚・本・冊</h3><div class="lesson"><b>枚（まい）／本（ほん）／冊（さつ）</b><p>枚：纸张、照片等薄而扁平的物品。</p><p>本：笔、瓶等细长物品。</p><p>冊：书籍、笔记本等成册物品。</p><p>一枚（いちまい）／一本（いっぽん）／一冊（いっさつ）</p></div><h3>四、核心例句</h3><div class="lesson"><p>りんごを三つください。</p><p>学生は何人いますか。</p><p>紙を一枚ください。</p><p>本を二冊買いました。</p></div><h3>五、互动练习</h3><p class="sub">共19题，不提前给提示。每题提交后显示答案和详细解释，并记录错题。</p><div id="countPractice"><button class="btn" onclick="startCountPractice()">开始19题练习</button></div></div>`}else if(FOUNDATION_LESSONS[id]){body=renderFoundationLesson(id)}else{body=`<div class="detail"><h2>${l.title}</h2><p>${l.topics.join(' · ')||'课程内容待编排'}</p><p class="sub">本课程内容正在按学习顺序制作。</p></div>`}if(['n5-l08','n5-l09','n5-l10'].includes(id))body=body.endsWith('</div>')?body.slice(0,-6)+'<div>'+renderLessonAudioLibrary(id)+'</div></div>':body;$('modalContent').innerHTML=body;bindTeacherPlayer();showModal()}
const COUNT_QUESTIONS=[
{q:"「一つ」的读音是哪一个？",choices:["ひとつ","いちつ","ひとっつ","いっつ"],a:0,why:"和语数量词「一つ」读作「ひとつ」。"},
{q:"「二つ」的读音是哪一个？",choices:["につ","ふたつ","ふっつ","にっつ"],a:1,why:"和语数量词「二つ」读作「ふたつ」。"},
{q:"「三つ」的读音是哪一个？",choices:["さんつ","みつ","みっつ","さんっつ"],a:2,why:"「三つ」读作「みっつ」，中间有促音。"},
{q:"「四つ」的读音是哪一个？",choices:["よんつ","よっつ","しつ","よつ"],a:1,why:"「四つ」读作「よっつ」。"},
{q:"「五つ」的读音是哪一个？",choices:["いつつ","ごつ","いつっつ","ごっつ"],a:0,why:"「五つ」读作「いつつ」。"},
{q:"“一个人”的正确读法是哪一个？",choices:["いちにん","ひとり","いっぴと","ひとにん"],a:1,why:"人数中「一人」读作「ひとり」，属于特殊读法。"},
{q:"“两个人”的正确读法是哪一个？",choices:["ににん","ふたり","ふたにん","にたり"],a:1,why:"人数中「二人」读作「ふたり」，属于特殊读法。"},
{q:"询问“有几个人？”应使用哪一个？",choices:["いくつ","なんまい","なんにん","なんさつ"],a:2,why:"询问人数使用「何人（なんにん）」。"},
{q:"「いくつ」主要询问什么？",choices:["几个人","几本书","几个／多少个","几点钟"],a:2,why:"「いくつ」用于询问不指定类别的一般物品数量。"},
{q:"纸张、照片等薄而扁平的物品通常使用哪个助数词？",choices:["本","枚","冊","人"],a:1,why:"「枚（まい）」用于纸张、照片等薄而扁平的物品。"},
{q:"笔、瓶等细长物品通常使用哪个助数词？",choices:["冊","人","本","枚"],a:2,why:"「本（ほん）」用于笔、瓶等细长物品。"},
{q:"书籍通常使用哪个助数词？",choices:["枚","本","人","冊"],a:3,why:"「冊（さつ）」用于书籍、笔记本等成册物品。"},
{q:"「一本」的正确读音是哪一个？",choices:["いちほん","いっぽん","ひとほん","いちぼん"],a:1,why:"「一本」读作「いっぽん」。"},
{q:"「一冊」的正确读音是哪一个？",choices:["いちさつ","いっさつ","ひとさつ","いちざつ"],a:1,why:"「一冊」读作「いっさつ」。"},
{q:"“请给我三个苹果。”哪句正确？",choices:["りんごを三人ください。","りんごを三冊ください。","りんごを三つください。","りんごを三枚ください。"],a:2,why:"一般物品没有指定专用助数词时，可以用「三つ（みっつ）」。"},
{q:"「六つ・七つ・八つ・九つ・十」的读音顺序哪一组全部正确？",choices:["むっつ・ななつ・やっつ・ここのつ・とお","ろっつ・しちつ・はちつ・きゅうつ・じゅう","むつ・ななつ・はちつ・ここのつ・とお","むっつ・しちつ・やっつ・きゅうつ・じゅう"],a:0,why:"六つ至十的和语数量词读作「むっつ・ななつ・やっつ・ここのつ・とお」。"},
{q:"「三人」的正确读音是哪一个？",choices:["さんひと","みたり","さんにん","さんじん"],a:2,why:"三人读作「さんにん」；一人、二人是特殊读法。"},
{q:"「一枚」的正确读音是哪一个？",choices:["ひとまい","いちまい","いっまい","いちばん"],a:1,why:"「一枚」读作「いちまい」，用于一张纸等薄而扁平的物品。"},
{q:"下面哪一组数量词与读音全部对应正确？",choices:["一枚＝いちまい／三人＝さんにん／十＝とお","一枚＝いっまい／三人＝さんじん／十＝じゅう","一枚＝ひとまい／三人＝みたり／十＝とつ","一枚＝いちばん／三人＝さんにち／十＝じゅっ"],a:0,why:"本题综合检查「一枚」「三人」「十」的标准读法。"}

];
let countIndex=0,countScore=0,countAnswered=false;
function startCountPractice(){countIndex=0;countScore=0;countAnswered=false;renderCountQuestion()}
function renderCountQuestion(){
 const host=$('countPractice');if(!host)return;
 if(countIndex>=COUNT_QUESTIONS.length){
  const pct=Math.round(countScore/COUNT_QUESTIONS.length*100);
  state.courseResults['n5-l10']={score:countScore,total:COUNT_QUESTIONS.length,percentage:pct,completedAt:new Date().toISOString()};
  if(!completeLessonAndUnlockNext('n5-l10')){renderPracticeSaveRetry(host,'renderCountQuestion');return;}
  host.innerHTML=`<div class="notice">第10课练习完成！正确 ${countScore} / ${COUNT_QUESTIONS.length} 题，正确率 ${pct}%。${pct===100?'全部答对，数量词掌握得很好！':pct>=60?'基本掌握，建议针对错题再练习。':'建议复习数量词和助数词读法后再练习。'}</div><button class="btn" onclick="startCountPractice()">重新练习</button>`;return;
 }
 const q=COUNT_QUESTIONS[countIndex];
 host.innerHTML=`<div class="lesson"><p>第 ${countIndex+1} / ${COUNT_QUESTIONS.length} 题</p><b>${formatQuestionHtml(q.q)}</b><div id="countChoices" style="display:grid;gap:8px;margin-top:12px">${q.choices.map((c,i)=>`<button class="secondary" style="text-align:left;white-space:normal" onclick="answerCount(${i})">${String.fromCharCode(65+i)}. ${c}</button>`).join('')}</div><div id="countFeedback"></div></div>`;
}
function answerCount(choice){
 if(countAnswered)return;
 const q=COUNT_QUESTIONS[countIndex];countAnswered=true;const correct=choice===q.a;
 if(correct){countScore++;clearCourseWrong('n5-l10-q'+countIndex);}
 else{delete state.courseWrongTombstones?.['n5-l10-q'+countIndex];state.courseWrong['n5-l10-q'+countIndex]={lessonId:'n5-l10',question:q.q,selected:q.choices[choice],answer:q.choices[q.a],why:q.why,updatedAt:new Date().toISOString()};}
 save();applyAnswerFeedback($('countChoices'),q.a,choice);
 $('countFeedback').innerHTML=`<div class="notice" style="margin-top:12px">${correct?'回答正确！':'这题答错了。'}<br>正确答案：${String.fromCharCode(65+q.a)}. ${q.choices[q.a]}<br>${q.why}</div><button class="btn" style="margin-top:10px" onclick="countNext()">${countIndex===COUNT_QUESTIONS.length-1?'查看成绩':'下一题'}</button>`;
}
function countNext(){countIndex++;countAnswered=false;renderCountQuestion()}
const ADJ_QUESTIONS=[
 {q:"「おいしい」的否定形式是哪一个？",choices:["おいしいくないです","おいしくないです","おいしないです","おいしかないです"],a:1,why:"い形容词否定：去掉词尾「い」再加「くない」：おいしい → おいしくないです。"},
 {q:"「きれい」属于哪一类形容词？",choices:["い形容词","な形容词","动词","名词"],a:1,why:"「きれい」是な形容词。虽然以「い」结尾，但不能按い形容词规则变化。"},
 {q:"「昨日は寒いです」改为过去肯定，哪句正确？",choices:["昨日は寒いでした","昨日は寒かったです","昨日は寒くでした","昨日は寒くかったです"],a:1,why:"い形容词过去肯定：去掉词尾「い」加「かった」：寒い → 寒かったです。"},
 {q:"「静かです」的过去否定形式是哪一个？",choices:["静かくなかったです","静かではありませんでした","静かじゃなかったでした","静かでしたない"],a:1,why:"な形容词过去否定：静かではありませんでした。"},
 {q:"选择正确的形容词连接句。",choices:["この部屋は静かくて、きれいです。","このりんごはおいしくて、大きいです。","この部屋は静かいで、きれいです。","このりんごはおいしいで、大きいです。"],a:1,why:"い形容词连接用「くて」：おいしい → おいしくて；な形容词连接用「で」：静かで。"},
 {q:"「この店は高いです」改为现在否定，哪句正确？",choices:["この店は高くないです。","この店は高いではありません。","この店は高いくないです。","この店は高くありませんでした。"],a:0,why:"い形容词现在否定用「くないです」：高い → 高くないです。"},
 {q:"「便利です」的现在否定形式是哪一个？",choices:["便利くないです","便利ではありません","便利いではありません","便利ではありませんでした"],a:1,why:"「便利」是な形容词，礼貌否定用「ではありません」。"},
 {q:"「きれいです」改为过去肯定，哪句正确？",choices:["きれいかったです","きれいでした","きれいくでした","きれいではでした"],a:1,why:"な形容词过去肯定用「でした」：きれいでした。"},
 {q:"「大きいです」改为过去否定，哪句正确？",choices:["大きいではありませんでした","大きくなかったです","大きかったではありません","大きくありませんでしたです"],a:1,why:"い形容词过去否定：大きい → 大きくなかったです。"},
 {q:"选择正确的な形容词连接句。",choices:["この町は静かで、便利です。","この町は静かくて、便利です。","この町は静かいで、便利です。","この町は静かにで、便利です。"],a:0,why:"な形容词连接名词或句子时用「で」：静か → 静かで。"},
 {q:"下面哪句正确表达“这个房间很干净”？",choices:["この部屋はきれいです。","この部屋はきれいいます。","この部屋はきれいなです。","この部屋はきれいくです。"],a:0,why:"な形容词作谓语时直接接「です」：きれいです。"},
 {q:"「このりんごはおいしいです」中的「おいしい」是哪类词？",choices:["な形容词","い形容词","名词","动词"],a:1,why:"「おいしい」是い形容词，否定为「おいしくない」、过去为「おいしかった」。"},
 {q:"「部屋は便利ではありませんでした」表达什么？",choices:["房间不方便（现在）","房间以前不方便","房间以前很方便","房间将会方便"],a:1,why:"「ではありませんでした」是な形容词或名词的过去否定，表示过去不是……。"},
 {q:"选择正确的い形容词连接形式。",choices:["この本は新しくて、おもしろいです。","この本は新しいで、おもしろいです。","この本は新しで、おもしろいです。","この本は新しく、おもしろいでした。"],a:0,why:"い形容词连接时去掉「い」加「くて」：新しい → 新しくて。"},
 {q:"下列哪一个虽然以「い」结尾，却是な形容词？",choices:["おいしい","たかい","きれい","さむい"],a:2,why:"「きれい」是な形容词；不能只凭最后一个假名「い」判断词性。"}
];
let adjIndex=0,adjScore=0,adjAnswered=false;
function startAdjPractice(){adjIndex=0;adjScore=0;adjAnswered=false;renderAdjQuestion()}
function renderAdjQuestion(){
 const host=$('adjPractice');if(!host)return;
 if(adjIndex>=ADJ_QUESTIONS.length){const pct=Math.round(adjScore/ADJ_QUESTIONS.length*100);state.courseResults['n5-l08']={score:adjScore,total:ADJ_QUESTIONS.length,percentage:pct,completedAt:new Date().toISOString()};save();host.innerHTML=`<div class="notice">复习完成！正确 ${adjScore} / ${ADJ_QUESTIONS.length} 题，正确率 ${pct}%。${pct===100?'全部答对，形容词规则掌握得很好！':pct>=60?'基本掌握，建议针对错题再练习。':'建议重新对照两类形容词的变化表，再进行一次复习。'}</div><button class="btn" onclick="startAdjPractice()">重新复习</button>`;return}
 const q=ADJ_QUESTIONS[adjIndex];host.innerHTML=`<div class="lesson"><p>第 ${adjIndex+1} / ${ADJ_QUESTIONS.length} 题</p><b>${formatQuestionHtml(q.q)}</b><div id="adjChoices" style="display:grid;gap:8px;margin-top:12px">${q.choices.map((c,i)=>`<button class="secondary" style="text-align:left;white-space:normal" onclick="answerAdj(${i})">${String.fromCharCode(65+i)}. ${c}</button>`).join('')}</div><div id="adjFeedback"></div></div>`;
}
function answerAdj(choice){
 if(adjAnswered)return;const q=ADJ_QUESTIONS[adjIndex];adjAnswered=true;const correct=choice===q.a;if(correct){adjScore++;clearCourseWrong('n5-l08-q'+adjIndex);}else{delete state.courseWrongTombstones?.['n5-l08-q'+adjIndex];state.courseWrong['n5-l08-q'+adjIndex]={lessonId:'n5-l08',question:q.q,selected:q.choices[choice],answer:q.choices[q.a],why:q.why,updatedAt:new Date().toISOString()};}save();
 applyAnswerFeedback($('adjChoices'),q.a,choice);
 $('adjFeedback').innerHTML=`<div class="notice" style="margin-top:12px">${correct?'回答正确！':'这题答错了。'}<br>正确答案：${String.fromCharCode(65+q.a)}. ${q.choices[q.a]}<br>${q.why}</div><button class="btn" style="margin-top:10px" onclick="adjNext()">${adjIndex===ADJ_QUESTIONS.length-1?'查看成绩':'下一题'}</button>`;
}
function adjNext(){adjIndex++;adjAnswered=false;renderAdjQuestion()}
const KARA_QUESTIONS=[
 {q:"時間がありません（　）、テレビを見ません。",choices:["から","まで","より","だけ"],a:0,why:"「時間がありません」是原因，“不看电视”是结果，因此用「から」连接。"},
 {q:"因为今天很忙，所以不去学校。哪一句正确？",choices:["今日は忙しいですから、学校へ行きません。","今日は忙しいですまで、学校へ行きません。","今日は忙しいですより、学校へ行きません。","今日は忙しいですだけ、学校へ行きません。"],a:0,why:"「忙しいです」说明原因，后面「学校へ行きません」说明结果，用「から」。"},
 {q:"「昨日は寒かったですから、窓を開けませんでした。」中，原因是哪一部分？",choices:["窓を開けませんでした","昨日は寒かったです","昨日","窓"],a:1,why:"「から」前面的「昨日は寒かったです」是原因，后面是结果。"},
 {q:"选择正确的な形容词原因表达。",choices:["静かから","静かですから","静かくから","静かでしたからです"],a:1,why:"本课礼貌体练习中，な形容词用「静かですから」。"},
 {q:"「日本語が好きですから、毎日勉強します。」表达什么关系？",choices:["先结果后原因","并列两个动作","先原因后结果","比较两个对象"],a:2,why:"喜欢日语是原因，每天学习是结果，结构为「原因 + から + 结果」。"},
 {q:"因为天气冷，所以不开窗。哪句正确？",choices:["寒いですから、窓を開けません。","寒いからです、窓を開けません。","寒いでしたから、窓を開けません。","寒くですから、窓を開けません。"],a:0,why:"い形容词礼貌体后接「から」：寒いですから。"},
 {q:"因为我是学生，所以每天学习。哪句正确？",choices:["学生から、毎日勉強します。","学生ですから、毎日勉強します。","学生でしたからです、毎日勉強します。","学生くから、毎日勉強します。"],a:1,why:"名词句用「名词ですから」说明原因：学生ですから。"},
 {q:"「雨ですから、出かけません。」的中文意思是什么？",choices:["因为下雨，所以不出门。","虽然下雨，但是出门。","出门以后才下雨。","因为出门，所以不下雨。"],a:0,why:"「雨ですから」表示原因，“不出门”是结果。"},
 {q:"「どうして学校へ行きませんか。」回答“因为今天很忙”，哪句合适？",choices:["今日は忙しいですから。","今日は忙しいでした。","今日は忙しいくです。","今日は忙しいまで。"],a:0,why:"回答「どうして」时，可以用「原因 + から」说明理由。"},
 {q:"「休みですから、家で本を読みます。」中，结果是哪一部分？",choices:["休みです","から","家で本を読みます","本"],a:2,why:"「休みですから」是原因；「家で本を読みます」是结果。"},
 {q:"因为不太喜欢纳豆，所以不吃。哪句正确？",choices:["納豆があまり好きではありませんから、食べません。","納豆があまり好きくないですから、食べません。","納豆があまり好きではありませんまで、食べません。","納豆があまり好きですから、食べません。"],a:0,why:"「好き」是な形容词性质的表达，否定用「好きではありません」；后接「から」说明原因。"},
 {q:"「毎日練習しますから、上手になります。」表达什么？",choices:["因为每天练习，所以会变得擅长。","因为不练习，所以不擅长。","每天练习之前很擅长。","虽然擅长，但是每天练习。"],a:0,why:"动词ます形句子后可接「から」说明原因：練習しますから。"},
 {q:"「忙しいですから、今日は行きません。」哪一部分说明原因？",choices:["今日は行きません","忙しいですから","今日は","行きません"],a:1,why:"「から」前面的「忙しいです」是原因部分。"},
 {q:"选择正确的句子，表达“因为房间很安静，所以可以学习”。",choices:["部屋は静かですから、勉強できます。","部屋は静かくですから、勉強できます。","部屋は静かから、勉強できます。","部屋は静かでしたですから、勉強できます。"],a:0,why:"な形容词礼貌体说明原因时用「静かですから」。"},
 {q:"「から」在「日本語が好きですから、勉強します」中的作用是什么？",choices:["表示时间终点","表示原因、理由","表示比较","表示动作对象"],a:1,why:"这里的「から」是接续助词，连接原因和结果；原因放在「から」前面。"}
];
let karaIndex=0,karaScore=0,karaAnswered=false;
function startKaraPractice(){karaIndex=0;karaScore=0;karaAnswered=false;renderKaraQuestion()}
function renderKaraQuestion(){
 const host=$('karaPractice');if(!host)return;
 if(karaIndex>=KARA_QUESTIONS.length){const pct=Math.round(karaScore/KARA_QUESTIONS.length*100);state.courseResults['n5-l09']={score:karaScore,total:KARA_QUESTIONS.length,percentage:pct,completedAt:new Date().toISOString()};if(!completeLessonAndUnlockNext('n5-l09')){renderPracticeSaveRetry(host,'renderKaraQuestion');return;}host.innerHTML=`<div class="notice">练习完成！正确 ${karaScore} / ${KARA_QUESTIONS.length} 题，正确率 ${pct}%。${pct===100?'全部答对，掌握得很好！':pct>=60?'基本理解了，建议复习错题。':'建议再看一遍结构说明，然后重新练习。'}</div><button class="btn" onclick="startKaraPractice()">重新练习</button>`;return}
 const q=KARA_QUESTIONS[karaIndex];host.innerHTML=`<div class="lesson"><p>第 ${karaIndex+1} / ${KARA_QUESTIONS.length} 题</p><b>${formatQuestionHtml(q.q)}</b><div id="karaChoices" style="display:grid;gap:8px;margin-top:12px">${q.choices.map((c,i)=>`<button class="secondary" style="text-align:left;white-space:normal" onclick="answerKara(${i})">${String.fromCharCode(65+i)}. ${c}</button>`).join('')}</div><div id="karaFeedback"></div></div>`;
}
function answerKara(choice){
 if(karaAnswered)return;const q=KARA_QUESTIONS[karaIndex];karaAnswered=true;const correct=choice===q.a;if(correct){karaScore++;clearCourseWrong('n5-l09-q'+karaIndex);}else{delete state.courseWrongTombstones?.['n5-l09-q'+karaIndex];state.courseWrong['n5-l09-q'+karaIndex]={lessonId:'n5-l09',question:q.q,selected:q.choices[choice],answer:q.choices[q.a],why:q.why,updatedAt:new Date().toISOString()};}save();
 applyAnswerFeedback($('karaChoices'),q.a,choice);
 $('karaFeedback').innerHTML=`<div class="notice" style="margin-top:12px">${correct?'回答正确！':'这题答错了。'}<br>正确答案：${String.fromCharCode(65+q.a)}. ${q.choices[q.a]}<br>${q.why}</div><button class="btn" style="margin-top:10px" onclick="karaNext()">${karaIndex===KARA_QUESTIONS.length-1?'查看成绩':'下一题'}</button>`;
}
function karaNext(){karaIndex++;karaAnswered=false;renderKaraQuestion()}
function setLessonStatus(id,status){const saved=commitState(s=>{s.lessonStatus[id]=status;if(!s.lessonStatusUpdatedAt||typeof s.lessonStatusUpdatedAt!=='object'||Array.isArray(s.lessonStatusUpdatedAt))s.lessonStatusUpdatedAt={};s.lessonStatusUpdatedAt[id]=new Date().toISOString();});if(saved){renderLessons();closeModal();}return saved;}
function completeLessonAndUnlockNext(id,result=null){
 const index=LESSONS.findIndex(lesson=>lesson.id===id);if(index<0)return false;
 const next=LESSONS[index+1],stamp=new Date().toISOString();
 const saved=commitState(s=>{if(result)s.courseResults[id]=result;if(s.activePractice?.module==='foundationLesson'&&s.activePractice.lessonId===id)s.activePractice=null;s.lessonStatus[id]='completed';if(!s.lessonStatusUpdatedAt||typeof s.lessonStatusUpdatedAt!=='object'||Array.isArray(s.lessonStatusUpdatedAt))s.lessonStatusUpdatedAt={};s.lessonStatusUpdatedAt[id]=stamp;if(next&&((s.lessonStatus[next.id]||next.status)==='locked')&&!next.placeholder){s.lessonStatus[next.id]='in_progress';s.lessonStatusUpdatedAt[next.id]=stamp;}});
 if(saved)renderLessons();return saved;
}

const GRAMMAR_ITEMS=[
{id:'g01',lessonId:'n5-l01',lesson:'第1课',levelTag:'N5',category:'句型',title:'名词判断句：A は B です',structure:'名词 + は + 名词 + です。',explanation:'「は」提示句子的主题，写作「は」但读作 wa；「です」放在句尾，使名词判断句更礼貌。',examples:[['私は学生です。','我是学生。'],['私は中国人です。','我是中国人。']]},
{id:'g02',lessonId:'n5-l01',lesson:'第1课',levelTag:'N5',category:'句型',title:'名词否定：ではありません',structure:'名词 + は + 名词 + ではありません。',explanation:'礼貌地表达“不是……”。口语中也常听到「じゃありません」。',examples:[['私は先生ではありません。','我不是老师。'],['田中さんは学生じゃありません。','田中不是学生。']]},
{id:'g03',lessonId:'n5-l01',lesson:'第1课',levelTag:'N5',category:'句型',title:'一般疑问句：句尾加 か',structure:'句子 + か。',explanation:'在礼貌句句尾加「か」即可构成一般疑问句。回答可用「はい、そうです」或「いいえ、ちがいます」。',examples:[['あなたは会社員ですか。','你是公司职员吗？'],['はい、会社員です。','是的，我是公司职员。']]},
{id:'g04',lessonId:'n5-l02',lesson:'第2课',levelTag:'N5',category:'助词',title:'助词 も：也',structure:'名词 + も。',explanation:'「も」表示“也”，在表达相同情况时通常替代「は」等话题助词。',examples:[['私も学生です。','我也是学生。'],['田中さんも日本人です。','田中也是日本人。']]},
{id:'g05',lessonId:'n5-l02',lesson:'第2课',levelTag:'N5',category:'助词',title:'助词 の：所属与属性',structure:'名词1 + の + 名词2。',explanation:'「の」连接两个名词，可表示所属、属性或类别，中文常对应“的”。',examples:[['これは私の本です。','这是我的书。'],['日本語の先生です。','是日语老师。']]},
{id:'g06',lessonId:'n5-l02',lesson:'第2课',levelTag:'N5',category:'疑问词',title:'疑问词 何：什么',structure:'何（なん／なに）。',explanation:'「何」表示“什么”。读音会随搭配变化，例如「何ですか」常读なん，「何を」常读なにを。',examples:[['これは何ですか。','这是什么？'],['何を食べますか。','吃什么？']]},
{id:'g07',lessonId:'n5-l03',lesson:'第3课',levelTag:'N5',category:'指示词',title:'物品指示词：これ／それ／あれ',structure:'これ／それ／あれ／どれ。',explanation:'「これ」指靠近说话人的物品；「それ」指靠近听话人的物品；「あれ」指离双方都较远的物品；「どれ」用于询问“哪一个”。',examples:[['これは私の本です。','这是我的书。'],['それは何ですか。','那是什么？']]},
{id:'g08',lessonId:'n5-l03',lesson:'第3课',levelTag:'N5',category:'指示词',title:'连体指示词：この／その／あの',structure:'この／その／あの／どの + 名词。',explanation:'连体指示词必须放在名词前面，不能单独代替名词使用。',examples:[['この本は私のです。','这本书是我的。'],['あの人は田中さんです。','那个人是田中。']]},
{id:'g09',lessonId:'n5-l04',lesson:'第4课',levelTag:'N5',category:'指示词',title:'地点指示词：ここ／そこ／あそこ',structure:'ここ／そこ／あそこ／どこ。',explanation:'用来指示地点：这里、那里、那边和哪里。询问地点时常用「どこ」。',examples:[['トイレはどこですか。','洗手间在哪里？'],['ここは教室です。','这里是教室。']]},
{id:'g10',lessonId:'n5-l05',lesson:'第5课',levelTag:'N5',category:'存在句',title:'存在表达：あります／います',structure:'地点 + に + 人／物 + が + います／あります。',explanation:'「います」用于人和动物等有生命的存在；「あります」用于物品、植物等无生命的存在。',examples:[['部屋に机があります。','房间里有桌子。'],['公園に子どもがいます。','公园里有孩子。']]},
{id:'g11',lessonId:'n5-l06',lesson:'第6课',levelTag:'N5',category:'助词',title:'动作发生地点：で',structure:'地点 + で + 动作动词。',explanation:'助词「で」表示动作发生的场所；不要与表示存在地点的「に」混淆。',examples:[['図書館で本を読みます。','在图书馆读书。'],['家で日本語を勉強します。','在家学习日语。']]},
{id:'g12',lessonId:'n5-l06',lesson:'第6课',levelTag:'N5',category:'助词',title:'动作对象：を',structure:'名词 + を + 他动词。',explanation:'「を」标记动作直接作用的对象，读音为 o。',examples:[['水を飲みます。','喝水。'],['本を読みます。','读书。']]},
{id:'g13',lessonId:'n5-l06',lesson:'第6课',levelTag:'N5',category:'动词',title:'ます形的礼貌时态',structure:'ます／ません／ました／ませんでした。',explanation:'分别表达现在或将来的肯定、否定，以及过去的肯定、否定。',examples:[['毎日、日本語を勉強します。','每天学习日语。'],['昨日、日本語を勉強しました。','昨天学习了日语。']]},
{id:'g14',lessonId:'n5-l07',lesson:'第7课',levelTag:'N5',category:'动词',title:'て形连接动作',structure:'动词て形 + 动作。',explanation:'て形可以把动作按顺序连接起来；多个动作常用「て、て」表达。',examples:[['朝起きて、顔を洗います。','早上起床后洗脸。'],['ご飯を食べて、学校へ行きます。','吃饭后去学校。']]},
{id:'g15',lessonId:'n5-l07',lesson:'第7课',levelTag:'N5',category:'请求',title:'て形 + ください：请做……',structure:'动词て形 + ください。',explanation:'用于礼貌地请求对方做某事。',examples:[['ここに名前を書いてください。','请在这里写名字。'],['手を洗ってください。','请洗手。']]},
{id:'g16',lessonId:'n5-l08',lesson:'第8课',levelTag:'N5',category:'形容词',title:'い形容词的基本变化',structure:'い → くない／かった／くなかった；连接用 くて。',explanation:'い形容词否定时把词尾「い」改为「くない」；过去肯定改为「かった」；过去否定改为「くなかった」。连接两个描述时用「くて」。',examples:[['このりんごはおいしいです。','这个苹果很好吃。'],['このりんごはおいしくないです。','这个苹果不好吃。']]},
{id:'g17',lessonId:'n5-l08',lesson:'第8课',levelTag:'N5',category:'形容词',title:'な形容词的基本变化',structure:'静かです／静かではありません／静かでした／静かで。',explanation:'な形容词在句尾使用「です」；否定用「ではありません」；过去用「でした」；连接时用「で」。注意「きれい」虽然以「い」结尾，但属于な形容词。',examples:[['この部屋は静かです。','这个房间很安静。'],['この部屋は静かで、きれいです。','这个房间既安静又干净。']]},
{id:'g18',lessonId:'n5-l09',lesson:'第9课',levelTag:'N5',category:'表达',title:'喜欢、讨厌与擅长：が',structure:'名词 + が + 好き／嫌い／上手／下手 + です。',explanation:'表达喜欢、讨厌、擅长或不擅长时，目标对象通常使用助词「が」。',examples:[['日本語が好きです。','我喜欢日语。'],['料理が上手です。','擅长做饭。']]},
{id:'g19',lessonId:'n5-l09',lesson:'第9课',levelTag:'N5',category:'副词',title:'程度与频率副词',structure:'とても／少し／たくさん／よく／あまり。',explanation:'「とても」表示非常；「少し」表示一点；「たくさん」表示很多；「よく」表示经常或很充分；「あまり」通常与否定搭配，表示不太。',examples:[['日本語が少しわかります。','我懂一点日语。'],['英語があまりわかりません。','我不太懂英语。']]},
{id:'g20',lessonId:'n5-l09',lesson:'第9课',levelTag:'N5',category:'原因表达',title:'から：说明原因与理由',structure:'原因句 + から、结果句。',explanation:'「から」放在原因或理由句之后，后半句说明结果、判断或行动。本课先使用礼貌体句型练习。',examples:[['日本語が好きですから、毎日勉強します。','因为喜欢日语，所以每天学习。'],['今日は雨ですから、出かけません。','因为今天下雨，所以不出门。']]},
{id:'g21',lessonId:'n5-l10',lesson:'第10课',levelTag:'N5',category:'数量表达',title:'和语数量词：一つ～十',structure:'一つ／二つ／三つ……十；疑问词：いくつ。',explanation:'不指定物品类别时，可使用和语数量词表达数量；询问数量时使用「いくつ」。',examples:[['りんごを三つください。','请给我三个苹果。'],['りんごをいくつ買いましたか。','买了几个苹果？']]},
{id:'g22',lessonId:'n5-l10',lesson:'第10课',levelTag:'N5',category:'数量表达',title:'人数：一人・二人・何人',structure:'一人（ひとり）／二人（ふたり）／三人（さんにん）／何人（なんにん）。',explanation:'一人和二人是特殊读法；三人起通常使用数字加「にん」。询问人数使用「何人」。',examples:[['学生が一人います。','有一名学生。'],['学生は何人いますか。','有几名学生？']]},
{id:'g23',lessonId:'n5-l10',lesson:'第10课',levelTag:'N5',category:'助数词',title:'常用助数词：枚・本・冊',structure:'枚：薄而扁平的物品；本：细长物品；冊：书籍。',explanation:'助数词要根据物品的形状和类别选择；与数字组合时注意「一本（いっぽん）」等音变。',examples:[['紙を一枚ください。','请给我一张纸。'],['本を二冊買いました。','买了两本书。']]}
,
{"id":"g33","lessonId":"n5-l11","lesson":"第11课","levelTag":"N5","category":"时间与日期","title":"〜月〜日・〜曜日：日期与星期的表达","structure":"数字＋月（がつ）＋数字＋日（にち／か）／〜曜日（ようび）","explanation":"表达具体日期和星期。注意「4月（しがつ）」「7月（しちがつ）」「9月（くがつ）」的特殊读音，以及1日〜10日、14日、20日、24日的训读日期读法。询问日期用「何月何日（なんがつなんにち）」，询问星期用「何曜日（なんようび）」。","examples":[["今日は十二月十二日、月曜日です。","今天是十二月十二日，星期一。"],["誕生日は四月二十日です。","生日是四月二十日。"]]},
{"id":"g34","lessonId":"n5-l11","lesson":"第11课","levelTag":"N5","category":"格助词","title":"时间名词＋に：表示动作发生的具体时间点","structure":"具体时间（時刻・曜日・年月日）＋ に ＋ 动词","explanation":"助词「に」接在带有具体数字的时间或星期后，表示动作发生的明确时间点。「今日・明日・昨日・毎日・来週」等相对时间词后不加「に」；星期后加不加「に」均可，加上语气更明确。","examples":[["会議は午後二時に始まります。","会议下午两点开始。"],["日曜日に友達に会います。","星期日和朋友见面。"]]},
{"id":"g35","lessonId":"n5-l11","lesson":"第11课","levelTag":"N5","category":"疑问词","title":"いつ・何時（なんじ）：询问时间与时刻","structure":"いつ／何時に ＋ 动词か","explanation":"「いつ」用于宽泛地询问时间（什么时候），后面不加助词「に」；「何時」用于询问具体钟点，作为动作发生时间点时后面需要加「に」。","examples":[["来週、いつ会いますか。","下周什么时候见面？"],["午前十時に駅で会いましょう。","上午十点在车站见面吧。"]]},
{"id":"g36","lessonId":"n5-l12","lesson":"第12课","levelTag":"N5","category":"副词与频率","title":"いつも・たいてい・ときどき・たまに：频率副词","structure":"频率副词 ＋ 肯定形动词／形容词","explanation":"表示动作发生的频度。频度从高到低依次为：いつも（总是，100%）＞ たいてい（通常，约80%）＞ ときどき（有时，约50%）＞ たまに（偶尔，约20%）。一般与肯定句搭配使用。","examples":[["私はいつも朝ご飯を食べます。","我总是吃早饭。"],["ときどき映画を見ます。","有时看电影。"]]},
{"id":"g37","lessonId":"n5-l12","lesson":"第12课","levelTag":"N5","category":"副词与否定","title":"あまり〜ません／ぜんぜん〜ません：否定呼应副词","structure":"あまり／ぜんぜん ＋ 动词否定形（〜ません／〜ない）","explanation":"「あまり」与否定形式搭配表示“不太……”，属于部分否定；「ぜんぜん」与否定形式搭配表示“完全不……、一点也不……”，属于全面否定。两者在N5基本句型中均须与否定谓语呼应。","examples":[["雨の日はあまり散歩しません。","下雨天不太散步。"],["朝はぜんぜんコーヒーを飲みません。","早上我完全不喝咖啡。"]]},
{"id":"g38","lessonId":"n5-l12","lesson":"第12课","levelTag":"N5","category":"数量与频率","title":"时间段＋に＋次数（〜回）：表示单位时间内的频率","structure":"一週間／一か月／一年 ＋ に ＋ 〜回（かい）＋ 动词","explanation":"助词「に」接在表示时间长度的词语后，表示计算频率的基准单位（“每……”）。询问次数频率使用「何回（なんかい）」。","examples":[["一週間に三回、日本語を勉強します。","我每周学习三次日语。"],["一週間に何回歩きますか。","一周走几次？"]]},
{"id":"g39","lessonId":"n5-l13","lesson":"第13课","levelTag":"N5","category":"方位与存在","title":"名词1の＋方位词＋に＋名词2が＋あります／います","structure":"参照物（名词1）の 方位词（上・下・前・後ろ・横・そば・中・外・右・左・近く・向かい・手前・奥）に 存在物（名词2）が あります／います","explanation":"用方位名词精确描述人或物所在的具体空间位置。无生命物体与植物用「あります」，人和动物等有生命体用「います」。","examples":[["テレビの横に本があります。","电视机旁边有书。"],["箱の中に猫がいます。","箱子里有猫。"]]},
{"id":"g40","lessonId":"n5-l13","lesson":"第13课","levelTag":"N5","category":"存在主题句","title":"名词1は＋名词2の＋方位词＋に＋あります／います","structure":"存在物（名词1）は 参照物（名词2）の 方位词 に あります／います","explanation":"当要说明的某人或某物已经成为双方已知的话题时，用「は」将其提到句首作主题，后面再说明它所处的位置，常用来回答「〜はどこにありますか／いますか」。","examples":[["銀行は駅の右にあります。","银行在车站右边。"],["学校は駅の向かいにあります。","学校在车站对面。"]]},
{"id":"g41","lessonId":"n5-l13","lesson":"第13课","levelTag":"N5","category":"方位与并列","title":"名词1と名词2の＋間（あいだ）に：两者之间","structure":"A と B の 間に ＋ C が あります／います","explanation":"表示某物或某人位于A和B两个参照物中间的位置。「と」连接两个并列的参照对象，「の」连接方位词「間」。","examples":[["銀行と郵便局の間に店があります。","银行和邮局之间有一家店。"],["駅と病院の間に公園があります。","车站和医院之间有公园。"]]},
{"id":"g42","lessonId":"n5-l14","lesson":"第14课","levelTag":"N5","category":"格助词","title":"交通工具＋で＋行きます／来ます／帰ります：表示交通方式","structure":"交通工具名词 ＋ で ＋ 移动动词","explanation":"助词「で」接在交通工具名词后，表示移动所使用的手段或方式。注意：步行不使用「で」，而直接用动词「歩きます（歩いて行きます）」。","examples":[["電車で会社へ行きます。","我坐电车去公司。"],["自宅から駅まで歩きます。","我从自己家走到车站。"]]},
{"id":"g43","lessonId":"n5-l14","lesson":"第14课","levelTag":"N5","category":"交通与助词","title":"「〜に乗る」「〜を降りる」「〜に乗り換える」的助词搭配","structure":"交通工具 ＋ に 乗ります ／ 交通工具 ＋ を 降ります ／ 交通工具 ＋ に 乗り換えます","explanation":"日语中上车用「〜に乗る」（附着点用「に」），下车用「〜を降りる」（离开的起点/空间用「を」），换乘用「〜に乗り換える」（转换的目标用「に」）。三者的助词搭配极易混淆，需成组记忆。","examples":[["駅で電車に乗ります。","我在车站上电车。"],["次の駅でバスを降ります。","我在下一站下公交车。"],["新宿駅で電車に乗り換えます。","我在新宿站换乘电车。"]]},
{"id":"g44","lessonId":"n5-l14","lesson":"第14课","levelTag":"N5","category":"起点与终点","title":"场所1から＋场所2まで：表示移动的起点与终点","structure":"起点 ＋ から ＋ 终点 ＋ まで ＋ 移动动词","explanation":"「から」表示空间或时间的起点（从……），「まで」表示空间或时间的终点（到……）。两者既可以成对使用，也可以单独使用。","examples":[["東京から大阪まで新幹線で行きます。","我坐新干线从东京去大阪。"],["空港までバスで行きます。","坐公交车去机场。"]]},
{"id":"g45","lessonId":"n5-l15","lesson":"第15课","levelTag":"N5","category":"动词活用","title":"动词て形的变形规则（五段・一段・不规则）","structure":"五段：う・つ・る→って／む・ぶ・ぬ→んで／く→いて（行く→行って）／ぐ→いで／す→して；一段：去る＋て；不规则：する→して、来る→来て","explanation":"「て形」是日语动词最核心的活用形式之一，用于连接动作、请求、许可、进行时等。五段动词需根据词尾假名发生促音变、拨音变或イ音变，一段动词直接去掉词尾「る」加「て」。","examples":[["待つ → 待って ／ 呼ぶ → 呼んで ／ 急ぐ → 急いで","等待／呼叫／赶快（五段て形）"],["開ける → 開けて ／ 閉める → 閉めて","打开／关闭（一段て形）"]]},
{"id":"g46","lessonId":"n5-l15","lesson":"第15课","levelTag":"N5","category":"请求表达","title":"动词て形＋ください：礼貌地请求对方做某事","structure":"动词て形 ＋ ください","explanation":"表示向对方提出礼貌的请求或指示，意为“请……”。虽然语气礼貌，但对上级或长辈使用时需注意场合，一般用于日常请求、服务引导或课堂指示。","examples":[["窓を開けてください。","请打开窗户。"],["ここに住所と名前を書いてください。","请在这里写下地址和名字。"]]},
{"id":"g47","lessonId":"n5-l15","lesson":"第15课","levelTag":"N5","category":"主动提议","title":"动词ます形去掉ます＋ましょうか：主动提议为对方做事","structure":"动词ます形（去ます）＋ ましょうか","explanation":"说话人主动提议为对方提供帮助或共同做某事，意为“我来……吧？”“要……吗？”。对方接受时通常回答「はい、お願いします」或「すみません、お願いします」。","examples":[["荷物を手伝いましょうか。","我来帮你拿行李吧？"],["タクシーを呼びましょうか。","要叫一辆出租车吗？"]]},
{"id":"g48","lessonId":"n5-l16","lesson":"第16课","levelTag":"N5","category":"体与状态","title":"动词て形＋います（1）：正在进行的动作","structure":"动作动词て形 ＋ います","explanation":"接在持续性动作动词后，表示动作正在进行，相当于英语的现在进行时（正在……）。否定形式为「〜ていません」。","examples":[["母は今晩ご飯を作っています。","妈妈正在做晚饭。"],["電車の時刻表を調べています。","正在查电车时刻表。"]]},
{"id":"g49","lessonId":"n5-l16","lesson":"第16课","levelTag":"N5","category":"体与状态","title":"动词て形＋います（2）：动作结果的状态持续与职业居住","structure":"状态/变化动词て形 ＋ います","explanation":"接在「住む・知る・結婚する・持つ」等表示状态或瞬间变化的动词后，表示动作完成后结果状态的持续，或长期从事的职业、居住地。注意「知っています」的否定是「知りません」（不用「知っていません」）。","examples":[["私は東京に住んでいます。","我住在东京。"],["佐藤さんの電話番号を知っていますか。","你知道佐藤的电话号码吗？"]]},
{"id":"g50","lessonId":"n5-l16","lesson":"第16课","levelTag":"N5","category":"句子连接","title":"动词て形连接两个连续动作（〜て、〜）","structure":"动词1て形、动词2（时态由句末动词决定）","explanation":"按时间先后顺序连接两个或多个连续发生的动作，意为“做了……之后，再做……”。整个句子的时态（现在、过去、将来）由最后一个动词决定。","examples":[["喫茶店に入ってコーヒーを飲みました。","进了咖啡店喝了咖啡。"],["朝起きて顔を洗います。","早上起床洗脸。"]]},
{"id":"g51","lessonId":"n5-l17","lesson":"第17课","levelTag":"N5","category":"许可与禁止","title":"动词て形＋もいいです：表示许可","structure":"动词て形 ＋ もいいです（か）","explanation":"表示允许做某事，意为“可以……”。用疑问形式「〜てもいいですか」可以礼貌地向对方征求许可。","examples":[["現金で払ってもいいですか。","可以用现金支付吗？"],["パーティーに弟を連れて来てもいいですか。","我可以带弟弟来参加派对吗？"]]},
{"id":"g52","lessonId":"n5-l17","lesson":"第17课","levelTag":"N5","category":"许可与禁止","title":"动词て形＋はいけません：表示禁止","structure":"动词て形 ＋ はいけません","explanation":"表示规则、规定或说话人禁止做某事，意为“不可以……、禁止……”。用于回答「〜てもいいですか」的否定回答时，对长辈或上级不宜直接使用，可用「すみません、ちょっと……」委婉拒绝。","examples":[["ここで写真を撮ってはいけません。","这里不可以拍照。"],["図書館の中で話してはいけません。","在图书馆里不可以说话。"]]},
{"id":"g53","lessonId":"n5-l17","lesson":"第17课","levelTag":"N5","category":"句子连接","title":"动词て形＋から：强调动作的先后顺序","structure":"动词1て形 ＋ から、动词2","explanation":"表示在完成动作1之后紧接着进行动作2，意为“……之后再……”。与单纯的「〜て」相比，「〜てから」更突出前后动作的时间先后逻辑。一个句子中只能使用一次「〜てから」。","examples":[["スーパーで買い物してから帰ります。","在超市买完东西再回去。"],["よく考えてから返事をします。","仔细考虑之后再答复。"]]},
{"id":"g54","lessonId":"n5-l18","lesson":"第18课","levelTag":"N5","category":"动词活用","title":"动词ない形的变形规则与「〜ないでください」","structure":"五段：词尾う段→あ段＋ない（う→わない）；一段：去る＋ない；不规则：する→しない、来る→来ない。接续：动词ない形＋でください","explanation":"「ない形」是动词的简体否定形式。在「ない形」后接「でください」，表示请求或嘱咐对方“请不要做某事”。","examples":[["傘を忘れないでください。","请不要忘记带伞。"],["展示品に触らないでください。","请不要触摸展品。"]]},
{"id":"g55","lessonId":"n5-l18","lesson":"第18课","levelTag":"N5","category":"义务与必须","title":"动词ない形去掉い＋なければなりません：必须……","structure":"动词ない形（去い）＋ なければなりません","explanation":"双重否定构成必须、义务表达，意为“必须……、不得不……”。表示按规定、常理或客观情况必须履行的义务。","examples":[["明日までにレポートを出さなければなりません。","必须在明天之前提交报告。"],["予定を変えなければなりません。","不得不改变计划。"]]},
{"id":"g56","lessonId":"n5-l18","lesson":"第18课","levelTag":"N5","category":"免除义务","title":"动词ない形去掉い＋なくてもいいです：不必……","structure":"动词ない形（去い）＋ なくてもいいです","explanation":"表示没有必要做某事，意为“不……也可以、不必……”。常用来对「〜なければなりませんか」作否定回答。","examples":[["明日は日曜日ですから、早く起きなくてもいいです。","明天是星期日，所以不必早起。"],["靴を脱がなくてもいいです。","不用脱鞋也可以。"]]},
{"id":"g57","lessonId":"n5-l19","lesson":"第19课","levelTag":"N5","category":"能力与可能","title":"名词／动词辞书形＋こと＋ができます：会……；能够……","structure":"名词 ＋ ができます ／ 动词辞书形 ＋ ことができます","explanation":"表示具备某种能力或客观条件允许做某事。接名词时直接用「名词＋ができます」；接动词时必须先用「辞书形＋こと」使其名词化。","examples":[["私は少し日本語ができます。","我会一点日语。"],["父は車を運転することができます。","爸爸会开车。"]]},
{"id":"g58","lessonId":"n5-l19","lesson":"第19课","levelTag":"N5","category":"名词化表达","title":"私の趣味は＋动词辞书形＋ことです：表达兴趣爱好","structure":"私の趣味は ＋ 名词 ／ 动词辞书形＋こと ＋ です","explanation":"用「动词辞书形＋こと」将动作名词化，作句子的表语，用来说明自己的兴趣或爱好是什么。","examples":[["趣味はピアノを弾くことです。","我的爱好是弹钢琴。"],["私の趣味は外国の切手を集めることです。","我的爱好是收集外国邮票。"]]},
{"id":"g59","lessonId":"n5-l19","lesson":"第19课","levelTag":"N5","category":"时间先后","title":"动词辞书形／名词の＋前に：在……之前","structure":"动词辞书形 ＋ 前に ／ 名词 ＋ の ＋ 前に ／ 数量词（时间）＋ 前に","explanation":"表示在某个动作或时间发生之前。无论主句是过去时还是现在将来时，接在「前に」前面的动词永远使用辞书形。","examples":[["ご飯を食べる前に手を洗います。","吃饭前洗手。"],["寝る前に「おやすみなさい」と言います。","睡觉前说“晚安”。"]]},
{"id":"g60","lessonId":"n5-l20","lesson":"第20课","levelTag":"N5","category":"经历表达","title":"动词た形＋ことがあります：曾经做过某事","structure":"动词た形 ＋ ことがあります／ありません","explanation":"表示过去曾经有过某种经历，意为“曾经……过”。否定形式「〜たことがありません」表示一次也没有过（可配合「一度も」加强语气）。","examples":[["去年富士山に登ったことがあります。","去年我爬过富士山。"],["一度も北海道へ行ったことがありません。","一次也没有去过北海道。"]]},
{"id":"g61","lessonId":"n5-l20","lesson":"第20课","levelTag":"N5","category":"动作列举","title":"动词た形＋り、动词た形＋りします：动作的不完全列举","structure":"动词1た形＋り、动词2た形＋り します","explanation":"从众多动作中列举两三个具有代表性的动作，暗示除此之外还做了其他事情，意为“又是……又是……、……之类的”。句末的时态由「します」决定（如「しました」）。","examples":[["週末は部屋を掃除したり、洗濯したりします。","周末打扫房间、洗洗衣服之类的。"],["日曜日は本を読んだり、音楽を聞いたりしました。","星期日看看书、听听音乐。"]]},
{"id":"g62","lessonId":"n5-l20","lesson":"第20课","levelTag":"N5","category":"状态变化","title":"い形容词く／な形容词に／名词に＋なります：变成……","structure":"い形容词（去い）＋ く なります ／ な形容词・名词 ＋ に なります","explanation":"表示事物性质或状态的自然变化结果，意为“变得……、成为……”。い形容词词尾「い」改为「く」，な形容词和名词后面加「に」。","examples":[["将来医者になりたいです。","将来想成为医生。"],["このつまみを右に回すと、音が大きくなります。","把这个旋钮向右转，声音就会变大。"]]},
{"id":"g63","lessonId":"n5-l21","lesson":"第21课","levelTag":"N5","category":"简体体系","title":"普通形（简体）的构成规则（动词・形容词・名词）","structure":"动词：辞书形・ない形・た形・なかった形；い形容词：去掉です；な形容词・名词：です→だ、ではありません→ではない、でした→だった、ではありませんでした→ではなかった","explanation":"普通形（简体）不仅用于亲密关系间的日常口语，也是接续「〜と思います」「〜と言います」「名词修饰句」等语法句型的必备基础。","examples":[["行きます→行く ／ 行きません→行かない ／ 行きました→行った","动词的简体转换"],["便利です→便利だ ／ 静かでした→静かだった","な形容词的简体转换"]]},
{"id":"g64","lessonId":"n5-l21","lesson":"第21课","levelTag":"N5","category":"观点与引用","title":"普通形＋と思います：表达推测或个人观点","structure":"普通形（动词・い形・な形だ・名词だ）＋ と思います","explanation":"表示说话人的推测、判断或意见，意为“我觉得……、我认为……”。注意：な形容词和名词的现在肯定简体接「と思います」时，必须保留「だ」（如「便利だと思います」）。","examples":[["明日は雨が降ると思います。","我觉得明天会下雨。"],["この辞書はとても役に立つと思います。","我认为这本词典非常有用。"]]},
{"id":"g65","lessonId":"n5-l21","lesson":"第21课","levelTag":"N5","category":"观点与引用","title":"「〜」／普通形＋と言いました：直接引用与间接引用","structure":"「直接引语」と言います ／ 普通形 ＋ と言います","explanation":"引用他人的话语或转述内容。「」内原封不动保留原话（直接引用）；不用引号时前面接普通形（间接引用，名词与な形容词现在肯定须带「だ」）。","examples":[["寝る前に「おやすみなさい」と言います。","睡觉前说“晚安”。"],["田中さんは明日東京へ行くと言いました。","田中说他明天去东京。"]]},
{"id":"g66","lessonId":"n5-l22","lesson":"第22课","levelTag":"N5","category":"连体修饰","title":"动词普通形＋名词：动词小句修饰名词（定语从句）","structure":"动词普通形（辞书形・ない形・た形・ている形）＋ 名词","explanation":"日语中所有修饰语都放在被修饰名词的前面。用动词普通形直接连接名词，构成定语从句，无需加「の」。","examples":[["母が編んだセーターを着ています。","穿着妈妈织的毛衣。"],["ここは私が生まれた町です。","这里是我出生的城镇。"]]},
{"id":"g67","lessonId":"n5-l22","lesson":"第22课","levelTag":"N5","category":"连体修饰","title":"穿戴类动词＋ている＋人：描述人物外貌特征","structure":"コートを着ている／靴をはいている／帽子をかぶっている／眼鏡をかけている ＋ 人","explanation":"日语中“穿着/戴着……”表示穿戴动作完成后的状态持续，必须用「〜ている」形式来修饰人物。注意区分部位：上衣/外套用「着る」，裤子/鞋袜用「はく」，帽子用「かぶる」，眼镜用「かける」。","examples":[["あのコートを着ている人は山田さんです。","穿着那件大衣的人是山田先生。"],["眼鏡をかけている人が田中先生です。","戴着眼镜的人是田中老师。"]]},
{"id":"g68","lessonId":"n5-l22","lesson":"第22课","levelTag":"N5","category":"连体修饰","title":"动词辞书形＋約束／用事／時間＋があります","structure":"动词辞书形 ＋ 約束／用事／時間 ＋ があります（ありません）","explanation":"用动词辞书形修饰「約束（约定）」「用事（事情）」「時間（时间）」等抽象名词，说明具体的约定内容或待办事项。","examples":[["今日は友達と映画を見る約束があります。","今天和朋友有看电影的约定。"],["朝ご飯を食べる時間がありません。","没有吃早饭的时间。"]]},
{"id":"g69","lessonId":"n5-l23","lesson":"第23课","levelTag":"N5","category":"时间从句","title":"普通形／い形／な形な／名词の＋とき：当……的时候","structure":"动词普通形（辞书形・ない形・た形）／ い形容词 ／ な形容词＋な ／ 名词＋の ＋ とき","explanation":"表示动作发生或状态存在的时间点，意为“……的时候”。注意词性接续：な形容词加「な」，名词加「の」；动词用辞书形表示动作完成前（即将做时），用た形表示动作完成后。","examples":[["道が分からないとき、警察官に聞きます。","不认识路的时候问警察。"],["本を読むとき、眼鏡をかけます。","看书的时候戴眼镜。"]]},
{"id":"g70","lessonId":"n5-l23","lesson":"第23课","levelTag":"N5","category":"条件表达","title":"动词辞书形／ない形＋と：一……就……（恒常条件与指路）","structure":"动词辞书形／ない形 ＋ と、必然结果","explanation":"表示前项条件一旦成立，后项结果就会自然或必然发生。常用于自然规律、机器操作说明以及指路指引。注意：后项不能使用意志、命令、请求（如「〜てください」「〜ましょう」）。","examples":[["ボタンを押すと、お釣りが出ます。","一按按钮，零钱就会出来。"],["この道をまっすぐ行くと、駅があります。","沿着这条路一直走，就有车站。"]]},
{"id":"g71","lessonId":"n5-l23","lesson":"第23课","levelTag":"N5","category":"移动与助词","title":"经过点＋を＋移动动词（歩く・渡る・曲がる）：表示移动经过的场所","structure":"道・橋・交差点・角 ＋ を ＋ 歩く・渡る・曲がる","explanation":"助词「を」接在「道（道路）」「橋（桥）」「交差点（十字路口）」「角（拐角）」等场所名词后，配合「歩く（走）」「渡る（过）」「曲がる（转弯）」等自动词，表示移动所经过或离开的空间路径。","examples":[["次の交差点を右へ曲がってください。","请在下一个十字路口向右拐。"],["橋を渡ると、公園があります。","过了桥就是公园。"]]},
{"id":"g72","lessonId":"n5-l24","lesson":"第24课","levelTag":"N5","category":"授受动词","title":"くれる：别人给我（或我方人员）某物","structure":"赠送者（が／は）＋ 私（我方）に ＋ 物品を ＋ くれます","explanation":"与「あげます（我给别人）」方向相反，「くれる」专门用于别人给“我”或“我的家人（我方人员）”东西。接收者为「私」时，「私に」在句中经常省略。","examples":[["佐藤さんが私に日本の地図をくれました。","佐藤先生给了我日本地图。"],["姉が誕生日プレゼントをくれました。","姐姐给了我生日礼物。"]]},
{"id":"g73","lessonId":"n5-l24","lesson":"第24课","levelTag":"N5","category":"授受补助动词","title":"动词て形＋あげます／くれます：为别人做／别人为我做","structure":"动作て形 ＋ あげます（我为别人做） ／ 动作て形 ＋ くれます（别人为我做）","explanation":"在动词て形后接授受动词，表达动作带来的恩惠方向。「〜てあげます」是我为对方做某事（对上级使用易显居高临下，需慎用）；「〜てくれます」是别人主动为我（或我方）做某事，含有感谢之意。","examples":[["私が東京の町を案内してあげます。","我来带你逛逛东京市区吧。"],["先生が私の作文を直してくれました。","老师帮我修改了作文。"]]},
{"id":"g74","lessonId":"n5-l24","lesson":"第24课","levelTag":"N5","category":"授受补助动词","title":"动词て形＋もらいます：请别人为我做某事","structure":"我（は）＋ 动作执行者（に／から）＋ 动词て形 ＋ もらいます","explanation":"以“我（接收恩惠者）”为主语，表示得到某人帮自己做了某事（相当于“请某人帮忙……”）。执行动作的人用助词「に」（或「から」）提示。","examples":[["友達に新しいアルバイトを紹介してもらいました。","请朋友给我介绍了新的兼职。"],["駅まで車で送ってもらいました。","请人开车送我到了车站。"]]},
{"id":"g75","lessonId":"n5-l25","lesson":"第25课","levelTag":"N5","category":"条件假设","title":"普通形过去式（た形／なかった形／い形かった／な形・名词だった）＋ら：如果……；……之后","structure":"动词た形／なかった形・い形かった・な形／名词だった ＋ ら","explanation":"「〜たら」是日语中使用最广泛的条件句型，由各类词的简体过去式加「ら」构成。既可表示假定条件（如果……），也可表示时间上的先后继起（……之后，后项多为既定事实或意志请求）。句首常配合副词「もし」。","examples":[["もし時間があったら、遊びに来てください。","如果有时间的话，请来玩。"],["駅に着いたら、電話をください。","到了车站请给我打电话。"]]},
{"id":"g76","lessonId":"n5-l25","lesson":"第25课","levelTag":"N5","category":"让步转折","title":"动词て形／い形くて／な形・名词で＋も：即使……也……","structure":"动词て形 ／ い形容词（去い）＋ くて ／ な形容词・名词 ＋ で ＋ も","explanation":"逆接条件（让步），表示即使前项条件成立，后项结果也不受影响，意为“即使……也……、哪怕……也……”。","examples":[["難しくても、最後まで頑張ります。","即使很难，也会努力到最后。"],["雨が降っても、出かけます。","即使下雨，也要出门。"]]},
{"id":"g77","lessonId":"n5-l25","lesson":"第25课","levelTag":"N5","category":"原因理由","title":"普通形／礼貌形＋から（原因回顾与全册综合）","structure":"理由小句（普通形／です・ます形）＋ から、结果・请求・意志","explanation":"「から」接在表示原因、理由的小句末尾，引出后项的判断、建议、请求或个人意志。是N5阶段串联因果逻辑的核心连接助词。","examples":[["時間がないから、急いでください。","没时间了，请快点。"],["ちょっと用事があるので、先に失礼します。","因为有点事，我先告辞了。"]]}];
let n4GrammarLibraryId=78;
N4_CURRICULUM.forEach(lesson=>(lesson.grammar||[]).forEach(item=>GRAMMAR_ITEMS.push({
 id:'g'+String(n4GrammarLibraryId++).padStart(2,'0'),
 lessonId:lesson.id,
 lesson:'第'+Number(lesson.id.slice(-2))+'课',
 levelTag:'N4',
 category:'N4课程语法',
 title:item.pattern,
 structure:item.connection,
 explanation:item.meaning+' 易混点：'+(item.commonMistake||'')+' 与N5已学语法的区别：'+(item.n5Comparison||''),
 examples:(item.examples||[]).map(example=>[example.ja,example.zh||''])
})));
function renderGrammar(){const host=$('grammarList');if(!host)return;const q=$('grammarSearch').value.trim().toLowerCase();const list=GRAMMAR_ITEMS.filter(g=>[g.title,g.structure,g.explanation,g.lesson,g.levelTag,...g.examples.flat()].join(' ').toLowerCase().includes(q));host.innerHTML='';const count=document.createElement('p');count.className='sub';count.textContent='当前显示 '+list.length+' / '+GRAMMAR_ITEMS.length+' 个语法点';host.append(count);if(!list.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='没有找到匹配的语法点';host.append(empty);return;}list.forEach(g=>{const card=document.createElement('div');card.className='lesson';const top=document.createElement('div');top.className='row';top.style.justifyContent='space-between';const title=document.createElement('b');title.textContent=g.title;const pill=document.createElement('span');pill.className='pill';pill.textContent=g.lesson+' · '+g.levelTag+' · '+g.category;top.append(title,pill);const structure=document.createElement('p');structure.style.color='var(--ink)';structure.style.fontWeight='600';structure.textContent=g.structure;const explanation=document.createElement('p');explanation.textContent=g.explanation;card.append(top,structure,explanation);const vocabulary=WORDS.filter(w=>w.lesson===g.lesson).slice(0,8);if(vocabulary.length){const tags=document.createElement('div');tags.className='practice-vocab-tags';const label=document.createElement('small');label.textContent='关联词汇';tags.append(label);vocabulary.forEach(word=>{const tag=document.createElement('button');tag.type='button';tag.className='practice-vocab-tag';tag.textContent=word.jp+' · '+word.zh;tag.onclick=()=>detail(word);tags.append(tag);});card.append(tags);}g.examples.forEach(([jp,zh])=>{const example=document.createElement('div');example.className='row';example.style.justifyContent='space-between';example.style.marginTop='8px';const textBox=document.createElement('div');textBox.style.flex='1';const jpText=document.createElement('b');jpText.textContent=jp;const zhText=document.createElement('p');zhText.className='sub';zhText.textContent=zh;textBox.append(jpText,zhText);const audio=document.createElement('button');audio.className='secondary';audio.innerHTML='<svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg>';audio.type='button';audio.setAttribute('aria-label','播放日语例句');audio.onclick=()=>speak(jp);example.append(textBox,audio);card.append(example);});const actions=document.createElement('div');actions.className='row';actions.style.marginTop='10px';const course=document.createElement('button');course.className='secondary';course.textContent='查看'+g.lesson+'课程';course.onclick=()=>openLesson(g.lessonId);actions.append(course);card.append(actions);host.append(card);});}
const KANJIUM_PITCH_ACCENTS=new Map([
  ["私\u0000わたし", 0],
  ["人\u0000ひと", 0],
  ["名前\u0000なまえ", 0],
  ["中国人\u0000ちゅうごくじん", 4],
  ["日本人\u0000にほんじん", 4],
  ["学生\u0000がくせい", 0],
  ["先生\u0000せんせい", 3],
  ["会社員\u0000かいしゃいん", 3],
  ["医者\u0000いしゃ", 0],
  ["研究者\u0000けんきゅうしゃ", 3],
  ["料理人\u0000りょうりにん", 0],
  ["日本\u0000にほん", 2],
  ["中国\u0000ちゅうごく", 0],
  ["本\u0000ほん", 1],
  ["辞書\u0000じしょ", 1],
  ["雑誌\u0000ざっし", 0],
  ["新聞\u0000しんぶん", 0],
  ["時計\u0000とけい", 0],
  ["傘\u0000かさ", 1],
  ["机\u0000つくえ", 0],
  ["椅子\u0000いす", 0],
  ["日本語\u0000にほんご", 0],
  ["駅\u0000えき", 1],
  ["病院\u0000びょういん", 0],
  ["図書館\u0000としょかん", 2],
  ["会社\u0000かいしゃ", 0],
  ["教室\u0000きょうしつ", 0],
  ["学校\u0000がっこう", 0],
  ["下\u0000した", 0],
  ["中\u0000なか", 1],
  ["前\u0000まえ", 1],
  ["後ろ\u0000うしろ", 0],
  ["隣\u0000となり", 0],
  ["猫\u0000ねこ", 1],
  ["犬\u0000いぬ", 2],
  ["公園\u0000こうえん", 0],
  ["部屋\u0000へや", 2],
  ["ご飯\u0000ごはん", 1],
  ["水\u0000みず", 0],
  ["昨日\u0000きのう", 2],
  ["今日\u0000きょう", 1],
  ["明日\u0000あした", 3],
  ["毎日\u0000まいにち", 1],
  ["朝\u0000あさ", 1],
  ["夜\u0000よる", 1],
  ["買い物\u0000かいもの", 0],
  ["食堂\u0000しょくどう", 0],
  ["高い\u0000たかい", 2],
  ["安い\u0000やすい", 2],
  ["大きい\u0000おおきい", 3],
  ["小さい\u0000ちいさい", 3],
  ["新しい\u0000あたらしい", 4],
  ["古い\u0000ふるい", 2],
  ["寒い\u0000さむい", 2],
  ["暑い\u0000あつい", 2],
  ["静か\u0000しずか", 1],
  ["便利\u0000べんり", 1],
  ["有名\u0000ゆうめい", 0],
  ["元気\u0000げんき", 1],
  ["好き\u0000すき", 2],
  ["嫌い\u0000きらい", 0],
  ["大好き\u0000だいすき", 1],
  ["上手\u0000じょうず", 3],
  ["下手\u0000へた", 2],
  ["料理\u0000りょうり", 1],
  ["魚\u0000さかな", 0],
  ["納豆\u0000なっとう", 3],
  ["英語\u0000えいご", 0],
  ["時間\u0000じかん", 0],
  ["お金\u0000おかね", 0],
  ["少し\u0000すこし", 2],
  ["日本語\u0000にほんご", 0],
  ["水\u0000みず", 0],
  ["音楽\u0000おんがく", 1],
  ["書く\u0000かく", 1],
  ["作る\u0000つくる", 2],
  ["帰る\u0000かえる", 1],
  ["走る\u0000はしる", 2],
  ["飲む\u0000のむ", 1],
  ["待つ\u0000まつ", 1],
  ["話す\u0000はなす", 2],
  ["買う\u0000かう", 0],
  ["泳ぐ\u0000およぐ", 2],
  ["食べる\u0000たべる", 2],
  ["見る\u0000みる", 1],
  ["起きる\u0000おきる", 2],
  ["来る\u0000くる", 1],
  ["洗う\u0000あらう", 0],
  ["聞く\u0000きく", 0],
  ["読む\u0000よむ", 1],
  ["行く\u0000いく", 0],
  ["迎える\u0000むかえる", 0],
  ["働く\u0000はたらく", 0],
  ["遊ぶ\u0000あそぶ", 0],
  ["急ぐ\u0000いそぐ", 2],
  ["消す\u0000けす", 0],
  ["分かる\u0000わかる", 2],
  ["清掃\u0000せいそう", 0],
  ["包装\u0000ほうそう", 0],
  ["原材料\u0000げんざいりょう", 3],
  ["安全\u0000あんぜん", 0],
  ["作業\u0000さぎょう", 1],
  ["受入れ\u0000うけいれ", 0],
  ["検品\u0000けんぴん", 0],
  ["洗浄\u0000せんじょう", 0],
  ["殺菌\u0000さっきん", 0],
  ["加熱\u0000かねつ", 0],
  ["冷却\u0000れいきゃく", 0],
  ["混合\u0000こんごう", 0],
  ["充填\u0000じゅうてん", 0],
  ["密封\u0000みっぷう", 0],
  ["手洗い\u0000てあらい", 2],
  ["消毒\u0000しょうどく", 0],
  ["手袋\u0000てぶくろ", 2],
  ["機械\u0000きかい", 2],
  ["点検\u0000てんけん", 0],
  ["不良品\u0000ふりょうひん", 0],
  ["記録\u0000きろく", 0],
  ["洗剤\u0000せんざい", 0],
  ["保管\u0000ほかん", 0],
  ["冷蔵\u0000れいぞう", 0],
  ["冷凍\u0000れいとう", 0],
  ["解凍\u0000かいとう", 0],
  ["追跡\u0000ついせき", 0],
  ["検査\u0000けんさ", 1],
  ["交替\u0000こうたい", 0],
  ["異常\u0000いじょう", 0],
  ["報告\u0000ほうこく", 0],
  ["一つ\u0000ひとつ", 2],
  ["二つ\u0000ふたつ", 3],
  ["三つ\u0000みっつ", 3],
  ["四つ\u0000よっつ", 3],
  ["五つ\u0000いつつ", 2],
  ["六つ\u0000むっつ", 3],
  ["七つ\u0000ななつ", 2],
  ["八つ\u0000やっつ", 3],
  ["九つ\u0000ここのつ", 2],
  ["十\u0000とお", 1],
  ["一人\u0000ひとり", 2],
  ["二人\u0000ふたり", 3],
  ["三人\u0000さんにん", 3],
  ["何人\u0000なんにん", 1],
  ["本\u0000ほん", 1],
  ["冊\u0000さつ", 0],
  ["一枚\u0000いちまい", 2],
  ["一本\u0000いっぽん", 1],
  ["旅行\u0000りょこう", 0],
  ["海外\u0000かいがい", 1],
  ["温泉\u0000おんせん", 0],
  ["飛行機\u0000ひこうき", 2],
  ["景色\u0000けしき", 1],
  ["写真\u0000しゃしん", 0],
  ["一度\u0000いちど", 3],
  ["何度\u0000なんど", 1],
  ["滞在\u0000たいざい", 0],
  ["観光\u0000かんこう", 0],
  ["留学\u0000りゅうがく", 0],
  ["経験\u0000けいけん", 0],
  ["準備\u0000じゅんび", 1],
  ["予約\u0000よやく", 0],
  ["連絡\u0000れんらく", 0],
  ["荷物\u0000にもつ", 1],
  ["確認\u0000かくにん", 0],
  ["予定\u0000よてい", 0],
  ["忘れ物\u0000わすれもの", 0],
  ["片付け\u0000かたづけ", 0],
  ["方法\u0000ほうほう", 0],
  ["使い方\u0000つかいかた", 0],
  ["説明\u0000せつめい", 0],
  ["習慣\u0000しゅうかん", 0],
  ["運動\u0000うんどう", 0],
  ["健康\u0000けんこう", 0],
  ["上達\u0000じょうたつ", 0],
  ["発音\u0000はつおん", 0],
  ["会話\u0000かいわ", 0],
  ["目標\u0000もくひょう", 0],
  ["努力\u0000どりょく", 1],
  ["生活\u0000せいかつ", 0],
  ["自然\u0000しぜん", 0],
  ["時間\u0000じかん", 0],
]);window.KOTONOHA_PITCH_ACCENTS=KANJIUM_PITCH_ACCENTS;const PITCH_CIRCLES=['⓪','①','②','③','④','⑤'];const PITCH_STYLES=[['#eef4ef','#3f5e48'],['#f9efed','#9c4a3e'],['#faf4e8','#8a6526'],['#eef3f7','#3d5a73']];function getWordPitch(word){if(/^[0-5]$/.test(String(word?.accent)))return Number(word.accent);const value=KANJIUM_PITCH_ACCENTS.get(String(word?.jp??'')+'\u0000'+String(word?.kana??''));return Number.isInteger(value)&&value>=0&&value<=5?value:null;}function pitchTypeName(value){return value===0?'平板型':value===1?'頭高型':value===2?'中高型':'尾高型';}function pitchBadgeHtml(word,withLabel=false){return '';const value=getWordPitch(word);if(value===null)return '';const palette=PITCH_STYLES[value===0?0:value===1?1:value===2?2:3];return '<span class="kotonoha-pitch-badge" aria-label="アクセント核 '+value+' '+pitchTypeName(value)+'" style="display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-left:6px;min-width:1.55em;height:1.55em;padding:0 .18em;border-radius:999px;background:'+palette[0]+';color:'+palette[1]+';font-size:.78em;font-weight:700;line-height:1;white-space:nowrap">'+PITCH_CIRCLES[value]+(withLabel?' '+pitchTypeName(value):'')+'</span>';}
let vocabularyStatusFilter='all',selectedVocabularyCategory='all',vocabVisibleLimit=30;
const VOCAB_LESSON_FILTER_KEY='kotonoha.vocab.lessonFilter.v1';
let vocabLessonFilter={enabled:true,lesson:9};
try{const saved=JSON.parse(localStorage.getItem(VOCAB_LESSON_FILTER_KEY)||'null');if(saved&&typeof saved==='object')vocabLessonFilter={enabled:saved.enabled!==false,lesson:Math.min(25,Math.max(1,parseInt(saved.lesson,10)||9))};}catch(e){}
function vocabLessonNumber(word){const m=String(word?.lesson||'').match(/^第(\d+)课$/);return m?Number(m[1]):null;}
function vocabInLessonScope(word){if(!vocabLessonFilter.enabled)return true;const n=vocabLessonNumber(word);return n!==null&&n<=vocabLessonFilter.lesson;}
function vocabLessonScopeCount(){return WORDS.filter(vocabInLessonScope).length;}
function saveVocabLessonFilter(){try{localStorage.setItem(VOCAB_LESSON_FILTER_KEY,JSON.stringify(vocabLessonFilter));}catch(e){}}
function renderVocabLessonFilter(){const toggle=$('vocabLessonToggle'),select=$('vocabLessonSelect'),summary=$('vocabLessonSummary');if(!toggle||!select||!summary)return;
 if(!select.options.length){for(let i=1;i<=25;i++){const o=document.createElement('option');o.value=String(i);o.textContent='学到第'+i+'课';select.append(o);}}
 toggle.classList.toggle('is-on',vocabLessonFilter.enabled);toggle.setAttribute('aria-pressed',String(vocabLessonFilter.enabled));
 toggle.querySelector('.koto-lesson-toggle-state').textContent=vocabLessonFilter.enabled?'开':'关';
 select.value=String(vocabLessonFilter.lesson);select.disabled=!vocabLessonFilter.enabled;
 summary.textContent=vocabLessonFilter.enabled?('第1–'+vocabLessonFilter.lesson+'课 · '+vocabLessonScopeCount()+'词'):('全部 · '+WORDS.length+'词');}
const VOCAB_CATEGORIES=[
 {id:'demonstratives',label:'指示词与疑问词（重点）'},
 {id:'people',label:'人物、身份与国家'},
 {id:'food_items',label:'饮食与日常物品'},
 {id:'places',label:'地点与场所设施'},
 {id:'time_numbers',label:'时间、日期与数字'},
 {id:'verbs',label:'核心动词'},
 {id:'adj_adv',label:'形容词与副词'},
 {id:'expressions',label:'寒暄与高频表达'}
];
function vocabCategoryLabel(id){return VOCAB_CATEGORIES.find(item=>item.id===id)?.label||'未分类';}
function getFilteredVocabulary(){
 const q=$('search').value.trim().toLowerCase();
 return WORDS.filter(w=>vocabInLessonScope(w)&&(!q||[w.jp,w.kana,w.zh].join(' ').toLowerCase().includes(q))&&
  (selectedVocabularyCategory==='all'||w.category===selectedVocabularyCategory)&&
  (vocabularyStatusFilter==='all'||(vocabularyStatusFilter==='known'?state.known.includes(w.id):!state.known.includes(w.id))));
}
function renderVocabularyCategoryTabs(){
 const host=$('vocabCategoryTabs');if(!host)return;
 const counts=Object.fromEntries(VOCAB_CATEGORIES.map(item=>[item.id,WORDS.filter(w=>vocabInLessonScope(w)&&w.category===item.id).length]));
 host.replaceChildren();
 const add=(id,label,count)=>{
  const button=document.createElement('button');button.type='button';button.className='vocab-category-chip'+(selectedVocabularyCategory===id?' is-active':'');
  button.setAttribute('role','tab');button.setAttribute('aria-selected',String(selectedVocabularyCategory===id));
  button.textContent=label+' '+count;
  button.onclick=()=>{selectedVocabularyCategory=id;vocabVisibleLimit=30;$('filter').value=id==='all'?'':id;renderWords();renderFlashcard();};
  host.append(button);
 };
 add('all','全部',vocabLessonScopeCount());VOCAB_CATEGORIES.forEach(item=>add(item.id,item.label,counts[item.id]||0));
 const status=$('vocabStatusTabs');if(status)status.querySelectorAll('[data-vocab-status]').forEach(button=>{const active=button.dataset.vocabStatus===vocabularyStatusFilter;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
}
function openVocabularyStatus(filter){
 if(filter==='review'){go('review');return;}
 vocabularyStatusFilter=filter==='known'?'known':filter==='unknown'?'unknown':'all';
 selectedVocabularyCategory='all';vocabVisibleLimit=30;$('search').value='';$('filter').value='';
 go('vocab');renderWords();renderFlashcard();
}
function vocabIllustrationHtml(word,variant){return window.KOTONOHA_VOCAB_ART?window.KOTONOHA_VOCAB_ART.render(word,variant):'';}
function formatQuestionHtml(value){return escapeAudioHtml(String(value??'')).replace(/\\n/g,'<br>').replace(/\r?\n/g,'<br>');}
function renderWords(){
 const list=getFilteredVocabulary(),el=$('wordList');if(!el)return;
 renderVocabLessonFilter();renderVocabularyCategoryTabs();el.replaceChildren();
 if(!list.length){el.innerHTML='<div class="empty">没有找到匹配词汇'+(vocabLessonFilter.enabled?'，可关掉「只看学到的课」再找':'')+'</div>';return;}
 list.slice(0,vocabVisibleLimit).forEach(w=>{
  const d=document.createElement('div');d.className='word';
  d.innerHTML=`<div class="vocab-word-layout"><div class="vocab-word-copy"><div class="jp" lang="ja"></div><div class="kana" lang="ja"></div><div class="meaning"></div><span class="pill"></span></div></div><button><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg></button>`;
  d.dataset.vocabId=w.id;d.querySelector('.jp').innerHTML=escapeAudioHtml(w.jp)+pitchBadgeHtml(w);d.querySelector('.kana').textContent=w.kana;
  d.querySelector('.meaning').textContent=w.zh;d.querySelector('.pill').textContent=w.pos||'词性待核验';
  d.querySelector('button').type='button';d.querySelector('button').setAttribute('aria-label','播放 '+w.jp);
  d.querySelector('button').onclick=()=>speak(w.ttsText||w.kana||w.jp);d.querySelector('.vocab-word-layout').onclick=()=>detail(w);el.append(d);
 });
 if(list.length>vocabVisibleLimit){const more=document.createElement('button');more.type='button';more.className='secondary vocab-load-more';more.textContent='加载更多（'+Math.min(30,list.length-vocabVisibleLimit)+' 条）';more.onclick=()=>{vocabVisibleLimit+=30;renderWords();};el.append(more);}
}

/* iOS Safari audio-session handoff and normalized media playback. */
let currentPlayingAudio=null,lastAudioEndTime=0,flashcardPlaybackAudioContext=null;
(function installFlashcardAudioRouting(){
 if(typeof window==='undefined'||!window.HTMLMediaElement)return;
 const proto=window.HTMLMediaElement.prototype;
 if(proto.__kotonohaAudioRoutingInstalled)return;
 const nativePlay=proto.play;
 const trackedElements=new WeakSet();
 const markPlaybackEnded=audio=>{if(currentPlayingAudio===audio)currentPlayingAudio=null;lastAudioEndTime=Date.now();};
 /* 2026-12-21: 不再把 media 元素路由进 WebAudio 压缩器. 旧路由 threshold-20/ratio3/gain1.12
    对夸奖音(峰值-4~-6dB)重压, 前置风铃/单词音改变增益衰减量, 听感忽大忽小;
    麦克风识别后 context 可能 suspended, 起播音量爬升. 文件已 loudnorm, 原生直通最稳. */
 proto.play=function(...args){
  currentPlayingAudio=this;
  if(!trackedElements.has(this)){
   trackedElements.add(this);
   this.addEventListener('ended',()=>markPlaybackEnded(this));
   this.addEventListener('error',()=>markPlaybackEnded(this));
   this.addEventListener('pause',()=>{if(!this.ended)markPlaybackEnded(this);});
  }
  return nativePlay.apply(this,args);
 };
 Object.defineProperty(proto,'__kotonohaAudioRoutingInstalled',{value:true,configurable:false});
 if(window.speechSynthesis&&!window.speechSynthesis.__kotonohaVolumeNormalized){
  const synthesis=window.speechSynthesis,nativeSpeak=synthesis.speak.bind(synthesis),nativeCancel=synthesis.cancel.bind(synthesis);
  synthesis.speak=function(utterance){
   if(utterance&&typeof utterance.volume==='number')utterance.volume=0.9;
   if(utterance){
    const ended=()=>{lastAudioEndTime=Date.now();};
    if(typeof utterance.addEventListener==='function'){utterance.addEventListener('end',ended,{once:true});utterance.addEventListener('error',ended,{once:true});}
    else{const oldEnd=utterance.onend,oldError=utterance.onerror;utterance.onend=function(event){ended();if(typeof oldEnd==='function')oldEnd.call(this,event);};utterance.onerror=function(event){ended();if(typeof oldError==='function')oldError.call(this,event);};}
   }
   return nativeSpeak(utterance);
  };
  synthesis.cancel=function(){const wasActive=synthesis.speaking||synthesis.pending;if(wasActive)lastAudioEndTime=Date.now();return nativeCancel();};
  Object.defineProperty(synthesis,'__kotonohaVolumeNormalized',{value:true});
 }
})();
async function prepareFlashcardRecordingAudio(){
 const synthesis=window.speechSynthesis;
 const playback=window.KotonohaAudio&&typeof window.KotonohaAudio.getPlaybackTarget==='function'?window.KotonohaAudio.getPlaybackTarget():null;
 const audioElements=new Set([...document.querySelectorAll('audio'),currentPlayingAudio,playback?.audio].filter(Boolean));
 const hadPlayback=!!(synthesis&&(synthesis.speaking||synthesis.pending))||Array.from(audioElements).some(audio=>!audio.paused);
 try{synthesis?.cancel();}catch(error){}
 audioElements.forEach(audio=>{try{audio.pause();audio.currentTime=0;}catch(error){}});
 if(window.KotonohaAudio&&typeof window.KotonohaAudio.stop==='function')window.KotonohaAudio.stop();
 currentPlayingAudio=null;
 if(hadPlayback)lastAudioEndTime=Date.now();
 const remaining=120-(Date.now()-lastAudioEndTime);
 if(remaining>0)await new Promise(resolve=>window.setTimeout(resolve,remaining));
}

let flashcardDeck=[],flashcardIndex=0,flashcardFilterKey='';
let flashcardRecognition=null,flashcardRecognitionListening=false,flashcardRecognitionToken=0,flashcardAutoRetryUsed=false,flashcardRecognitionAdvanceTimer=null,flashcardSpeechTimeoutTimer=null,flashcardSpeechPassed=false,flashcardSpeechLastTranscript='',flashcardSpeechError='',flashcardAudioContext=null,flashcardFeedbackMode='every',flashcardLastEncouragement='',flashcardEncouragementTimer=null,flashcardEncouragementPlaying=false;
function flashcardSpeechSupported(){return typeof window!=='undefined'&&!!(window.SpeechRecognition||window.webkitSpeechRecognition);}
function flashcardSpeechButtonMarkup(){return '<svg class="flashcard-speech-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-4 0h8"/></svg><span>録音</span>';}
function syncFlashcardSpeechAvailability(){const button=$('flashcardSpeech'),supported=flashcardSpeechSupported();if(button)button.hidden=!supported;const wrap=button?.closest('.flashcard-speech-wrap');if(wrap)wrap.hidden=!supported;}
function resetFlashcardSpeechUi(clearFeedback=true){
 const button=$('flashcardSpeech'),status=$('flashcardSpeechStatus');
 flashcardRecognitionListening=false;flashcardSpeechPassed=false;
 if(button){button.disabled=false;button.classList.remove('is-listening','is-passed');button.innerHTML=flashcardSpeechButtonMarkup();}
 if(status&&clearFeedback){status.textContent='';status.classList.remove('is-success','is-error');}const bubble=$('flashcardEncouragementBubble');if(bubble&&!flashcardEncouragementPlaying)bubble.hidden=true;
}
function clearFlashcardSpeechTimeout(){if(flashcardSpeechTimeoutTimer!==null){window.clearTimeout(flashcardSpeechTimeoutTimer);flashcardSpeechTimeoutTimer=null;}}
function cancelFlashcardSpeechCheck(clearFeedback=true){
 // Card changes and rerenders stop recognition only; an active encouragement utterance must finish naturally.
 flashcardRecognitionToken++;
 clearFlashcardSpeechTimeout();
 if(flashcardRecognitionAdvanceTimer!==null){window.clearTimeout(flashcardRecognitionAdvanceTimer);flashcardRecognitionAdvanceTimer=null;}
 const current=flashcardRecognition;flashcardRecognition=null;
 if(current){try{current.abort();}catch(e){}}
 flashcardSpeechLastTranscript='';flashcardSpeechError='';
 resetFlashcardSpeechUi(clearFeedback);
}
let flashcardSpeechUnlocked=false;
function unlockFlashcardSpeechFromGesture(){
 if(flashcardSpeechUnlocked||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return;
 flashcardSpeechUnlocked=true;
 try{
  const synthesis=window.speechSynthesis;
  synthesis.cancel();
  const warmup=new SpeechSynthesisUtterance('');
  warmup.lang='ja-JP';warmup.volume=0;
  synthesis.speak(warmup);
  synthesis.cancel();
 }catch(error){}
}
function setFlashcardFeedbackMode(mode){
 if(!['combo','every'].includes(mode))return;
 flashcardFeedbackMode=mode;
 document.querySelectorAll('[data-flashcard-feedback]').forEach(button=>{
  const selected=button.dataset.flashcardFeedback===mode;
  button.classList.toggle('is-selected',selected);
  button.setAttribute('aria-pressed',selected?'true':'false');
 });
}
const SHADOW_KANJI_READING_MAP=[['お婆さん','おばあさん'],['小母さん','おばさん'],['分かります','わかります'],['見ました','みました'],['日本語','にほんご'],['雑誌','ざっし'],['切手','きって'],['来て','きて'],['昨日','きのう'],['友達','ともだち'],['映画','えいが'],['少し','すこし'],['雨','あめ'],['飴','あめ'],['橋','はし'],['箸','はし'],['花','はな'],['鼻','はな']];
function normalizeJapaneseSpeech(value){
 let text=String(value??'').normalize('NFC').replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0x60));
 SHADOW_KANJI_READING_MAP.forEach(([kanji,kana])=>{text=text.replaceAll(kanji,kana);});
 [['何人','なんにん'],['私','わたし'],['本','ほん'],['何','なん']].forEach(([kanji,kana])=>{text=text.replaceAll(kanji,kana);});
 (Array.isArray(WORDS)?[...WORDS]:[]).filter(word=>word&&word.jp&&word.kana&&!/[／/]/.test(word.kana)&&/[\u4e00-\u9fff]/.test(word.jp)).sort((a,b)=>b.jp.length-a.jp.length).forEach(word=>{text=text.replaceAll(word.jp,word.kana);});
 return text;
}
function cleanFlashcardSpeechText(value){return normalizeJapaneseSpeech(value).replace(/[\s\p{P}\p{S}［］【】〈〉《》〔〕「」『』]/gu,'');}
function cleanFlashcardReading(value){
 return String(value??'').normalize('NFC').replace(/[（(][^）)]*[）)]/g,'').replace(/[0-9０-９⓪①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳]/g,'').replace(/[\s。、！？!?.,，．]/g,'');
}
function unlockFlashcardAudioFromGesture(){
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return;
 try{
  if(!flashcardAudioContext||flashcardAudioContext.state==='closed')flashcardAudioContext=new AudioContextClass();
  if(flashcardAudioContext.state==='suspended'){
   const resumed=flashcardAudioContext.resume();
   if(resumed&&typeof resumed.catch==='function')resumed.catch(()=>{});
  }
 }catch(error){}
}
function playFlashcardPassTone(){
 try{
  const context=flashcardAudioContext;
  if(!context||context.state==='closed')return;
  const start=context.currentTime;
  const playBellNote=(frequency,when)=>{
   const fundamental=context.createOscillator(),overtone=context.createOscillator();
   const body=context.createGain(),air=context.createGain();
   fundamental.type='sine';overtone.type='sine';
   fundamental.frequency.setValueAtTime(frequency,when);
   overtone.frequency.setValueAtTime(frequency*2,when);
   body.gain.setValueAtTime(0.0001,when);
   body.gain.exponentialRampToValueAtTime(0.075,when+0.012);
   body.gain.exponentialRampToValueAtTime(0.0001,when+0.332);
   air.gain.setValueAtTime(0.0001,when);
   air.gain.exponentialRampToValueAtTime(0.009,when+0.012);
   air.gain.exponentialRampToValueAtTime(0.0001,when+0.332);
   fundamental.connect(body);body.connect(context.destination);
   overtone.connect(air);air.connect(context.destination);
   fundamental.start(when);overtone.start(when);
   fundamental.stop(when+0.34);overtone.stop(when+0.34);
  };
  playBellNote(784,start);
  playBellNote(1046.5,start+0.09);
 }catch(error){}
}
let flashcardJapaneseVoiceCache=null,flashcardJapaneseVoiceCacheChecked=false;
function refreshFlashcardJapaneseVoiceCache(){
 if(!('speechSynthesis' in window))return null;
 const voices=window.speechSynthesis.getVoices()||[];
 flashcardJapaneseVoiceCacheChecked=true;
 const japanese=voices.filter(voice=>/^ja[-_]/i.test(voice.lang||''));
 const preferred=japanese.find(voice=>/kyoko|o-ren|oren|google.*日本語|japanese.*female|female/i.test(voice.name||''));
 flashcardJapaneseVoiceCache=preferred||japanese[0]||null;
 return flashcardJapaneseVoiceCache;
}
if('speechSynthesis' in window&&typeof window.speechSynthesis.addEventListener==='function')window.speechSynthesis.addEventListener('voiceschanged',()=>{flashcardJapaneseVoiceCacheChecked=false;refreshFlashcardJapaneseVoiceCache();});
function chooseFlashcardJapaneseVoice(){if(!flashcardJapaneseVoiceCacheChecked)refreshFlashcardJapaneseVoiceCache();return flashcardJapaneseVoiceCache;}
function chooseFlashcardEncouragementPhrase(){
 const phrases=(window.KotonohaSfx&&window.KotonohaSfx.praisePhrases)||['すごい！','やったね！','その調子！','バッチリだよ！','さすがだね！','かわいい発音！'];
 let phrase=phrases[Math.floor(Math.random()*phrases.length)];
 if(phrase===flashcardLastEncouragement){const choices=phrases.filter(item=>item!==phrase);phrase=choices[Math.floor(Math.random()*choices.length)];}
 flashcardLastEncouragement=phrase;
 return phrase;
}
function speakFlashcardEncouragement(phrase){
 /* 2026-12-21: 统一走 KotonohaSfx 预载女生夸奖音 (edge-tts .mp3.b64 直通),
    不再用 iOS 系统 TTS 现场合成 (音质差/易被丢). tone:false 因调用处已响风铃提示音. */
 if(window.KotonohaSfx&&typeof window.KotonohaSfx.playPraisePhrase==='function'){
  flashcardEncouragementPlaying=true;
  return window.KotonohaSfx.playPraisePhrase(phrase,{tone:false}).then(()=>{flashcardEncouragementPlaying=false;}).catch(()=>{flashcardEncouragementPlaying=false;});
 }
 return new Promise(resolve=>{
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){resolve();return;}
  flashcardEncouragementPlaying=true;
  let settled=false;
  const finish=()=>{if(settled)return;settled=true;flashcardEncouragementPlaying=false;if(flashcardEncouragementTimer!==null){window.clearTimeout(flashcardEncouragementTimer);flashcardEncouragementTimer=null;}resolve();};
  try{
   flashcardEncouragementTimer=window.setTimeout(()=>{
    try{
     const synthesis=window.speechSynthesis;
     // Cancel only the previous queue immediately before a new encouragement.
     synthesis.cancel();
     const utterance=new SpeechSynthesisUtterance(phrase);
     utterance.lang='ja-JP';utterance.volume=1.0;utterance.pitch=1.18;utterance.rate=1.02;
     const voice=chooseFlashcardJapaneseVoice();if(voice)utterance.voice=voice;
     utterance.onend=finish;utterance.onerror=finish;
     flashcardEncouragementPlaying=true;
     synthesis.speak(utterance);
     // iOS Safari may omit onend; resolve without cancelling or truncating the utterance.
     flashcardEncouragementTimer=window.setTimeout(finish,Math.max(5000,phrase.length*350));
    }catch(error){finish();}
   },250);
  }catch(error){finish();}
 });
}
function flashcardSpeechFuzzyMatch(reading,expectedReadings){
 const variants=new Set([reading]);
 for(const [from,to] of [['こ','っか'],['っか','こ'],['なん','なに'],['なに','なん']])if(reading.includes(from))variants.add(reading.replaceAll(from,to));
 return expectedReadings.some(form=>variants.has(form)||[...variants].some(candidate=>candidate.includes(form)));
}
function finishFlashcardSpeechPass(recognition,token,wordId,word){
 if(token!==flashcardRecognitionToken||flashcardSpeechPassed||flashcardDeck[flashcardIndex]?.id!==wordId)return;
 flashcardSpeechPassed=true;flashcardRecognitionListening=false;clearFlashcardSpeechTimeout();
 try{recognition.stop();}catch(error){}
 if(flashcardRecognition===recognition)flashcardRecognition=null;
 const button=$('flashcardSpeech'),status=$('flashcardSpeechStatus'),bubble=$('flashcardEncouragementBubble');
 if(button){button.disabled=true;button.classList.remove('is-listening');button.classList.add('is-passed');button.textContent='✓ 正解';}
 const needsVoice=flashcardFeedbackMode==='every';
 const phrase=needsVoice?chooseFlashcardEncouragementPhrase():'';
 if(status){status.textContent='✓ '+word.jp;status.classList.remove('is-error');status.classList.add('is-success');}
 if(bubble){bubble.textContent=phrase;bubble.hidden=!needsVoice;}
 try{playFlashcardPassTone();}catch(error){} /* 提示音+女生夸奖, 与仓鼠一致 */
 const advance=()=>{
  if(token!==flashcardRecognitionToken||flashcardDeck[flashcardIndex]?.id!==wordId)return;
  if(flashcardRecognitionAdvanceTimer!==null){window.clearTimeout(flashcardRecognitionAdvanceTimer);flashcardRecognitionAdvanceTimer=null;}
  nextFlashcard();
 };
 if(needsVoice){
  // Advance only after utterance.onend or its 1800ms safety fallback.
  speakFlashcardEncouragement(phrase).then(advance);
 }else{
  flashcardRecognitionAdvanceTimer=window.setTimeout(advance,700);
 }
}
function finishFlashcardSpeechFailure(token){
 if(token!==flashcardRecognitionToken||flashcardSpeechPassed)return;
 clearFlashcardSpeechTimeout();flashcardRecognitionListening=false;
 const button=$('flashcardSpeech'),status=$('flashcardSpeechStatus');
 if(button){button.disabled=false;button.classList.remove('is-listening');button.innerHTML=flashcardSpeechButtonMarkup();}
 if(status){
  status.textContent=flashcardSpeechLastTranscript?'识别为「'+flashcardSpeechLastTranscript+'」，请重新朗读':(flashcardSpeechError==='no-speech'?'未检测到声音，请点击重试':flashcardSpeechError||'未检测到声音，请点击重试');
  status.classList.remove('is-success');status.classList.add('is-error');
 }
 if(flashcardRecognition)flashcardRecognition=null;
}
function flashcardSpeechMatchesTarget(transcript,word){
 /* 2026-12-21 容错比对: 迎えます被识别为向かいます(むかいます)也判对 */
 if(window.KotonohaSpeechMatch)return window.KotonohaSpeechMatch.matches([transcript],[word.jp,...String(word.kana??'').split(/[／/]/)]);
 const candidate=cleanFlashcardSpeechText(transcript),reading=cleanFlashcardReading(transcript);
 const expectedWord=cleanFlashcardSpeechText(word.jp);
 const expectedReadings=String(word.kana??'').split(/[／/]/).map(cleanFlashcardReading).filter(Boolean);
 return !!candidate&&(candidate===expectedWord||expectedReadings.includes(reading)||candidate.includes(expectedWord)||expectedReadings.some(form=>reading.includes(form))||flashcardSpeechFuzzyMatch(reading,expectedReadings));
}
let isStartingRecognition=false,flashcardRecognitionLastTapAt=0;
async function startFlashcardSpeechCheck(isRetry=false){
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,w=flashcardDeck[flashcardIndex];
 const now=Date.now();
 if(!Recognition||!w||isStartingRecognition||flashcardRecognitionListening||flashcardSpeechPassed||now-flashcardRecognitionLastTapAt<300)return;
 isStartingRecognition=true;flashcardRecognitionLastTapAt=now;
 cancelFlashcardSpeechCheck(true);
 if(!isRetry)flashcardAutoRetryUsed=false;
 try{window.speechSynthesis?.cancel();}catch(error){}
 // Unlock both iOS audio paths synchronously within the trusted tap, before the cooldown await.
 unlockFlashcardAudioFromGesture();
 unlockFlashcardSpeechFromGesture();
 try{window.KotonohaSfx?.activate?.();window.KotonohaSfx?.preloadPraise?.();}catch(error){}
 const token=flashcardRecognitionToken,wordId=w.id,recognition=new Recognition();
 flashcardRecognition=recognition;recognition.lang='ja-JP';recognition.interimResults=true;recognition.continuous=false;recognition.maxAlternatives=5;
 const button=$('flashcardSpeech'),status=$('flashcardSpeechStatus');
 let latestTranscript='',latestAlternatives=[],recognitionStartedAt=0,permissionDenied=false;
 flashcardSpeechLastTranscript='';flashcardSpeechError='';flashcardRecognitionListening=false;
 if(button){button.disabled=true;button.classList.remove('is-listening');button.textContent='録音準備中…';}
 if(status){status.textContent='正在切换麦克风…';status.classList.remove('is-success','is-error');}
 const scoreLatestTranscript=()=>{
  const candidates=[...latestAlternatives,latestTranscript].filter(Boolean);
  const matched=candidates.find(candidate=>flashcardSpeechMatchesTarget(candidate,w));
  if(matched){finishFlashcardSpeechPass(recognition,token,wordId,w);return true;}
  return false;
 };
 recognition.onstart=()=>{
  if(token!==flashcardRecognitionToken||flashcardDeck[flashcardIndex]?.id!==wordId)return;
  recognitionStartedAt=Date.now();isStartingRecognition=false;
  flashcardRecognitionListening=true;
  if(button){button.classList.add('is-listening');button.textContent='録音中…';}
  if(status)status.textContent='正在聆听，请说话';
 };
 flashcardSpeechTimeoutTimer=window.setTimeout(()=>{
  if(token!==flashcardRecognitionToken||flashcardSpeechPassed)return;
  if(scoreLatestTranscript())return;
  flashcardSpeechError=latestTranscript?'已收到语音，正在完成识别':'未检测到声音，请点击重试';
  try{recognition.stop();}catch(error){}
  window.setTimeout(()=>{if(token===flashcardRecognitionToken&&!flashcardSpeechPassed&&flashcardRecognition===recognition){flashcardRecognitionListening=false;finishFlashcardSpeechFailure(token);}},650);
 },2800);
 recognition.onresult=event=>{
  if(token!==flashcardRecognitionToken||flashcardDeck[flashcardIndex]?.id!==wordId||flashcardSpeechPassed)return;
  const combinedParts=[],alternatives=[];
  for(let resultIndex=0;resultIndex<(event.results?.length||0);resultIndex++){
   const result=event.results[resultIndex];
   let primary='';
   for(let alternativeIndex=0;alternativeIndex<(result?.length||0);alternativeIndex++){
    const transcript=String(result[alternativeIndex]?.transcript||'').trim();
    if(!transcript)continue;
    alternatives.push(transcript);
    if(alternativeIndex===0)primary=transcript;
   }
   if(primary)combinedParts.push(primary);
  }
  const combined=combinedParts.join('').trim();
  if(combined)latestTranscript=combined;
  if(alternatives.length)latestAlternatives=alternatives;
  if(latestTranscript)flashcardSpeechLastTranscript=latestTranscript;
  if(status&&flashcardRecognitionListening&&latestTranscript){status.textContent='听到：'+latestTranscript+'…';status.classList.remove('is-success','is-error');}
  // Evaluate every alternative plus the current concatenated interim/final transcript immediately.
  if(scoreLatestTranscript())return;
 };
 recognition.onerror=event=>{
  if(token!==flashcardRecognitionToken||flashcardSpeechPassed)return;
  if(event.error==='not-allowed')permissionDenied=true;
  const messages={'no-speech':'未检测到声音，请点击重试','audio-capture':'未检测到麦克风，请检查设备设置','not-allowed':'麦克风权限未开启，请允许访问后重试','network':'语音识别暂不可用，请稍后重试','aborted':'识别已停止，请点击重试'};
  if(latestTranscript){flashcardSpeechLastTranscript=latestTranscript;if(scoreLatestTranscript())return;flashcardSpeechError='已收到语音但未能匹配，请重新朗读';}
  else flashcardSpeechError=messages[event.error]||'识别未完成，请点击重试';
 };
 recognition.onend=()=>{
  if(token!==flashcardRecognitionToken||flashcardSpeechPassed)return;
  isStartingRecognition=false;flashcardRecognitionListening=false;
  const shortEmptySession=recognitionStartedAt>0&&Date.now()-recognitionStartedAt<400&&!latestTranscript&&!permissionDenied;
  if(shortEmptySession&&!flashcardAutoRetryUsed){
   flashcardAutoRetryUsed=true;flashcardRecognition=null;clearFlashcardSpeechTimeout();
   window.setTimeout(()=>{if(token===flashcardRecognitionToken&&flashcardDeck[flashcardIndex]?.id===wordId&&!flashcardSpeechPassed)startFlashcardSpeechCheck(true);},300);
   return;
  }
  if(latestTranscript){
   flashcardSpeechLastTranscript=latestTranscript;
   if(scoreLatestTranscript())return;
   flashcardSpeechError='识别为「'+latestTranscript+'」，请重新朗读';
  }
  if(!latestTranscript&&!permissionDenied&&(!flashcardSpeechError||flashcardSpeechError==='未检测到声音，请点击重试')&&!flashcardAutoRetryUsed){
   flashcardAutoRetryUsed=true;flashcardRecognition=null;flashcardRecognitionListening=false;clearFlashcardSpeechTimeout();
   window.setTimeout(()=>{if(token===flashcardRecognitionToken&&flashcardDeck[flashcardIndex]?.id===wordId&&!flashcardSpeechPassed)startFlashcardSpeechCheck(true);},250);
   return;
  }
  finishFlashcardSpeechFailure(token);
 };
 try{
  await prepareFlashcardRecordingAudio();
  if(token!==flashcardRecognitionToken||flashcardDeck[flashcardIndex]?.id!==wordId||flashcardSpeechPassed)return;
  recognition.start();
 }catch(error){
  isStartingRecognition=false;
  if(token===flashcardRecognitionToken){
   clearFlashcardSpeechTimeout();flashcardRecognitionListening=false;flashcardRecognition=null;
   if(button){button.disabled=false;button.classList.remove('is-listening');button.innerHTML=flashcardSpeechButtonMarkup();}
   if(status){status.textContent='无法启动语音识别，请点击重试';status.classList.add('is-error');}
  }
 }
}

function getFilteredFlashcardWords(){return getFilteredVocabulary();}
/* 2026-12-21 Quinn: 记住背到第几张, 刷新/重进接着背, 不再每次从头点.
   按筛选范围 (课次/分类/掌握状态/搜索词) 分别存 localStorage: {词id, 序号}.
   恢复优先按词id找 (词表顺序变了也不丢), 词不在当前范围时用序号兜底
   (如在「未掌握」里标已掌握, 下一词顶到原位置, 不跳回第一张). */
const FLASHCARD_POS_KEY='kotonoha.vocab.flashcardPos.v1';
function flashcardScopeKey(){return [vocabLessonFilter.enabled?('L'+vocabLessonFilter.lesson):'all',selectedVocabularyCategory,vocabularyStatusFilter,($('search')?.value||'').trim().toLowerCase()].join('|');}
function loadFlashcardPos(){try{const v=JSON.parse(localStorage.getItem(FLASHCARD_POS_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}}
function saveFlashcardPos(){const w=flashcardDeck[flashcardIndex];if(!w)return;try{const all=loadFlashcardPos();all[flashcardScopeKey()]={id:w.id,index:flashcardIndex};localStorage.setItem(FLASHCARD_POS_KEY,JSON.stringify(all));}catch(e){}}
function restoreFlashcardPos(list){const saved=loadFlashcardPos()[flashcardScopeKey()];if(!saved||!list.length)return 0;const byId=list.findIndex(w=>w.id===saved.id);if(byId>=0)return byId;const idx=parseInt(saved.index,10);return Number.isInteger(idx)?Math.min(Math.max(idx,0),list.length-1):0;}
function syncFlashcardDeck(){const list=getFilteredFlashcardWords(),key=list.map(w=>w.id).join('|');if(key!==flashcardFilterKey){cancelFlashcardSpeechCheck(true);flashcardDeck=list;flashcardFilterKey=key;flashcardIndex=restoreFlashcardPos(list);}}
function renderFlashcard(){
 const root=$('flashcardCard');if(!root)return;
 try{bindFlashcardSwipe();bindFlashcardOps();}catch(error){}
 const reveal=node=>{
  if(!node)return;
  node.hidden=false;
  node.classList.remove('hide');
  node.setAttribute('aria-hidden','false');
 };
 const stage=root.querySelector('.flashcard-stage'),inner=$('flashcardInner'),front=$('flashcardFront');
 [stage,inner,front,$('flashcardJapanese'),$('flashcardKana'),$('flashcardMeaning'),$('flashcardMeta'),$('flashcardExtra')].forEach(reveal);
 try{syncFlashcardSpeechAvailability();}catch(error){}
 try{syncFlashcardDeck();}catch(error){}
 const write=(id,value)=>{
  const node=$(id);if(!node)return;
  reveal(node);
  node.textContent=String(value??'');
 };
 const w=flashcardDeck[flashcardIndex],empty=!w;
 if(empty){
  delete root.dataset.wordId;
  write('flashcardProgress','没有匹配词汇');
  write('flashcardJapanese','请调整搜索或分类');
  ['flashcardKana','flashcardMeaning','flashcardMeta','flashcardExtra'].forEach(id=>write(id,''));
  const illustration=$('flashcardIllustration');if(illustration)illustration.replaceChildren();
  ['flashcardKnown','flashcardAudio','flashcardShuffle','flashcardSpeech'].forEach(id=>{const node=$(id);if(node)node.disabled=true;});
  write('flashcardSpeechStatus','');
  const bubble=$('flashcardEncouragementBubble');if(bubble)bubble.hidden=true;
  return;
 }
 root.dataset.wordId=w.id;
 try{saveFlashcardPos();}catch(error){}
 try{window.KotonohaAudio?.preloadEntry?.(w.id);const nx=flashcardDeck[(flashcardIndex+1)%flashcardDeck.length];if(nx&&nx.id!==w.id)window.KotonohaAudio?.preloadEntry?.(nx.id);}catch(error){}
 write('flashcardProgress',(flashcardIndex+1)+' / '+flashcardDeck.length);
 const japanese=$('flashcardJapanese');
 if(japanese){
  try{japanese.innerHTML=escapeAudioHtml(w.jp)+pitchBadgeHtml(w);}
  catch(error){japanese.textContent=String(w.jp??'');}
 }
 write('flashcardKana',w.kana);
 write('flashcardMeaning',w.zh);
 let meta='';
 try{meta=(w.pos||'词性待核验')+' · '+vocabCategoryLabel(w.category)+' · '+(w.lesson??'');}
 catch(error){meta=[w.pos,w.category,w.lesson].filter(Boolean).join(' · ');}
 write('flashcardMeta',meta);
 let extra='';
 try{
  extra=(w.pos==='动词'||w.pos==='verb')?'动词分类：'+(w.verbType||w.verbClass||'待核验')+' · 辞书形：'+(w.dictionary||w.jp):(w.pos==='い形容词'||w.pos==='な形容词')?'形容词分类：'+w.pos:'主题：'+vocabCategoryLabel(w.category)+'。记住读音、词义和使用场景。';
 }catch(error){extra='主题：'+String(w.category??'')+'。';}
 write('flashcardExtra',extra);
 ['flashcardAudio','flashcardShuffle','flashcardKnown'].forEach(id=>{const node=$(id);if(node)node.disabled=false;});
 const known=Array.isArray(state.known)&&state.known.includes(w.id);
 const knownButton=$('flashcardKnown');
 if(knownButton)knownButton.textContent=known?'取消已掌握':'已掌握';
}
function nextFlashcard(){if(!flashcardDeck.length)return;cancelFlashcardSpeechCheck(true);if(!flashcardDeck.length)return;flashcardIndex=(flashcardIndex+1)%flashcardDeck.length;renderFlashcard();}
function previousFlashcard(){if(!flashcardDeck.length)return;cancelFlashcardSpeechCheck(true);flashcardIndex=(flashcardIndex-1+flashcardDeck.length)%flashcardDeck.length;renderFlashcard();}
/* 2026-12-21 Quinn: 词汇卡左右滑切词 (左滑下一张/右滑上一张, 与原按钮一样循环),
   底部「下一张」按钮已去除. 防误触: 横向位移>=48px 且明显大于纵向才切,
   竖向滚动 (touch-action:pan-y) 不切; 从按钮/输入框上起手不切;
   切词后吞掉紧随的 click, 避免误触发发音/跟读. renderFlashcard 会预载新词+下一词音频. */
let flashcardSwipeBound=false,flashcardSwipeSuppressClickUntil=0;
function bindFlashcardSwipe(){
 const card=$('flashcardCard');if(!card||flashcardSwipeBound)return;flashcardSwipeBound=true;
 let startX=0,startY=0,startT=0,tracking=false;
 card.addEventListener('touchstart',event=>{
  tracking=false;
  if(event.touches.length!==1)return;
  if(event.target.closest&&event.target.closest('button,select,input,textarea,a,.flashcard-actions-grid,.flashcard-nav-grid,.koto-vocab-progress-row'))return;
  const t=event.touches[0];startX=t.clientX;startY=t.clientY;startT=Date.now();tracking=true;
 },{passive:true});
 card.addEventListener('touchend',event=>{
  if(!tracking)return;tracking=false;
  if(event.changedTouches.length!==1)return;
  const t=event.changedTouches[0],dx=t.clientX-startX,dy=t.clientY-startY;
  if(Date.now()-startT>1000)return;
  if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.4)return;
  flashcardSwipeSuppressClickUntil=Date.now()+400;
  if(dx<0)nextFlashcard();else previousFlashcard();
 },{passive:true});
 card.addEventListener('touchcancel',()=>{tracking=false;},{passive:true});
 card.addEventListener('click',event=>{
  /* 只吞滑动后误触发的卡片点击, 按钮点击 (回到第一张/随机/听发音) 永不误杀 */
  if(Date.now()<flashcardSwipeSuppressClickUntil&&!(event.target.closest&&event.target.closest('button,select,input,textarea,a'))){event.preventDefault();event.stopPropagation();}
 },true);
}
/* 2026-12-21 Quinn 真机: 回到第一张没反应 + 随机老重复那几张.
   根因: 旧随机把整个牌组洗乱再跳 index=0, 于是「第一张」变成洗乱后的
   第一张 (进度永远 1/N), 点回到第一张要么已在 index 0 看不出变化,
   要么回的不是原来第一张; 记住位置也存的是洗乱位置.
   修法: 牌组永远保持筛选原序; 随机用洗牌袋抽词 (按筛选范围持久化,
   范围内全部词洗牌轮完才重复, 排除当前词与最近抽过的 10 张),
   抽中后跳到该词在原序中的位置, 进度/记住位置/回到第一张都对得上. */
const FLASHCARD_BAG_KEY='kotonoha.vocab.flashcardBag.v1';
function loadFlashcardBag(){try{const v=JSON.parse(localStorage.getItem(FLASHCARD_BAG_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}}
function goFirstFlashcard(){cancelFlashcardSpeechCheck(true);syncFlashcardDeck();if(!flashcardDeck.length)return;flashcardIndex=0;renderFlashcard();}
function shuffleFlashcards(){
 cancelFlashcardSpeechCheck(true);syncFlashcardDeck();
 if(flashcardDeck.length<=1){renderFlashcard();return;}
 const currentId=flashcardDeck[flashcardIndex]?.id;
 const scope=flashcardScopeKey(),all=loadFlashcardBag();
 const saved=all[scope]&&typeof all[scope]==='object'?all[scope]:{};
 let recent=Array.isArray(saved.recent)?saved.recent.filter(id=>typeof id==='string'):[];
 if(currentId&&recent[recent.length-1]!==currentId)recent.push(currentId);
 recent=recent.slice(-10);
 const deckIds=new Set(flashcardDeck.map(w=>w.id));
 let bag=(Array.isArray(saved.bag)?saved.bag:[]).filter(id=>deckIds.has(id)&&id!==currentId&&!recent.includes(id));
 if(!bag.length){
  const avoid=new Set(recent);avoid.add(currentId);
  bag=flashcardDeck.map(w=>w.id).filter(id=>!avoid.has(id));
  if(!bag.length)bag=flashcardDeck.map(w=>w.id).filter(id=>id!==currentId);
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
 }
 const pickId=bag.pop();
 recent.push(pickId);recent=recent.slice(-10);
 all[scope]={bag,recent};
 try{localStorage.setItem(FLASHCARD_BAG_KEY,JSON.stringify(all));}catch(e){}
 const idx=flashcardDeck.findIndex(w=>w.id===pickId);
 if(idx>=0)flashcardIndex=idx;
 renderFlashcard();
}
/* 操作行按钮每次渲染都重新绑到当前 DOM 元素上 (bridge 重排/替换节点也不丢),
   并确保不被禁用; 覆盖 inline onclick 避免重复触发. */
function bindFlashcardOps(){
 const first=$('flashcardFirst');if(first){first.disabled=false;first.onclick=()=>goFirstFlashcard();}
 const shuffle=$('flashcardShuffle');if(shuffle){shuffle.disabled=false;shuffle.onclick=()=>shuffleFlashcards();}
}
function playFlashcardAudio(){const w=flashcardDeck[flashcardIndex];if(!w)return;try{if('speechSynthesis'in window)window.speechSynthesis.cancel();}catch(error){}speakEntry(w.id,w.jp);}
function markFlashcardKnown(){const w=flashcardDeck[flashcardIndex];if(!w)return;const saved=commitState(s=>{const index=s.known.indexOf(w.id);if(index>=0)s.known.splice(index,1);else s.known.push(w.id);});if(saved)renderFlashcard();}
function detail(w){
 let rows=[['所属课程',w.lesson],['词性',w.pos||'待核验'],['主题分类',vocabCategoryLabel(w.category)]];
 let extra='';
 if(w.pos==='动词'||w.pos==='verb'){
   rows.push(['动词分类',w.verbType||w.verbClass||'待核验']);
   if(w.verbClassDetail && w.verbClassDetail!==w.verbType) rows.push(['分类说明',w.verbClassDetail]);
   rows.push(['辞书形',w.dictionary||w.jp],['ます形',w.masu||'待核验'],['ない形',w.nai||'待核验'],['て形',w.te||'待核验'],['た形',w.ta||'待核验']);
   extra=`<p class="sub">活用以「${w.conjugationBasis||w.dictionary||w.jp}」为基准；たい形词条展示其基本动词的活用。</p>`;
 } else if(w.pos==='い形容词' || w.pos==='な形容词'){
   const a=w.adjectiveForms||{};
   rows.push(['否定形',a.negative||'待核验'],['过去形',a.past||'待核验'],['过去否定形',a.pastNegative||'待核验'],['副词形',a.adverb||'待核验']);
 }
 const accent=getWordPitch(w);
 const example=String(w.example||'').trim(),exampleZh=String(w.exampleZh||'').trim();
 rows.push(['アクセント核',accent===null?'':pitchBadgeHtml(w,true)]);
 const grid=rows.map(([k,v])=>`<div><small>${k}</small>${v||'—'}</div>`).join('');
 const examplePanel=example?`<div class="word-example-card"><small>短い日常例文</small><p class="word-example-jp" lang="ja">${example}</p><p class="sub">${exampleZh}</p><button class="secondary" type="button" onclick="speak('${example}')"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 例文を聞く</button></div>`:'';

 $('modalContent').innerHTML=`<div class="detail vocab-word-detail"><h2>${w.jp}</h2><p>${w.kana}</p><p>${w.zh}</p><div class="detailgrid">${grid}</div>${extra}${examplePanel}<button class="btn" onclick="markKnown('${w.id}')">标记已掌握</button></div>`;
 showModal()
}
let modalCloseTimer=null,modalCloseToken=0,modalScrollSnapshot=null;
function lockModalScroll(){
 if(modalScrollSnapshot)return;
 modalScrollSnapshot={y:window.scrollY||window.pageYOffset||0,htmlOverflow:document.documentElement.style.overflow,bodyOverflow:document.body.style.overflow};
 document.documentElement.classList.add('modal-open');
 document.body.classList.add('modal-open');
 document.documentElement.style.overflow='hidden';
 document.body.style.overflow='hidden';
}
function restoreModalScroll(){
 document.documentElement.classList.remove('modal-open');
 document.body.classList.remove('modal-open');
 if(!modalScrollSnapshot)return;
 const snapshot=modalScrollSnapshot;modalScrollSnapshot=null;
 document.documentElement.style.overflow=snapshot.htmlOverflow;
 document.body.style.overflow=snapshot.bodyOverflow;
 window.scrollTo(0,snapshot.y);
}
function finalizeModalClose(){
 const modal=$('modal');
 if(modalCloseTimer!==null){window.clearTimeout(modalCloseTimer);modalCloseTimer=null;}
 modalCloseToken++;
 modal.classList.remove('is-open','is-closing','menu-modal');
 modal.classList.add('hide');
 modal.setAttribute('aria-hidden','true');
 modal.inert=true;
 restoreModalScroll();
 if(window.KotonohaAudio&&typeof window.KotonohaAudio.stop==='function')window.KotonohaAudio.stop();
}
function showModal(){
 const modal=$('modal'),content=$('modalContent');
 const hasVisibleContent=!!(content&&(content.textContent.trim()||content.querySelector('img,svg,button,input,select,textarea,video,audio,canvas,[role="img"]')));
 if(!modal||!hasVisibleContent){finalizeModalClose();return;}
 if(modalCloseTimer!==null){window.clearTimeout(modalCloseTimer);modalCloseTimer=null;}
 modalCloseToken++;
 modal.classList.remove('menu-modal','is-closing','hide');
 modal.classList.add('is-open');
 modal.inert=false;
 modal.setAttribute('aria-hidden','false');
 lockModalScroll();
}
function closeModal(){
 stopTeacherScript();
 const modal=$('modal');
 if(window.KotonohaAudio&&typeof window.KotonohaAudio.stop==='function')window.KotonohaAudio.stop();
 if(modal.classList.contains('hide')){finalizeModalClose();return;}
 if(modal.classList.contains('is-closing'))return;
 const token=++modalCloseToken;
 modal.classList.add('is-closing');
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){finalizeModalClose();return;}
 modalCloseTimer=window.setTimeout(()=>{
  if(token===modalCloseToken&&modal.classList.contains('is-closing'))finalizeModalClose();
 },180);
}
function markKnown(id){if(!state.known.includes(id))state.known.push(id);save();closeModal()}
let speakToken=0;function speakFallback(){if(window.KotonohaAudio)window.KotonohaAudio.stop();}
// iOS Safari may need a short hardware wake-up interval after the AudioContext resumes.
async function prepareFlashcardPlayback(){
 unlockFlashcardAudioFromGesture();
 const audioCtx=flashcardAudioContext;
 if(audioCtx&&audioCtx.state!=='running'){try{await audioCtx.resume();}catch(error){}await new Promise(resolve=>window.setTimeout(resolve,60));}
}
async function speakEntry(id,t,button){const word=Array.isArray(WORDS)?WORDS.find(item=>String(item.id)===String(id)):null;const text=word?.ttsText||word?.kana||t;if(!window.KotonohaAudio)return false;await prepareFlashcardPlayback();return window.KotonohaAudio.playEntry(String(id),null,button,String(text||''));}
async function speak(t,button){if(!window.KotonohaAudio)return false;await prepareFlashcardPlayback();return window.KotonohaAudio.playText(String(t),null,button);}
async function playVerbDictionaryAudio(text,button){if(!window.KotonohaAudio)return false;await prepareFlashcardPlayback();return window.KotonohaAudio.playDictionary(String(text),null,button);}



const LQ=(id,group,audio,kana,q,choices,a,zh,clue,why)=>({id,group,audio,kana,q,choices,a,zh,clue,why});
const LISTENING_QUESTIONS=[
LQ('l1','N5','私は毎日、日本語を勉強します。','わたしはまいにち、にほんごをべんきょうします。','この人は毎日何をしますか。',['日本語を勉強します','英語を勉強します','テレビを見ます','本を買います'],0,'我每天学习日语。','听清「毎日」之后的动作。','原文明确说每天学习日语。'),
LQ('l2','N5','今日は雨ですから、出かけません。','きょうはあめですから、でかけません。','どうして出かけませんか。',['忙しいから','雨だから','寒いから','病気だから'],1,'因为今天下雨，所以不出门。','「ですから」前面说明原因。','原因是下雨，「から」表示理由。'),
LQ('l3','N5','朝七時に起きて、朝ご飯を食べます。','あさしちじにおきて、あさごはんをたべます。','何時に起きますか。',['六時','七時','八時','九時'],1,'早上七点起床，然后吃早饭。','注意时间「七時に」。','起床时间是七点。'),
LQ('l4','N5','このりんごは大きくて、おいしいです。','このりんごはおおきくて、おいしいです。','りんごはどうですか。',['小さくて安い','大きくておいしい','高くてまずい','新しくてきれい'],1,'这个苹果又大又好吃。','听两个形容词。','「大きくて、おいしい」说明苹果的特点。'),
LQ('l5','N5','日曜日は働きません。家で本を読みます。','にちようびははたらきません。いえでほんをよみます。','日曜日に何をしますか。',['会社で働く','学校へ行く','家で本を読む','友達に会う'],2,'星期天不工作，在家读书。','注意「家で」后面的动作。','星期天在家读书。'),
LQ('l6','N5','日本の食べ物が好きです。特に、すしが好きです。','にほんのたべものがすきです。とくに、すしがすきです。','特に何が好きですか。',['ラーメン','すし','カレー','納豆'],1,'我喜欢日本食物，尤其喜欢寿司。','「特に」表示尤其。','尤其喜欢寿司。'),
LQ('l7','N5','このシャツは二千円です。カードで払います。','このしゃつはにせんえんです。かあどではらいます。','シャツはいくらですか。',['千円','千五百円','二千円','三千円'],2,'这件衬衫两千日元。我用卡付款。','价格是「二千円」。','衣服价格是两千日元。'),
LQ('l8','N5','電車は八時十五分に駅を出ます。','でんしゃははちじじゅうごふんにえきをでます。','電車は何時に出ますか。',['八時','八時十五分','八時半','九時'],1,'电车八点十五分从车站出发。','听清分钟数。','出发时间是八点十五分。'),
LQ('l9','N5','このりんごを三つください。','このりんごをみっつください。','りんごをいくつ買いますか。',['一つ','二つ','三つ','四つ'],2,'请给我三个苹果。','「三つ」是数量。','购买数量为三个。'),
LQ('l10','N5','駅まで歩いて十分ぐらいです。','えきまであるいてじゅっぷんぐらいです。','駅までどのくらいかかりますか。',['五分','十分ぐらい','十五分','三十分'],1,'走到车站大约需要十分钟。','「ぐらい」表示大约。','步行约十分钟。'),
LQ('l11','N4','窓を開けてもいいですか。少し暑いです。','まどをあけてもいいですか。すこしあついです。','何をしたいですか。',['窓を閉めたい','窓を開けたい','電気を消したい','外へ行きたい'],1,'可以打开窗户吗？有点热。','「てもいいですか」请求许可。','说话人想开窗。'),
LQ('l12','N4','電車が遅れたので、会議に間に合いませんでした。','でんしゃがおくれたので、かいぎにまにあいませんでした。','会議に間に合わなかった理由は何ですか。',['寝坊','電車の遅れ','道に迷った','病院へ行った'],1,'因为电车晚点，所以没赶上会议。','「ので」前面是原因。','原因是电车晚点。'),
LQ('l13','N4','週末は家で休もうと思っています。','しゅうまつはいえでやすもうとおもっています。','週末は何をするつもりですか。',['旅行する','仕事をする','家で休む','買い物する'],2,'我打算周末在家休息。','「ようと思っています」表示打算。','周末计划在家休息。'),
LQ('l14','N4','荷物を持ちましょうか。','にもつをもちましょうか。','何を申し出ていますか。',['荷物を運ぶ','荷物を買う','荷物を送る','荷物を捨てる'],0,'我来帮你拿行李吧？','「ましょうか」提出帮助。','说话人主动提出拿行李。'),
LQ('l15','N4','ここで写真を撮ってはいけません。','ここでしゃしんをとってはいけません。','何をしてはいけませんか。',['食べる','写真を撮る','話す','座る'],1,'这里禁止拍照。','「てはいけません」表示禁止。','禁止拍照。'),
LQ('l16','N4','雨が降りそうなので、傘を持って行きます。','あめがふりそうなので、かさをもっていきます。','どうして傘を持って行きますか。',['雨が降りそう','日差しが強い','寒い','風がない'],0,'看起来要下雨了，所以我带伞去。','「そう」表示样态推测。','因为看起来要下雨。'),
LQ('l17','N4','この薬を飲んだほうがいいですよ。','このくすりをのんだほうがいいですよ。','何を勧めていますか。',['薬を飲む','薬を買わない','病院へ行かない','水を飲まない'],0,'最好吃这种药哦。','「たほうがいい」提出建议。','建议服药。'),
LQ('l18','N4','駅に着いたら、電話してください。','えきについたら、でんわしてください。','駅に着いた後、何をしますか。',['メール','電話','買い物','帰宅'],1,'到了车站之后，请打电话。','「たら」表示条件或先后。','到站后打电话。'),
LQ('l19','N4','日本へ来てから、三か月になります。','にほんへきてから、さんかげつになります。','日本へ来てどのくらいですか。',['一か月','二か月','三か月','半年'],2,'来日本已经三个月了。','听清「三か月」。','来日本三个月。'),
LQ('l20','N4','明日は早いので、今夜は早く寝るつもりです。','あしたははやいので、こんやははやくねるつもりです。','今夜どうするつもりですか。',['遅くまで起きる','早く寝る','友達に会う','映画を見る'],1,'明天要早起，所以今晚打算早点睡。','「つもりです」表示计划。','今晚计划早睡。'),
LQ('l21','N4','もう一度説明していただけませんか。','もういちどせつめいしていただけませんか。','何を頼んでいますか。',['再说明一次','资料を捨てる','会议を开始する','回家'],0,'能请您再说明一次吗？','「ていただけませんか」礼貌请求。','请求对方再次说明。'),
LQ('l22','N4','バスより電車のほうが早いと思います。','ばすよりでんしゃのほうがはやいとおもいます。','どちらが早いと思っていますか。',['バス','電車','タクシー','自転車'],1,'我觉得电车比公交车快。','「AよりBのほうが」表示B更……。','说话人认为电车更快。'),
LQ('l23','食品製造','作業場に入る前に、石けんで手を洗い、消毒してください。','さぎょうばにはいるまえに、せっけんでてをあらい、しょうどくしてください。','入る前に何をしますか。',['手を洗って消毒','帽子を外す','原料を運ぶ','機械を動かす'],0,'进入作业区前，请用肥皂洗手并消毒。','注意「入る前に」和两个卫生动作。','进入车间前先洗手，再消毒。'),
LQ('l24','食品製造','冷蔵庫の温度を確認して、記録表に書いてください。','れいぞうこのおんどをかくにんして、きろくひょうにかいてください。','温度を確認した後、何をしますか。',['記録表に書く','電源を切る','出荷する','床を洗う'],0,'请确认冷藏库温度并填写记录表。','「確認して」连接后续指令。','确认后填写记录表。'),
LQ('l25','食品製造','賞味期限が昨日までの商品は、出荷しないでください。','しょうみきげんがきのうまでのしょうひんは、しゅっかしないでください。','どの商品を出荷してはいけませんか。',['期限が来月の商品','期限が昨日までの商品','今日作った商品','確認済みの商品'],1,'保质期截至昨天的商品不要出货。','「昨日まで」是期限线索。','过期商品不得出货。'),
LQ('l26','食品製造','手袋が破れた場合は、作業を止めて新しい手袋に交換してください。','てぶくろがやぶれたばあいは、さぎょうをとめてあたらしいてぶくろにこうかんしてください。','手袋が破れたら、どうしますか。',['そのまま続ける','止めて交換する','洗わず続ける','出荷する'],1,'手套破损时停止作业并更换新手套。','「場合は」引出对应处理。','必须停止作业并更换手套。'),
LQ('l27','食品製造','班長から今日の作業内容と注意点を確認してください。','はんちょうからきょうのさぎょうないようとちゅういてんをかくにんしてください。','誰に確認しますか。',['お客様','班長','運転手','店員'],1,'请向班长确认今天的工作内容和注意事项。','「班長から」表示信息来源。','向班长确认。'),
LQ('l28','食品製造','加熱後の食品の中心温度を測り、基準値と比べてください。','かねつごのしょくひんのちゅうしんおんどをはかり、きじゅんちとくらべてください。','何を基準値と比べますか。',['室温','食品の中心温度','外箱の重さ','作業時間'],1,'测量加热后食品中心温度，并与标准值比较。','「中心温度を測り」是比较对象。','测量食品中心温度并核对标准。'),
LQ('l29','食品製造','原材料のロット番号を確認してから、記録してください。','げんざいりょうのろっとばんごうをかくにんしてから、きろくしてください。','記録する前に何をしますか。',['ロット番号を確認','商品を洗う','機械を修理','休憩する'],0,'先确认原材料批次编号，再记录。','「てから」表示先后顺序。','记录前先核对批次编号。'),
LQ('l30','食品製造','機械から異音がしたら、すぐに停止して責任者に報告してください。','きかいからいおんがしたら、すぐにていししてせきにんしゃにほうこくしてください。','異音がしたとき最初に何をしますか。',['作業を続ける','機械を停止する','音を無視する','包装する'],1,'机器发出异响时，立即停机并向负责人报告。','「すぐに停止して」是第一步。','先停止机器，再向负责人报告。')
];
let listenIndex=0,listenScore=0,listenAnswered=false,listenActive=false,listenRate=1,listenShuffle=false,listenOrder=LISTENING_QUESTIONS.map((_,index)=>index);
function getListeningQuestion(){return LISTENING_QUESTIONS[listenOrder[listenIndex]??listenIndex];}
function resetListeningOrder(){listenOrder=LISTENING_QUESTIONS.map((_,index)=>index);if(listenShuffle){for(let i=listenOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[listenOrder[i],listenOrder[j]]=[listenOrder[j],listenOrder[i]];}}}
function toggleListeningShuffle(){listenShuffle=!listenShuffle;resetListeningOrder();if(window.KotonohaAudio)window.KotonohaAudio.stop();try{if('speechSynthesis'in window)window.speechSynthesis.cancel();}catch(error){}listenIndex=0;listenScore=0;listenAnswered=false;const button=$('listenShuffleToggle');if(button){button.textContent=listenShuffle?'恢复顺序':'随机打乱';button.setAttribute('aria-pressed',String(listenShuffle));button.classList.toggle('is-active',listenShuffle);}if(listenActive){storeActivePractice({module:'basicListening',index:listenOrder[0]??0,score:0,answered:false,selected:null});renderListeningQuestion();}else renderListeningHome();}
function setListeningRate(rate){listenRate=rate===0.8?0.8:1;if(window.KotonohaAudio)window.KotonohaAudio.setRate(listenRate);document.querySelectorAll('[data-listen-rate]').forEach(b=>{const on=Number(b.dataset.listenRate)===listenRate;b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on);});}


// accent is the Tokyo pitch-accent nucleus for accentWord; cross-checked against Kanjium-derived dictionary entries.
const SHADOW_LINES=[
{jp:"おはようございます。",kana:"おはようございます。",group:"基础问候",zh:"早上好。",tokens:[{"text":"おはよう","ruby":"","role":"predicate","label":"寒暄语"},{"text":"ございます","ruby":"","role":"ending","label":"礼貌表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"こんにちは。",kana:"こんにちは。",group:"基础问候",zh:"你好／下午好。",tokens:[{"text":"こんにちは","ruby":"","role":"content","label":"寒暄语"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"こんばんは。",kana:"こんばんは。",group:"基础问候",zh:"晚上好。",tokens:[{"text":"こんばんは","ruby":"","role":"content","label":"寒暄语"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"ありがとうございます。",kana:"ありがとうございます。",group:"基础问候",zh:"非常感谢。",tokens:[{"text":"ありがとう","ruby":"","role":"predicate","label":"寒暄语"},{"text":"ございます","ruby":"","role":"ending","label":"礼貌表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"すみません。",kana:"すみません。",group:"基础问候",zh:"不好意思／对不起。",tokens:[{"text":"すみません","ruby":"","role":"predicate","label":"寒暄语"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"お願いします。",kana:"おねがいします。",group:"基础问候",zh:"拜托了。",tokens:[{"text":"お願いします","ruby":"ねが","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"お元気ですか。",kana:"おげんきですか。",group:"基础问候",zh:"你好吗？",tokens:[{"text":"お元気","ruby":"おげんき","role":"predicate","label":"な形容词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"はい、元気です。",kana:"はい、げんきです。",group:"基础问候",zh:"是的，我很好。",tokens:[{"text":"はい","ruby":"","role":"content","label":"寒暄语"},{"text":"、","ruby":"","role":"ending","label":"标点"},{"text":"元気","ruby":"げんき","role":"predicate","label":"な形容词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"また明日。",kana:"またあした。",group:"基础问候",zh:"明天见。",tokens:[{"text":"また","ruby":"","role":"predicate","label":"副词短语"},{"text":"明日","ruby":"あした","role":"content","label":"时间·明天"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"お先に失礼します。",kana:"おさきにしつれいします。",group:"基础问候",zh:"我先告辞了。",tokens:[{"text":"お先に","ruby":"さき","role":"content","label":"固定搭配"},{"text":"失礼し","ruby":"しつれいし","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"私は中国人です。",kana:"わたしはちゅうごくじんです。",group:"日常交流",zh:"我是中国人。",tokens:[{"text":"私","ruby":"わたし","role":"subject","label":"主语·我"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"中国人","ruby":"ちゅうごくじん","role":"predicate","label":"名词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"これは何ですか。",kana:"これはなんですか。",group:"日常交流",zh:"这是什么？",tokens:[{"text":"これ","ruby":"","role":"subject","label":"主语·这个"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"何","ruby":"なん","role":"predicate","label":"疑问词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"水をください。",kana:"みずをください。",group:"日常交流",zh:"请给我水。",tokens:[{"text":"水","ruby":"みず","role":"content","label":"宾语"},{"text":"を","ruby":"","role":"particle","label":"助词"},{"text":"ください","ruby":"","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"もう一度お願いします。",kana:"もういちどおねがいします。",group:"日常交流",zh:"请再说一遍。",tokens:[{"text":"もう一度","ruby":"いちど","role":"content","label":"副词短语"},{"text":"お願いします","ruby":"ねが","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"ゆっくり話してください。",kana:"ゆっくりはなしてください。",group:"日常交流",zh:"请说慢一点。",tokens:[{"text":"ゆっくり","ruby":"","role":"content","label":"程度·慢慢"},{"text":"話してください","ruby":"はなしてください","role":"content","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"日本語が少し分かります。",kana:"にほんごがすこしわかります。",group:"日常交流",zh:"我懂一点日语。",tokens:[{"text":"日本語","ruby":"にほんご","role":"subject","label":"名词·主语"},{"text":"が","ruby":"","role":"particle","label":"助词"},{"text":"少し","ruby":"すこ","role":"content","label":"程度·一点"},{"text":"分かり","ruby":"わかり","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"今日は忙しいです。",kana:"きょうはいそがしいです。",group:"日常交流",zh:"今天很忙。",tokens:[{"text":"今日","ruby":"きょう","role":"subject","label":"名词·主语"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"忙しい","ruby":"いそが","role":"predicate","label":"い形容词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"今、時間がありますか。",kana:"いま、じかんがありますか。",group:"日常交流",zh:"现在有时间吗？",tokens:[{"text":"今","ruby":"いま","role":"content","label":"时间·现在"},{"text":"、","ruby":"","role":"ending","label":"标点"},{"text":"時間","ruby":"じかん","role":"subject","label":"名词·主语"},{"text":"が","ruby":"","role":"particle","label":"助词"},{"text":"ありま","ruby":"","role":"content","label":"动词"},{"text":"すか","ruby":"","role":"content","label":"名词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"大丈夫です。",kana:"だいじょうぶです。",group:"日常交流",zh:"没关系／没问题。",tokens:[{"text":"大丈夫","ruby":"だいじょうぶ","role":"predicate","label":"な形容词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"ちょっと待ってください。",kana:"ちょっとまってください。",group:"日常交流",zh:"请稍等一下。",tokens:[{"text":"ちょっと","ruby":"","role":"content","label":"程度·稍微"},{"text":"待ってください","ruby":"まってください","role":"content","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"これはいくらですか。",kana:"これはいくらですか。",group:"购物与点餐",zh:"这个多少钱？",tokens:[{"text":"これ","ruby":"","role":"subject","label":"主语·这个"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"いくら","ruby":"","role":"predicate","label":"疑问词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"これをください。",kana:"これをください。",group:"购物与点餐",zh:"请给我这个。",tokens:[{"text":"これ","ruby":"","role":"subject","label":"主语·这个"},{"text":"を","ruby":"","role":"particle","label":"助词"},{"text":"ください","ruby":"","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"カードで払えますか。",kana:"かあどではらえますか。",group:"购物与点餐",zh:"可以刷卡吗？",tokens:[{"text":"カード","ruby":"","role":"content","label":"外来语名词"},{"text":"で","ruby":"","role":"particle","label":"助词"},{"text":"払え","ruby":"はらえ","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"袋をお願いします。",kana:"ふくろをおねがいします。",group:"购物与点餐",zh:"请给我一个袋子。",tokens:[{"text":"袋","ruby":"ふくろ","role":"content","label":"宾语"},{"text":"を","ruby":"","role":"particle","label":"助词"},{"text":"お願いします","ruby":"ねが","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"メニューを見せてください。",kana:"めにゅうをみせてください。",group:"购物与点餐",zh:"请给我看菜单。",tokens:[{"text":"メニュー","ruby":"","role":"content","label":"宾语"},{"text":"を","ruby":"","role":"particle","label":"助词"},{"text":"見せてください","ruby":"みせてください","role":"content","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"おすすめは何ですか。",kana:"おすすめはなんですか。",group:"购物与点餐",zh:"有什么推荐？",tokens:[{"text":"おすすめ","ruby":"","role":"subject","label":"名词·主语"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"何","ruby":"なん","role":"predicate","label":"疑问词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"水を一つお願いします。",kana:"みずをひとつおねがいします。",group:"购物与点餐",zh:"请来一杯水。",tokens:[{"text":"水","ruby":"みず","role":"content","label":"宾语"},{"text":"を","ruby":"","role":"particle","label":"助词"},{"text":"一つ","ruby":"ひと","role":"predicate","label":"副词短语"},{"text":"お願いします","ruby":"ねが","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"これは辛いですか。",kana:"これはからいですか。",group:"购物与点餐",zh:"这个辣吗？",tokens:[{"text":"これ","ruby":"","role":"subject","label":"主语·这个"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"辛い","ruby":"から","role":"predicate","label":"い形容词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"ここで食べます。",kana:"ここでたべます。",group:"购物与点餐",zh:"我在这里吃。",tokens:[{"text":"ここ","ruby":"","role":"content","label":"地点名词"},{"text":"で","ruby":"","role":"particle","label":"助词"},{"text":"食べ","ruby":"たべ","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"お会計をお願いします。",kana:"おかいけいをおねがいします。",group:"购物与点餐",zh:"麻烦结账。",tokens:[{"text":"お会計","ruby":"おかいけい","role":"content","label":"宾语"},{"text":"を","ruby":"","role":"particle","label":"助词"},{"text":"お願いします","ruby":"ねが","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"駅はどこですか。",kana:"えきはどこですか。",group:"问路与交通",zh:"车站在哪里？",tokens:[{"text":"駅","ruby":"えき","role":"subject","label":"名词·主语"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"どこ","ruby":"","role":"predicate","label":"疑问词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"ここへ行きたいです。",kana:"ここへいきたいです。",group:"问路与交通",zh:"我想去这里。",tokens:[{"text":"ここ","ruby":"","role":"content","label":"地点名词"},{"text":"へ","ruby":"","role":"particle","label":"助词"},{"text":"行きたい","ruby":"いたい","role":"content","label":"动词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"この電車は東京へ行きますか。",kana:"このでんしゃはとうきょうへいきますか。",group:"问路与交通",zh:"这趟电车去东京吗？",tokens:[{"text":"この","ruby":"","role":"subject","label":"主语·这个"},{"text":"電車","ruby":"でんしゃ","role":"subject","label":"名词·主语"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"東京","ruby":"とうきょう","role":"content","label":"地点名词"},{"text":"へ","ruby":"","role":"particle","label":"助词"},{"text":"行き","ruby":"い","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"次の駅で降ります。",kana:"つぎのえきでおります。",group:"问路与交通",zh:"我在下一站下车。",tokens:[{"text":"次","ruby":"つぎ","role":"content","label":"时间·下一个"},{"text":"の","ruby":"","role":"particle","label":"助词"},{"text":"駅","ruby":"えき","role":"content","label":"地点名词"},{"text":"で","ruby":"","role":"particle","label":"助词"},{"text":"降り","ruby":"お","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"切符はどこで買いますか。",kana:"きっぷはどこでかいますか。",group:"问路与交通",zh:"车票在哪里买？",tokens:[{"text":"切符","ruby":"きっぷ","role":"subject","label":"名词·主语"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"どこ","ruby":"","role":"content","label":"名词"},{"text":"で","ruby":"","role":"particle","label":"助词"},{"text":"買い","ruby":"か","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"何時に始まりますか。",kana:"なんじにはじまりますか。",group:"问路与交通",zh:"几点开始？",tokens:[{"text":"何時","ruby":"なんじ","role":"content","label":"时间·几点"},{"text":"に","ruby":"","role":"particle","label":"助词"},{"text":"始まり","ruby":"はじ","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"今、何時ですか。",kana:"いま、なんじですか。",group:"问路与交通",zh:"现在几点？",tokens:[{"text":"今","ruby":"いま","role":"content","label":"时间·现在"},{"text":"、","ruby":"","role":"ending","label":"标点"},{"text":"何時","ruby":"なんじ","role":"content","label":"时间·几点"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"何分かかりますか。",kana:"なんぷんかかりますか。",group:"问路与交通",zh:"需要几分钟？",tokens:[{"text":"何分かかり","ruby":"なんぷんかかり","role":"content","label":"时间·几分钟"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"右に曲がってください。",kana:"みぎにまがってください。",group:"问路与交通",zh:"请向右转。",tokens:[{"text":"右","ruby":"みぎ","role":"content","label":"副词短语"},{"text":"に","ruby":"","role":"particle","label":"助词"},{"text":"曲","ruby":"ま","role":"subject","label":"名词·主语"},{"text":"が","ruby":"","role":"particle","label":"助词"},{"text":"って","ruby":"","role":"predicate","label":"名词"},{"text":"ください","ruby":"","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"まっすぐ行ってください。",kana:"まっすぐいってください。",group:"问路与交通",zh:"请一直往前走。",tokens:[{"text":"まっすぐ","ruby":"","role":"predicate","label":"副词短语"},{"text":"行ってください","ruby":"いってください","role":"content","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"助けてください。",kana:"たすけてください。",group:"求助与确认",zh:"请帮帮我。",tokens:[{"text":"助けてください","ruby":"たすてください","role":"content","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"道が分かりません。",kana:"みちがわかりません。",group:"求助与确认",zh:"我不认识路。",tokens:[{"text":"道","ruby":"みち","role":"subject","label":"名词·主语"},{"text":"が","ruby":"","role":"particle","label":"助词"},{"text":"分かり","ruby":"わかり","role":"content","label":"动词"},{"text":"ません","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"日本語で何と言いますか。",kana:"にほんごでなんといいますか。",group:"求助与确认",zh:"用日语怎么说？",tokens:[{"text":"日本語","ruby":"にほんご","role":"content","label":"名词"},{"text":"で","ruby":"","role":"particle","label":"助词"},{"text":"何と","ruby":"なん","role":"content","label":"名词"},{"text":"言い","ruby":"いい","role":"content","label":"动词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"もう分かりました。",kana:"もうわかりました。",group:"求助与确认",zh:"我已经明白了。",tokens:[{"text":"もう","ruby":"","role":"content","label":"程度·已经"},{"text":"分かり","ruby":"わかり","role":"content","label":"动词"},{"text":"ました","ruby":"","role":"ending","label":"过去礼貌"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"まだ分かりません。",kana:"まだわかりません。",group:"求助与确认",zh:"我还不明白。",tokens:[{"text":"まだ","ruby":"","role":"content","label":"程度·还"},{"text":"分かり","ruby":"わかり","role":"content","label":"动词"},{"text":"ません","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"これは合っていますか。",kana:"これはあっていますか。",group:"求助与确认",zh:"这个是正确的吗？",tokens:[{"text":"これ","ruby":"","role":"subject","label":"主语·这个"},{"text":"は","ruby":"","role":"particle","label":"助词"},{"text":"合ってい","ruby":"あってい","role":"content","label":"形容词"},{"text":"ます","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"か","ruby":"","role":"ending","label":"疑问助词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"もう一度確認してください。",kana:"もういちどかくにんしてください。",group:"求助与确认",zh:"请再确认一次。",tokens:[{"text":"もう一度","ruby":"いちどかくにん","role":"content","label":"副词短语"},{"text":"確認してください","ruby":"かくにんしてください","role":"content","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"気分が悪いです。",kana:"きぶんがわるいです。",group:"求助与确认",zh:"我身体不舒服。",tokens:[{"text":"気分","ruby":"きぶん","role":"subject","label":"名词·主语"},{"text":"が","ruby":"","role":"particle","label":"助词"},{"text":"悪い","ruby":"わる","role":"predicate","label":"い形容词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"病院へ行きたいです。",kana:"びょういんへいきたいです。",group:"求助与确认",zh:"我想去医院。",tokens:[{"text":"病院","ruby":"びょういん","role":"content","label":"地点名词"},{"text":"へ","ruby":"","role":"particle","label":"助词"},{"text":"行きたい","ruby":"いたい","role":"content","label":"动词"},{"text":"です","ruby":"","role":"ending","label":"礼貌助动词"},{"text":"。","ruby":"","role":"ending","label":"标点"}]},
{jp:"ゆっくりお願いします。",kana:"ゆっくりおねがいします。",group:"求助与确认",zh:"请慢一点。",tokens:[{"text":"ゆっくり","ruby":"","role":"content","label":"程度·慢慢"},{"text":"お願いします","ruby":"ねが","role":"predicate","label":"请求表达"},{"text":"。","ruby":"","role":"ending","label":"标点"}]}
];
window.KOTONOHA_SHADOW_LINES=SHADOW_LINES;
let shadowIndex=0,shadowGroupIndex=0,shadowMode='sentence',shadowOrderMode='sequential',shadowOrder=[],shadowRecorder=null,shadowChunks=[],shadowBlob=null,shadowUrl=null,shadowStream=null,shadowRecognition=null,shadowSessionToken=0,shadowPlayback=null,shadowSpeechPassed=false,shadowLatestTranscript='',shadowLastEncouragement='',shadowStopPending=false;
function syncShadowRecordingControls(){
 const recording=Boolean(shadowRecorder&&shadowRecorder.state!=='inactive');
 $('recordStart').disabled=recording;
 $('recordStop').disabled=!recording;
 if(!recording&&$('recordStatus').textContent.startsWith('正在录音'))$('recordStatus').textContent='录音状态已中断。请确认麦克风已释放后重新开始。';
}
const SHADOW_GROUPS=['基础问候','日常交流','购物与点餐','问路与交通','求助与确认'];

const PITCH_ACCENT_GROUPS=[
 {name:'特殊音拍防吞拍',items:[
  {title:'おばさん vs おばあさん',variants:[
   {jp:'おばさん',kana:'おばさん',zh:'阿姨 · ⓪型（4拍）',mora:['お','ば','さ','ん'],levels:[0,1,1,1],special:[3],advice:'短音「ば」后直接进入「さ」；长短一变，意思也变。'},
   {jp:'おばあさん',kana:'おばあさん',zh:'奶奶 · ②型（5拍）',mora:['お','ば','あ','さ','ん'],levels:[0,1,0,0,0],special:[2,4],advice:'「あ」必须占满一拍，不能把「ばあ」挤成一拍。'}
  ]},
  {title:'きて vs きって',variants:[
   {jp:'きて',kana:'きて',zh:'来 · ①型（2拍）',mora:['き','て'],levels:[1,0],special:[],advice:'「きて」只有两拍，直接从「き」过渡到「て」。'},
   {jp:'きって',kana:'きって',zh:'邮票 · ⓪型（3拍）',mora:['き','っ','て'],levels:[0,1,1],special:[1],advice:'促音「っ」不是停顿装饰，而是必须占满的一拍。'}
  ]},
  {title:'ざっし［が］',variants:[{jp:'ざっしが',kana:'ざっしが',zh:'杂志 · ①型（3拍＋助词）',mora:['ざ','っ','し','が'],levels:[1,0,0,0],special:[1],particles:[3],advice:'促音「っ」要留足一拍；助词「が」跟在低音段。'}]},
  {title:'にほんご［が］',variants:[{jp:'にほんごが',kana:'にほんごが',zh:'日语 · ⓪型（4拍＋助词）',mora:['に','ほ','ん','ご','が'],levels:[0,1,1,1,1],special:[2],particles:[4],advice:'拨音「ん」独立占一拍，不要把「ほん」压缩成一拍。'}
  ]}
 ]},
 {name:'高低音调对比',items:[
  {title:'あめ［が］（雨）',variants:[{jp:'あめが',kana:'あめが',zh:'雨 · ①型',mora:['あ','め','が'],levels:[1,0,0],particles:[2],advice:'「あ」高起，「め」下降；助词「が」继续保持低音。'}]},
  {title:'あめ［が］（飴）',variants:[{jp:'あめが',kana:'あめが',zh:'糖果 · ⓪型',mora:['あ','め','が'],levels:[0,1,1],particles:[2],advice:'⓪型先低后高，后面的助词「が」也保持高音。'}]},
  {title:'はな［が］（花）',variants:[{jp:'はなが',kana:'はなが',zh:'花 · ②型',mora:['は','な','が'],levels:[0,1,0],particles:[2],advice:'「は」低、「な」高，第二拍后下楼，助词「が」回到低音。'}]},
  {title:'はな［が］（鼻）',variants:[{jp:'はなが',kana:'はなが',zh:'鼻子 · ⓪型',mora:['は','な','が'],levels:[0,1,1],particles:[2],advice:'⓪型从低音起步，后面一路保持高音，助词不下降。'}]}
 ]},
 {name:'短句防唱高下楼梯',items:[
  {title:'日本語が｜少し｜分かります',variants:[{jp:'日本語が少し分かります',kana:'にほんごがすこしわかります',zh:'我懂一点日语。',mora:['に','ほ','ん','ご','が','す','こ','し','わ','か','り','ま','す'],levels:[0,1,1,1,0,0,1,1,0,0.75,0.75,0.75,0.75],particles:[4],breaks:[4,7],advice:'低起调不要抢高；助词「が」处轻轻归零换气，后半段高音略矮半格。'}]},
  {title:'昨日｜友達と｜映画を見ました',variants:[{jp:'昨日、友達と映画を見ました',kana:'きのうともだちとえいがをみました',zh:'昨天和朋友看了电影。',mora:['き','の','う','と','も','だ','ち','と','え','い','が','を','み','ま','し','た'],levels:[0,1,1,0,1,1,1,0,0,1,1,0,0,1,1,0],particles:[7,11],special:[2,9],breaks:[2,7,11],advice:'每个词组先稳住节奏；词组边界轻微收束，不要把整句唱成一条高音。'}]},
  {title:'朝起きて｜顔を洗って｜ご飯を食べます',variants:[{jp:'朝起きて、顔を洗って、ご飯を食べます',kana:'あさおきてかおをあらってごはんをたべます',zh:'早上起床、洗脸，然后吃饭。',mora:['あ','さ','お','き','て','か','お','を','あ','ら','っ','て','ご','は','ん','を','た','べ','ま','す'],levels:[0,1,0,1,1,0,1,0,0,1,1,1,0,1,1,0,0,1,1,0],particles:[7,15],special:[10,14],breaks:[4,7,11,15],advice:'「っ」「ん」各占一拍；动作之间自然下楼，别把每个词都顶到同一高度。'}]},
  {title:'駅まで｜歩いて｜十分くらいです',variants:[{jp:'駅まで歩いて、十分くらいです',kana:'えきまであるいてじゅっぷんくらいです',zh:'走到车站大约十分钟。',mora:['え','き','ま','で','あ','る','い','て','じゅ','っ','ぷ','ん','く','ら','い','で','す'],levels:[0,1,1,0,0,1,1,0,0,1,1,1,0,1,1,0,0],particles:[3],special:[9,11],breaks:[3,7,11],advice:'「まで」后先收低，再带出「歩いて」；「っ」「ん」都要完整计拍。'}]}
 ]}
];
let pitchAccentMode=false,pitchAccentGroup=0,pitchAccentIndex=0,pitchAccentVariant=0,pitchAccentTimer=null,pitchAccentTimerToken=0,pitchAccentMoraIndex=-1;
function currentPitchAccentItem(){return PITCH_ACCENT_GROUPS[pitchAccentGroup]?.items[pitchAccentIndex]||PITCH_ACCENT_GROUPS[0].items[0];}
function currentPitchAccentVariant(){const item=currentPitchAccentItem();return item.variants[Math.min(pitchAccentVariant,item.variants.length-1)]||item.variants[0];}
function clearPitchAccentTimer(){pitchAccentTimerToken++;if(pitchAccentTimer!==null){clearTimeout(pitchAccentTimer);pitchAccentTimer=null;}pitchAccentMoraIndex=-1;document.querySelectorAll('#pitchAccentVisual .mora-block').forEach(node=>node.classList.remove('is-active'));}
function currentShadowLine(){if(pitchAccentMode)return currentPitchAccentVariant();return SHADOW_LINES[shadowOrder[shadowIndex]??shadowGroupIndex*10+shadowIndex];}
function pitchAccentSetMode(enabled){if(pitchAccentMode===enabled)return;forceStopShadowRecording();if(!prepareShadowSentenceChange())return;pitchAccentMode=enabled;clearPitchAccentTimer();if(window.KotonohaAudio)window.KotonohaAudio.setRate(1);const sentence=document.querySelector('.shadowing-sentence-card'),controls=document.querySelector('.shadowing-controls'),panel=$('pitchAccentPanel');if(sentence)sentence.hidden=enabled;if(controls)controls.hidden=enabled;if(panel)panel.hidden=!enabled;document.querySelectorAll('[data-practice-mode]').forEach(button=>{const active=button.dataset.practiceMode===(enabled?'pitch':'shadow');button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});const recordHint=document.querySelector('#shadowing .shadowing-record-card > p.sub');if(recordHint)recordHint.textContent=enabled?'点击开始录音并朗读当前训练词条，停止后系统自动识别并核对。':'点击开始录音并朗读当前短句，停止后系统自动比对识别结果。';if(enabled)renderPitchAccent();else updateShadowSentence();}
function renderPitchAccent(){
 const groupRoot=$('pitchAccentGroupTabs'),itemRoot=$('pitchAccentItemTabs'),variantRoot=$('pitchAccentVariantTabs');if(!groupRoot||!itemRoot)return;
 groupRoot.replaceChildren();PITCH_ACCENT_GROUPS.forEach((group,index)=>{const b=document.createElement('button');b.type='button';b.className='secondary pitch-chip'+(index===pitchAccentGroup?' is-active':'');b.textContent=group.name;b.setAttribute('aria-pressed',String(index===pitchAccentGroup));b.onclick=()=>selectPitchAccentGroup(index);groupRoot.append(b);});
 const items=PITCH_ACCENT_GROUPS[pitchAccentGroup].items;itemRoot.replaceChildren();items.forEach((item,index)=>{const b=document.createElement('button');b.type='button';b.className='secondary pitch-chip'+(index===pitchAccentIndex?' is-active':'');b.textContent=item.title;b.setAttribute('aria-pressed',String(index===pitchAccentIndex));b.onclick=()=>selectPitchAccentItem(index);itemRoot.append(b);});
 const item=currentPitchAccentItem();variantRoot.replaceChildren();if(item.variants.length>1)item.variants.forEach((variant,index)=>{const b=document.createElement('button');b.type='button';b.className='secondary pitch-variant'+(index===pitchAccentVariant?' is-active':'');b.textContent=variant.zh.split(' · ')[0];b.setAttribute('aria-pressed',String(index===pitchAccentVariant));b.onclick=()=>selectPitchAccentVariant(index);variantRoot.append(b);});
 const v=currentPitchAccentVariant();$('pitchAccentTitle').textContent=v.jp;$('pitchAccentMeaning').textContent=v.zh;$('pitchAccentAdvice').textContent=v.advice;$('pitchAccentAccentType').textContent=v.zh.match(/[⓪①②③④⑤⑥⑦⑧⑨]/)?.[0]||'音调走势';
 const visual=$('pitchAccentVisual');visual.replaceChildren();const width=Math.max(220,v.mora.length*48+20),height=86,points=[];
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('role','img');svg.setAttribute('aria-label','日语音调高低折线图');
 v.mora.forEach((mora,index)=>{const x=25+index*48,y= v.levels[index]>=0.9?15:v.levels[index]>=0.5?25:39;points.push(x+','+y);});
 const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');line.setAttribute('points',points.join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#426b4c');line.setAttribute('stroke-width','3');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');svg.append(line);
 v.mora.forEach((mora,index)=>{const x=25+index*48,y=v.levels[index]>=0.9?15:v.levels[index]>=0.5?25:39;const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r','5');circle.setAttribute('fill','#426b4c');svg.append(circle);});
 visual.append(svg);const blocks=document.createElement('div');blocks.className='mora-blocks';v.mora.forEach((mora,index)=>{const block=document.createElement('div');block.className='mora-block'+((v.special||[]).includes(index)?' is-special':'')+((v.particles||[]).includes(index)?' is-particle':'');block.dataset.moraIndex=String(index);const level=document.createElement('small');level.textContent=v.levels[index]>=0.9?'高':v.levels[index]>=0.5?'中':'低';const glyph=document.createElement('b');glyph.textContent=mora;block.append(level,glyph);blocks.append(block);if((v.breaks||[]).includes(index)){const marker=document.createElement('span');marker.className='mora-break';marker.textContent='｜';blocks.append(marker);}});visual.append(blocks);
 $('pitchAccentMeta').textContent='共 '+v.mora.length+' 拍 · '+(v.special||[]).length+' 个特殊音拍'+((v.particles||[]).length?' · 灰色为助词':'');
}
function selectPitchAccentGroup(index){if(index===pitchAccentGroup)return;forceStopShadowRecording();if(!prepareShadowSentenceChange())return;pitchAccentGroup=index;pitchAccentIndex=0;pitchAccentVariant=0;renderPitchAccent();}
function selectPitchAccentItem(index){if(index===pitchAccentIndex)return;forceStopShadowRecording();if(!prepareShadowSentenceChange())return;pitchAccentIndex=index;pitchAccentVariant=0;renderPitchAccent();}
function selectPitchAccentVariant(index){if(index===pitchAccentVariant)return;forceStopShadowRecording();if(!prepareShadowSentenceChange())return;pitchAccentVariant=index;renderPitchAccent();}
function playPitchAccentDemo(rate){if(!pitchAccentMode)return;if(shadowInteractionState==='playing'||shadowInteractionState==='playing-starting'){resetShadowStandardPlayback(true);syncShadowInteractionButtons();return;}const v=currentPitchAccentVariant();if(window.KotonohaAudio)window.KotonohaAudio.setRate(rate);const button=document.getElementById(rate===0.75?'pitchAccentPlaySlow':'pitchAccentPlayNormal');if(button)button.dataset.idleLabel=rate===0.75?'0.75x 慢速拆拍':'1.0x 逐拍演示';playShadowStandard(button);startPitchAccentHighlight(v,rate);}
function startPitchAccentHighlight(variant,rate){clearPitchAccentTimer();const token=pitchAccentTimerToken,step=Math.max(120,Math.round(235/rate));let index=0;const tick=()=>{if(token!==pitchAccentTimerToken||!pitchAccentMode)return;document.querySelectorAll('#pitchAccentVisual .mora-block').forEach((node,i)=>node.classList.toggle('is-active',i===index));pitchAccentMoraIndex=index;index++;if(index<variant.mora.length)pitchAccentTimer=window.setTimeout(tick,step);else pitchAccentTimer=null;};tick();}

function resetShadowRecognition(){const recognition=shadowRecognition;shadowRecognition=null;shadowSpeechPassed=false;if(recognition)Promise.resolve().then(()=>{try{recognition.abort();}catch(e){}});}
function resetShadowOrder(){const first=shadowGroupIndex*10;shadowOrder=Array.from({length:10},(_,i)=>first+i);if(shadowOrderMode==='random'){for(let i=shadowOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shadowOrder[i],shadowOrder[j]]=[shadowOrder[j],shadowOrder[i]];}}shadowIndex=0;}
function renderShadowGroupTabs(){const root=$('shadowGroupTabs');if(!root)return;root.replaceChildren();SHADOW_GROUPS.forEach((name,index)=>{const button=document.createElement('button');button.type='button';button.className='secondary shadow-group-tab'+(index===shadowGroupIndex?' is-active':'');button.textContent='第'+(index+1)+'组';button.setAttribute('aria-pressed',String(index===shadowGroupIndex));button.onclick=()=>setShadowGroup(index);root.append(button);});}
function updateShadowOrderButton(){const b=$('shadowOrderToggle');if(!b)return;b.textContent=shadowOrderMode==='random'?'随机打乱':'顺序练习';b.setAttribute('aria-pressed',String(shadowOrderMode==='random'));}
function renderShadowing(){resetShadowOrder();renderShadowGroupTabs();updateShadowSentence();updateShadowMode();syncShadowRecordingControls();updateShadowOrderButton();}
function toggleShadowOrder(){if(shadowRecordingActive()){$('recordStatus').textContent='请先停止录音，再切换练习顺序。';return;}prepareShadowSentenceChange();shadowOrderMode=shadowOrderMode==='random'?'sequential':'random';resetShadowOrder();updateShadowOrderButton();updateShadowSentence();}
function setShadowGroup(index){if(index<0||index>=5||index===shadowGroupIndex)return;if(shadowRecordingActive()){$('recordStatus').textContent='请先停止录音，再切换分组。';return;}prepareShadowSentenceChange();shadowGroupIndex=index;resetShadowOrder();renderShadowGroupTabs();updateShadowSentence();}
function syncShadowRecordingControls(){const recording=Boolean(shadowRecorder&&shadowRecorder.state!=='inactive');$('recordStart').disabled=recording;$('recordStop').disabled=!recording;if(!recording&&$('recordStatus').textContent.startsWith('正在录音'))$('recordStatus').textContent='录音状态已中断。请确认麦克风已释放后重新开始。';}
function updateShadowSentence(){const x=currentShadowLine();$('shadowSentenceLabel').textContent='第'+(shadowIndex+1)+'句 / 本组10句';$('shadowJapanese').textContent=x.jp;if(typeof window!=='undefined'&&window.KotonohaTokenBreakdown)window.KotonohaTokenBreakdown.render('shadowJapanese',x);$('shadowChinese').textContent=x.zh;$('shadowPronunciationMeta').textContent='假名：'+x.kana;}
function updateShadowMode(){$('shadowModeDesc').textContent='听一句标准日语，录一句自己的朗读；识别后自动核对文字。';}
function shadowRecordingActive(){return Boolean(shadowRecorder&&shadowRecorder.state!=='inactive');}
function prepareShadowSentenceChange(){if(shadowRecordingActive()){$('recordStatus').textContent='请先停止当前录音，再切换句子。';return false;}shadowSessionToken++;resetShadowStandardPlayback(true);stopShadowPlayback();resetShadowRecognition();if(shadowUrl){URL.revokeObjectURL(shadowUrl);shadowUrl=null;}shadowBlob=null;shadowChunks=[];$('playUserRecording').disabled=true;const bubble=$('shadowEncouragementBubble');if(bubble){bubble.hidden=true;bubble.textContent='';}$('recordStatus').textContent='已切换句子，请重新录音。';$('shadowTranscript').textContent='录音后将自动识别并核对当前短句。';return true;}
function setShadowMode(mode){shadowMode=mode;updateShadowMode();}
let shadowStandardButton=null,shadowStandardPlaybackToken=0;
let shadowInteractionState='idle',shadowInteractionWatchdog=null,shadowInteractionToken=0;
function syncShadowInteractionButtons(){
 const start=$('recordStart'),stop=$('recordStop');
 if(start)start.disabled=shadowInteractionState==='recording'||shadowInteractionState==='recording-starting';
 if(stop)stop.disabled=shadowInteractionState!=='recording';
 if(shadowStandardButton){const active=shadowInteractionState==='playing'||shadowInteractionState==='playing-starting';shadowStandardButton.disabled=false;shadowStandardButton.textContent=active?'停止播放':(shadowStandardButton.dataset.idleLabel||'听一句 · 标准朗读');shadowStandardButton.setAttribute('aria-pressed',String(active));shadowStandardButton.classList.toggle('is-playing',active);}
}
function clearShadowInteractionWatchdog(){if(shadowInteractionWatchdog!==null){clearTimeout(shadowInteractionWatchdog);shadowInteractionWatchdog=null;}}
function stopShadowAllAudio(){try{if(shadowPlayback){shadowPlayback.pause();shadowPlayback.currentTime=0;}}catch(e){}try{window.KotonohaAudio?.stop();}catch(e){}try{window.speechSynthesis?.cancel();}catch(e){}}
function armShadowInteractionWatchdog(token,kind){
 clearShadowInteractionWatchdog();
 shadowInteractionWatchdog=window.setTimeout(()=>{
  if(token!==shadowInteractionToken)return;
  const pending=kind==='play'?shadowInteractionState==='playing-starting':shadowInteractionState==='recording-starting';
  if(!pending)return;
  shadowInteractionToken++;clearShadowInteractionWatchdog();shadowInteractionState='idle';if(kind==='play')clearPitchAccentTimer();
  if(kind==='record'){try{shadowRecognition?.abort();}catch(e){}shadowRecognition=null;try{if(shadowRecorder&&shadowRecorder.state!=='inactive')shadowRecorder.stop();}catch(e){}shadowStream?.getTracks().forEach(t=>{try{t.stop();}catch(e){}});shadowStream=null;shadowRecorder=null;shadowStopPending=false;}
  else stopShadowAllAudio();
  if($('recordStatus'))$('recordStatus').textContent=kind==='record'?'麦克风启动超时，已自动解锁。请重新点击开始录音。':'音频启动超时，已自动解锁。请重新点击播放。';
  syncShadowInteractionButtons();
 },1500);
}
function forceStopShadowRecording(){
 const recognition=shadowRecognition,recorder=shadowRecorder,stream=shadowStream;
 shadowRecognition=null;shadowStopPending=false;
 try{recognition?.abort();}catch(e){}
 try{if(recorder&&recorder.state!=='inactive')recorder.stop();}catch(e){}
 if(stream)stream.getTracks().forEach(t=>{try{t.stop();}catch(e){}});
 shadowStream=null;if(recorder&&shadowRecorder===recorder)shadowRecorder=null;
 shadowInteractionState='idle';clearShadowInteractionWatchdog();syncShadowInteractionButtons();
}
// 切页/切标签时由 v2 bridge 调用：停识别+停录音+释放麦克风轨道，灭 iOS 麦克风灯。
// 空闲时无操作；getUserMedia 还在申请中也要失效令牌，流回来立刻停轨道。
if(typeof window!=='undefined')window.KotonohaReleaseMic=function(){
 if(flashcardRecognition||flashcardRecognitionListening)cancelFlashcardSpeechCheck(true);
 if(shadowRecognition||shadowStream||shadowInteractionState==='recording'||shadowInteractionState==='recording-starting'||(shadowRecorder&&shadowRecorder.state!=='inactive')){
  shadowSessionToken++;shadowInteractionToken++;
  forceStopShadowRecording();
 }
};
function resetShadowStandardPlayback(stopEngine){
 clearPitchAccentTimer();const button=shadowStandardButton;shadowStandardButton=null;shadowStandardPlaybackToken++;clearShadowInteractionWatchdog();
 if(shadowInteractionState==='playing'||shadowInteractionState==='playing-starting')shadowInteractionState='idle';
 if(button){button.disabled=false;button.textContent=button.dataset.idleLabel||'听一句 · 标准朗读';button.setAttribute('aria-pressed','false');button.classList.remove('is-playing','is-loading');}
 if(stopEngine)stopShadowAllAudio();
}
function playShadowStandard(buttonOverride){
 const button=buttonOverride||document.querySelector('.shadow-standard-button');
 if(shadowInteractionState==='playing'||shadowInteractionState==='playing-starting'){resetShadowStandardPlayback(true);syncShadowInteractionButtons();return;}
 // A play tap unconditionally aborts recording before playback starts.
 forceStopShadowRecording();stopShadowAllAudio();clearShadowInteractionWatchdog();
 const token=++shadowInteractionToken;shadowInteractionState='playing-starting';shadowStandardButton=button;
 syncShadowInteractionButtons();armShadowInteractionWatchdog(token,'play');
 const reset=()=>{if(token!==shadowInteractionToken)return;clearShadowInteractionWatchdog();if(pitchAccentMode)clearPitchAccentTimer();shadowInteractionState='idle';syncShadowInteractionButtons();};
 try{
  const text=currentShadowLine().jp;
  if(window.KotonohaAudio)window.KotonohaAudio.playText(text,null,button);else speak(text,button);
  const target=window.KotonohaAudio?.getPlaybackTarget?.()||null;
  const started=()=>{if(token!==shadowInteractionToken||shadowInteractionState!=='playing-starting')return;clearShadowInteractionWatchdog();shadowInteractionState='playing';syncShadowInteractionButtons();};
  if(target?.audio){target.audio.addEventListener('play',started,{once:true});target.audio.addEventListener('playing',started,{once:true});target.audio.addEventListener('ended',reset,{once:true});target.audio.addEventListener('error',reset,{once:true});}
  if(target?.utterance){target.utterance.addEventListener('start',started,{once:true});target.utterance.addEventListener('end',reset,{once:true});target.utterance.addEventListener('error',reset,{once:true});}
 }catch(error){resetShadowStandardPlayback(true);shadowInteractionState='idle';}
 finally{syncShadowInteractionButtons();}
}
function previousShadowSentence(){if(shadowIndex===0||!prepareShadowSentenceChange())return;shadowIndex--;updateShadowSentence();}
function nextShadowSentence(){if(shadowIndex===9||!prepareShadowSentenceChange())return;shadowIndex++;updateShadowSentence();}
function normalizeShadowKana(value){return normalizeJapaneseSpeech(cleanFlashcardReading(value));}
function shadowSpeechCandidates(value){const base=normalizeShadowKana(value),set=new Set([base]);for(const [from,to] of [['は','わ'],['へ','え'],['を','お'],['なん','なに'],['なに','なん'],['こ','っか'],['っか','こ']]){if(base.includes(from))set.add(base.replaceAll(from,to));if(base.includes(to))set.add(base.replaceAll(to,from));}return set;}
function shadowSpeechMatches(transcript,line){if(window.KotonohaSpeechMatch)return window.KotonohaSpeechMatch.matches([transcript],[line.jp,line.kana]);const spoken=cleanFlashcardSpeechText(transcript),kana=normalizeShadowKana(transcript),expected=cleanFlashcardSpeechText(line.jp),reading=normalizeShadowKana(line.kana);if(spoken===expected||kana===reading||spoken.includes(expected)||kana.includes(reading))return true;const expectedForms=shadowSpeechCandidates(reading);for(const candidate of shadowSpeechCandidates(kana))if(expectedForms.has(candidate))return true;return false;}
function startShadowRecognition(token,line){const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognition){$('shadowTranscript').textContent='当前浏览器不支持日语语音识别；录音仍可回放，但无法自动判题。';return;}resetShadowRecognition();const recognition=new Recognition();shadowRecognition=recognition;recognition.lang='ja-JP';recognition.interimResults=true;recognition.continuous=false;recognition.maxAlternatives=5;$('shadowTranscript').textContent='正在听取朗读……';recognition.onresult=event=>{if(token!==shadowSessionToken||currentShadowLine()!==line||shadowSpeechPassed)return;const alternatives=event.results?.[event.results.length-1]||[];const heard=Array.from(alternatives).map(x=>String(x.transcript||'').trim()).filter(Boolean);if(heard.length)shadowLatestTranscript=heard[0];const matched=heard.find(x=>shadowSpeechMatches(x,line));if(matched)finishShadowSpeechPass(recognition,token,line,matched);else $('shadowTranscript').textContent='识别结果：'+(heard[0]||'未识别')+'。请对照假名再试一次。';};recognition.onerror=event=>{if(token!==shadowSessionToken||shadowSpeechPassed)return;const messages={'no-speech':'没有检测到清晰语音，请重新录制。','not-allowed':'麦克风或语音识别权限未开启。','network':'语音识别网络连接失败，请检查网络。','audio-capture':'没有检测到麦克风。','language-not-supported':'当前设备不支持日语语音识别，请使用支持 ja-JP 的浏览器。'};$('shadowTranscript').textContent=messages[event.error]||'语音识别未完成，请重新录制。';};recognition.onend=()=>{if(shadowRecognition===recognition)shadowRecognition=null;};try{recognition.start();}catch(e){shadowRecognition=null;$('shadowTranscript').textContent='无法启动语音识别，请重新点击录音。';}}
async function finishShadowSpeechPass(recognition,token,line,transcript,stopRecorder=true){if(shadowSpeechPassed||token!==shadowSessionToken)return;shadowSpeechPassed=true;shadowLatestTranscript=transcript;if(shadowRecognition===recognition)shadowRecognition=null;window.setTimeout(()=>{try{recognition.stop();}catch(e){}},0);if(stopRecorder&&shadowRecorder&&shadowRecorder.state!=='inactive')stopShadowRecording();$('shadowTranscript').textContent='✓ 识别正确：'+transcript;$('recordStatus').textContent='读准了！正在播放女生夸奖语音。';const phrase=chooseFlashcardEncouragementPhrase();const bubble=$('shadowEncouragementBubble');bubble.textContent=phrase;bubble.hidden=false;playFlashcardPassTone();await speakFlashcardEncouragement(phrase);if(token!==shadowSessionToken||currentShadowLine()!==line)return;if(shadowIndex<9){if(shadowUrl){URL.revokeObjectURL(shadowUrl);shadowUrl=null;}shadowBlob=null;shadowChunks=[];$('playUserRecording').disabled=true;shadowIndex++;updateShadowSentence();$('recordStatus').textContent='下一句已就绪，请继续录音。';}else $('recordStatus').textContent='本组10句已完成！可以切换下一组继续练习。';}
async function startShadowRecording(){
 unlockFlashcardAudioFromGesture();unlockFlashcardSpeechFromGesture();
 const bubble=$('shadowEncouragementBubble');if(bubble)bubble.hidden=true;
 // A record tap unconditionally stops every playback path before microphone access.
 resetShadowStandardPlayback(true);stopShadowAllAudio();forceStopShadowRecording();
 const sessionToken=++shadowSessionToken;shadowLatestTranscript='';shadowSpeechPassed=false;const interactionToken=++shadowInteractionToken;
 if(!window.isSecureContext){$('recordStatus').textContent='录音需要安全连接。请通过 https:// 打开网站，不要使用本地文件地址。';return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$('recordStatus').textContent='当前浏览器不支持网页录音。请更新 Safari 或 Chrome，并确认使用 HTTPS。';return;}
 shadowInteractionState='recording-starting';shadowStopPending=false;$('recordStatus').textContent='正在申请麦克风…';syncShadowInteractionButtons();armShadowInteractionWatchdog(interactionToken,'record');
 let acquiredStream=null,createdRecorder=null,started=false;
 try{
  acquiredStream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(interactionToken!==shadowInteractionToken||sessionToken!==shadowSessionToken||activePage!=='shadowing'){acquiredStream.getTracks().forEach(t=>t.stop());return;}
  shadowStream=acquiredStream;
  const supports=typeof MediaRecorder.isTypeSupported==='function';
  const options=supports&&MediaRecorder.isTypeSupported('audio/mp4')?{mimeType:'audio/mp4'}:(supports&&MediaRecorder.isTypeSupported('audio/webm;codecs=opus')?{mimeType:'audio/webm;codecs=opus'}:{});
  const stream=acquiredStream,chunks=[];let failed=false;
  const recorder=new MediaRecorder(stream,options);createdRecorder=recorder;shadowRecorder=recorder;shadowChunks=chunks;
  recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
  recorder.onerror=e=>{failed=true;console.warn('跟读录音发生错误',e.error||e);try{if(recorder.state!=='inactive')recorder.stop();}catch(err){stream.getTracks().forEach(t=>t.stop());if(shadowStream===stream)shadowStream=null;if(shadowRecorder===recorder)shadowRecorder=null;shadowInteractionState='idle';clearShadowInteractionWatchdog();syncShadowInteractionButtons();}};
  recorder.onstart=()=>{if(interactionToken!==shadowInteractionToken)return;started=true;clearShadowInteractionWatchdog();shadowInteractionState='recording';syncShadowInteractionButtons();$('recordStatus').textContent='正在录音……请清晰朗读当前短句。';startShadowRecognition(sessionToken,currentShadowLine());};
  recorder.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());if(shadowStream===stream)shadowStream=null;if(shadowRecorder===recorder)shadowRecorder=null;shadowStopPending=false;
   if(sessionToken!==shadowSessionToken||activePage!=='shadowing')return;
   shadowInteractionState='idle';clearShadowInteractionWatchdog();
   if(failed){$('recordStatus').textContent='录音过程中发生错误，本次录音未保存。请检查麦克风权限或浏览器状态后重试。';syncShadowInteractionButtons();return;}
   const mime=recorder.mimeType||(chunks.find(c=>c.type)?.type)||options.mimeType||'';
   shadowBlob=new Blob(chunks,{type:mime});
   if(!shadowBlob.size){shadowBlob=null;$('playUserRecording').disabled=true;$('recordStatus').textContent='没有采集到有效音频，本次录音未保存。请检查麦克风权限后重试。';syncShadowInteractionButtons();return;}
   if(shadowUrl)URL.revokeObjectURL(shadowUrl);shadowUrl=URL.createObjectURL(shadowBlob);$('playUserRecording').disabled=false;
   if(!shadowSpeechPassed)$('recordStatus').textContent='录音完成，可以回放并与标准音对比。';syncShadowInteractionButtons();
  };
  recorder.start();
 }catch(e){
  if(acquiredStream)acquiredStream.getTracks().forEach(t=>t.stop());if(shadowStream===acquiredStream)shadowStream=null;if(createdRecorder&&shadowRecorder===createdRecorder)shadowRecorder=null;
  if(interactionToken===shadowInteractionToken){clearShadowInteractionWatchdog();shadowInteractionState='idle';const reasons={NotAllowedError:'麦克风权限被拒绝。请在 iPhone 设置中允许当前浏览器使用麦克风，并检查网站权限。',PermissionDeniedError:'麦克风权限被拒绝。请在浏览器的网站设置中允许麦克风。',NotFoundError:'没有检测到可用麦克风，请检查设备输入设备。',NotReadableError:'麦克风可能正被其他应用占用，请关闭其他录音或通话应用后重试。',SecurityError:'浏览器安全策略阻止了麦克风访问，请使用 HTTPS 并检查网站权限。',OverconstrainedError:'当前设备无法满足录音设置，请检查麦克风设备后重试。',AbortError:'麦克风启动被中断，请重新点击开始录音。'};$('recordStatus').textContent='无法启用麦克风：'+(reasons[e.name]||e.message||'请检查设备、麦克风权限和浏览器设置。');}
 }finally{
  // Keep the startup lock until MediaRecorder.onstart or the 1.5s watchdog resolves it.
  syncShadowInteractionButtons();
 }
}
function stopShadowRecording(){
 const recorder=shadowRecorder,recognition=shadowRecognition,stream=shadowStream,line=currentShadowLine(),token=shadowSessionToken,heard=shadowLatestTranscript;
 const alreadyMatched=shadowSpeechPassed,validCapturedText=!alreadyMatched&&Boolean(heard)&&shadowSpeechMatches(heard,line);
 clearShadowInteractionWatchdog();shadowInteractionToken++;shadowInteractionState='idle';shadowRecognition=null;shadowStopPending=false;
 if(validCapturedText)finishShadowSpeechPass(recognition,token,line,heard,false);
 else {try{recognition?.abort();}catch(e){}}
 try{if(recorder&&recorder.state!=='inactive'){shadowStopPending=true;recorder.stop();if(!validCapturedText&&!alreadyMatched)$('recordStatus').textContent='录音已停止，麦克风正在释放…';}else if(!validCapturedText&&!alreadyMatched)$('recordStatus').textContent='录音已停止。';}
 catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());if(shadowStream===stream)shadowStream=null;if(shadowRecorder===recorder)shadowRecorder=null;shadowChunks=[];shadowStopPending=false;if(!validCapturedText)$('recordStatus').textContent='录音未能正常结束，麦克风已释放。请重新尝试。';}
 syncShadowInteractionButtons();
}
function stopShadowPlayback(){const audio=shadowPlayback;if(!audio)return;Promise.resolve().then(()=>{if(shadowPlayback===audio){try{audio.pause();audio.currentTime=0;}catch(e){}}});}
function playShadowRecording(){if(!shadowUrl){$('recordStatus').textContent='请先完成一次录音。';return;}let audio=shadowPlayback;if(audio&&!audio.paused){stopShadowPlayback();return;}if(!audio){audio=new Audio();audio.preload='auto';shadowPlayback=audio;}audio.src=shadowUrl;audio.onended=()=>{};audio.onerror=()=>{$('recordStatus').textContent='录音无法播放，请重试或检查浏览器音频权限。';};audio.play().catch(()=>{$('recordStatus').textContent='录音无法播放，请重试或检查浏览器音频权限。';});}



const EQ=(id,group,kind,question,choices,answer,jp,kana,zh,why,distractors,audioText)=>({id,lessonId:'mockExam',index:Number(id.slice(1))-1,group,kind,question,choices,answer,jp,kana,zh,why,distractors,audioText:audioText||''});
const MOCK_EXAM_QUESTIONS=[
EQ('e01','助词','particle','私は毎朝六時（　）起きます。',['で','に','を','へ'],1,'私は毎朝六時に起きます。','わたしはまいあさろくじにおきます。','我每天早上六点起床。','具体时间点用「に」标记。「で」是动作场所或手段；「を」标记对象；「へ」表示方向。','で：不是动作场所。を：起きる不以时间为宾语。へ：不是移动方向。'),
EQ('e02','助词','particle','図書館（　）本を読みます。',['に','へ','で','を'],2,'図書館で本を読みます。','としょかんでほんをよみます。','我在图书馆读书。','「で」标记读书动作发生的场所。存在地点「に」常与「あります／います」搭配。','に：不是静态存在地点。へ：移动方向。を：图书馆不是动作对象。'),
EQ('e03','助词','particle','毎朝、水（　）飲みます。',['が','を','に','で'],1,'毎朝、水を飲みます。','まいあさ、みずをのみます。','我每天早上喝水。','他动词「飲む」的动作对象用「を」。','が：不是主语焦点。に：不是到达点。で：不是地点或手段。'),
EQ('e04','助词','particle','教室（　）先生がいます。',['で','を','に','へ'],2,'教室に先生がいます。','きょうしつにせんせいがいます。','教室里有老师。','人或物存在的地点用「に」；动作发生的地点才用「で」。','で：动作场所。を：不能标记存在地点。へ：表示方向。'),
EQ('e05','助词','particle','毎日、会社（　）行きます。',['で','へ','を','から'],1,'毎日、会社へ行きます。','まいにち、かいしゃへいきます。','我每天去公司。','「へ」表示移动方向，也可用「に」表示到达点。','で：不是动作发生地点。を：不是离开的场所。から：起点。'),
EQ('e06','助词','particle','週末、友達（　）映画を見ました。',['と','に','で','から'],0,'週末、友達と映画を見ました。','しゅうまつ、ともだちとえいがをみました。','周末我和朋友看了电影。','「と」表示共同动作对象，即“和朋友一起”。','に：常用于「会う」的对象。で：地点或手段。から：起点。'),
EQ('e07','助词','particle','仕事は午前九時（　）午後五時までです。',['まで','から','に','で'],1,'仕事は午前九時から午後五時までです。','しごとはごぜんくじからごごごじまでです。','工作时间从上午九点到下午五点。','「から～まで」成对表示起点和终点，空格处为起点。','まで：终点。に：具体时间点但不构成起点。で：不表示时间起点。'),
EQ('e08','助词','particle','私（　）日本語を勉強しています。',['も','を','で','へ'],0,'私も日本語を勉強しています。','わたしもにほんごをべんきょうしています。','我也在学习日语。','「も」表示“也”，将说话人加入同类情况。','を：学习对象已由日本語标记。で：地点或手段。へ：方向。'),
EQ('e09','助词','particle','この店（　）安いですが、あの店は高いです。',['が','を','は','に'],2,'この店は安いですが、あの店は高いです。','このみせはやすいですが、あのみせはたかいです。','这家店便宜，但是那家店贵。','「は」提示主题，并与后句的「は」构成对比。','が：不如「は」适合主题对比。を：不能标记形容词句主题。に：不是时间或到达点。'),
EQ('e10','助词','particle','外で雨（　）降っています。',['を','が','に','と'],1,'外で雨が降っています。','そとであめがふっています。','外面正在下雨。','自然现象「雨が降る」中「雨」是主语，用「が」。','を：降る不是以雨为宾语的他动词。に：不是存在地点。と：不是并列或引用。'),
EQ('e11','助词','particle','駅（　）友達に会いました。',['に','で','を','へ'],1,'駅で友達に会いました。','えきでともだちにあいました。','我在车站见了朋友。','动作发生地点用「で」，会面的对象用「に」。','に：在句中标记友達而不是地点。を：不是动作对象。へ：方向。'),
EQ('e12','助词','particle','机の上（　）本があります。',['で','を','に','と'],2,'机の上に本があります。','つくえのうえにほんがあります。','桌子上有一本书。','存在句「あります」表示物品所在地点用「に」。','で：动作地点。を：不是存在句宾语。と：不表示位置。'),
EQ('e13','助词','particle','スーパー（　）牛乳を買いました。',['に','で','へ','が'],1,'スーパーで牛乳を買いました。','すうぱあでぎゅうにゅうをかいました。','我在超市买了牛奶。','买东西是动作，动作发生地点用「で」；牛奶是对象，用「を」。','に：不是牛奶的存在地点。へ：移动方向。が：不标记购买对象。'),
EQ('e14','助词','particle','母（　）電話がありました。',['まで','から','へ','で'],1,'母から電話がありました。','ははからでんわがありました。','接到了妈妈打来的电话。','「から」表示来源，即电话来自妈妈。','まで：终点。へ：方向。で：地点或手段。'),
EQ('e15','助词','particle','駅（　）歩いて十分です。',['まで','から','に','を'],0,'駅まで歩いて十分です。','えきまであるいてじゅっぷんです。','走到车站需要十分钟。','「まで」表示移动终点或范围终点。','から：起点。に：也可表示到达点，但本题考查终点范围。を：不表示目的地终点。'),
EQ('e16','词汇','vocab','「原材料」的读音是？',['げんざいりょう','げんさいりょう','げんざいれい','げんざいろう'],0,'原材料を確認します。','げんざいりょうをかくにんします。','确认原材料。','「原材料」读作「げんざいりょう」，指制造产品所用的基础材料。','げんさいりょう：ざい误读为さい。げんざいれい：末尾错误。げんざいろう：料不是ろう。'),
EQ('e17','词汇','vocab','「賞味期限」是什么意思？',['生产日期','最佳食用期限','批次编号','保存温度'],1,'賞味期限を確認してください。','しょうみきげんをかくにんしてください。','请确认最佳食用期限。','「賞味期限」指在规定保存条件下品质保持良好的期限，不等于制造日期。','生产日期是製造日。批次编号是ロット番号。保存温度是保管温度。'),
EQ('e18','词汇','vocab','「消毒」的读音是？',['しょうとく','しょうどく','せいどく','しょうど'],1,'手を洗ってから消毒します。','てをあらってからしょうどくします。','洗手之后进行消毒。','「消毒」读作「しょうどく」，指按规定方式进行消毒。','しょうとく：浊音误读清音。せいどく：首字错误。しょうど：漏掉く。'),
EQ('e19','词汇','vocab','食品の「中心温度」は何ですか。',['车间空气温度','食品中心部位温度','包装机表面温度','冷藏库外部温度'],1,'食品の中心温度を測ります。','しょくひんのちゅうしんおんどをはかります。','测量食品中心部位的温度。','「中心温度」是食品内部中心位置的温度，按产品标准和现场程序核对。','室温、设备表面温度、冷库外温都不是食品中心温度。'),
EQ('e20','词汇','vocab','「手袋」的读音是？',['てぶくろ','てふくろ','しゅぶくろ','てぶく'],0,'新しい手袋に交換してください。','あたらしいてぶくろにこうかんしてください。','请更换新的手套。','「手袋」读作「てぶくろ」，注意「ぶ」是浊音。','てふくろ：漏掉浊音。しゅぶくろ：首字错误。てぶく：漏掉末尾。'),
EQ('e21','词汇','vocab','「異物」是什么意思？',['异物','原材料','包装标签','清洁工具'],0,'商品に異物が入っていないか確認します。','しょうひんにいぶつがはいっていないかかくにんします。','确认商品中是否混入异物。','「異物」指不应出现在食品或产品中的物质。','原材料是原材料。标签是ラベル。清洁工具是清掃用具。'),
EQ('e22','词汇','vocab','「加熱」的读音是？',['かねつ','かあつ','がねつ','かねち'],0,'食品を十分に加熱します。','しょくひんをじゅうぶんにかねつします。','充分加热食品。','「加熱」读作「かねつ」，意思是加热。','かあつ：误拆音节。がねつ：首字不浊化。かねち：末尾错误。'),
EQ('e23','词汇','vocab','「冷蔵庫」是什么意思？',['冷冻车','冷藏库／冰箱','烤箱','包装机'],1,'冷蔵庫の温度を記録します。','れいぞうこのおんどをきろくします。','记录冷藏库的温度。','「冷蔵庫」读作「れいぞうこ」，用于低温冷藏保存；冷冻库是「冷凍庫」。','冷冻车、烤箱、包装机均不是冷蔵庫。'),
EQ('e24','词汇','vocab','「検品」是什么意思？',['检验商品或原料','清洗地面','安排休息','运输货物'],0,'届いた原料を検品します。','とどいたげんりょうをけんぴんします。','检查到货的原料。','「検品」检查数量、外观和状态是否符合要求。','清洗是洗浄／清掃。休息不是检品。运输是運搬。'),
EQ('e25','词汇','vocab','「清掃」的读音是？',['せいそう','しょうそう','せいぞう','せいしょう'],0,'作業後、機械を清掃します。','さぎょうご、きかいをせいそうします。','作业后清洁机器。','「清掃」读作「せいそう」，注意与「製造（せいぞう）」区分。','しょうそう首字错误；せいぞう是製造；せいしょう末尾错误。'),
EQ('e26','词汇','vocab','「報告」是什么意思？',['报告','交换','测量','消毒'],0,'異常があったら、すぐに報告します。','いじょうがあったら、すぐにほうこくします。','发生异常时我会立即报告。','「報告」是向负责人或相关人员传达情况。','交换是交換。测量是測定。消毒是消毒。'),
EQ('e27','词汇','vocab','「出勤」的读音是？',['しゅっきん','しゅつきん','でっきん','しゅっこん'],0,'八時までに出勤してください。','はちじまでにしゅっきんしてください。','请在八点之前到岗。','「出勤」读作「しゅっきん」，促音「っ」需要短暂停顿。','しゅつきん没有正确促音。でっきん首字错误。しゅっこん后半错误。'),
EQ('e28','词汇','vocab','「伝票」指什么？',['送货单／票据','工作手套','温度计','消毒液'],0,'伝票の数量を確認します。','でんぴょうのすうりょうをかくにんします。','确认票据上的数量。','「伝票」是业务票据或单据，用于核对货物和数量。','手套是手袋。温度计是温度計。消毒液是消毒液。'),
EQ('e29','词汇','vocab','「休憩」的读音是？',['きゅうけい','きゅけい','きゅうげい','きょうけい'],0,'昼休みに休憩します。','ひるやすみにきゅうけいします。','午休时休息。','「休憩」读作「きゅうけい」，注意长音。','きゅけい漏长音；きゅうげい清浊音错误；きょうけい读音错误。'),
EQ('e30','词汇','vocab','「予定」是什么意思？',['计划／安排','异常','数量','期限'],0,'明日の予定を確認します。','あしたのよていをかくにんします。','确认明天的安排。','「予定」读作「よてい」，表示预定的计划或安排。','异常是異常。数量是数量。期限是期限。'),
EQ('e31','语法','grammar','手を洗って（　）、作業場に入ります。',['から','まで','ので','のに'],0,'手を洗ってから、作業場に入ります。','てをあらってから、さぎょうばにはいります。','洗手之后进入作业区。','「て形＋から」表示先完成前项，再进行后项。','まで是终点；ので表原因；のに表逆接。'),
EQ('e32','语法','grammar','ここで写真を撮って（　）いけません。',['も','は','が','を'],1,'ここで写真を撮ってはいけません。','ここでしゃしんをとってはいけません。','这里禁止拍照。','「てはいけません」表示禁止，结构是て形＋は＋いけません。','てもいい表示许可；が、を不能组成该句型。'),
EQ('e33','语法','grammar','今日は早く帰ら（　）なりません。',['なくて','ないと','ないで','なかった'],1,'今日は早く帰らないとなりません。','きょうははやくかえらないとなりません。','今天必须早点回去。','「ないといけません／なりません」表达义务；帰る的ない形是帰らない。','なくて常表原因或并列；ないで表不做；なかった是过去否定。'),
EQ('e34','语法','grammar','明日は休みなので、友達に会う（　）です。',['つもり','ながら','こと','そう'],0,'明日は休みなので、友達に会うつもりです。','あしたはやすみなので、ともだちにあうつもりです。','因为明天休息，所以打算见朋友。','「辞书形＋つもりです」表示打算。','ながら表同时进行；こと需组成其他结构；そう表样态或传闻。'),
EQ('e35','语法','grammar','この機械を使って（　）いいですか。',['は','も','が','を'],1,'この機械を使ってもいいですか。','このきかいをつかってもいいですか。','可以使用这台机器吗？','「て形＋もいいですか」用于请求许可。','てはいけません才表示禁止；が、を不能构成许可句型。'),
EQ('e36','语法','grammar','以前、寿司を（　）ことがあります。',['食べる','食べて','食べた','食べない'],2,'以前、寿司を食べたことがあります。','いぜん、すしをたべたことがあります。','以前吃过寿司。','经历表达是「た形＋ことがあります」；食べる的た形为食べた。','食べる是辞书形；食べて是て形；食べない是否定形。'),
EQ('e37','语法','grammar','雨が降っている（　）、出かけません。',['から','まで','しか','でも'],0,'雨が降っているから、出かけません。','あめがふっているから、でかけません。','因为正在下雨，所以不出门。','「から」接在普通形后说明原因。','まで表终点；しか需否定；でも不表示这里的原因。'),
EQ('e38','语法','grammar','この部屋は静か（　）、勉強しやすいです。',['くて','で','に','な'],1,'この部屋は静かで、勉強しやすいです。','このへやはしずかで、べんきょうしやすいです。','这个房间很安静，容易学习。','な形容词连接句子用「で」；い形容词才用「くて」。','くて用于い形容词；に常作副词化；な用于名词修饰。'),
EQ('e39','语法','grammar','友達が私に本を貸して（　）ました。',['あげ','くれ','もらい','ください'],1,'友達が私に本を貸してくれました。','ともだちがわたしにほんをかしてくれました。','朋友把书借给了我。','「くれる」表示别人为说话人或说话人一方做某事。句中动作主体是朋友，受益者是「私」，因此用「貸してくれました」。','あげる通常表示说话人一方向别人给予；もらう需要把受益者作为主语，如「私は友達に貸してもらいました」；ください是请求表达，不能接在此处构成过去叙述。'),
EQ('e40','语法','grammar','ご飯を食べ（　）、薬を飲みます。',['てから','ながら','たり','ても'],0,'ご飯を食べてから、薬を飲みます。','ごはんをたべてから、くすりをのみます。','吃完饭之后吃药。','「てから」表示明确先后：先吃饭，再吃药。','ながら表同时；たり列举动作；ても表让步或许可。'),
EQ('e41','阅读','reading','【短文】田中さんは毎朝七時に起きます。朝ご飯を食べてから、八時の電車で会社へ行きます。\\n問題：何時の電車に乗りますか。',['七時','八時','九時','十時'],1,'田中さんは八時の電車で会社へ行きます。','たなかさんははちじのでんしゃでかいしゃへいきます。','田中先生乘坐八点的电车去公司。','关键句是「八時の電車」。七点是起床时间，不是乘车时间。','七時混淆起床时间；九時、十時没有出现在短文。'),
EQ('e42','阅读','reading','【短文】今日は雨です。山田さんは傘を持っていません。駅の店で傘を買ってから、学校へ行きました。\\n問題：どこで傘を買いましたか。',['学校','駅の店','家','会社'],1,'山田さんは駅の店で傘を買いました。','やまださんはえきのみせでかさをかいました。','山田先生在车站的商店买了伞。','「駅の店で傘を買ってから」直接给出购买地点。','学校是之后前往的地点；家和公司没有提及。'),
EQ('e43','阅读','reading','【短文】工場では、作業を始める前に手を洗います。その後、清潔な手袋を着用します。\\n問題：手を洗った後、何をしますか。',['休憩する','手袋を着用する','商品を出荷する','機械を掃除する'],1,'その後、清潔な手袋を着用します。','そのご、せいけつなてぶくろをちゃくようします。','之后佩戴干净的手套。','「その後」指洗手之后，接着佩戴清洁手套。','休息、出货、清扫机器均非短文中的后续步骤。'),
EQ('e44','阅读','reading','【短文】佐藤さんは土曜日に病院へ行きます。日曜日は家で休みます。月曜日から仕事をします。\\n問題：いつ仕事をしますか。',['土曜日','日曜日','月曜日','金曜日'],2,'佐藤さんは月曜日から仕事をします。','さとうさんはげつようびからしごとをします。','佐藤先生从星期一开始工作。','「月曜日から」说明开始工作的日期。','土曜日去医院，日曜日休息；金曜日没有提及。'),
EQ('e45','阅读','reading','【短文】商品を包装した後、ラベルを確認します。賞味期限に間違いがあった場合は、リーダーに報告します。\\n問題：期限に間違いがあったら、どうしますか。',['そのまま出荷する','ラベルを捨てる','リーダーに報告する','作業を隠す'],2,'賞味期限に間違いがあった場合は、リーダーに報告します。','しょうみきげんにまちがいがあったばあいは、りいだあにほうこくします。','如果最佳食用期限有错误，就向组长报告。','发现期限错误要向组长报告，不能擅自放行。','直接出货或隐瞒都不合规；短文未要求丢弃标签。'),
EQ('e46','听力','listening','何時に集合しますか。',['七時','七時半','八時','八時半'],1,'明日の朝、駅の前に七時半に集合してください。','あしたのあさ、えきのまえにしちじはんにしゅうごうしてください。','请明天早上七点半在车站前集合。','注意听「七時半」的「半」，不要只记住七点。','七时漏掉半点；八时、八时半均不符。','明日の朝、駅の前に七時半に集合してください。'),
EQ('e47','听力','listening','話し手は何を買いますか。',['牛乳','パン','卵','水'],2,'スーパーで牛乳とパンを見ましたが、今日は卵を二つ買います。','すうぱあでぎゅうにゅうとぱんをみましたが、きょうはたまごをふたつかいます。','我在超市看了牛奶和面包，不过今天要买两个鸡蛋。','关键名词是「卵」，数量是两个。','牛奶、面包和水不是最终购买对象。','スーパーで牛乳とパンを見ましたが、今日は卵を二つ買います。'),
EQ('e48','听力','listening','どうして遅れましたか。',['バスが来なかった','電車が遅れた','道に迷った','寝坊した'],1,'電車が遅れたので、会社に10分遅れました。','でんしゃがおくれたので、かいしゃにじゅっぷんおくれました。','因为电车晚点，所以我上班迟到了十分钟。','「電車が遅れたので」是迟到的直接原因。','公交车、迷路、睡过头均非原声原因。','電車が遅れたので、会社に10分遅れました。'),
EQ('e49','听力','listening','作業の前に何を確認しますか。',['機械の色','原材料の数量','休憩時間','社員の住所'],1,'作業を始める前に、原材料の数量を確認してください。','さぎょうをはじめるまえに、げんざいりょうのすうりょうをかくにんしてください。','开始作业前，请确认原材料的数量。','听清「原材料の数量」这一检查对象。','机器颜色、休息时间和员工住址均非现场指令内容。','作業を始める前に、原材料の数量を確認してください。'),
EQ('e50','听力','listening','異常があったとき、最初に何をしますか。',['作業を続ける','責任者へ報告する','商品を出荷する','記録を消す'],1,'機械に異常があったら、作業を止めて、すぐに責任者に報告してください。','きかいにいじょうがあったら、さぎょうをとめて、すぐにせきにんしゃにほうこくしてください。','机器发生异常时，请停止作业并立即向负责人报告。','现场异常时先停止相关作业，再按程序报告负责人。','继续作业、出货或删除记录都不符合异常处理流程。','機械に異常があったら、作業を止めて、すぐに責任者に報告してください。')
];

let examQuestions=[],examIndex=0,examScore=0,examAnswered=false,examActive=false;
function startMockExamFromHome(event){if(event){event.preventDefault();event.stopPropagation();}startMockExam('random25');if(examActive)go('exam');}
function startMockExamAllFromHome(event){if(event){event.preventDefault();event.stopPropagation();}startMockExam('all50');if(examActive)go('exam');}
function startMockExam(mode='random25'){if(!preparePracticeStart('mockExam'))return;const pool=MOCK_EXAM_QUESTIONS.slice();if(mode==='random25'){for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}examQuestions=pool.slice(0,25);}else examQuestions=pool;examIndex=0;examScore=0;examAnswered=false;examActive=true;storeActivePractice({module:'mockExam',index:examIndex,score:examScore,questions:examQuestions,answered:false,selected:null});renderMockQuestion();}
function renderMockQuestionHomeIfIdle(){if(state.activePractice?.module!=='mockExam'&&!examActive){$('examArea').innerHTML='<div class="lesson"><p>题库共50题：助词15题、词汇15题、语法10题、阅读与听力10题。</p><button class="btn" onclick="startMockExam(\'random25\')">随机抽题 25 题模拟考</button><button class="secondary" style="margin:10px 0 0 8px" onclick="startMockExam(\'all50\')">全量 50 题顺序刷题</button></div>';$('examProgress').textContent='尚未开始';}}
function mockQuestionLabel(q){return q.group==='助词'?'助词专项':q.group==='词汇'?'文字词汇与汉字读音':q.group==='语法'?'基础语法与句型接续':q.group==='阅读'?'短文阅读理解':'听力理解';}
function playMockQuestionAudio(){const q=examQuestions[examIndex];if(q&&q.kind==='listening'&&!examAnswered)speak(q.audioText||q.jp);}
function playMockAnswerAudio(){const q=examQuestions[examIndex];if(q&&examAnswered)speak(q.jp||q.question);}
function mockExplanationHtml(q){return '<div class="notice" style="margin-top:12px"><b>正确答案：</b>'+escapeAudioHtml(q.choices[q.answer])+'<br><b>完整正确原句：</b>'+escapeAudioHtml(q.jp||q.question)+'<br><b>假名：</b>'+escapeAudioHtml(q.kana||'')+'<br><b>整句中文：</b>'+escapeAudioHtml(q.zh||'')+'<br><b>详细解析：</b>'+escapeAudioHtml(q.why||'请结合题干理解正确选项。')+'<br><b>干扰项错误原因：</b>'+escapeAudioHtml(q.distractors||'其他选项与题干语法或语义不符。')+'</div><button class="secondary" style="margin-top:10px" onclick="playMockAnswerAudio()">朗读完整正确原句</button>';}
function renderMockQuestion(){const host=$('examArea');if(!host)return;if(examIndex>=examQuestions.length){if(!examActive)return;examActive=false;const pct=Math.round(examScore/examQuestions.length*100);if(!persistPracticeCompletion('mockExam','examSessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:examScore,total:examQuestions.length,percent:pct})){examActive=true;renderPracticeSaveRetry(host,'renderMockQuestion');return;}$('examProgress').textContent='考试完成';host.innerHTML='<div class="notice">考试完成！答对 '+examScore+' / '+examQuestions.length+' 题，正确率 '+pct+'%。'+(pct>=80?'表现不错，继续保持！':pct>=60?'基础已有一定掌握，建议复习错题。':'建议复习错题并回到课程巩固基础。')+'</div><button class="btn" onclick="startMockExam(\'random25\')">再做随机25题</button><button class="secondary" style="margin:10px 0 0 8px" onclick="startMockExam(\'all50\')">全量50题顺序刷题</button><button class="secondary" style="margin-left:8px" onclick="go(\'review\');renderWrongReview()">查看错题</button>';return;}const q=examQuestions[examIndex];examAnswered=state.activePractice?.module==='mockExam'&&state.activePractice.index===examIndex&&state.activePractice.answered===true;$('examProgress').textContent='第 '+(examIndex+1)+' / '+examQuestions.length+' 题 · '+(q.group||'综合');host.innerHTML='<div class="lesson"><p>第 '+(examIndex+1)+' 题 / '+escapeAudioHtml(mockQuestionLabel(q))+'</p><div style="white-space:pre-line;font-weight:700">'+formatQuestionHtml(q.question)+'</div>'+(q.kind==='listening'&&!examAnswered?'<button class="btn" style="margin-top:12px" onclick="playMockQuestionAudio()">播放听力题目原声</button>':'')+'<div id="examChoices" style="display:grid;gap:8px;margin-top:12px"></div><div id="examFeedback"></div></div>';const choices=$('examChoices');q.choices.forEach((c,i)=>{const button=document.createElement('button');button.className='secondary';button.style.textAlign='left';button.style.whiteSpace='normal';button.textContent=String.fromCharCode(65+i)+'. '+c;button.onclick=()=>answerMockQuestion(i);choices.append(button);});if(examAnswered&&Number.isInteger(state.activePractice.selected))answerMockQuestion(state.activePractice.selected,true);}
function answerMockQuestion(choice,restoring=false){if(examAnswered&&!restoring)return;const q=examQuestions[examIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;examAnswered=true;const correct=choice===q.answer;if(correct&&!restoring)examScore++;if(!restoring)storeActivePractice({module:'mockExam',index:examIndex,score:examScore,questions:examQuestions,answered:true,selected:choice});const key=(q.lessonId||'mockExam')+'-q'+q.index;if(!restoring){if(correct)clearCourseWrong(key);else{delete state.courseWrongTombstones?.[key];state.courseWrong[key]={lessonId:q.lessonId||'mockExam',question:q.question,selected:q.choices[choice],answer:q.choices[q.answer],why:q.why,updatedAt:new Date().toISOString()};}}if(!restoring)save();applyAnswerFeedback($('examChoices'),q.answer,choice,!restoring);$('examFeedback').innerHTML=(correct?'<div class="notice" style="margin-top:12px">回答正确！</div>':'<div class="notice" style="margin-top:12px">回答错误，请记住正确答案。</div>')+mockExplanationHtml(q)+'<button class="btn" style="margin-top:10px" onclick="nextMockQuestion()">'+(examIndex===examQuestions.length-1?'查看成绩':'下一题')+'</button>';}
function nextMockQuestion(){if(!examAnswered)return;examIndex++;examAnswered=false;if(examIndex<examQuestions.length)storeActivePractice({module:'mockExam',index:examIndex,score:examScore,questions:examQuestions,answered:false,selected:null});renderMockQuestion();}

const INDUSTRY_SCENES=[
{id:'arrival',title:'① 入厂与早会',emoji:'',color:'#fff0d9',summary:'到岗问候、确认当天工作安排',lines:[['リーダー','おはようございます。今日もよろしくお願いします。','早上好。今天也请多关照。'],['あなた','おはようございます。よろしくお願いします。','早上好。请多关照。'],['リーダー','今日は包装ラインを担当してください。','今天请负责包装生产线。'],['あなた','はい、わかりました。','好的，我明白了。']],words:[['担当する','たんとうする','负责'],['包装ライン','ほうそうライン','包装生产线'],['よろしくお願いします','よろしくおねがいします','请多关照']]},
{id:'hygiene',title:'② 进入车间前卫生检查',emoji:'',color:'#e4f3eb',summary:'洗手、消毒、穿戴工作服',lines:[['先輩','作業場に入る前に、手を洗ってください。','进入作业区之前，请先洗手。'],['あなた','はい。手洗いの後、消毒しますか。','好的。洗手之后还要消毒吗？'],['先輩','はい。手指を消毒して、手袋を着用してください。','是的。请给手部消毒，并戴上手套。'],['あなた','わかりました。','我明白了。']],words:[['作業場','さぎょうば','作业区'],['消毒する','しょうどくする','消毒'],['着用する','ちゃくようする','穿戴、佩戴'],['手袋','てぶくろ','手套']]},
{id:'receiving',title:'③ 原料接收与检品',emoji:'',color:'#e8f0ff',summary:'核对原料、数量与外包装',lines:[['担当者','届いた原材料の数量を確認してください。','请确认送到的原材料数量。'],['あなた','はい。伝票に記載された数量と一致しています。','好的，和送货单上的数量相同。'],['担当者','袋に破れや汚れがないか、検品してください。','请检查袋子有没有破损或污渍。'],['あなた','袋が一つ破れています。報告します。','有一个袋子破了。我来报告。']],words:[['原材料','げんざいりょう','原材料'],['数量','すうりょう','数量'],['伝票','でんぴょう','送货单'],['破れる','やぶれる','破损、破裂'],['検品','けんぴん','检品']]},
{id:'processing',title:'④ 清洗与加工',emoji:'',color:'#f1eafa',summary:'确认清洗步骤与加工要求',lines:[['リーダー','野菜を洗浄してから、決められた大きさに切ってください。','蔬菜清洗后，请切成规定的大小。'],['あなた','わかりました。洗浄が終わったら確認をお願いします。','明白了。清洗结束后，请帮我确认。'],['リーダー','はい。作業手順書を見ながら進めてください。','好的。请一边看作业指导书一边进行。'],['あなた','はい、手順を確認します。','好的，我会确认操作步骤。']],words:[['洗浄する','せんじょうする','清洗'],['決められた','きめられた','规定好的'],['大きさ','おおきさ','大小、尺寸'],['作業手順書','さぎょうてじゅんしょ','作业指导书']]},
{id:'packaging',title:'⑤ 包装与标签检查',emoji:'',color:'#fff0e8',summary:'包装、密封与日期标签核对',lines:[['先輩','商品を決められた量ずつ袋に入れてください。','请按规定的分量把商品装进袋子。'],['あなた','はい。ラベルの日付も確認しますか。','好的。标签上的日期也要确认吗？'],['先輩','はい。賞味期限と表示に間違いがないか確認してください。','是的，请确认最佳食用期限和标签内容有没有错误。'],['あなた','確認しました。問題ありません。','我确认过了，没有问题。']],words:[['決められた量','きめられた りょう','规定分量'],['袋','ふくろ','袋子'],['ラベル','らべる','标签'],['賞味期限','しょうみきげん','最佳食用期限'],['表示','ひょうじ','标示']]},
{id:'incident',title:'⑥ 发现异常并报告',emoji:'',color:'#ffe8e6',summary:'发现异物、设备异常或不合格品时报告',lines:[['あなた','すみません。この商品に異物が入っているようです。','不好意思，这个商品好像混入了异物。'],['リーダー','わかりました。作業を止めて、すぐに知らせてください。','知道了。请停止作业，并立即通知我。'],['あなた','はい。該当する商品を分けておきます。','好的。我会把相关商品分开放置。'],['リーダー','自分で判断せず、指示を待ってください。','不要自行判断，请等待指示。']],words:[['異物','いぶつ','异物'],['作業を止める','さぎょうをとめる','停止作业'],['該当する','がいとうする','相关的、符合条件的'],['分ける','わける','分开'],['指示','しじ','指示']]},
{id:'machine',title:'⑦ 设备异常',emoji:'',color:'#e5eff4',summary:'设备发出异常声音或运行不正常',lines:[['あなた','機械からいつもと違う音がします。','机器发出了和平时不同的声音。'],['リーダー','知らせてくれてありがとう。機械に触らず、ここで待ってください。','谢谢你及时报告。不要触碰机器，请在这里等待。'],['あなた','はい。機械には触らず、ここで待ちます。','好的。我不会触碰机器，会在这里等待。'],['リーダー','担当者が確認します。指示があるまで操作しないでください。','负责人会来检查。在得到指示之前请不要操作。']],words:[['機械','きかい','机器'],['いつもと違う','いつもとちがう','和平时不同'],['触る','さわる','触碰'],['担当者','たんとうしゃ','负责人'],['操作する','そうさする','操作']]}
];
let activeIndustryScene='arrival';

const INDUSTRY_ROLEPLAY=[
{scene:'早会分配工作',manager:'今日は包装ラインを担当してください。',meaning:'今天请你负责包装生产线。',q:'你应该怎样回应主管？',choices:['はい、わかりました。よろしくお願いします。','いいえ、食べます。','昨日は休みでした。'],a:0,answer:'はい、わかりました。よろしくお願いします。',translation:'好的，我明白了。请多关照。',why:'「わかりました」表示明白了；「よろしくお願いします」是工作场合常用的礼貌回应。'},
{scene:'卫生检查',manager:'作業場に入る前に、手を洗ってください。',meaning:'进入作业区之前，请洗手。',q:'你要确认是否还需要消毒，怎么说？',choices:['手を洗いました。帰ります。','手洗いの後、消毒も必要ですか。','水を飲んでもいいですか。'],a:1,answer:'手洗いの後、消毒も必要ですか。',translation:'洗手之后也需要消毒吗？',why:'「～の後」表示……之后；「必要ですか」礼貌地询问是否有必要。'},
{scene:'原料验收',manager:'原材料の数量を確認してください。',meaning:'请确认原材料的数量。',q:'你发现数量与送货单不一致，怎么报告？',choices:['伝票と数量が違います。確認をお願いします。','数量はおいしいです。','機械を洗いました。'],a:0,answer:'伝票と数量が違います。確認をお願いします。',translation:'送货单上的数量和实际数量不一样。请确认。',why:'「AとBが違います」表示A与B不同；「確認をお願いします」是礼貌请求确认。'},
{scene:'清洗加工',manager:'野菜を洗浄してから、決められた大きさに切ってください。',meaning:'蔬菜清洗后，请切成规定的大小。',q:'你想复述确认操作顺序，怎么说？',choices:['洗浄してから、切るんですね。','切ってから、洗浄しません。','野菜が好きです。'],a:0,answer:'洗浄してから、切るんですね。',translation:'是先清洗，然后再切，对吧？',why:'「～てから」表示先完成前项，再进行后项；「～んですね」用于确认理解。实际作业顺序以现场手顺书为准。'},
{scene:'包装标签',manager:'賞味期限と表示に間違いがないか確認してください。',meaning:'请确认最佳食用期限和标签标示有没有错误。',q:'你已经检查完毕且没有发现问题，怎么回答？',choices:['確認しました。問題ありません。','まだ来ませんでした。','機械を止めてください。'],a:0,answer:'確認しました。問題ありません。',translation:'已经确认过了，没有问题。',why:'「確認しました」是确认过了；「問題ありません」表示没有问题。'},
{scene:'发现异物',manager:'商品に異物が入っているようです。どうしましたか。',meaning:'商品好像混入了异物。怎么回事？',q:'你应该怎样说明并报告？',choices:['異物が見つかりました。すぐに報告します。','大丈夫です。出荷します。','自分で食べます。'],a:0,answer:'異物が見つかりました。すぐに報告します。',translation:'发现了异物。我马上报告。',why:'「見つかりました」表示被发现了；发现食品安全异常应按现场程序报告，不擅自放行。'},
{scene:'设备异常',manager:'機械から変な音がしたら、知らせてください。',meaning:'如果机器发出异常声音，请通知我。',q:'你发现异常声音，怎么报告？',choices:['機械から変な音がしています。','機械を自分で直しました。','音楽を聞いています。'],a:0,answer:'機械から変な音がしています。',translation:'机器正在发出异常声音。',why:'「～から音がする」表示从……传来声音；不要擅自维修设备，应遵守现场安全指示。'},
{scene:'没有听懂指示',manager:'わからないことはありますか。',meaning:'有不明白的地方吗？',q:'你希望主管再说明一次，怎么礼貌地说？',choices:['もう一度説明していただけますか。','早く帰ってください。','説明しません。'],a:0,answer:'もう一度説明していただけますか。',translation:'可以请您再说明一次吗？',why:'「～ていただけますか」是礼貌请求表达，适合向主管或前辈请教。'}
];
let industryRoleIndex=0,industryRoleScore=0,industryRoleAnswered=false,industryRoleSaved=false;
function startIndustryRoleplay(){if(!preparePracticeStart('industryRoleplay'))return;clearActivePractice('industryRoleplay');industryRoleIndex=0;industryRoleScore=0;industryRoleAnswered=false;industryRoleSaved=false;storeActivePractice({module:'industryRoleplay',index:0,score:0,answered:false,selected:null});renderIndustryRoleplay();}
function resumeIndustryRoleplay(){const p=state.activePractice;if(!p||p.module!=='industryRoleplay')return;industryRoleIndex=Math.max(0,Math.min(INDUSTRY_ROLEPLAY.length-1,Number.isInteger(p.index)?p.index:0));industryRoleScore=Math.max(0,Math.min(industryRoleIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));industryRoleAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<INDUSTRY_ROLEPLAY[industryRoleIndex].choices.length;industryRoleSaved=false;go('industry');renderIndustryRoleplay();}
function renderIndustryRoleplay(){
 const host=$('industryRoleplay');if(!host)return;
 if(industryRoleIndex>=INDUSTRY_ROLEPLAY.length){
  if(industryRoleSaved)return;industryRoleSaved=true;
  const total=INDUSTRY_ROLEPLAY.length,pct=Math.round(industryRoleScore/total*100);
  if(!persistPracticeCompletion('industryRoleplay','industryRoleplaySessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industryRoleScore,total,percent:pct})){industryRoleSaved=false;renderPracticeSaveRetry(host,'renderIndustryRoleplay');return;}
  host.innerHTML='<div class="notice">角色扮演完成！答对 '+industryRoleScore+' / '+total+' 轮，正确率 '+pct+'%。'+(pct>=80?'回应得不错！试着不看中文，自己复述每句日语。':'建议重听主管指令，并朗读正确回应，再练习一次。')+'</div><button class="btn" onclick="startIndustryRoleplay()">重新练习</button>';return;
 }
 const q=INDUSTRY_ROLEPLAY[industryRoleIndex];
 host.innerHTML='<div class="row" style="justify-content:space-between"><span class="pill">情景 '+(industryRoleIndex+1)+' / '+INDUSTRY_ROLEPLAY.length+'</span><span class="sub">日本主管对话</span></div><div style="background:#fff;border-radius:14px;padding:13px;margin:12px 0;border-left:4px solid #7195b8"><b> 主管｜'+q.scene+'</b><p style="font-size:17px;margin:10px 0;color:#263b30">'+q.manager+'</p><button class="secondary" onclick="speak(INDUSTRY_ROLEPLAY[industryRoleIndex].manager)"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 听主管说话</button><p class="sub" style="margin-top:8px">中文：'+q.meaning+'</p></div><b>'+formatQuestionHtml(q.q)+'</b><div id="industryRoleChoices" style="display:grid;gap:8px;margin-top:10px"></div><div id="industryRoleFeedback"></div>';
 q.choices.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.style.whiteSpace='normal';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustryRoleplay(i);$('industryRoleChoices').append(b);});
 if(industryRoleAnswered){const p=state.activePractice;if(p?.module==='industryRoleplay'&&Number.isInteger(p.selected))answerIndustryRoleplay(p.selected,true);}
}
function answerIndustryRoleplay(choice,restoring=false){
 if(industryRoleAnswered&&!restoring)return;
 const q=INDUSTRY_ROLEPLAY[industryRoleIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;
 industryRoleAnswered=true;const ok=choice===q.a;if(ok&&!restoring)industryRoleScore++;if(!restoring&&!ok)recordIndustryWrong('industryRoleplay',industryRoleIndex,q,choice,q.choices,q.a);
 if(!restoring)storeActivePractice({module:'industryRoleplay',index:industryRoleIndex,score:industryRoleScore,answered:true,selected:choice});
 applyAnswerFeedback($('industryRoleChoices'),q.a,choice,!restoring);
 $('industryRoleFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(ok?'回应合适！':'这次回应不太合适。')+'<br><b>推荐回答：</b>'+q.answer+'<br><b>中文：</b>'+q.translation+'<br><b>表达解析：</b>'+q.why+'</div><button class="secondary" style="margin-top:8px" onclick="speak(INDUSTRY_ROLEPLAY[industryRoleIndex].answer)"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 跟读推荐回答</button><button class="btn" style="margin-top:8px" onclick="nextIndustryRoleplay()">'+(industryRoleIndex===INDUSTRY_ROLEPLAY.length-1?'完成并查看成绩':'下一轮对话')+'</button>';
}
function nextIndustryRoleplay(){if(!industryRoleAnswered)return;industryRoleIndex++;industryRoleAnswered=false;if(industryRoleIndex<INDUSTRY_ROLEPLAY.length)storeActivePractice({module:'industryRoleplay',index:industryRoleIndex,score:industryRoleScore,answered:false,selected:null});renderIndustryRoleplay();}
function renderIndustryScenes(){
 const tabs=$('industrySceneTabs'),host=$('industrySceneContent');if(!tabs||!host)return;
 tabs.innerHTML='';
 INDUSTRY_SCENES.forEach(scene=>{const b=document.createElement('button');b.className='secondary';b.textContent=scene.emoji+' '+scene.title.replace(/^① |^② |^③ |^④ |^⑤ |^⑥ |^⑦ /,'');b.style.background=activeIndustryScene===scene.id?scene.color:'#fff';b.style.borderColor=activeIndustryScene===scene.id?'#9aab9d':'var(--line)';b.onclick=()=>{activeIndustryScene=scene.id;renderIndustryScenes();};tabs.append(b);});
 const scene=INDUSTRY_SCENES.find(x=>x.id===activeIndustryScene)||INDUSTRY_SCENES[0];
 host.innerHTML='<div style="border-radius:15px;padding:14px;background:'+scene.color+'"><div style="font-size:34px">'+scene.emoji+'</div><b>'+scene.title+'</b><p class="sub">'+scene.summary+'</p></div><h4 style="margin:16px 0 8px">现场对话｜日中对照</h4>';
 scene.lines.forEach((line,i)=>{const card=document.createElement('div');card.className='lesson';card.style.borderLeft='4px solid '+(i%2?'#86a8c4':'#87a88b');const who=document.createElement('b');who.textContent=line[0];who.style.color=i%2?'#557b9a':'#557b5d';const jp=document.createElement('p');jp.textContent=line[1];jp.style.fontSize='16px';jp.style.color='#263b30';jp.style.margin='8px 0';const zh=document.createElement('p');zh.textContent=line[2];const audio=document.createElement('button');audio.className='secondary';audio.innerHTML='<svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 播放这句话';audio.onclick=()=>speak(line[1]);card.append(who,jp,zh,audio);host.append(card);});
 const vocab=document.createElement('div');vocab.className='card';vocab.style.background='#f5f7f1';const heading=document.createElement('b');heading.textContent='本场景重点词汇';vocab.append(heading);const wrap=document.createElement('div');wrap.style.display='flex';wrap.style.flexWrap='wrap';wrap.style.gap='7px';wrap.style.marginTop='10px';scene.words.forEach(w=>{const item=document.createElement('div');item.style.cssText='background:white;border:1px solid #e2e9df;border-radius:12px;padding:9px;min-width:44%';const jp=document.createElement('b');jp.textContent=w[0];const kana=document.createElement('div');kana.className='kana';kana.textContent=w[1];const zh=document.createElement('div');zh.className='meaning';zh.textContent=w[2];item.append(jp,kana,zh);wrap.append(item);});vocab.append(wrap);host.append(vocab);
 const note=document.createElement('div');note.className='notice';note.textContent='工作现场请优先遵守企业的作业手顺书、卫生规定和主管指示。本对话用于日语学习，不代替实际培训。';host.append(note);
}
const INDUSTRY_LISTENING=[
{audio:'作業を始める前に、手を洗ってください。',q:'主管要求你开始工作前做什么？',choices:['先洗手','先检查标签','先启动机器','先搬运产品'],a:0,zh:'开始作业之前，请洗手。',why:'「～前に」表示“在……之前”；「手を洗ってください」是请洗手。'},
{audio:'原材料の数量を確認してください。',q:'主管要求确认什么？',choices:['产品价格','原材料数量','机器温度','包装日期'],a:1,zh:'请确认原材料的数量。',why:'「原材料」是原料；「数量」是数量；「確認してください」是请确认。'},
{audio:'機械から変な音がしたら、すぐに知らせてください。',q:'如果机器发出异常声音，应该怎么做？',choices:['继续操作','自己拆开机器','立即报告','把声音录下来后下班'],a:2,zh:'如果机器发出奇怪的声音，请立即通知。',why:'「～たら」表示如果；「すぐに知らせてください」是请立即报告。'},
{audio:'商品に問題がないか、よく確認してください。',q:'主管要求你重点做什么？',choices:['检查商品是否有问题','清洗地板','更换工作服','记录员工姓名'],a:0,zh:'请仔细确认商品有没有问题。',why:'「問題がないか」表示是否有问题；「よく確認」表示仔细检查。'},
{audio:'この箱は別の場所に置いてください。',q:'这箱东西应该放在哪里？',choices:['传送带上','指定的另一个地方','门口','冷藏车里'],a:1,zh:'请把这个箱子放到另一个地方。',why:'「別の場所」是另一个地方；「置いてください」是请放置。'},
{audio:'作業が終わったら、記録をつけてください。',q:'工作结束后要做什么？',choices:['清点现金','填写记录','马上离开','关闭所有照明'],a:1,zh:'工作结束后，请做好记录。',why:'「～たら」在这里表示工作结束之后；「記録をつける」是填写/做好记录。'}
];
let industryListenIndex=0,industryListenScore=0,industryListenAnswered=false,industryListenSaved=false;
function startIndustryListening(){if(!preparePracticeStart('industryListening'))return;industryListenIndex=0;industryListenScore=0;industryListenAnswered=false;industryListenSaved=false;storeActivePractice({module:'industryListening',index:0,score:0,answered:false,selected:null});renderIndustryListening();}
function renderIndustryListening(){
 const host=$('industryListening');if(!host)return;
 if(industryListenIndex>=INDUSTRY_LISTENING.length){if(industryListenSaved)return;industryListenSaved=true;const pct=Math.round(industryListenScore/INDUSTRY_LISTENING.length*100);if(!persistPracticeCompletion('industryListening','industryListeningSessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industryListenScore,total:INDUSTRY_LISTENING.length,percent:pct})){industryListenSaved=false;renderPracticeSaveRetry(host,'renderIndustryListening');return;}host.innerHTML='<div class="notice">听力训练完成！答对 '+industryListenScore+' / '+INDUSTRY_LISTENING.length+' 题，正确率 '+pct+'%。建议把答错的指令再听一遍。</div><button class="btn" onclick="startIndustryListening()">重新练习</button>';return;}
 const q=INDUSTRY_LISTENING[industryListenIndex];industryListenAnswered=state.activePractice?.module==='industryListening'&&state.activePractice.index===industryListenIndex&&state.activePractice.answered===true;
 host.innerHTML='<div class="row" style="justify-content:space-between"><span class="pill">第 '+(industryListenIndex+1)+' / '+INDUSTRY_LISTENING.length+' 题</span><span class="sub">先听，再作答</span></div><button class="btn" style="margin:12px 0" onclick="speak(INDUSTRY_LISTENING[industryListenIndex].audio)"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 播放主管指令</button><b style="display:block;margin:8px 0">'+formatQuestionHtml(q.q)+'</b><div id="industryListenChoices" style="display:grid;gap:8px"></div><div id="industryListenFeedback"></div>';
 q.choices.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustryListening(i);$('industryListenChoices').append(b);});if(industryListenAnswered&&Number.isInteger(state.activePractice.selected))answerIndustryListening(state.activePractice.selected,true);
}
function resumeMockExam(){const p=state.activePractice;if(!p||p.module!=='mockExam'||!Array.isArray(p.questions))return;examQuestions=p.questions;examIndex=Math.max(0,Math.min(examQuestions.length-1,p.index||0));examScore=Math.max(0,Math.min(examIndex+(p.answered?1:0),p.score||0));examActive=true;examAnswered=p.answered===true;go('exam');renderMockQuestion();}
function resumeBasicListening(){const p=state.activePractice;if(!p||p.module!=='basicListening')return;if(!Array.isArray(listenOrder)||listenOrder.length!==LISTENING_QUESTIONS.length)resetListeningOrder();let position=listenOrder.indexOf(p.index);if(position<0){listenShuffle=false;resetListeningOrder();position=listenOrder.indexOf(p.index);}listenIndex=Math.max(0,position);listenScore=Math.max(0,Number.isInteger(p.score)?p.score:0);listenActive=true;listenAnswered=p.answered===true;go('listening');renderListeningQuestion();}
function resumeIndustryListening(){const p=state.activePractice;if(!p||p.module!=='industryListening')return;industryListenIndex=Math.max(0,Math.min(INDUSTRY_LISTENING.length-1,Number.isInteger(p.index)?p.index:0));industryListenScore=Math.max(0,Math.min(industryListenIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));industryListenAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<INDUSTRY_LISTENING[industryListenIndex].choices.length;industryListenSaved=false;go('industry');renderIndustryListening();}
function nextIndustryListening(){if(!industryListenAnswered)return;industryListenIndex++;industryListenAnswered=false;if(industryListenIndex<INDUSTRY_LISTENING.length)storeActivePractice({module:'industryListening',index:industryListenIndex,score:industryListenScore,answered:false,selected:null});renderIndustryListening();}
function answerIndustryListening(choice,restoring=false){
 if(industryListenAnswered&&!restoring)return;const q=INDUSTRY_LISTENING[industryListenIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;industryListenAnswered=true;const ok=choice===q.a;if(ok&&!restoring)industryListenScore++;if(!restoring&&!ok)recordIndustryWrong('industryListening',industryListenIndex,q,choice,q.choices,q.a);if(!restoring)storeActivePractice({module:'industryListening',index:industryListenIndex,score:industryListenScore,answered:true,selected:choice});
 applyAnswerFeedback($('industryListenChoices'),q.a,choice,!restoring);
 $('industryListenFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(ok?'回答正确！':'回答错误。')+'<br><b>日语原文：</b>'+q.audio+'<br><b>中文：</b>'+q.zh+'<br><b>解析：</b>'+q.why+'</div><button class="btn" style="margin-top:10px" onclick="nextIndustryListening()">'+(industryListenIndex===INDUSTRY_LISTENING.length-1?'查看成绩':'下一题')+'</button>';
}


const INDUSTRY_LANGUAGE_SAFETY=[
{q:'「交差汚染（こうさおせん）」是什么意思？',c:['交叉污染','设备点检','产品出货','温度记录'],a:0,why:'交差汚染指污染物从一种食品、工具或区域转移到另一处。工作中按规定区分区域、器具并执行清洁。',jp:'生の原材料と加熱済みの食品を分けてください。',zh:'请将生原料与加热后的食品分开。'},
{q:'「アレルゲン」指什么？',c:['过敏原','清洁剂','批次编号','包装材料'],a:0,why:'アレルゲン是可能引起过敏反应的物质。处理和换线时按企业过敏原管理程序执行。',jp:'アレルゲンの表示を確認してください。',zh:'请确认过敏原标识。'},
{q:'「洗剤（せんざい）」是什么意思？',c:['消毒液','清洁剂','冷藏库','原材料'],a:1,why:'洗剤是清洁剂；消毒液通常称为消毒液（しょうどくえき）。按标签和现场规定使用。',jp:'洗剤は食品から離して保管してください。',zh:'请将清洁剂存放在远离食品的地方。'},
{q:'发现「異常（いじょう）」时，应该怎么做？',c:['隐瞒情况','自行猜测处理','按程序停止相关操作并向负责人报告','直接出货'],a:2,why:'異常是异常情况。及时报告并按现场程序控制风险，不擅自决定产品放行。',jp:'機械に異常があります。確認をお願いします。',zh:'机器出现异常，请帮忙确认。'},
{q:'「ロット番号」有什么用途？',c:['记录员工工号','识别产品批次并支持追溯','表示清洁剂浓度','表示机器速度'],a:1,why:'ロット番号是批次编号，用于识别和追踪产品批次。',jp:'ロット番号を記録してください。',zh:'请记录批次编号。'},
{q:'「中心温度（ちゅうしんおんど）」指什么？',c:['车间室温','食品中心部位的温度','冷藏库外温','机器表面温度'],a:1,why:'中心温度指食品中心部位的温度。测量方法、目标值和记录频率应遵守产品标准与企业程序。',jp:'決められた方法で中心温度を測定します。',zh:'按照规定的方法测量中心温度。'},
{q:'「保管（ほかん）」是什么意思？',c:['保管、储存','废弃','清洗','出货'],a:0,why:'保管表示保管或储存。应依原料和产品要求进行标识、分区和储存管理。',jp:'原材料は決められた場所に保管してください。',zh:'请将原材料存放在指定位置。'},
{q:'「検査（けんさ）」是什么意思？',c:['报告','检验、检查','交接','包装'],a:1,why:'検査是检查或检验；检查结果应如实记录并按程序处理不符合项。',jp:'包装に問題がないか検査します。',zh:'检查包装是否存在问题。'},
{q:'「報告（ほうこく）」是什么意思？',c:['报告','清洁','冷冻','追溯'],a:0,why:'報告是报告。发现质量、安全或设备问题，应及时向负责人报告。',jp:'問題を見つけたら、すぐに報告してください。',zh:'发现问题后请立即报告。'},
{q:'「追跡（ついせき）」在食品质量管理中最接近什么含义？',c:['追踪、追溯','加热','消毒','混合'],a:0,why:'追跡是追踪。结合批次记录，可追查原料来源、加工信息和产品去向。',jp:'記録を使って製品の流れを追跡します。',zh:'使用记录追踪产品流向。'}
];
let industryLangIndex=0,industryLangScore=0,industryLangAnswered=false,industryLangSaved=false;
function startIndustryLanguageSafety(){if(!preparePracticeStart('industryLanguage'))return;clearActivePractice('industryLanguage');industryLangIndex=0;industryLangScore=0;industryLangAnswered=false;industryLangSaved=false;storeActivePractice({module:'industryLanguage',index:0,score:0,answered:false,selected:null});renderIndustryLanguageSafety();}
function resumeIndustryLanguageSafety(){const p=state.activePractice;if(!p||p.module!=='industryLanguage')return;industryLangIndex=Math.max(0,Math.min(INDUSTRY_LANGUAGE_SAFETY.length-1,Number.isInteger(p.index)?p.index:0));industryLangScore=Math.max(0,Math.min(industryLangIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));industryLangAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<INDUSTRY_LANGUAGE_SAFETY[industryLangIndex].c.length;industryLangSaved=false;go('industry');renderIndustryLanguageSafety();}
function renderIndustryLanguageSafety(){
 const host=$('industryLanguageSafety');if(!host)return;
 if(industryLangIndex>=INDUSTRY_LANGUAGE_SAFETY.length){if(industryLangSaved)return;industryLangSaved=true;const total=INDUSTRY_LANGUAGE_SAFETY.length,pct=Math.round(industryLangScore/total*100);if(!persistPracticeCompletion('industryLanguage','industryLanguageSessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industryLangScore,total,percent:pct})){industryLangSaved=false;host.innerHTML='<div class="notice" role="alert">成绩暂时未能保存，当前答题进度已保留。请检查浏览器存储空间后重试。</div><button class="btn" onclick="renderIndustryLanguageSafety()">重试保存成绩</button>';return;}host.innerHTML='<div class="notice">配对训练完成：'+industryLangScore+' / '+total+'，正确率 '+pct+'%。</div><button class="btn" onclick="startIndustryLanguageSafety()">再练一次</button>';return;}
 const q=INDUSTRY_LANGUAGE_SAFETY[industryLangIndex];industryLangAnswered=state.activePractice?.module==='industryLanguage'&&state.activePractice.index===industryLangIndex&&state.activePractice.answered===true;
 host.innerHTML='<span class="pill">第 '+(industryLangIndex+1)+' / '+INDUSTRY_LANGUAGE_SAFETY.length+' 题</span><b style="display:block;margin:12px 0">'+formatQuestionHtml(q.q)+'</b><div id="industryLanguageChoices" style="display:grid;gap:8px"></div><div id="industryLanguageFeedback"></div>';
 q.c.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustryLanguageSafety(i);$('industryLanguageChoices').append(b);});
 if(industryLangAnswered&&Number.isInteger(state.activePractice.selected))answerIndustryLanguageSafety(state.activePractice.selected,true);
}
function answerIndustryLanguageSafety(choice,restoring=false){
 if(industryLangAnswered&&!restoring)return;const q=INDUSTRY_LANGUAGE_SAFETY[industryLangIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;
 industryLangAnswered=true;const ok=choice===q.a;if(ok&&!restoring)industryLangScore++;if(!restoring&&!ok)recordIndustryWrong('industryLanguage',industryLangIndex,q,choice,q.c,q.a);if(!restoring)storeActivePractice({module:'industryLanguage',index:industryLangIndex,score:industryLangScore,answered:true,selected:choice});
 applyAnswerFeedback($('industryLanguageChoices'),q.a,choice,!restoring);
 $('industryLanguageFeedback').innerHTML='<div class="lesson" style="margin-top:12px"><b>'+(ok?'回答正确！':'回答错误。')+'</b><p>'+q.why+'</p><p><b>现场日语：</b>'+q.jp+'</p><p><b>中文：</b>'+q.zh+'</p><button class="secondary" onclick="speak('+JSON.stringify(q.jp)+')"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 听标准发音</button></div><button class="btn" style="margin-top:10px" onclick="nextIndustryLanguageSafety()">'+(industryLangIndex===INDUSTRY_LANGUAGE_SAFETY.length-1?'查看成绩':'下一题')+'</button>';
}
function nextIndustryLanguageSafety(){if(!industryLangAnswered)return;industryLangIndex++;industryLangAnswered=false;if(industryLangIndex<INDUSTRY_LANGUAGE_SAFETY.length)storeActivePractice({module:'industryLanguage',index:industryLangIndex,score:industryLangScore,answered:false,selected:null});renderIndustryLanguageSafety();}


const INDUSTRY_KNOWLEDGE_QUESTIONS=[
{q:'生熟食品或不同用途的原料在处理时，为什么要分开管理？',c:['为了让操作看起来整齐','为了降低交叉污染风险','为了减少记录','为了让机器运行更快'],a:1,why:'生熟分开、工具和区域按规定区分，可以降低微生物或其他污染物交叉传播的风险。具体分区方式遵守工厂SOP。'},
{q:'处理含有特定过敏原的原料后，准备处理另一种产品，正确做法是什么？',c:['直接换产品，不用处理','按过敏原管理程序清洁、换用指定工具并确认','只擦一下桌面即可','把两种原料混合'],a:1,why:'过敏原交叉接触可能造成严重风险，应遵守企业过敏原控制程序，包括清洁、工具区分和必要的确认。'},
{q:'食品加工中的温度管理，最重要的原则是什么？',c:['凭感觉判断温度','所有食品都使用同一个温度标准','按照产品要求和企业规定监测、记录并处理偏差','只在工作结束时看一次'],a:2,why:'不同产品和工艺有不同要求。应按经批准的产品标准与现场程序监测和记录，不可自行套用统一温度数值。'},
{q:'清洁剂或消毒剂应该如何使用？',c:['混合不同药剂增强效果','使用前确认标签、规定浓度和操作要求，并按程序使用','装进饮料瓶方便取用','与食品原料放在一起'],a:1,why:'清洁化学品应按标签和企业程序管理，避免误用、混用或污染食品；不得使用饮料容器盛装。'},
{q:'清洁消毒完成后，为什么还需要按要求检查或记录？',c:['只是为了增加工作量','证明相关步骤已执行，并便于发现遗漏和追溯','记录可以代替实际清洁','没有必要检查'],a:1,why:'记录和检查有助于确认程序执行情况、发现异常并追溯。记录必须真实，不得事后编造。'},
{q:'员工发现头发可能掉入生产线附近，正确做法是什么？',c:['不处理，继续生产','按现场规定报告并采取防止异物混入的措施','用手把产品表面擦一下就出货','把情况隐瞒起来'],a:1,why:'头发属于异物风险。应按现场程序报告、控制相关产品和区域，并由授权人员判断后续处理。'},
{q:'原料或半成品的批次信息有什么作用？',c:['只用于装饰标签','帮助识别来源、生产过程和产品去向，支持追溯','可以随意更改','只用于计算员工工资'],a:1,why:'批次和流向记录用于追溯原料、加工和出货信息。信息应准确、完整并按规定保存。'},
{q:'发现冷藏设备显示异常，但尚未确认产品温度，应该怎么做？',c:['假定产品没有问题','报告负责人，按程序评估相关产品并记录异常','直接把显示值改掉','忽略报警继续使用'],a:1,why:'设备显示异常需要及时报告和核实。相关产品如何隔离、评估或处置，应由现场授权流程决定。'},
{q:'为什么不能把不合格品直接混入合格品？',c:['会影响产品识别和质量控制，也可能造成风险产品流出','这样会让包装变重','只是影响外观','没有任何影响'],a:0,why:'不合格品应清楚识别并按程序隔离、评估和处置，避免误用或误出货。'},
{q:'记录发现填写错误时，正确处理方式是什么？',c:['涂掉原内容且不留痕迹','按企业记录更正规定修正，保留可追溯性','撕掉整页','请同事代签'],a:1,why:'记录更正应遵守企业文件控制要求，保留原记录可辨识性及必要的更正信息，不得代签或伪造。'}
];
let industryKnowledgeIndex=0,industryKnowledgeScore=0,industryKnowledgeAnswered=false,industryKnowledgeSaved=false;
function startIndustryKnowledgeExam(){if(!preparePracticeStart('industryKnowledge'))return;clearActivePractice('industryKnowledge');industryKnowledgeIndex=0;industryKnowledgeScore=0;industryKnowledgeAnswered=false;industryKnowledgeSaved=false;state.industryKnowledgeSessionId='ik-'+Date.now();storeActivePractice({module:'industryKnowledge',sessionId:state.industryKnowledgeSessionId,index:0,score:0,answered:false,selected:null});renderIndustryKnowledgeQuestion();}
function resumeIndustryKnowledgeExam(){const p=state.activePractice;if(!p||p.module!=='industryKnowledge')return;if(typeof p.sessionId!=='string'||!p.sessionId){clearActivePractice('industryKnowledge');renderResumePracticeNotice();return;}state.industryKnowledgeSessionId=p.sessionId;industryKnowledgeIndex=Math.max(0,Math.min(INDUSTRY_KNOWLEDGE_QUESTIONS.length-1,Number.isInteger(p.index)?p.index:0));industryKnowledgeScore=Math.max(0,Math.min(industryKnowledgeIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));industryKnowledgeAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<INDUSTRY_KNOWLEDGE_QUESTIONS[industryKnowledgeIndex].c.length;industryKnowledgeSaved=false;go('industry');renderIndustryKnowledgeQuestion();}
function renderIndustryKnowledgeQuestion(){
 const host=$('industryKnowledgeExam');if(!host)return;
 if(industryKnowledgeIndex>=INDUSTRY_KNOWLEDGE_QUESTIONS.length){
  if(industryKnowledgeSaved)return;industryKnowledgeSaved=true;
  const total=INDUSTRY_KNOWLEDGE_QUESTIONS.length,pct=Math.round(industryKnowledgeScore/total*100);
  if(!persistPracticeCompletion('industryKnowledge','industryKnowledgeSessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industryKnowledgeScore,total,percent:pct})){industryKnowledgeSaved=false;renderPracticeSaveRetry(host,'renderIndustryKnowledgeQuestion');return;}
  const missed=(state.industryKnowledgeWrong||[]).filter(x=>x.session===state.industryKnowledgeSessionId);
  host.innerHTML='<div class="notice">专业知识考核完成！答对 '+industryKnowledgeScore+' / '+total+' 题，正确率 '+pct+'%。'+(pct>=80?'基础知识掌握良好，建议继续结合现场日语练习。':'建议重新学习交叉污染、过敏原、温度和记录管理内容。')+'</div>'+(missed.length?'<div class="lesson"><b>本次错题回顾（'+missed.length+'题）</b>'+missed.map(x=>'<p><b>'+x.q+'</b><br>正确答案：'+x.answer+'<br>'+x.why+'</p>').join('')+'</div>':'<div class="notice">本次没有错题，继续保持！</div>')+'<button class="btn" onclick="startIndustryKnowledgeExam()">重新考核</button>';return;
 }
 const q=INDUSTRY_KNOWLEDGE_QUESTIONS[industryKnowledgeIndex];industryKnowledgeAnswered=state.activePractice?.module==='industryKnowledge'&&state.activePractice.index===industryKnowledgeIndex&&state.activePractice.answered===true;
 host.innerHTML='<div class="row" style="justify-content:space-between"><span class="pill">第 '+(industryKnowledgeIndex+1)+' / '+INDUSTRY_KNOWLEDGE_QUESTIONS.length+' 题</span><span class="sub">食品卫生与质量</span></div><b style="display:block;margin:12px 0">'+formatQuestionHtml(q.q)+'</b><div id="industryKnowledgeChoices" style="display:grid;gap:8px"></div><div id="industryKnowledgeFeedback"></div>';
 q.c.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.style.whiteSpace='normal';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustryKnowledge(i);$('industryKnowledgeChoices').append(b);});
 if(industryKnowledgeAnswered&&Number.isInteger(state.activePractice.selected))answerIndustryKnowledge(state.activePractice.selected,true);
}
function answerIndustryKnowledge(choice,restoring=false){
 if(industryKnowledgeAnswered&&!restoring)return;const q=INDUSTRY_KNOWLEDGE_QUESTIONS[industryKnowledgeIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;
 industryKnowledgeAnswered=true;const ok=choice===q.a;if(ok&&!restoring)industryKnowledgeScore++;else if(!ok&&!restoring){state.industryKnowledgeWrong=state.industryKnowledgeWrong||[];state.industryKnowledgeWrong.push({id:state.industryKnowledgeSessionId+':'+industryKnowledgeIndex,session:state.industryKnowledgeSessionId,q:q.q,selected:q.c[choice],answer:q.c[q.a],why:q.why,reviewed:false,updatedAt:new Date().toISOString()});}
 if(!restoring)storeActivePractice({module:'industryKnowledge',sessionId:state.industryKnowledgeSessionId,index:industryKnowledgeIndex,score:industryKnowledgeScore,answered:true,selected:choice});
 applyAnswerFeedback($('industryKnowledgeChoices'),q.a,choice,!restoring);
 $('industryKnowledgeFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(ok?'回答正确！':'回答错误。')+'<br><b>正确答案：</b>'+q.c[q.a]+'<br><b>知识解析：</b>'+q.why+'</div><button class="btn" style="margin-top:10px" onclick="nextIndustryKnowledgeQuestion()">'+(industryKnowledgeIndex===INDUSTRY_KNOWLEDGE_QUESTIONS.length-1?'查看成绩':'下一题')+'</button>';
}
function nextIndustryKnowledgeQuestion(){if(!industryKnowledgeAnswered)return;industryKnowledgeIndex++;industryKnowledgeAnswered=false;if(industryKnowledgeIndex<INDUSTRY_KNOWLEDGE_QUESTIONS.length)storeActivePractice({module:'industryKnowledge',sessionId:state.industryKnowledgeSessionId,index:industryKnowledgeIndex,score:industryKnowledgeScore,answered:false,selected:null});renderIndustryKnowledgeQuestion();}


const INDUSTRY_SAFETY_QUESTIONS=[
{q:'进入食品生产区域前，最合适的做法是什么？',c:['按规定洗手、消毒并穿戴指定防护用品','只戴手套，不需要洗手','穿自己的外套直接进入','先开始工作，之后再清洁'],a:0,why:'进入作业区前应遵守企业卫生流程，按规定洗手、消毒并正确穿戴工作服等防护用品。'},
{q:'发现产品可能混入异物时，应该怎么做？',c:['当作没看见','自行判断后继续生产','按现场规定停止相关作业并立即报告主管','把异物拿掉后直接出货'],a:2,why:'发现食品安全异常应及时报告，并按现场规定隔离相关产品；不要擅自决定放行。'},
{q:'机器运行时出现异常声音，正确做法是什么？',c:['伸手检查内部','按培训和现场规定采取安全措施并立即报告，不擅自维修','加快机器速度','用水冲洗机器'],a:1,why:'设备异常时不要擅自触碰或维修。应按企业安全程序处理并报告负责人。'},
{q:'发现包装袋破损或密封不良，应该怎么做？',c:['照常装箱','把破损处藏起来','按规定隔离并报告，等待检查处理','自行贴胶带后出货'],a:2,why:'包装异常可能影响产品质量与安全，应隔离并报告，依照企业流程处理。'},
{q:'工作中不确定某项操作步骤时，应该怎么做？',c:['猜测操作','模仿不清楚的动作','查阅作业手顺书并向主管确认','跳过该步骤'],a:2,why:'不确定时不要猜测或跳过步骤，应按作业手顺书并向主管确认。'},
{q:'发现标签上的日期与生产记录不一致，应该怎么做？',c:['自己随便改日期','先报告并按规定暂停相关产品流转，等待核实','忽略差异','只检查其中一件产品'],a:1,why:'日期信息关系到产品标识与管理，应报告并等待核实，不得擅自更改。'}
];
let industrySafetyIndex=0,industrySafetyScore=0,industrySafetyAnswered=false,industrySafetySaved=false;
function startIndustrySafetyExam(){if(!preparePracticeStart('industrySafety'))return;clearActivePractice('industrySafety');industrySafetyIndex=0;industrySafetyScore=0;industrySafetyAnswered=false;industrySafetySaved=false;storeActivePractice({module:'industrySafety',index:0,score:0,answered:false,selected:null});renderIndustrySafetyQuestion();}
function resumeIndustrySafetyExam(){const p=state.activePractice;if(!p||p.module!=='industrySafety')return;industrySafetyIndex=Math.max(0,Math.min(INDUSTRY_SAFETY_QUESTIONS.length-1,Number.isInteger(p.index)?p.index:0));industrySafetyScore=Math.max(0,Math.min(industrySafetyIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));industrySafetyAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<INDUSTRY_SAFETY_QUESTIONS[industrySafetyIndex].c.length;industrySafetySaved=false;go('industry');renderIndustrySafetyQuestion();}
function renderIndustrySafetyQuestion(){
 const host=$('industrySafetyExam');if(!host)return;
 if(industrySafetyIndex>=INDUSTRY_SAFETY_QUESTIONS.length){if(industrySafetySaved)return;industrySafetySaved=true;const total=INDUSTRY_SAFETY_QUESTIONS.length,pct=Math.round(industrySafetyScore/total*100);if(!persistPracticeCompletion('industrySafety','industrySafetySessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industrySafetyScore,total,percent:pct})){industrySafetySaved=false;renderPracticeSaveRetry(host,'renderIndustrySafetyQuestion');return;}host.innerHTML='<div class="notice">情景考试完成！答对 '+industrySafetyScore+' / '+INDUSTRY_SAFETY_QUESTIONS.length+' 题，正确率 '+pct+'%。'+(pct>=80?'对基础安全判断掌握不错。':'建议重新学习异常报告与卫生管理场景。')+'</div><button class="btn" onclick="startIndustrySafetyExam()">重新考试</button>';return;}
 const q=INDUSTRY_SAFETY_QUESTIONS[industrySafetyIndex];industrySafetyAnswered=state.activePractice?.module==='industrySafety'&&state.activePractice.index===industrySafetyIndex&&state.activePractice.answered===true;
 host.innerHTML='<div class="row" style="justify-content:space-between"><span class="pill">第 '+(industrySafetyIndex+1)+' / '+INDUSTRY_SAFETY_QUESTIONS.length+' 题</span><span class="sub">单选题</span></div><b style="display:block;margin:12px 0">'+formatQuestionHtml(q.q)+'</b><div id="industrySafetyChoices" style="display:grid;gap:8px"></div><div id="industrySafetyFeedback"></div>';
 q.c.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.style.whiteSpace='normal';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustrySafety(i);$('industrySafetyChoices').append(b);});
 if(industrySafetyAnswered&&Number.isInteger(state.activePractice.selected))answerIndustrySafety(state.activePractice.selected,true);
}
function answerIndustrySafety(choice,restoring=false){
 if(industrySafetyAnswered&&!restoring)return;const q=INDUSTRY_SAFETY_QUESTIONS[industrySafetyIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;
 industrySafetyAnswered=true;const ok=choice===q.a;if(ok&&!restoring)industrySafetyScore++;if(!restoring&&!ok)recordIndustryWrong('industrySafety',industrySafetyIndex,q,choice,q.c,q.a);if(!restoring)storeActivePractice({module:'industrySafety',index:industrySafetyIndex,score:industrySafetyScore,answered:true,selected:choice});
 applyAnswerFeedback($('industrySafetyChoices'),q.a,choice,!restoring);
 $('industrySafetyFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(ok?'回答正确！':'回答错误。')+'<br><b>正确答案：</b>'+q.c[q.a]+'<br><b>解析：</b>'+q.why+'</div><button class="btn" style="margin-top:10px" onclick="nextIndustrySafetyQuestion()">'+(industrySafetyIndex===INDUSTRY_SAFETY_QUESTIONS.length-1?'查看成绩':'下一题')+'</button>';
}
function nextIndustrySafetyQuestion(){if(!industrySafetyAnswered)return;industrySafetyIndex++;industrySafetyAnswered=false;if(industrySafetyIndex<INDUSTRY_SAFETY_QUESTIONS.length)storeActivePractice({module:'industrySafety',index:industrySafetyIndex,score:industrySafetyScore,answered:false,selected:null});renderIndustrySafetyQuestion();}
function renderIndustryWords(group){
 const host=$('industryWordList');if(!host)return;
 const list=WORDS.filter(w=>w.pos==='行业词汇'&&(group==='全部'||w.industryGroup===group));
 host.innerHTML='<p class="sub">当前显示 '+list.length+' 条词汇</p>';
 list.forEach(w=>{const row=document.createElement('div');row.className='word';const info=document.createElement('div');const jp=document.createElement('div');jp.className='jp';jp.textContent=w.jp;const kana=document.createElement('div');kana.className='kana';kana.textContent=w.kana;const zh=document.createElement('div');zh.className='meaning';zh.textContent=w.zh;info.append(jp,kana,zh);const audio=document.createElement('button');audio.className='secondary audio-play-button';audio.type='button';audio.dataset.audioText=w.kana||w.jp;audio.innerHTML='<svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg>';audio.setAttribute('aria-label','播放 '+(w.jp||'')+' 的日语发音');audio.setAttribute('aria-pressed','false');audio.dataset.audioEntry=w.id;audio.onclick=()=>speakEntry(w.id,w.kana||w.jp,audio);row.addEventListener('click',event=>{if(event.target===row||!event.target.closest('button'))speakEntry(w.id,w.kana||w.jp,audio);});row.append(info,audio);host.append(row);});
}
const INDUSTRY_QUESTIONS=[
{q:'「手洗い」是什么意思？',c:['洗手','消毒机器','检查商品','包装食品'],a:0,why:'手（て）＋洗い（あらい），表示洗手。'},
{q:'「異物混入」指什么？',c:['温度过高','混入异物','包装完成','原料接收'],a:1,why:'異物混入是食品安全管理中的重要风险。'},
{q:'「冷却」的读音是什么？',c:['かねつ','せんじょう','れいきゃく','じゅうてん'],a:2,why:'冷却读作 れいきゃく，意思是冷却。'},
{q:'「不良品」是什么意思？',c:['合格产品','原材料','不合格品','工作服'],a:2,why:'不良品（ふりょうひん）指有缺陷或不符合标准的产品。'},
{q:'「温度を確認してください」是什么意思？',c:['请记录日期','请确认温度','请停止机器','请清洗原料'],a:1,why:'温度を確認してください，是礼貌的工作指令。'}
];
let industryIndex=0,industryScore=0,industryAnswered=false,industryQuizSaved=false;
function startIndustryQuiz(){if(!preparePracticeStart('industryQuiz'))return;clearActivePractice('industryQuiz');industryIndex=0;industryScore=0;industryAnswered=false;industryQuizSaved=false;storeActivePractice({module:'industryQuiz',index:0,score:0,answered:false,selected:null});renderIndustryQuestion();}
function resumeIndustryQuiz(){const p=state.activePractice;if(!p||p.module!=='industryQuiz')return;industryIndex=Math.max(0,Math.min(INDUSTRY_QUESTIONS.length-1,Number.isInteger(p.index)?p.index:0));industryScore=Math.max(0,Math.min(industryIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));industryAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<INDUSTRY_QUESTIONS[industryIndex].c.length;industryQuizSaved=false;go('industry');renderIndustryQuestion();}
function renderIndustryQuestion(){
 const host=$('industryQuiz');if(!host)return;
 if(industryIndex>=INDUSTRY_QUESTIONS.length){if(industryQuizSaved)return;industryQuizSaved=true;const total=INDUSTRY_QUESTIONS.length,pct=Math.round(industryScore/total*100);if(!persistPracticeCompletion('industryQuiz','industryQuizSessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industryScore,total,percent:pct})){industryQuizSaved=false;renderPracticeSaveRetry(host,'renderIndustryQuestion');return;}host.innerHTML='<div class="notice">小测完成！答对 '+industryScore+' / '+INDUSTRY_QUESTIONS.length+' 题，正确率 '+pct+'%。</div><button class="btn" onclick="startIndustryQuiz()">再做一次</button>';return;}
 const q=INDUSTRY_QUESTIONS[industryIndex];industryAnswered=state.activePractice?.module==='industryQuiz'&&state.activePractice.index===industryIndex&&state.activePractice.answered===true;host.innerHTML='<p>第 '+(industryIndex+1)+' / '+INDUSTRY_QUESTIONS.length+' 题</p><b>'+formatQuestionHtml(q.q)+'</b><div id="industryChoices" style="display:grid;gap:8px;margin-top:12px"></div><div id="industryFeedback"></div>';
 q.c.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustryQuestion(i);$('industryChoices').append(b);});
 if(industryAnswered&&Number.isInteger(state.activePractice.selected))answerIndustryQuestion(state.activePractice.selected,true);
}
function answerIndustryQuestion(choice,restoring=false){if(industryAnswered&&!restoring)return;const q=INDUSTRY_QUESTIONS[industryIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;industryAnswered=true;if(choice===q.a&&!restoring)industryScore++;if(!restoring&&choice!==q.a)recordIndustryWrong('industryQuiz',industryIndex,q,choice,q.c,q.a);if(!restoring)storeActivePractice({module:'industryQuiz',index:industryIndex,score:industryScore,answered:true,selected:choice});applyAnswerFeedback($('industryChoices'),q.a,choice,!restoring);$('industryFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(choice===q.a?'回答正确！':'回答错误。')+'<br>正确答案：'+q.c[q.a]+'<br>'+q.why+'</div><button class="btn" style="margin-top:10px" onclick="nextIndustryQuizQuestion()">'+(industryIndex===INDUSTRY_QUESTIONS.length-1?'查看成绩':'下一题')+'</button>';}
function nextIndustryQuizQuestion(){if(!industryAnswered)return;industryIndex++;industryAnswered=false;if(industryIndex<INDUSTRY_QUESTIONS.length)storeActivePractice({module:'industryQuiz',index:industryIndex,score:industryScore,answered:false,selected:null});renderIndustryQuestion();}


const INDUSTRY_PRACTICAL_QUESTIONS=[
{q:'主管说「作業を始める前に、手袋を交換してください。」你应该做什么？',c:['开始工作后再换手套','开始工作前更换手套','清洗机器','检查送货单'],a:1,why:'「～前に」表示在……之前；「手袋を交換する」是更换手套。'},
{q:'你发现原材料的数量和送货单不一致。应该怎样报告？',jp:'伝票と数量が違います。確認をお願いします。',c:['数量和送货单不一样，请确认。','商品已经全部出货。','机器已经修好了。','我想提前下班。'],a:0,why:'「伝票と数量が違います」说明送货单与数量不一致；「確認をお願いします」是请求确认。'},
{q:'这句话要求你怎样处理这批商品？',jp:'この商品は別にして、確認が終わるまで出荷しないでください。',c:['马上出货','将商品分开放置，确认结束前不要出货','把商品丢掉','继续包装'],a:1,why:'「別にして」表示分开放置；「確認が終わるまで」表示直到确认结束为止；「出荷しないでください」是请不要出货。'},
{q:'设备出现异常声音，向主管报告时哪句话最合适？',c:['機械は大丈夫です。','機械から変な音がしています。確認をお願いします。','早く帰りたいです。','商品を食べました。'],a:1,why:'先客观说明设备异常，再礼貌请求确认。不要擅自拆卸或维修设备。'},
{q:'主管说「温度を記録してから、次の作業に進んでください。」正确顺序是什么？',c:['先进行下一项工作，再记录温度','记录温度后再进行下一项工作','不需要记录','停止所有工作并离开'],a:1,why:'「～てから」表示做完前项动作之后再做后项动作。'},
{q:'发现包装密封不良时，哪种做法正确？',c:['自行贴胶带后放行','不报告，继续包装','按现场规定隔离并报告负责人','把问题产品混入合格品'],a:2,why:'包装异常可能影响产品质量，应按企业规定隔离并报告，不得擅自放行。'},
{q:'「手順書を確認しましたが、この作業の方法がわかりません。」表达了什么？',c:['我确认了操作手册，但不明白这项工作的做法','我已经完成全部工作','我不需要操作手册','我确认了出货数量'],a:0,why:'「確認しましたが」表示虽然确认了……但是……；「方法がわかりません」表示不明白方法。'},
{q:'你想请同事再说明一次，哪句话更礼貌？',c:['もう一度説明してください。','もう一度説明していただけますか。','説明は嫌いです。','早くしてください。'],a:1,why:'「～ていただけますか」是较礼貌的请求表达，适合工作场合。'},
{q:'标签日期与记录不一致，应该怎样处理？',c:['自己修改标签日期','忽略差异','报告主管并等待核实，不擅自更改','挑一个日期使用'],a:2,why:'日期和记录不一致属于需要核实的异常，应报告并按现场程序处理。'},
{q:'主管说「わからないことがあれば、作業を始める前に聞いてください。」意思是什么？',c:['有不懂的地方，请在开始工作前询问','工作结束后再问','不懂也要继续做','不要和主管交流'],a:0,why:'「～ことがあれば」表示如果有……；「作業を始める前に」表示开始工作之前。'}
];
let industryPracticalIndex=0,industryPracticalScore=0,industryPracticalAnswered=false,industryPracticalOrder=[],industryPracticalSaved=false;
function startIndustryPracticalExam(){
 if(!preparePracticeStart('industryPractical'))return;
 clearActivePractice('industryPractical');
 industryPracticalOrder=INDUSTRY_PRACTICAL_QUESTIONS.map((_,i)=>i).sort(()=>Math.random()-.5);
 industryPracticalIndex=0;industryPracticalScore=0;industryPracticalAnswered=false;industryPracticalSaved=false;
 storeActivePractice({module:'industryPractical',order:industryPracticalOrder.slice(),index:0,score:0,answered:false,selected:null});renderIndustryPracticalQuestion();
}
function resumeIndustryPracticalExam(){const p=state.activePractice;if(!p||p.module!=='industryPractical')return;const valid=Array.isArray(p.order)&&p.order.length===INDUSTRY_PRACTICAL_QUESTIONS.length&&new Set(p.order).size===INDUSTRY_PRACTICAL_QUESTIONS.length&&p.order.every(i=>Number.isInteger(i)&&i>=0&&i<INDUSTRY_PRACTICAL_QUESTIONS.length);if(!valid){clearActivePractice('industryPractical');renderResumePracticeNotice();return;}industryPracticalOrder=p.order.slice();industryPracticalIndex=Math.max(0,Math.min(industryPracticalOrder.length-1,Number.isInteger(p.index)?p.index:0));industryPracticalScore=Math.max(0,Math.min(industryPracticalIndex+(p.answered===true?1:0),Number.isInteger(p.score)?p.score:0));const q=INDUSTRY_PRACTICAL_QUESTIONS[industryPracticalOrder[industryPracticalIndex]];industryPracticalAnswered=p.answered===true&&Number.isInteger(p.selected)&&p.selected>=0&&p.selected<q.c.length;industryPracticalSaved=false;go('industry');renderIndustryPracticalQuestion();}
function renderIndustryPracticalQuestion(){
 const host=$('industryPracticalExam');if(!host)return;
 if(industryPracticalIndex>=industryPracticalOrder.length){
  if(industryPracticalSaved)return;industryPracticalSaved=true;
  const total=industryPracticalOrder.length,pct=Math.round(industryPracticalScore/total*100);
  if(!persistPracticeCompletion('industryPractical','industryExamSessions',{id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:industryPracticalScore,total,percent:pct})){industryPracticalSaved=false;renderPracticeSaveRetry(host,'renderIndustryPracticalQuestion');return;}
  host.innerHTML='<div class="notice">综合测验完成！答对 '+industryPracticalScore+' / '+total+' 题，正确率 '+pct+'%。'+(pct>=80?'现场表达与判断基础不错，可以继续挑战真实语速听力。':'建议回顾异常报告、工作顺序和礼貌请求表达后再练习。')+'</div><button class="btn" onclick="startIndustryPracticalExam()">重新测验</button>';return;
 }
 const q=INDUSTRY_PRACTICAL_QUESTIONS[industryPracticalOrder[industryPracticalIndex]];
 industryPracticalAnswered=state.activePractice?.module==='industryPractical'&&state.activePractice.index===industryPracticalIndex&&state.activePractice.answered===true;
 host.innerHTML='<div class="row" style="justify-content:space-between"><span class="pill">第 '+(industryPracticalIndex+1)+' / '+industryPracticalOrder.length+' 题</span><span class="sub">现场综合判断</span></div>'+(q.jp?'<div class="lesson" style="background:#eef4f8"><b>现场日语</b><p style="font-size:16px;color:#263b30">'+q.jp+'</p><button class="secondary" onclick="speak(INDUSTRY_PRACTICAL_QUESTIONS[industryPracticalOrder[industryPracticalIndex]].jp)"><svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg> 播放</button></div>':'')+'<b style="display:block;margin:12px 0">'+formatQuestionHtml(q.q)+'</b><div id="industryPracticalChoices" style="display:grid;gap:8px"></div><div id="industryPracticalFeedback"></div>';
 q.c.forEach((v,i)=>{const b=document.createElement('button');b.className='secondary';b.style.textAlign='left';b.style.whiteSpace='normal';b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>answerIndustryPractical(i);$('industryPracticalChoices').append(b);});
 if(industryPracticalAnswered&&Number.isInteger(state.activePractice.selected))answerIndustryPractical(state.activePractice.selected,true);
}
function answerIndustryPractical(choice,restoring=false){
 if(industryPracticalAnswered&&!restoring)return;const q=INDUSTRY_PRACTICAL_QUESTIONS[industryPracticalOrder[industryPracticalIndex]];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.c.length)return;
 industryPracticalAnswered=true;const ok=choice===q.a;if(ok&&!restoring)industryPracticalScore++;if(!restoring&&!ok)recordIndustryWrong('industryPractical',industryPracticalOrder[industryPracticalIndex],q,choice,q.c,q.a);
 if(!restoring)storeActivePractice({module:'industryPractical',order:industryPracticalOrder.slice(),index:industryPracticalIndex,score:industryPracticalScore,answered:true,selected:choice});
 applyAnswerFeedback($('industryPracticalChoices'),q.a,choice,!restoring);
 $('industryPracticalFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(ok?'回答正确！':'回答错误。')+'<br><b>正确答案：</b>'+q.c[q.a]+'<br><b>解析：</b>'+q.why+'</div><button class="btn" style="margin-top:10px" onclick="nextIndustryPracticalQuestion()">'+(industryPracticalIndex===industryPracticalOrder.length-1?'查看成绩':'下一题')+'</button>';
}
function nextIndustryPracticalQuestion(){if(!industryPracticalAnswered)return;industryPracticalIndex++;industryPracticalAnswered=false;if(industryPracticalIndex<industryPracticalOrder.length)storeActivePractice({module:'industryPractical',order:industryPracticalOrder.slice(),index:industryPracticalIndex,score:industryPracticalScore,answered:false,selected:null});renderIndustryPracticalQuestion();}

function recordIndustryWrong(module,index,q,selected,choices,answerIndex){
 const key=module+':'+index;state.industryWrong=Array.isArray(state.industryWrong)?state.industryWrong:[];
 const item={id:key,module,question:q.q||q.question||'',selected:choices[selected],answer:choices[answerIndex],why:q.why||'',reviewed:false,updatedAt:new Date().toISOString()};
 const at=state.industryWrong.findIndex(x=>x&&x.id===key);if(at>=0)state.industryWrong[at]=item;else state.industryWrong.push(item);
}
function renderWrongReview(){
 const host=$('wrongReviewArea');if(!host)return;const courses=Object.entries(state.courseWrong||{}).map(([key,x])=>({key,kind:'course',question:x.question,selected:x.selected,answer:x.answer,why:x.why}));
 const industry=(state.industryWrong||[]).filter(x=>!x.reviewed).map(x=>({key:x.id,kind:'industry',question:x.question,selected:x.selected,answer:x.answer,why:x.why}));
 const knowledge=(state.industryKnowledgeWrong||[]).filter(x=>!x.reviewed).map((x,i)=>({key:x.id||('knowledge:'+x.session+':'+x.q+':'+i),kind:'knowledge',question:x.q,selected:x.selected,answer:x.answer,why:x.why,source:x}));
 const entries=[...courses,...industry,...knowledge];if(!entries.length){host.innerHTML='<div class="notice">目前没有待复习错题。继续完成课程练习或专项训练，答错的题目会自动收集在这里。</div>';return;}
 host.innerHTML='<p class="sub">共 '+entries.length+' 道待复习错题，包含课程、模拟考试和食品制造业专项练习。</p>';
 entries.forEach(x=>{const card=document.createElement('div');card.className='lesson';const title=document.createElement('b');title.textContent=x.question||'未命名题目';const selected=document.createElement('p');selected.textContent='你的答案：'+(x.selected||'未记录');const answer=document.createElement('p');answer.textContent='正确答案：'+(x.answer||'未记录');const why=document.createElement('p');why.className='sub';why.textContent=x.why||'';const done=document.createElement('button');done.className='secondary';done.textContent='标记已复习';done.onclick=()=>{if(x.kind==='course')clearCourseWrong(x.key);else if(x.kind==='industry'){const item=(state.industryWrong||[]).find(v=>v&&v.id===x.key);if(item)item.reviewed=true;}else if(x.source)x.source.reviewed=true;save();renderWrongReview();};card.append(title,selected,answer,why,done);host.append(card);});
}


function renderListeningHome(){const toggle=$('listenShuffleToggle');if(toggle){toggle.textContent=listenShuffle?'恢复顺序':'随机打乱';toggle.setAttribute('aria-pressed',String(listenShuffle));toggle.classList.toggle('is-active',listenShuffle);}if(!listenActive){$('listenProgress').textContent='共30题 · N5 10题 / N4 12题 / 食品制造现场8题';$('listenArea').innerHTML='<button class="btn" onclick="startListeningQuiz()">开始听力练习</button>';}}
function startListeningQuiz(){if(!preparePracticeStart('basicListening'))return;resetListeningOrder();listenIndex=0;listenScore=0;listenAnswered=false;listenActive=true;storeActivePractice({module:'basicListening',index:listenOrder[listenIndex]??listenIndex,score:listenScore,answered:false,selected:null});renderListeningQuestion();}
function playListeningAudio(){const q=getListeningQuestion();if(q){if(window.KotonohaAudio)window.KotonohaAudio.setRate(listenRate);speak(q.audio);}}
function renderListeningQuestion(){const host=$('listenArea');if(!host)return;if(listenIndex>=LISTENING_QUESTIONS.length){if(!listenActive)return;listenActive=false;const pct=Math.round(listenScore/LISTENING_QUESTIONS.length*100);const rec={id:createSessionId(),date:today(),completedAt:new Date().toISOString(),score:listenScore,total:LISTENING_QUESTIONS.length,percent:pct};if(!persistPracticeCompletion('basicListening','listeningSessions',rec)){listenActive=true;renderPracticeSaveRetry(host,'renderListeningQuestion');return;}$('listenProgress').textContent='练习完成';host.innerHTML='<div class="notice">完成！答对 '+listenScore+' / '+LISTENING_QUESTIONS.length+' 题，正确率 '+pct+'%。</div><button class="btn" onclick="startListeningQuiz()">再练一次</button>';return;}const q=getListeningQuestion();listenAnswered=state.activePractice?.module==='basicListening'&&state.activePractice.index===(listenOrder[listenIndex]??listenIndex)&&state.activePractice.answered===true;$('listenProgress').textContent='第 '+(listenIndex+1)+' / '+LISTENING_QUESTIONS.length+' 题 · '+q.group;host.innerHTML='<div class="lesson"><p><b>第 '+(listenIndex+1)+' 题</b></p><button class="btn" onclick="playListeningAudio()">播放日语原声 / 重听</button><div style="display:flex;gap:8px;margin:10px 0"><button type="button" data-listen-rate="1" aria-pressed="'+(listenRate===1)+'" onclick="setListeningRate(1)">常速 1.0x</button><button type="button" data-listen-rate="0.8" aria-pressed="'+(listenRate===0.8)+'" onclick="setListeningRate(0.8)">慢速 0.8x</button></div><p style="margin-top:16px"><b>'+formatQuestionHtml(q.q)+'</b></p><div id="listenChoices" style="display:grid;gap:8px;margin-top:12px"></div><div id="listenFeedback"></div></div>';const choices=$('listenChoices');q.choices.forEach((c,i)=>{const button=document.createElement('button');button.className='secondary';button.style.textAlign='left';button.style.whiteSpace='normal';button.textContent=String.fromCharCode(65+i)+'. '+c;button.onclick=()=>answerListening(i);choices.append(button);});if(listenAnswered&&Number.isInteger(state.activePractice.selected))answerListening(state.activePractice.selected,true);}
function answerListening(choice,restoring=false){if(listenAnswered&&!restoring)return;const q=getListeningQuestion();if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;listenAnswered=true;const ok=choice===q.a;if(ok&&!restoring)listenScore++;if(!restoring&&!ok)recordIndustryWrong('basicListening',listenOrder[listenIndex]??listenIndex,q,choice,q.choices,q.a);if(!restoring)storeActivePractice({module:'basicListening',index:listenOrder[listenIndex]??listenIndex,score:listenScore,answered:true,selected:choice});applyAnswerFeedback($('listenChoices'),q.a,choice,!restoring);$('listenFeedback').innerHTML='<div class="notice" style="margin-top:12px">'+(ok?'回答正确！':'这题答错了。')+'<br><b>听力原文：</b>'+escapeAudioHtml(q.audio)+'<br><b>假名：</b>'+escapeAudioHtml(q.kana)+'<br><b>整句中文：</b>'+escapeAudioHtml(q.zh)+'<br><b>解题关键：</b>'+escapeAudioHtml(q.clue)+'<br><b>详细解析：</b>'+escapeAudioHtml(q.why)+'</div><button class="secondary" style="margin-top:10px" onclick="playListeningAudio()">重听原声对照</button><button class="btn" style="margin-top:10px;margin-left:8px" onclick="nextListeningQuestion()">'+(listenIndex===LISTENING_QUESTIONS.length-1?'查看成绩':'下一题')+'</button>';}
function nextListeningQuestion(){if(!listenAnswered)return;listenIndex++;listenAnswered=false;if(listenIndex<LISTENING_QUESTIONS.length)storeActivePractice({module:'basicListening',index:listenOrder[listenIndex]??listenIndex,score:listenScore,answered:false,selected:null});renderListeningQuestion();}

$('search').addEventListener('input',()=>{vocabVisibleLimit=30;renderWords();renderFlashcard()});$('filter').addEventListener('change',()=>{selectedVocabularyCategory=$('filter').value||'all';vocabVisibleLimit=30;renderWords();renderFlashcard()});$('vocabLessonToggle')?.addEventListener('click',()=>{vocabLessonFilter.enabled=!vocabLessonFilter.enabled;saveVocabLessonFilter();vocabVisibleLimit=30;renderWords();renderFlashcard();});
$('vocabLessonSelect')?.addEventListener('change',event=>{vocabLessonFilter.lesson=Math.min(25,Math.max(1,parseInt(event.target.value,10)||9));vocabLessonFilter.enabled=true;saveVocabLessonFilter();vocabVisibleLimit=30;renderWords();renderFlashcard();});
$('vocabStatusTabs')?.addEventListener('click',event=>{const button=event.target.closest('[data-vocab-status]');if(!button)return;vocabularyStatusFilter=button.dataset.vocabStatus;vocabVisibleLimit=30;renderWords();renderFlashcard();});$('grammarSearch').addEventListener('input',renderGrammar);
function today(){let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
$('toggleTimer').onclick=()=>state.timer.active?endTimer():startTimer();
const kotonohaStartTimer=startTimer,kotonohaEndTimer=endTimer;
startTimer=function(){kotonohaStartTimer();if(state.timer.active){$('toggleTimer').textContent='タイマー終了';$('timerState').textContent='学習時間を記録中';}};
endTimer=function(){kotonohaEndTimer();if(!state.timer.active){$('toggleTimer').textContent='タイマー開始';$('timerState').textContent='今回の学習を記録しました';}};
if(state.timer.active){$('toggleTimer').textContent='タイマー終了';$('timerState').textContent='学習時間を記録中';}else{$('toggleTimer').textContent='タイマー開始';$('timerState').textContent='学習時間を記録していません';}document.addEventListener('visibilitychange',()=>{if(document.hidden){if(window.KotonohaAudio){const engine=window.KotonohaAudio;Promise.resolve().then(()=>engine.stop());}shadowSessionToken++;resetShadowStandardPlayback(false);stopShadowPlayback();if(shadowRecorder&&shadowRecorder.state!=='inactive')stopShadowRecording();resetShadowRecognition();speakToken++;if('speechSynthesis'in window&&!flashcardEncouragementPlaying)Promise.resolve().then(()=>{if(!flashcardEncouragementPlaying)window.speechSynthesis.cancel();});}else if(activePage==='shadowing'){syncShadowRecordingControls();}});window.addEventListener('pagehide',()=>{if(window.KotonohaAudio){const engine=window.KotonohaAudio;Promise.resolve().then(()=>engine.stop());}shadowSessionToken++;resetShadowStandardPlayback(false);stopShadowPlayback();if(shadowRecorder&&shadowRecorder.state!=='inactive')stopShadowRecording();resetShadowRecognition();if(shadowUrl){URL.revokeObjectURL(shadowUrl);shadowUrl=null;shadowBlob=null;}speakToken++;if('speechSynthesis'in window)Promise.resolve().then(()=>window.speechSynthesis.cancel());});setInterval(()=>{let t=fmt(secondsToday());$('timer').textContent=t;$('progressTimer').textContent=t;if($('toggleTimer'))$('toggleTimer').textContent=state.timer.active?'タイマー終了':'タイマー開始';if($('timerState'))$('timerState').textContent=state.timer.active?'学習時間を記録中':'学習時間を記録していません';},1000);
function countPendingWrongAnswers(){return Object.keys(state.courseWrong||{}).length+(state.industryWrong||[]).filter(x=>!x.reviewed).length+(state.industryKnowledgeWrong||[]).filter(x=>!x.reviewed).length;}
function stats(){let n=state.known.length,w=countPendingWrongAnswers(),p=Math.round(n/WORDS.length*100);if($('myWords'))$('myWords').textContent=WORDS.length;if($('vocabTotal'))$('vocabTotal').textContent=WORDS.length;if($('myKnown'))$('myKnown').textContent=n;if($('myWrong'))$('myWrong').textContent=w;if($('progressText'))$('progressText').textContent=`已掌握 ${n} / ${WORDS.length} 条词汇（${p}%）；待复习 ${w} 条。`;if($('progressBar'))$('progressBar').style.width=p+'%';renderCourseProgress();renderHomeResumeCard();}
function renderCourseProgress(){const root=$('courseProgress');if(!root)return;const ids=Object.keys(state.courseResults||{});const wrong=Object.values(state.courseWrong||{});const exams=state.examSessions||[];if(!ids.length&&!wrong.length&&!exams.length){root.textContent='尚无课程练习记录。';return}root.innerHTML='';ids.sort((a,b)=>Number(a.slice(-2))-Number(b.slice(-2))).forEach(id=>{const r=state.courseResults[id]&&typeof state.courseResults[id]==='object'?state.courseResults[id]:{},l=LESSONS.find(x=>x.id===id),p=document.createElement('p'),score=Number.isFinite(r.score)?r.score:0,total=Number.isFinite(r.total)?r.total:0,percent=Number.isFinite(r.percentage)?r.percentage:Number.isFinite(r.percent)?r.percent:(total>0?Math.round(score/total*100):0);const levelBreakdown=r.levelBreakdown&&typeof r.levelBreakdown==='object'?Object.entries(r.levelBreakdown).map(([level,item])=>level+' '+item.correct+'/'+item.total+'题（'+item.percentage+'%）').join('；'):'';p.textContent=(l?l.title:id)+'：最近一次 '+score+'/'+total+' 题（'+percent+'%）'+(levelBreakdown?'｜分级：'+levelBreakdown:'');root.append(p)});if(exams.length){const h=document.createElement('b');h.textContent='N5 模拟考试记录';root.append(h);sortPracticeSessionsByCompletion(exams).slice(-5).reverse().forEach(r=>{const p=document.createElement('p');p.textContent=r.date+'：'+r.score+'/'+r.total+' 题（'+r.percent+'%）';root.append(p)})}const summary=document.createElement('p');summary.textContent='全部模块待复习错题：'+countPendingWrongAnswers()+' 道';root.append(summary);wrong.slice(-5).forEach(x=>{const p=document.createElement('p');p.textContent='错题：'+x.question+'｜正确答案：'+x.answer;root.append(p)})}
function openCoursePracticeRecords(event){if(event){event.preventDefault();event.stopPropagation();}renderCourseProgress();const snapshot=$('courseProgress').cloneNode(true);snapshot.removeAttribute('id');$('modalTitle').textContent='课程练习记录';$('modalContent').replaceChildren(snapshot);showModal();}
$('export').onclick=()=>{if(storageReadError){alert('本机原有学习记录无法读取，当前页面的数据可能不完整。请先导入一份有效备份恢复数据，再重新导出。');return}try{const payload={schemaVersion:'1.3.0',exportedAt:new Date().toISOString(),app:'japanese-learning-assistant',state:{...state,timer:{...(state.timer||{}),active:false,startedAt:null}}};const json=JSON.stringify(payload,null,2);const blob=new Blob([json],{type:'application/json;charset=utf-8'});if(blob.size>10*1024*1024){alert('备份文件超过10MB，当前版本暂不支持导入。请先在「数据备份」中检查并减少历史记录后再导出。');return}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='言和_KOTONOHA_学习记录备份-'+today()+'.json';a.style.display='none';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}catch(e){alert('备份导出失败，请检查浏览器是否允许下载文件。')}};
function validateBackupState(incoming){if(!incoming||typeof incoming!=='object'||Array.isArray(incoming))throw Error('备份结构不正确');const arrayKeys=['known','sessions','listeningSessions','examSessions','industryWrong','industryKnowledgeSessions','industryKnowledgeWrong','industryLanguageSessions','industryRoleplaySessions','industryExamSessions','industrySafetySessions','industryQuizSessions','industryListeningSessions'];const objectKeys=['wrong','lessonStatus','lessonStatusUpdatedAt','courseResults','courseWrong','courseWrongTombstones','timer','trioResults','reviewSchedule'];for(const key of arrayKeys){if(incoming[key]!==undefined&&!Array.isArray(incoming[key]))throw Error('备份数据格式不正确：'+key);if(Array.isArray(incoming[key])&&key!=='known'&&incoming[key].some(item=>!item||typeof item!=='object'||Array.isArray(item)||item.id!==undefined&&(typeof item.id!=='string'||!item.id.trim())))throw Error('备份记录格式不正确：'+key);}for(const key of objectKeys){if(incoming[key]!==undefined&&(!incoming[key]||typeof incoming[key]!=='object'||Array.isArray(incoming[key])))throw Error('备份数据格式不正确：'+key);}if(incoming.industryKnowledgeSessionId!==undefined&&typeof incoming.industryKnowledgeSessionId!=='string')throw Error('专业考核场次标识格式不正确');for(const key of ['lessonStatusUpdatedAt','courseWrongTombstones']){if(incoming[key]&&Object.entries(incoming[key]).some(([id,stamp])=>!id.trim()||typeof stamp!=='string'||!Number.isFinite(Date.parse(stamp))))throw Error(key==='lessonStatusUpdatedAt'?'课程状态时间戳格式不正确':'课程错题删除时间戳格式不正确');}for(const key of ['wrong','lessonStatus','lessonStatusUpdatedAt','courseResults','courseWrong','courseWrongTombstones']){if(incoming[key]&&Object.keys(incoming[key]).some(name=>['__proto__','prototype','constructor'].includes(name)))throw Error('备份包含不安全的数据键：'+key);}if(incoming.known&&incoming.known.some(x=>typeof x!=='string'))throw Error('词汇掌握记录格式不正确');if(incoming.industryWrong&&incoming.industryWrong.some(x=>typeof x.id!=='string'||!x.id.trim()||typeof x.module!=='string'||!x.module.trim()||typeof x.question!=='string'||typeof x.selected!=='string'||typeof x.answer!=='string'||typeof x.reviewed!=='boolean'))throw Error('食品制造业错题记录格式不正确');if(incoming.timer&&incoming.timer.startedAt!==null&&incoming.timer.startedAt!==undefined&&typeof incoming.timer.startedAt!=='number')throw Error('计时记录格式不正确');if(incoming.activePractice!==undefined&&incoming.activePractice!==null){const p=incoming.activePractice;const modules=['foundationLesson','mockExam','basicListening','industryListening','industryRoleplay','industrySafety','industryQuiz','industryPractical','industryKnowledge','industryLanguage'];if(!p||typeof p!=='object'||Array.isArray(p)||!modules.includes(p.module)||!Number.isInteger(p.index)||p.index<0||!Number.isInteger(p.score)||p.score<0||typeof p.answered!=='boolean'||p.score>p.index+(p.answered?1:0)|| (p.answered&&(!Number.isInteger(p.selected)||p.selected<0))||(!p.answered&&p.selected!==null))throw Error('未完成练习记录格式不正确');let total=0,choices=null;if(p.module==='mockExam'){if(!Array.isArray(p.questions)||!p.questions.length||p.questions.some(q=>!q||typeof q.question!=='string'||!q.question.trim()||!Array.isArray(q.choices)||q.choices.length<2||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.choices.length))throw Error('模拟考试题目记录不正确');total=p.questions.length;choices=p.questions[p.index]?.choices;}else if(p.module==='foundationLesson'){const lesson=FOUNDATION_LESSONS[p.lessonId];if(!lesson||!Array.isArray(lesson.questions)||!lesson.questions.length)throw Error('课程练习记录不正确');total=lesson.questions.length;choices=lesson.questions[p.index]?.[1];if(p.levelScores!==undefined&&(!p.levelScores||typeof p.levelScores!=='object'||Array.isArray(p.levelScores)||Object.values(p.levelScores).some(n=>!Number.isInteger(n)||n<0)))throw Error('课程练习分级成绩格式不正确');}else{const banks={basicListening:LISTENING_QUESTIONS,industryListening:INDUSTRY_LISTENING,industryRoleplay:INDUSTRY_ROLEPLAY,industrySafety:INDUSTRY_SAFETY_QUESTIONS,industryQuiz:INDUSTRY_QUESTIONS,industryPractical:INDUSTRY_PRACTICAL_QUESTIONS,industryKnowledge:INDUSTRY_KNOWLEDGE_QUESTIONS,industryLanguage:INDUSTRY_LANGUAGE_SAFETY};const bank=banks[p.module];if(!Array.isArray(bank)||!bank.length)throw Error('练习题库不可用');total=p.module==='industryPractical'?(Array.isArray(p.order)?p.order.length:0):bank.length;if(p.module==='industryPractical'&&(!Array.isArray(p.order)||p.order.length!==bank.length||new Set(p.order).size!==bank.length||p.order.some(i=>!Number.isInteger(i)||i<0||i>=bank.length)))throw Error('现场综合测验题目顺序不正确');choices=(p.module==='industryPractical'?bank[p.order[p.index]]:bank[p.index]);choices=choices&&(choices.choices||choices.c);}if(p.index>=total)throw Error('未完成练习题号超出范围');if(p.answered&&(!Array.isArray(choices)||p.selected>=choices.length))throw Error('未完成练习所选答案超出范围');if(p.module==='industryKnowledge'&&(typeof p.sessionId!=='string'||!p.sessionId.trim()))throw Error('专业考核场次记录不正确');}return true;}
if(state.activePractice!==null){try{validateBackupState({activePractice:state.activePractice});}catch(practiceError){console.warn('本机未完成练习进度无法恢复，已保留其他学习记录。',practiceError);state.activePractice=null;save();showStorageNotice('检测到一条无法恢复的未完成练习记录，已清除这条损坏的练习进度；其他词汇、成绩和错题记录均予以保留。');}}

function clearCourseWrong(key){if(!state.courseWrongTombstones||typeof state.courseWrongTombstones!=='object'||Array.isArray(state.courseWrongTombstones))state.courseWrongTombstones={};delete state.courseWrong[key];state.courseWrongTombstones[key]=new Date().toISOString();}
function createSessionId(){return 'session-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);}

let backupImportInProgress=false;$('import').onclick=()=>{if(backupImportInProgress)return;const f=$('importFile').files[0];if(!f){alert('请先选择备份文件');return}if(f.size>10*1024*1024){alert('备份文件超过10MB，暂不支持导入。');return}backupImportInProgress=true;const importButton=$('import');if(importButton)importButton.disabled=true;const finishImport=()=>{backupImportInProgress=false;if(importButton)importButton.disabled=false;};let reader;try{reader=new FileReader();}catch(constructorError){finishImport();alert('当前浏览器无法启动文件读取，请重新载入页面后重试。');return;}reader.onerror=()=>{finishImport();alert('文件读取失败，请重新选择备份文件。')};reader.onabort=()=>{finishImport();alert('文件读取已取消，当前学习数据未更改。')};reader.onload=()=>{try{const rawText=String(reader.result||'').replace(/^\uFEFF/,'');const data=JSON.parse(rawText);const backup=migrateBackupPayload(data);validateBackupState(backup.state);if(!confirm('即将合并备份数据：已有记录会保留，同类记录会去重，重复的单项设置以备份文件为准。学习计时会保持暂停。是否继续？'))return;const merged=mergeBackupState(state,backup.state);merged.timer={...(merged.timer||{}),active:false,startedAt:null,lastActivity:0};const previousRaw=KotonohaStorage.getItem(KEY),preImportBackup=previousRaw===null?JSON.stringify(state):previousRaw;if(!commitState(next=>{Object.keys(next).forEach(key=>delete next[key]);Object.assign(next,merged);},{allowRecovery:true,backupKey:KEY+'_autobackup_pre_import',backupValue:preImportBackup})){showStorageNotice('备份未能保存到浏览器，当前页面的学习数据未更改。请检查存储空间后重新导入备份。');alert('备份导入失败：浏览器无法保存数据。当前页面的学习数据未更改，请检查存储空间后重试。');return;}storageReadError=null;const notice=$('storageNotice');if(notice)notice.classList.add('hide');renderLessons();renderWords();renderFlashcard();renderIndustryProgress();renderWrongReview();renderResumePracticeNotice();stats();alert('备份导入成功，学习记录已写入当前浏览器。学习计时保持暂停状态。');}catch(e){const message=e.message==='备份版本暂不兼容'?'该备份版本暂不兼容，请使用本应用导出的备份文件。':e.message==='备份来源不匹配'?'备份文件来自其他应用，不能导入。':e.message&&e.message.startsWith('备份包含不支持的数据字段：')?'备份包含当前版本不支持的数据字段，请确认文件来自兼容版本的言和学习助手。':'无法读取备份文件，请确认文件完整且来自本应用。';alert(message);}finally{finishImport();}};try{reader.readAsText(f,'UTF-8');}catch(readError){finishImport();alert('无法启动文件读取，请重新选择备份文件。');}};
renderLessons();renderWords();renderFlashcard();renderGrammar();renderIndustryScenes();stats();if(state.timer.active){$('toggleTimer').textContent='タイマー終了';$('timerState').textContent='学習時間を記録中';}else{$('toggleTimer').textContent='タイマー開始';$('timerState').textContent='学習時間を記録していません';}if(state.activePractice?.module==='mockExam'&&Array.isArray(state.activePractice.questions)&&state.activePractice.questions.length&&state.activePractice.questions.every(q=>q&&typeof q.question==='string'&&Array.isArray(q.choices)&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length)&&Number.isInteger(state.activePractice.index)&&state.activePractice.index>=0&&state.activePractice.index<state.activePractice.questions.length&&Number.isInteger(state.activePractice.score)&&state.activePractice.score>=0&&state.activePractice.score<=state.activePractice.index+1&&(!state.activePractice.answered||(Number.isInteger(state.activePractice.selected)&&state.activePractice.selected>=0&&state.activePractice.selected<state.activePractice.questions[state.activePractice.index].choices.length))){examQuestions=state.activePractice.questions;examIndex=state.activePractice.index;examScore=Number.isInteger(state.activePractice.score)?state.activePractice.score:0;examActive=true;examAnswered=state.activePractice.answered===true;renderMockQuestion();}else if(state.activePractice?.module==='basicListening'&&Number.isInteger(state.activePractice.index)&&state.activePractice.index>=0&&state.activePractice.index<LISTENING_QUESTIONS.length&&Number.isInteger(state.activePractice.score)&&state.activePractice.score>=0&&state.activePractice.score<=state.activePractice.index+1&&(!state.activePractice.answered||(Number.isInteger(state.activePractice.selected)&&state.activePractice.selected>=0&&state.activePractice.selected<LISTENING_QUESTIONS[state.activePractice.index].choices.length))){listenIndex=state.activePractice.index;listenScore=Number.isInteger(state.activePractice.score)?state.activePractice.score:0;listenAnswered=state.activePractice.answered===true;listenActive=true;renderListeningQuestion();}else if(state.activePractice?.module==='industryListening'&&Number.isInteger(state.activePractice.index)&&state.activePractice.index>=0&&state.activePractice.index<INDUSTRY_LISTENING.length&&Number.isInteger(state.activePractice.score)&&state.activePractice.score>=0&&state.activePractice.score<=state.activePractice.index+1&&(!state.activePractice.answered||(Number.isInteger(state.activePractice.selected)&&state.activePractice.selected>=0&&state.activePractice.selected<INDUSTRY_LISTENING[state.activePractice.index].choices.length))){industryListenIndex=state.activePractice.index;industryListenScore=state.activePractice.score;industryListenAnswered=state.activePractice.answered===true;renderIndustryListening();}else if(state.activePractice?.module==='foundationLesson'&&FOUNDATION_LESSONS[state.activePractice.lessonId]&&Number.isInteger(state.activePractice.index)&&state.activePractice.index>=0&&state.activePractice.index<FOUNDATION_LESSONS[state.activePractice.lessonId].questions.length&&Number.isInteger(state.activePractice.score)&&state.activePractice.score>=0&&state.activePractice.score<=state.activePractice.index+(state.activePractice.answered?1:0)&&(!state.activePractice.answered||(Number.isInteger(state.activePractice.selected)&&state.activePractice.selected>=0&&state.activePractice.selected<FOUNDATION_LESSONS[state.activePractice.lessonId].questions[state.activePractice.index][1].length))){foundationCurrent=state.activePractice.lessonId;foundationIndex=state.activePractice.index;foundationScore=state.activePractice.score;foundationLevelScores={...(state.activePractice.levelScores||{})};foundationAnswered=state.activePractice.answered===true;renderResumePracticeNotice();}else if(state.activePractice){renderResumePracticeNotice();}renderResumePracticeNotice();

// Bridge hook (2026-12-19 统一复习队列+三练落盘): let kotonoha-v2-bridge
// write trioResults/reviewSchedule through the same transaction as the
// rest of jpStudyApp_v1, so backups include them and saves don't clobber.
window.KotonohaCommitState=function(mutator){return commitState(mutator);};
