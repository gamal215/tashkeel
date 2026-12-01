// ---------- الواجهة العامة ----------
export { canon, kindOf, stripEnding, buildForm, formOf, variantsFor } from './endings.js';
export { interiorSpots, maskInterior, MARKS } from './interior.js';
export { generate } from './generate.js';
export { SENTENCES, sentenceText, BANK_STATS } from './bank.js';
export { reasonFor, verifySentence } from './engine.js';
export { ROLES, SIGN_NAME } from './grammar.js';
export { parse, render, strip } from './letters.js';
export { makeRng } from './rng.js';
