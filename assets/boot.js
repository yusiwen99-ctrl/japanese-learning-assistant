(function(){'use strict';
 const notice=document.getElementById('storageNotice');
 function fail(message){if(notice){notice.textContent=message;notice.classList.remove('hide');notice.setAttribute('role','alert');}}
 Promise.all([fetch('./vocabulary.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('vocabulary.json '+r.status);return r.json();}),fetch('./audio-manifest.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('audio-manifest.json '+r.status);return r.json();}).catch(()=>({version:1,entries:{},textToEntry:{}})),fetch('./curriculum_n4.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('curriculum_n4.json '+r.status);return r.json();})]).then(([words,manifest,n4Curriculum])=>{
  if(!Array.isArray(words)||!manifest||!manifest.entries||!Array.isArray(n4Curriculum)||n4Curriculum.length!==5||!['n4-l01','n4-l02','n4-l03','n4-l04','n4-l05'].every(id=>n4Curriculum.some(item=>item.id===id)))throw new Error('课程数据格式不正确');
  window.KOTONOHA_WORDS=words;
  window.KOTONOHA_N4_CURRICULUM=n4Curriculum;
  if(window.KotonohaAudio)window.KotonohaAudio.configure(manifest);
  Promise.all([
fetch('./data/chapter1_prep.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('chapter1_prep.json '+r.status);return r.json();}),
fetch('./data/chapter2_japan.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('chapter2_japan.json '+r.status);return r.json();}),
fetch('./data/chapter3_global.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('chapter3_global.json '+r.status);return r.json();}),
fetch('./data/free_culture.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('free_culture.json '+r.status);return r.json();})
]).then(([chapter1,chapter2,chapter3,freeCulture])=>{
 window.KOTONOHA_READING_SOURCES={chapter1_prep:chapter1,chapter2_japan:chapter2,chapter3_global:chapter3,free_culture:freeCulture};
 const script=document.createElement('script');script.src='./assets/app.js?v=20261214-n4-dialogue-turns-v2';script.onerror=()=>fail('课程程序加载失败。请检查网络后重新打开页面；学习记录不会因此被清除。');script.onload=()=>{const scene=document.createElement('script');scene.src='./assets/scene-dialogues.js?v=20261214-n4-inline-shadow-v2';scene.onerror=()=>fail('情景对话模块加载失败，请刷新页面重试。');scene.onload=()=>{const breakdown=document.createElement('script');breakdown.src='./assets/speaking-token-breakdown.js?v=20261214-token-grid-v1';breakdown.onerror=()=>fail('词块拆解模块加载失败，请刷新页面重试。');document.body.append(breakdown);};document.body.append(scene);const reading=document.createElement('script');reading.src='./assets/short-reading.js?v=20261212-ios-modal-failclosed-v2';reading.onerror=()=>fail('短文読解コンテンツを読み込めませんでした。');document.body.append(reading);const workbenchStyle=document.createElement('link');workbenchStyle.rel='stylesheet';workbenchStyle.href='./assets/verb-workbench.css?v=20261214-workbench-classification-v9';document.head.append(workbenchStyle);const workbench=document.createElement('script');workbench.src='./assets/verb-workbench.js?v=20261214-workbench-classification-v9';workbench.onerror=()=>fail('动词工作台与自学锦囊加载失败，请刷新页面重试。');document.body.append(workbench);};document.body.append(script);
 }).catch(error=>{console.error('短文読解数据加载失败：',error);fail('短文读解章节数据暂时无法加载，请检查网络后重新打开页面。');});
 }).catch(error=>{console.error('言和课程数据加载失败：',error);fail('课程数据暂时无法加载。请检查网络连接后重新打开页面；为保护学习记录，本次没有启动课程程序。');});
})();
