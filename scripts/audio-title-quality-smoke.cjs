'use strict';
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'audio-manifest.json'),'utf8'));
const master=JSON.parse(fs.readFileSync(path.join(root,'docs/M1_B_LESSONS_08_10_AUDIO_MASTER.json'),'utf8'));
const masterById=new Map(master.records.map(record=>[record.id,record]));
const normalizeText=value=>String(value||'').replace(/\s+/g,' ').trim();
const expected={'n5-l09':{label:'第9课',count:41},'n5-l10':{label:'第10课',count:31}};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p;try{p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)}catch{res.writeHead(400).end();return}const rel=p==='/'?'index.html':p.replace(/^\/+/,''),file=path.resolve(root,rel);if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return}fs.readFile(file,(e,b)=>{if(e){res.writeHead(404).end('Not found');return}res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(b)})});
function assert(ok,msg){if(!ok)throw new Error(msg)}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 try{
  await page.addInitScript(()=>{const key='jpStudyApp_v1',v=JSON.parse(localStorage.getItem(key)||'{}');v.lessonStatus={...(v.lessonStatus||{}),'n5-l09':'in_progress','n5-l10':'in_progress'};localStorage.setItem(key,JSON.stringify(v))});
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.KotonohaAudio&&window.__KOTONOHA_TEST__);
  let total=0;
  for(const [lessonId,meta] of Object.entries(expected)){
   await page.evaluate(id=>window.__KOTONOHA_TEST__.openLesson(id),lessonId);
   const rows=page.locator('#modalContent [data-audio-entry-row]'),buttons=page.locator('#modalContent .lesson-audio-library button[data-audio-entry]');
   assert(await rows.count()===meta.count,meta.label+' row count mismatch: '+await rows.count());
   assert(await buttons.count()===meta.count,meta.label+' button count mismatch: '+await buttons.count());
   const modalText=await page.locator('#modalContent').innerText();
   assert(!/(?:dialogue|example|listen|word)_n5_l(?:08|09|10)_/i.test(modalText),meta.label+' internal audio key leaked anywhere in the lesson modal');
   for(let i=0;i<meta.count;i++){
    const row=rows.nth(i),button=buttons.nth(i),id=await row.getAttribute('data-audio-entry-row'),buttonId=await button.getAttribute('data-audio-entry');
    const visible=(await row.innerText()).trim();
    assert(id===buttonId,meta.label+' row/button audio ID mismatch: '+id);
    assert(!/(?:dialogue|example|listen|word)_n5_l(?:08|09|10)_/i.test(visible),meta.label+' internal audio key leaked into visible title: '+visible);
    assert(!visible.includes(id),meta.label+' internal ID visible in card text: '+id);
    assert(/[ぁ-んァ-ン一-龯]/.test(visible),meta.label+' card lacks Japanese title: '+id);
    const entry=manifest.entries[id];
    assert(entry&&entry.src&&entry.lesson===meta.label,meta.label+' manifest entry missing: '+id);
    const source=masterById.get(id);
    assert(source&&source.kana===entry.reading,meta.label+' Japanese reading/VOICEVOX source mismatch: '+id);
    assert(entry.zh&&normalizeText(visible).includes(normalizeText(entry.zh)),meta.label+' Chinese translation missing: '+id);
    assert(normalizeText(visible).includes(normalizeText(entry.text)),meta.label+' visible Japanese title does not match manifest text: '+id);
    const onclick=await button.getAttribute('onclick');
    assert(!onclick||!onclick.includes(id),meta.label+' audio ID duplicated outside data attributes: '+id);
   }
   console.log('TITLE CHECK PASSED: '+meta.label+' '+meta.count+'/'+meta.count+' cards show Japanese titles and Chinese translations; no internal audio keys are visible.');
   const before=await page.evaluate(()=>KotonohaAudio.getDiagnostics().fallbackCount);
   for(let i=0;i<meta.count;i++){
    const button=buttons.nth(i),id=await button.getAttribute('data-audio-entry'),entry=manifest.entries[id];
    await button.click();
    await page.waitForFunction(wanted=>{const d=KotonohaAudio.getDiagnostics();return d.lastEntryId===wanted&&['playing','ended','error'].includes(d.lastPlaybackEvent)},id,{timeout:10000});
    const d=await page.evaluate(()=>KotonohaAudio.getDiagnostics());
    assert(d.lastEntryId===id,meta.label+' wrong audio entry: '+id+' / '+JSON.stringify(d));
    const pathname=new URL(d.lastSrc, 'http://127.0.0.1').pathname;
    const actualSrc=pathname.startsWith('/')?pathname.slice(1):pathname;
    assert(actualSrc===entry.src,meta.label+' wrong MP3 path for '+id+': '+d.lastSrc+' (normalized: '+actualSrc+')');
    assert(['playing','ended'].includes(d.lastPlaybackEvent),meta.label+' playback error for '+id+': '+JSON.stringify(d));
    assert(d.fallbackCount===before,meta.label+' device voice fallback occurred for '+id);
    assert(!/待补|设备语音/.test(d.lastStatus),meta.label+' fallback status visible for '+id);
    total++;
   }
   if(lessonId==='n5-l09'){
    for(const id of ['example_n5_l09_kara_01','example_n5_l09_kara_02','example_n5_l09_kara_03']){
     const inline=page.locator('#modalContent button[data-audio-entry="'+id+'"]');
     assert(await inline.count()>=1,'Expected at least one playable grammar example/library button for '+id);
     const beforeInline=await page.evaluate(()=>KotonohaAudio.getDiagnostics().fallbackCount);
     await inline.first().click();
     await page.waitForFunction(wanted=>{const d=KotonohaAudio.getDiagnostics();return d.lastEntryId===wanted&&['playing','ended','error'].includes(d.lastPlaybackEvent)},id,{timeout:10000});
     const d=await page.evaluate(()=>KotonohaAudio.getDiagnostics());
     const inlinePathname=new URL(d.lastSrc,'http://127.0.0.1').pathname;const inlineActualSrc=inlinePathname.startsWith('/')?inlinePathname.slice(1):inlinePathname;assert(inlineActualSrc===manifest.entries[id].src&&['playing','ended'].includes(d.lastPlaybackEvent)&&d.fallbackCount===beforeInline,'Grammar example audio mismatch/fallback: '+id+' (normalized: '+inlineActualSrc+')');
    }
   }
   const after=await page.evaluate(()=>KotonohaAudio.getDiagnostics().fallbackCount);
   assert(after===before,meta.label+' fallback count changed');
   console.log('AUDIO CONTENT CHECK PASSED: '+meta.label+' '+meta.count+'/'+meta.count+' entries played their exact regenerated MP3 with 0 fallback.');
  }
  assert(total===72,'Expected 72 lesson 9-10 audio entries, got '+total);
  assert(errors.length===0,'Browser errors: '+errors.join(' | '));
  console.log('LESSON 9-10 TITLE/AUDIO QUALITY PASS: '+total+'/72 exact entries, visible keys 0, fallback 0, browser errors 0.');
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
