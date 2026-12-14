'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const app=fs.readFileSync('assets/app.js','utf8'),scene=fs.readFileSync('assets/scene-dialogues.js','utf8');
const short=[...app.matchAll(/\{jp:"([^"]*)",kana:"([^"]*)",group:"([^"]*)",zh:"([^"]*)",tokens:(\[[^\]]*\])/g)];
const turns=[...scene.matchAll(/\{role:'(?:staff|user)',jp:"([^"]*)",kana:"([^"]*)",tokens:(\[[^\]]*\])/g)];
assert.equal(short.length,50);assert.equal(turns.length,48);
for(const [i,m] of short.entries()){const a=JSON.parse(m[5]);assert.equal(a.map(x=>x.text).join(''),m[1],'short '+(i+1));for(const x of a){for(const k of ['text','ruby','role','label'])assert.ok(Object.hasOwn(x,k),'missing '+k);if(/[一-龯々]/.test(x.text))assert.ok(x.ruby.length,'missing ruby for '+x.text);}}
for(const [i,m] of turns.entries()){const a=JSON.parse(m[3]);assert.equal(a.map(x=>x.text).join(''),m[1],'scene '+(i+1));for(const x of a){for(const k of ['text','ruby','role','label'])assert.ok(Object.hasOwn(x,k),'missing '+k);if(/[一-龯々]/.test(x.text))assert.ok(x.ruby.length,'missing ruby for '+x.text);}}
console.log('PASS 98/98 structured token arrays, exact Japanese text and required fields.');