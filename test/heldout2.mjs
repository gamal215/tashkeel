// المحجوزة ٢: اثنتا عشرة حركة داخلية في كلمات جديدة،
// كُتبت المواضع والإجابات يدويًا قبل تشغيل المحرك، وشُغّل مرة واحدة.
import { canon, interiorSpots, maskInterior } from '../src/all.js';

// [الكلمة، الحرف المستهدف (يُبحث عن أول موضع متحرك يطابقه من القائمة)، الحركة]
const CASES = [
  ['مَكْتَبَةٌ', 'ت', 'َ'],
  ['سُلَّمٌ', 'س', 'ُ'],
  ['مِفْتَاحٌ', 'ت', 'َ'],
  ['عُصْفُورٌ', 'ف', 'ُ'],
  ['تِلْمِيذٌ', 'م', 'ِ'],
  ['مُسْتَشْفًى', 'ش', 'ْ'],
  ['حَقِيبَةٌ', 'ق', 'ِ'],
  ['صَبَّاحٌ', 'ص', 'َ'],
  ['مُهَنْدِسٌ', 'د', 'ِ'],
  ['قَارِئٌ', 'ق', 'َ'],
  ['يَتْسَاءَلُ', 'س', 'َ'],
  ['خُزَامَى', 'خ', 'ُ'],
];

let pass = 0, fail = 0;
for (const [w, ch, mark] of CASES) {
  const { L, spots } = interiorSpots(w);
  const at = spots.find((i) => L[i].c === ch);
  const m = at === undefined ? null : maskInterior(w, at);
  if (m && m.answer === mark && m.masked !== canon(w) && m.original === canon(w)) pass++;
  else { fail++; console.log('MISS', w, ch, 'got', m && m.answer, 'want', mark); }
}
console.log(`المحجوزة ٢: ${pass}/${CASES.length}`);
process.exit(fail ? 1 : 0);
