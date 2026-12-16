(function(){'use strict';
const data=window.KOTONOHA_DEMONSTRATIVE_WORKBENCH;
if(!data||!Array.isArray(data.modules))return;
const $=id=>document.getElementById(id);
let active=false,sourcePage='home',sourceScroll=0,sourceExpandedLevels=[],moduleIndex=0,answers={};
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function render(){
 const module=data.modules[moduleIndex];
 $('dw-module-tabs').innerHTML=data.modules.map((m,i)=>'<button type="button" class="dw-module-tab '+(i===moduleIndex?'active':'')+'" data-dw-module="'+i+'" aria-pressed="'+(i===moduleIndex)+'">'+esc(m.label)+'</button>').join('');
 $('dw-module-description').textContent=module.description;
 $('dw-groups').innerHTML=module.groups.map(group=>'<section class="dw-group"><h3>'+esc(group.typeLabel)+'</h3><div class="dw-item-grid">'+group.items.map(item=>'<article class="dw-item" id="'+esc(item.id)+'"><div class="dw-item-top"><strong>'+esc(item.term)+'</strong><span>'+esc(item.distance)+'</span></div><p class="dw-reading">'+esc(item.reading)+'</p><p class="dw-meaning">'+esc(item.meaning)+'</p><p class="dw-rule">'+esc(item.rule)+'</p><div class="dw-example"><b>'+esc(item.exampleJp)+'</b><small>'+esc(item.exampleKana)+'</small><span>'+esc(item.exampleZh)+'</span></div></article>').join('')+'</div></section>').join('');
 $('dw-traps').innerHTML=module.traps.map((trap,i)=>'<article class="dw-trap"><div class="dw-trap-label">易错提醒 '+(i+1)+'</div><p class="dw-mistake">'+esc(trap.mistake)+'</p><p class="dw-fix">'+esc(trap.fix)+'</p><p class="dw-trap-note">'+esc(trap.note)+'</p></article>').join('');
 $('dw-quizzes').innerHTML=module.quizzes.map((q,i)=>{const selected=answers[q.id],done=Number.isInteger(selected),correct=done&&selected===q.answer;return '<article class="dw-question" data-dw-question="'+esc(q.id)+'"><h3>练习 '+(i+1)+'</h3><p class="dw-prompt">'+esc(q.prompt)+'</p><div class="dw-options">'+q.options.map((option,j)=>'<button type="button" data-dw-answer="'+j+'" data-dw-qid="'+esc(q.id)+'" class="'+(done&&j===selected?(correct?'is-correct':'is-wrong'):'')+'" '+(done?'disabled':'')+'>'+esc(option)+'</button>').join('')+'</div>'+(done?'<p class="dw-feedback '+(correct?'good':'bad')+'" aria-live="polite">'+(correct?'回答正确！':'再看一下正确答案：'+esc(q.options[q.answer])+'。')+esc(q.explanation)+'</p>':'<p class="dw-feedback" aria-live="polite">请选择一个答案。</p>')+'</article>';}).join('');
}
function open(){
 if(active)return;
 const visible=[...document.querySelectorAll('main > section')].find(x=>!x.classList.contains('hide')&&!x.id.startsWith('vw-')&&!x.id.startsWith('dw-'));
 sourcePage=visible?visible.id:'home';sourceScroll=window.scrollY;
 sourceExpandedLevels=['N5','N4','N3'].filter(level=>{const list=$(level==='N5'?'n5LessonList':level.toLowerCase()+'LessonList');return list&&!list.classList.contains('hide');});
 if(typeof window.go==='function')window.go('home');
 document.querySelectorAll('main > section').forEach(x=>x.classList.add('hide'));
 $('dw-workbench').classList.remove('hide');active=true;
 const tabs=document.querySelector('.tabs');if(tabs)tabs.classList.add('dw-nav-hidden');
 document.querySelectorAll('.dw-back').forEach(button=>button.textContent=sourcePage==='home'?'← 返回首页':'← 返回课程');
 window.scrollTo(0,0);
}
function back(){
 if(!active)return;active=false;
 const tabs=document.querySelector('.tabs');if(tabs)tabs.classList.remove('dw-nav-hidden');
 if(typeof window.go==='function')window.go(sourcePage);
 if(sourcePage==='courses')['N5','N4','N3'].forEach(level=>{const list=$(level==='N5'?'n5LessonList':level.toLowerCase()+'LessonList'),trigger=$(level.toLowerCase()+'LevelTrigger');if(list){const expanded=sourceExpandedLevels.includes(level);list.classList.toggle('hide',!expanded);if(trigger)trigger.setAttribute('aria-expanded',String(expanded));}});
 window.scrollTo(0,sourceScroll);
}
function mount(){
 const home=$('home'),courses=$('courses'),main=document.querySelector('main');if(!home||!courses||!main||$('dw-workbench'))return;
 const entry=()=>{const wrap=document.createElement('div');wrap.className='dw-entry-grid';wrap.innerHTML='<button type="button" class="dw-entry" data-dem-open><span>🧭 指示词工作台</span><small>对比物品、地点与礼貌方向指示词</small></button>';return wrap;};
 home.insertBefore(entry(),home.firstChild);courses.insertBefore(entry(),courses.firstChild);
 const page=document.createElement('section');page.id='dw-workbench';page.className='page hide';
 page.innerHTML='<button type="button" class="secondary dw-back" data-dem-back>← 返回首页</button><h2 class="section">🧭 指示词工作台</h2><p class="sub">先判断指代对象与距离，再区分单独使用和修饰名词的形式。</p><div class="dw-panel"><div id="dw-module-tabs" class="dw-module-tabs"></div><p id="dw-module-description" class="dw-module-description"></p><div id="dw-groups"></div></div><section class="dw-section"><h3>⚠️ 易错提示</h3><div id="dw-traps"></div></section><section class="dw-section"><h3>✍️ 小测验</h3><div id="dw-quizzes"></div><button type="button" class="secondary dw-reset" data-dw-reset>重新练习本模块</button></section>';
 main.append(page);render();
}
document.addEventListener('click',event=>{
 if(event.target.closest('[data-dem-open]')){open();return;}
 if(event.target.closest('[data-dem-back]')){back();return;}
 const tab=event.target.closest('[data-dw-module]');if(tab){moduleIndex=Number(tab.dataset.dwModule);render();return;}
 const option=event.target.closest('[data-dw-answer]');if(option){const q=data.modules[moduleIndex].quizzes.find(item=>item.id===option.dataset.dwQid);if(!q||Object.prototype.hasOwnProperty.call(answers,q.id))return;answers[q.id]=Number(option.dataset.dwAnswer);render();return;}
 if(event.target.closest('[data-dw-reset]')){data.modules[moduleIndex].quizzes.forEach(q=>delete answers[q.id]);render();}
});
mount();
window.KotonohaDemonstrativeWorkbench={data,render};
})();
