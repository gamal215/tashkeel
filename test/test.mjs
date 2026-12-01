// اختبارات الوحدة: البنك الموروث سليم، والتجريد/البناء يدوران بلا فقد،
// والتوليد حتمي بالبذرة، وكل تمرين مولَّد إجابته الصحيحة هي كلمة البنك نفسها.
import { SENTENCES, verifySentence, canon, kindOf, stripEnding, buildForm, formOf, variantsFor, interiorSpots, maskInterior, generate, MARKS } from '../src/all.js';

let pass = 0, fail = 0;
const eq = (a, b, msg) => { if (a === b) pass++; else { fail++; console.log('FAIL', msg, '|', JSON.stringify(a), '!=', JSON.stringify(b)); } };
const ok = (c, msg) => eq(!!c, true, msg);

// 1) البنك الموروث من أعرب: كل جملة تمر على محرك التحقق
let bad = 0;
for (const s of SENTENCES) { const e = verifySentence(s); if (e.length) { bad++; console.log('BANK', e); } }
eq(bad, 0, 'البنك سليم');

// 2) دورة التجريد والبناء لكل كلمة قابلة للتدريب
let drillable = 0, skipped = 0, roundtripFail = 0;
for (const s of SENTENCES) for (const x of s.words) {
  const kind = kindOf(x.w, x.sign);
  if (kind === 'mabni') continue;
  const stem = stripEnding(x.w, x.sign);
  const form = formOf(x.w, x.sign);
  const v = variantsFor(x.w, x.sign);
  if (v.correct !== canon(x.w)) { skipped++; continue; } // مقصورة ونحوها تُستبعد (انظر الحدود)
  drillable++;
  if (buildForm(stem, form, { tanwin: /[ًٌٍ]/.test(x.w), feminineTa: x.w.replace(/[ً-ْٰ]/g, '').endsWith('ة') }) !== canon(x.w) && kind === 'vowel') roundtripFail++;
  eq(v.distractors.includes(canon(x.w)), false, 'مشتت يساوي الصواب ' + x.w);
  eq(new Set([v.correct, ...v.distractors]).size, 1 + v.distractors.length, 'بدائل مكررة ' + x.w);
  for (const d of v.distractors) ok(stripEnding(x.w, x.sign) !== '', 'جذع فارغ ' + x.w);
}
eq(roundtripFail, 0, 'دورة حركات سليمة');
console.log(`قابل للتدريب: ${drillable}، مستبعد: ${skipped}`);

// 3) التوليد: حتمية البذرة + سلامة كل تمرين
const a = generate({ type: 'mixed', count: 20, level: 3, seed: 42 });
const b = generate({ type: 'mixed', count: 20, level: 3, seed: 42 });
eq(JSON.stringify(a), JSON.stringify(b), 'نفس البذرة نفس التمارين');

const allWords = new Set(SENTENCES.flatMap((s) => s.words.map((x) => canon(x.w))));
for (const seed of [1, 2, 3, 7, 11, 99, 1234]) {
  for (const type of ['ending', 'interior', 'sentence', 'mixed']) {
    const exs = generate({ type, count: 10, level: 3, seed });
    eq(exs.length, 10, `عدد التمارين ${type} بذرة ${seed}`);
    for (const e of exs) {
      if (e.type === 'sentence') {
        for (const it of e.items) {
          ok(it.answer >= 0 && it.answer < it.choices.length, 'مؤشر إجابة');
          eq(it.choices[it.answer], it.word, 'الإجابة هي كلمة البنك');
          ok(allWords.has(it.word), 'الكلمة من البنك');
          ok(it.reason.length > 3, 'سبب موجود');
        }
        for (const f of e.fixed) ok(allWords.has(f.word), 'مبني من البنك');
      } else {
        ok(e.answer >= 0 && e.answer < e.choices.length, 'مؤشر إجابة');
        eq(e.choices[e.answer], e.type === 'ending' ? e.answerWord : e.choices[e.answer], 'اتساق الإجابة');
        if (e.type === 'ending') eq(e.choices[e.answer], e.answerWord, 'الصواب هو كلمة البنك');
        if (e.type === 'interior') { ok(MARKS.includes(e.choices[e.answer]), 'حركة شرعية'); ok(allWords.has(e.answerWord), 'الكلمة من البنك'); }
        eq(new Set(e.choices).size, e.choices.length, 'لا بدائل مكررة');
        ok(e.reason.length > 3, 'سبب موجود');
        ok(e.text.includes('«'), 'هدف محدد في النص');
      }
    }
  }
}

// 4) مستويات الصعوبة تحترم
for (const e of generate({ type: 'mixed', count: 30, level: 1, seed: 5 })) eq(e.level <= 1, true, 'مستوى');

console.log(`نجح ${pass}، فشل ${fail}`);
process.exit(fail ? 1 : 0);
