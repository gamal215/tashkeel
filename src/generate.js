// ---------- توليد تدريبات التشكيل ----------
// generate({ type, count, level, seed })
//   type: ending | interior | sentence | mixed
//   ending:   أكمل حركة آخر الكلمة المحددة (البدائل صور الكلمة نفسها)
//   interior: أكمل الحركة الناقصة داخل الكلمة (معجمية، تُحفظ)
//   sentence: شكّل أواخر كل كلمات الجملة (المبني يُعرض جاهزًا)

import { SENTENCES } from './bank.js';
import { reasonFor } from './engine.js';
import { makeRng } from './rng.js';
import { canon, kindOf, stripEnding, variantsFor } from './endings.js';
import { interiorSpots, maskInterior, MARKS } from './interior.js';

const sentencesAt = (level) => SENTENCES.filter((s) => s.level <= level);

// كل المواضع القابلة لتدريب الخاتمة: (جملة، موضع)
const endingPool = (level) => {
  const out = [];
  for (const s of sentencesAt(level)) {
    s.words.forEach((x, i) => {
      if (kindOf(x.w, x.sign) !== 'mabni') out.push({ s, x, i });
    });
  }
  return out;
};

const interiorPool = (level) => {
  const out = [];
  for (const s of sentencesAt(level)) {
    s.words.forEach((x, i) => {
      const { spots } = interiorSpots(x.w);
      for (const p of spots) out.push({ s, x, i, p });
    });
  }
  return out;
};

const withTarget = (s, i, shown) =>
  s.words.map((w2, j) => (j === i ? '«' + shown + '»' : canon(w2.w))).join(' ');

const makeEnding = (rng, { s, x, i }) => {
  const v = variantsFor(x.w, x.sign);
  if (v.correct !== canon(x.w)) return null; // لا تمرين بلا يقين
  const choices = rng.shuffle([v.correct, ...v.distractors]);
  return {
    type: 'ending', level: s.level,
    prompt: 'أَكْمِلْ تَشْكِيلَ آخِرِ الكَلِمَةِ المُحَدَّدَةِ:',
    text: withTarget(s, i, v.stem),
    choices, answer: choices.indexOf(v.correct),
    answerWord: canon(x.w), reason: reasonFor(x),
  };
};

const makeInterior = (rng, { s, x, i, p }) => {
  const m = maskInterior(x.w, p);
  if (!m) return null;
  const distract = MARKS.filter((k) => k !== m.answer);
  const choices = rng.shuffle([m.answer, ...distract]);
  return {
    type: 'interior', level: s.level,
    prompt: 'أَكْمِلِ الحَرَكَةَ النَّاقِصَةَ دَاخِلَ الكَلِمَةِ المُحَدَّدَةِ:',
    text: withTarget(s, i, m.masked),
    choices, answer: choices.indexOf(m.answer),
    answerWord: m.original,
    reason: 'حَرَكَةٌ دَاخِلَ الكَلِمَةِ تُحْفَظُ مَعَ رَسْمِهَا؛ الصَّوَابُ «' + m.original + '» مِنْ بَنْكِ الجُمَلِ.',
  };
};

const makeSentence = (rng, s) => {
  const items = [];
  const fixed = [];
  for (const x of s.words) {
    if (kindOf(x.w, x.sign) === 'mabni') { fixed.push({ word: canon(x.w), reason: reasonFor(x) }); continue; }
    const v = variantsFor(x.w, x.sign);
    if (v.correct !== canon(x.w)) { fixed.push({ word: canon(x.w), reason: reasonFor(x) }); continue; }
    const choices = rng.shuffle([v.correct, ...v.distractors]);
    items.push({ stem: v.stem, choices, answer: choices.indexOf(v.correct), word: v.correct, reason: reasonFor(x) });
  }
  if (!items.length) return null;
  return {
    type: 'sentence', level: s.level,
    prompt: 'شَكِّلْ أَوَاخِرَ كَلِمَاتِ الجُمْلَةِ:',
    items, fixed,
    text: s.words.map((x) => (kindOf(x.w, x.sign) === 'mabni' ? canon(x.w) : '«' + stripEnding(x.w, x.sign) + '»')).join(' '),
  };
};

export const generate = ({ type = 'mixed', count = 8, level = 3, seed = 1 } = {}) => {
  const rng = makeRng(seed);
  const ep = endingPool(level);
  const ip = interiorPool(level);
  const ss = sentencesAt(level);
  const out = [];
  let guard = count * 40;
  while (out.length < count && guard-- > 0) {
    const t = type === 'mixed' ? rng.pick(['ending', 'interior', 'sentence']) : type;
    const ex = t === 'ending' ? makeEnding(rng, rng.pick(ep))
      : t === 'interior' ? makeInterior(rng, rng.pick(ip))
      : makeSentence(rng, rng.pick(ss));
    if (ex) out.push(ex);
  }
  return out;
};
