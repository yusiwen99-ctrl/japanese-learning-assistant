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
console.log('PASS 98/98 token arrays: exact Japanese text, complete ruby, specific labels, and unified polite suffixes.');
