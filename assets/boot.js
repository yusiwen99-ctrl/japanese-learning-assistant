(function(){'use strict';
 const notice=document.getElementById('storageNotice');
 const STATIC_CACHE='kotonoha-static-v1';
 function fail(message){if(notice){notice.textContent=message;notice.classList.remove('hide');notice.setAttribute('role','alert');}}
 async function loadJson(path,optional){
  try{
   const response=await fetch(path,{cache:'no-cache'});
   if(!response.ok)throw new Error(path+' '+response.status);
   const copy=response.clone();
   if(window.caches&&typeof window.caches.open==='function')window.caches.open(STATIC_CACHE).then(cache=>cache.put(path,copy)).catch(()=>{});
   return await response.json();
  }catch(error){
   try{
    if(window.caches&&typeof window.caches.open==='function'){
     const cache=await window.caches.open(STATIC_CACHE);
     const cached=await cache.match(path);
     if(cached)return await cached.json();
    }
   }catch(cacheError){console.warn('离线课程数据缓存不可用：',cacheError);}
   if(optional)return {version:1,entries:{},textToEntry:{}};
   throw error;
  }
 }
 Promise.all([loadJson('./vocabulary.json',false),loadJson('./audio-manifest.json',true)]).then(([words,manifest])=>{
  if(!Array.isArray(words)||!manifest||!manifest.entries)throw new Error('课程数据格式不正确');
  window.KOTONOHA_WORDS=words;
  if(window.KotonohaAudio)window.KotonohaAudio.configure(manifest);
  const script=document.createElement('script');script.src='./assets/app.js';script.onerror=()=>fail('课程程序加载失败。请检查网络后重新打开页面；学习记录不会因此被清除。');document.body.append(script);
 }).catch(error=>{console.error('言和课程数据加载失败：',error);fail('课程数据暂时无法加载。请检查网络连接后重新打开页面；如果曾成功打开过网站，请确认浏览器允许网站缓存。为保护学习记录，本次没有启动课程程序。');});
})();
