(function(){'use strict';
 const notice=document.getElementById('storageNotice');
 function fail(message){if(notice){notice.textContent=message;notice.classList.remove('hide');notice.setAttribute('role','alert');}}
 Promise.all([fetch('./vocabulary.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('vocabulary.json '+r.status);return r.json();}),fetch('./audio-manifest.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('audio-manifest.json '+r.status);return r.json();}).catch(()=>({version:1,entries:{},textToEntry:{}}))]).then(([words,manifest])=>{
  if(!Array.isArray(words)||!manifest||!manifest.entries)throw new Error('课程数据格式不正确');
  window.KOTONOHA_WORDS=words;
  if(window.KotonohaAudio)window.KotonohaAudio.configure(manifest);
  const script=document.createElement('script');script.src='./assets/app.js?v=20261211-homelevels4';script.onerror=()=>fail('课程程序加载失败。请检查网络后重新打开页面；学习记录不会因此被清除。');script.onload=()=>{const reading=document.createElement('script');reading.src='./assets/short-reading.js?v=20261211-phase3';reading.onerror=()=>fail('短文読解コンテンツを読み込めませんでした。');document.body.append(reading);};document.body.append(script);
 }).catch(error=>{console.error('言和课程数据加载失败：',error);fail('课程数据暂时无法加载。请检查网络连接后重新打开页面；为保护学习记录，本次没有启动课程程序。');});
})();
