'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const app=fs.readFileSync('assets/app.js','utf8'),scene=fs.readFileSync('assets/scene-dialogues.js','utf8');
const short=[...app.matchAll(/\{jp:"([^"]*)",kana:"([^"]*)",group:"([^"]*)",zh:"([^"]*)",tokens:(\[[^\]]*\])/g)].map(m=>({jp:m[1],tokens:JSON.parse(m[5])}));
const turns=[...scene.matchAll(/\{role:'(?:staff|user)',jp:"([^"]*)",kana:"([^"]*)",tokens:(\[[^\]]*\])/g)].map(m=>({jp:m[1],tokens:JSON.parse(m[3])}));
assert.equal(short.length,50);assert.equal(turns.length,48);
for(const [i,line] of [...short,...turns].entries()){
 assert.ok(line.tokens.length,'empty tokens '+(i+1));
 assert.equal(line.tokens.map(x=>x.text).join(''),line.jp,'text mismatch '+(i+1));
 for(const token of line.tokens){
  for(const key of ['text','ruby','role','label'])assert.ok(Object.hasOwn(token,key),'missing '+key);
  if(/[一-龯々]/.test(token.text))assert.ok(token.ruby.length,'missing ruby for '+token.text);
  assert.ok(!['内容','实词','名词或表达'].includes(token.label),'ambiguous label '+token.label+' in '+line.jp);
 }
 for(const suffix of ['ございます','いらっしゃいませ','ました','ませんでした','でした']){
  if(line.jp.includes(suffix))assert.ok(line.tokens.some(token=>token.text===suffix),'split polite suffix '+suffix+' in '+line.jp);
 }
}
for(const [i,line] of [...short,...turns].entries()){
 for(const token of line.tokens){assert.notEqual(token.label,'动词词干','legacy label in sentence '+(i+1)+': '+token.text);if(token.text.includes('ください'))assert.equal(token.label,'请求表达','request label in sentence '+(i+1)+': '+token.text);}
}
for(const [i,line] of turns.entries()){
 for(const token of line.tokens){
  assert.notEqual(token.label,'动词词干','legacy label in scene line '+(i+1)+': '+token.text);
  if(token.text.includes('ください'))assert.equal(token.label,'请求表达','request label in scene line '+(i+1)+': '+token.text);
  assert.ok(!(token.label==='形容词'&&/ください/.test(token.text)),'てください mislabel in scene line '+(i+1));
 }
}
const bank=turns.find(x=>x.jp==='本日はどのようなご用件でしょうか。');
assert.ok(bank?.tokens.some(x=>x.text==='どのような'&&x.label==='固定搭配'),'どのような token missing');
assert.ok(bank?.tokens.some(x=>x.text==='でしょう'&&x.label==='礼貌助动词'),'でしょう token missing');
assert.ok(!bank.tokens.some(x=>x.text==='で'||x.text==='しょう'),'でしょう still split');
const greeting=short.find(x=>x.jp==='お先に失礼します。');
assert.ok(greeting?.tokens.some(x=>x.text==='お先に'&&x.label==='固定搭配'),'お先に label incorrect');
console.log('PASS: 50 short + 48 scene tokens; exact text/ruby; all ください requests, no legacy verb-stem label, bank expression fixed.');
