/* 跟读容错比对单元测试样例 (Quinn 2026-12-21 迎えます误判) */
const fs=require('fs');
globalThis.KOTONOHA_WORDS=JSON.parse(fs.readFileSync('vocabulary.json','utf8'));
const M=require('../assets/speech-match.js');
let fail=0;
function check(name,heard,targets,expect){
  const got=M.matches(heard,targets);
  const ok=got===expect;
  if(!ok)fail++;
  console.log((ok?'PASS':'FAIL'),name,'heard=',JSON.stringify(heard),'targets=',JSON.stringify(targets),'expect=',expect,'got=',got,
    'norm=',M.normalize(Array.isArray(heard)?heard[0]:heard));
}
/* Quinn 实案: 念对迎えます, 识别成向かいます -> 判对 */
check('迎えます vs 向かいます',['向かいます'],['迎えます','むかえます'],true);
check('むかいます vs むかえます',['むかいます'],['むかえます'],true);
check('完全一致',['迎えます'],['迎えます','むかえます'],true);
check('假名一致',['むかえます'],['迎えます','むかえます'],true);
check('5候选里有一个接近',['むかいます','むかえます','むかえまし'],['むかえます'],true);
/* 明显不同词仍判错 */
check('迎えます vs 帰ります',['帰ります'],['迎えます','むかえます'],false);
check('むかえます vs かえります',['かえります'],['むかえます'],false);
check('眠い vs 寒い',['寒い'],['眠い','ねむい'],false);
check('ねむい vs ねむり(1字全错短词)',['ねむり'],['ねむい'],false);
check('暑い vs 寒い',['さむい'],['暑い','あつい'],false);
check('完全无关',['ありがとうございます'],['むかえます'],false);
check('空识别',[''],['むかえます'],false);
/* 易混容错 */
check('促音缺失 ざっし->ざし',['ざし'],['ざっし'],true);
check('长音缺失 コーヒー->こひ',['こひ'],['こーひー'],true);
check('清浊 かぜ->かせ',['かせ'],['かぜ'],true);
check('拗音 きょう->きよう',['きよう'],['きょう'],true);
check('助词は->わ',['わたしわがくせいです'],['わたしはがくせいです'],true);
/* 长句容错与放水防线 */
check('长句1字出入',['わたしはまいあさろくじにおきます'],['わたしはまいあさろくじにおきます'],true);
check('长句え/い出入',['あしたともだちとえいがをみます'],['あしたともだちとえいがをみます'],true);
check('长句念错半句',['わたしはまいあさ'],['わたしはまいあさろくじにおきます'],false);
check('长句完全不同',['きょうはいいてんきですね'],['わたしはまいあさろくじにおきます'],false);
check('仓鼠句 家にいたい识别假名',['いえにいたい'],['家にいたい','いえにいたい'],true);
check('仓鼠句 お腹が空いたえ/い',['おなかがすいた'],['お腹が空いた','おなかがすいた'],true);
console.log(fail?('FAILED '+fail):'ALL PASS');
process.exit(fail?1:0);
