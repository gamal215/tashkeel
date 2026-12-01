var Tashkeel = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/all.js
  var all_exports = {};
  __export(all_exports, {
    BANK_STATS: () => BANK_STATS,
    MARKS: () => MARKS,
    ROLES: () => ROLES,
    SENTENCES: () => SENTENCES,
    SIGN_NAME: () => SIGN_NAME,
    buildForm: () => buildForm,
    canon: () => canon,
    formOf: () => formOf,
    generate: () => generate,
    interiorSpots: () => interiorSpots,
    kindOf: () => kindOf,
    makeRng: () => makeRng,
    maskInterior: () => maskInterior,
    parse: () => parse,
    reasonFor: () => reasonFor,
    render: () => render,
    sentenceText: () => sentenceText,
    strip: () => strip,
    stripEnding: () => stripEnding,
    variantsFor: () => variantsFor,
    verifySentence: () => verifySentence
  });

  // src/letters.js
  var DIACRITICS = /[ً-ْٰ]/g;
  var VOWEL_MARK = { "\u064E": "f", "\u064F": "d", "\u0650": "k", "\u0652": "s" };
  var TANWIN_MARK = { "\u064B": "f", "\u064C": "d", "\u064D": "k" };
  var parse = (w) => {
    const out = [];
    for (const ch of w) {
      if (VOWEL_MARK[ch]) {
        const last = out[out.length - 1];
        if (last) last.v = VOWEL_MARK[ch];
      } else if (TANWIN_MARK[ch]) {
        const last = out[out.length - 1];
        if (last) {
          last.v = TANWIN_MARK[ch];
          last.tanwin = true;
        }
      } else if (ch === "\u0651") {
        const last = out[out.length - 1];
        if (last) last.shadda = true;
      } else if (ch === "\u0670") {
        out.push({ c: "\u0627", v: "", shadda: false, tanwin: false, kh: true });
      } else {
        out.push({ c: ch, v: "", shadda: false, tanwin: false });
      }
    }
    return out;
  };
  var MARK_OF = { f: "\u064E", d: "\u064F", k: "\u0650", s: "\u0652" };
  var TANWIN_OF = { f: "\u064B", d: "\u064C", k: "\u064D" };
  var render = (letters) => letters.map((l) => {
    let s = l.c;
    if (l.shadda) s += "\u0651";
    if (l.tanwin) s += TANWIN_OF[l.v];
    else if (l.v) s += MARK_OF[l.v];
    return s;
  }).join("");
  var strip = (w) => w.replace(DIACRITICS, "");

  // src/endings.js
  var VOWEL_SIGNS = ["d", "f", "k", "p"];
  var lastVoweledIndex = (L) => {
    for (let i = L.length - 1; i >= 0; i--) if (L[i].v && L[i].v !== "s") return i;
    return -1;
  };
  var isSilentAlif = (l) => l && l.c === "\u0627" && !l.v && !l.shadda && !l.tanwin;
  var kindOf = (wRaw, sign) => {
    const w = canon(wRaw);
    if (sign === "b" || sign === "s") return "mabni";
    if (VOWEL_SIGNS.includes(sign)) return "vowel";
    if (sign === "w") return "plural";
    if (sign === "a") return "dual";
    if (sign === "n") return "verb5";
    if (sign === "y") {
      const L = parse(w);
      const ya = L[L.length - 2];
      return ya && ya.c === "\u064A" && ya.v === "s" ? "dual" : "plural";
    }
    return "mabni";
  };
  var stripEnding = (wRaw, sign) => {
    const w = canon(wRaw);
    const kind = kindOf(w, sign);
    const L = parse(w);
    if (kind === "mabni") return w;
    if (kind === "vowel") {
      const i = lastVoweledIndex(L);
      if (i < 0) return w;
      const afterTanwinAlif0 = L[i].tanwin && L[i].v === "f" && isSilentAlif(L[i + 1]);
      if (i < L.length - 1 && !afterTanwinAlif0) return w;
      const x = { ...L[i], v: "", tanwin: false };
      let out2 = [...L.slice(0, i), x, ...L.slice(i + 1)];
      if (L[i].tanwin && L[i].v === "f" && isSilentAlif(L[i + 1])) out2 = out2.filter((_, j) => j !== i + 1);
      return render(out2);
    }
    const drop = kind === "dual" ? 2 : 2;
    let out = L.slice(0, L.length - drop);
    const last = out[out.length - 1];
    if (last && last.v) out = [...out.slice(0, -1), { ...last, v: "", tanwin: false }];
    return render(out);
  };
  var clone = (L) => L.map((l) => ({ ...l }));
  var buildForm = (stem, form, { tanwin = false, feminineTa = false } = {}) => {
    const L = parse(stem);
    const put = (v, tn) => {
      const last = { ...L[L.length - 1], v, tanwin: tn };
      const out = [...clone(L.slice(0, -1)), last];
      if (tn && v === "f" && !feminineTa) out.push({ c: "\u0627", v: "", shadda: false, tanwin: false });
      return render(out);
    };
    const push = (s) => render(clone(L)) + s;
    switch (form) {
      case "d":
        return put("d", tanwin);
      case "f":
        return put("f", tanwin);
      case "k":
        return put("k", tanwin);
      case "w":
        return push("\u064F\u0648\u0646\u064E");
      case "yPlural":
        return push("\u0650\u064A\u0646\u064E");
      case "a":
        return push("\u064E\u0627\u0646\u0650");
      case "yDual":
        return push("\u064E\u064A\u0652\u0646\u0650");
      case "nNasb": {
        const last = { ...L[L.length - 1], v: "d", tanwin: false };
        return render([...clone(L.slice(0, -1)), last]) + "\u0648\u0627";
      }
      default:
        return stem;
    }
  };
  var canon = (w) => render(parse(w));
  var formOf = (wRaw, sign) => {
    const w = canon(wRaw);
    const kind = kindOf(w, sign);
    if (kind === "vowel") {
      const L = parse(w);
      const i = lastVoweledIndex(L);
      return i >= 0 ? L[i].v : "";
    }
    if (kind === "plural") return sign === "y" ? "yPlural" : "w";
    if (kind === "dual") return sign === "y" ? "yDual" : "a";
    if (kind === "verb5") return "w";
    return "";
  };
  var variantsFor = (wRaw, sign) => {
    const w = canon(wRaw);
    const kind = kindOf(w, sign);
    const stem = stripEnding(w, sign);
    if (kind === "vowel") {
      const L0 = parse(w);
      const iLast = lastVoweledIndex(L0);
      const afterTanwinAlif = iLast >= 0 && L0[iLast].tanwin && L0[iLast].v === "f" && isSilentAlif(L0[iLast + 1]);
      if (iLast >= 0 && iLast < L0.length - 1 && !afterTanwinAlif) return { stem: w, kind: "lexical", correct: w, distractors: [] };
      const L = parse(w);
      const i = lastVoweledIndex(L);
      const tanwin = i >= 0 && L[i].tanwin;
      const feminineTa = i >= 0 && L[i].c === "\u0629";
      const correct = formOf(w, sign);
      const others = ["d", "f", "k"].filter((c) => c !== correct);
      return {
        stem,
        kind,
        correct: buildForm(stem, correct, { tanwin, feminineTa }),
        distractors: others.map((c) => buildForm(stem, c, { tanwin, feminineTa }))
      };
    }
    if (kind === "plural") {
      const correct = sign === "y" ? "yPlural" : "w";
      const other = correct === "w" ? "yPlural" : "w";
      return { stem, kind, correct: buildForm(stem, correct), distractors: [buildForm(stem, other)] };
    }
    if (kind === "dual") {
      const correct = sign === "y" ? "yDual" : "a";
      const other = correct === "a" ? "yDual" : "a";
      return { stem, kind, correct: buildForm(stem, correct), distractors: [buildForm(stem, other)] };
    }
    if (kind === "verb5") {
      return { stem, kind, correct: buildForm(stem, "w"), distractors: [buildForm(stem, "nNasb")] };
    }
    return { stem: w, kind, correct: w, distractors: [] };
  };

  // src/interior.js
  var MARKS = ["\u064E", "\u064F", "\u0650", "\u0652"];
  var MARK_CHAR = { f: "\u064E", d: "\u064F", k: "\u0650", s: "\u0652" };
  var interiorSpots = (w) => {
    const L = parse(w);
    let lastV = -1;
    for (let i = L.length - 1; i >= 0; i--) if (L[i].v) {
      lastV = i;
      break;
    }
    const spots = [];
    L.forEach((l, i) => {
      if (i < lastV && l.v && !l.tanwin) spots.push(i);
    });
    return { L, spots };
  };
  var maskInterior = (wRaw, i) => {
    const w = canon(wRaw);
    const L = parse(w).map((l) => ({ ...l }));
    const mark = MARK_CHAR[L[i].v];
    if (!mark) return null;
    L[i] = { ...L[i], v: "" };
    return { masked: render(L), answer: mark, original: w };
  };

  // src/grammar.js
  var ROLES = {
    FI3L_MADI: "\u0641\u0639\u0644 \u0645\u0627\u0636\u064D",
    FI3L_MUDARI: "\u0641\u0639\u0644 \u0645\u0636\u0627\u0631\u0639",
    FI3L_AMR: "\u0641\u0639\u0644 \u0623\u0645\u0631",
    FA3IL: "\u0641\u0627\u0639\u0644",
    MAF3UL: "\u0645\u0641\u0639\u0648\u0644 \u0628\u0647",
    MUBTADA: "\u0645\u0628\u062A\u062F\u0623",
    KHABAR: "\u062E\u0628\u0631",
    MAJRUR: "\u0627\u0633\u0645 \u0645\u062C\u0631\u0648\u0631",
    HARF_JAR: "\u062D\u0631\u0641 \u062C\u0631",
    HARF: "\u062D\u0631\u0641",
    NA3T: "\u0646\u0639\u062A",
    HAL: "\u062D\u0627\u0644",
    TAMYIZ: "\u062A\u0645\u064A\u064A\u0632",
    ZARF: "\u0638\u0631\u0641 \u0632\u0645\u0627\u0646",
    MUDAF: "\u0645\u0636\u0627\u0641 \u0625\u0644\u064A\u0647"
  };
  var ROLE_SIGNS = {
    "\u0641\u0627\u0639\u0644": ["d", "w", "a", "n", "b"],
    "\u0645\u0641\u0639\u0648\u0644 \u0628\u0647": ["f", "y", "p", "b"],
    "\u0645\u0628\u062A\u062F\u0623": ["d", "w", "a", "b"],
    "\u062E\u0628\u0631": ["d", "w", "a", "b"],
    "\u0627\u0633\u0645 \u0645\u062C\u0631\u0648\u0631": ["k", "y"],
    "\u0646\u0639\u062A": ["d", "f", "k", "w", "a", "y", "p", "b"],
    // يتبع منعوته؛ يفحصه المحرك مقارنة به
    "\u062D\u0627\u0644": ["f", "y", "p"],
    "\u062A\u0645\u064A\u064A\u0632": ["f", "y", "p", "k"],
    "\u0638\u0631\u0641 \u0632\u0645\u0627\u0646": ["f"],
    "\u0645\u0636\u0627\u0641 \u0625\u0644\u064A\u0647": ["k", "y"],
    "\u0641\u0639\u0644 \u0645\u0627\u0636\u064D": ["b"],
    "\u0641\u0639\u0644 \u0645\u0636\u0627\u0631\u0639": ["d", "n", "f", "s"],
    "\u0641\u0639\u0644 \u0623\u0645\u0631": ["b", "s"],
    "\u062D\u0631\u0641 \u062C\u0631": ["b"],
    "\u062D\u0631\u0641": ["b"]
  };
  var SIGN_NAME = {
    d: "\u0627\u0644\u0636\u0645\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629 \u0639\u0644\u0649 \u0622\u062E\u0631\u0647",
    w: "\u0627\u0644\u0648\u0627\u0648 \u0644\u0623\u0646\u0647 \u062C\u0645\u0639 \u0645\u0630\u0643\u0631 \u0633\u0627\u0644\u0645",
    a: "\u0627\u0644\u0623\u0644\u0641 \u0644\u0623\u0646\u0647 \u0645\u062B\u0646\u0649",
    n: "\u062B\u0628\u0648\u062A \u0627\u0644\u0646\u0648\u0646 \u0644\u0623\u0646\u0647 \u0645\u0646 \u0627\u0644\u0623\u0641\u0639\u0627\u0644 \u0627\u0644\u062E\u0645\u0633\u0629",
    f: "\u0627\u0644\u0641\u062A\u062D\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629 \u0639\u0644\u0649 \u0622\u062E\u0631\u0647",
    y: "\u0627\u0644\u064A\u0627\u0621 \u0644\u0623\u0646\u0647 \u0645\u062B\u0646\u0649 \u0623\u0648 \u062C\u0645\u0639 \u0645\u0630\u0643\u0631 \u0633\u0627\u0644\u0645",
    k: "\u0627\u0644\u0643\u0633\u0631\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629 \u0639\u0644\u0649 \u0622\u062E\u0631\u0647",
    b: "\u0645\u0628\u0646\u064A\u060C \u0641\u0644\u0627 \u0639\u0644\u0627\u0645\u0629 \u0638\u0627\u0647\u0631\u0629 \u0639\u0644\u064A\u0647",
    p: "\u0627\u0644\u0643\u0633\u0631\u0629 \u0646\u064A\u0627\u0628\u0629 \u0639\u0646 \u0627\u0644\u0641\u062A\u062D\u0629 \u0644\u0623\u0646\u0647 \u062C\u0645\u0639 \u0645\u0624\u0646\u062B \u0633\u0627\u0644\u0645",
    s: "\u0627\u0644\u0633\u0643\u0648\u0646"
  };
  var RULES = [
    {
      id: "verb-sentence",
      name: "\u0627\u0644\u062C\u0645\u0644\u0629 \u0627\u0644\u0641\u0639\u0644\u064A\u0629: \u0627\u0644\u0641\u0639\u0644 \u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0648\u0627\u0644\u0645\u0641\u0639\u0648\u0644 \u0628\u0647",
      card: "\u0627\u0644\u062C\u0645\u0644\u0629 \u0627\u0644\u0641\u0639\u0644\u064A\u0629 \u062A\u0628\u062F\u0623 \u0628\u0641\u0639\u0644\u060C \u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0627\u0633\u0645 \u0645\u0631\u0641\u0648\u0639 \u064A\u062F\u0644 \u0639\u0644\u0649 \u0645\u0646 \u0642\u0627\u0645 \u0628\u0627\u0644\u0641\u0639\u0644\u060C \u0648\u0627\u0644\u0645\u0641\u0639\u0648\u0644 \u0628\u0647 \u0627\u0633\u0645 \u0645\u0646\u0635\u0648\u0628 \u064A\u062F\u0644 \u0639\u0644\u0649 \u0645\u0646 \u0648\u0642\u0639 \u0639\u0644\u064A\u0647 \u0627\u0644\u0641\u0639\u0644. \u0627\u0633\u0623\u0644 \u0628\u0645\u0646\u061F \u0644\u062A\u062C\u062F \u0627\u0644\u0641\u0627\u0639\u0644\u060C \u0648\u0628\u0645\u0627\u0630\u0627 \u0623\u0648 \u0628\u0645\u064E\u0646\u0652\u061F \u0628\u0639\u062F \u0627\u0644\u0641\u0639\u0644 \u0644\u062A\u062C\u062F \u0627\u0644\u0645\u0641\u0639\u0648\u0644 \u0628\u0647.",
      examples: ["\u0643\u064E\u062A\u064E\u0628\u064E \u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F \u0627\u0644\u062F\u064E\u0651\u0631\u0652\u0633\u064E: \u0627\u0644\u062A\u0644\u0645\u064A\u0630 \u0641\u0627\u0639\u0644 \u0645\u0631\u0641\u0648\u0639\u060C \u0648\u0627\u0644\u062F\u0631\u0633 \u0645\u0641\u0639\u0648\u0644 \u0628\u0647 \u0645\u0646\u0635\u0648\u0628", "\u064A\u064E\u0644\u0652\u0639\u064E\u0628\u064F \u0627\u0644\u0623\u064E\u0648\u0652\u0644\u064E\u0627\u062F\u064F: \u0627\u0644\u0623\u0648\u0644\u0627\u062F \u0641\u0627\u0639\u0644 \u0645\u0631\u0641\u0648\u0639"]
    },
    {
      id: "noun-sentence",
      name: "\u0627\u0644\u062C\u0645\u0644\u0629 \u0627\u0644\u0627\u0633\u0645\u064A\u0629: \u0627\u0644\u0645\u0628\u062A\u062F\u0623 \u0648\u0627\u0644\u062E\u0628\u0631",
      card: "\u0627\u0644\u062C\u0645\u0644\u0629 \u0627\u0644\u0627\u0633\u0645\u064A\u0629 \u062A\u0628\u062F\u0623 \u0628\u0627\u0633\u0645: \u0623\u0648\u0644\u0647\u0627 \u0645\u0628\u062A\u062F\u0623 \u0645\u0631\u0641\u0648\u0639\u060C \u0648\u0645\u0627 \u064A\u064F\u062A\u0645\u0651 \u0627\u0644\u0645\u0639\u0646\u0649 \u062E\u0628\u0631 \u0645\u0631\u0641\u0648\u0639. \u0648\u0627\u0644\u0645\u0628\u062A\u062F\u0623 \u0648\u0627\u0644\u062E\u0628\u0631 \u0642\u062F \u064A\u0643\u0648\u0646\u0627\u0646 \u0645\u0628\u0646\u064A\u064A\u0646 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639\u060C \u0643\u0647\u0630\u0627 \u0648\u0627\u0644\u0636\u0645\u0627\u0626\u0631.",
      examples: ["\u0627\u0644\u0639\u0650\u0644\u0652\u0645\u064F \u0646\u064F\u0648\u0631\u064C: \u0627\u0644\u0639\u0644\u0645 \u0645\u0628\u062A\u062F\u0623\u060C \u0648\u0646\u0648\u0631 \u062E\u0628\u0631", "\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064F\u0648\u0646\u064E \u0645\u064F\u062C\u0652\u062A\u064E\u0647\u0650\u062F\u064F\u0648\u0646\u064E: \u064A\u0631\u0641\u0639\u0627\u0646 \u0628\u0627\u0644\u0648\u0627\u0648 \u0644\u0623\u0646\u0647\u0645\u0627 \u062C\u0645\u0639 \u0645\u0630\u0643\u0631 \u0633\u0627\u0644\u0645"]
    },
    {
      id: "jar",
      name: "\u0627\u0644\u062C\u0627\u0631 \u0648\u0627\u0644\u0645\u062C\u0631\u0648\u0631",
      card: "\u062D\u0631\u0641 \u0627\u0644\u062C\u0631 (\u0645\u0650\u0646\u060C \u0625\u0650\u0644\u064E\u0649\u060C \u0639\u064E\u0644\u064E\u0649\u060C \u0641\u0650\u064A\u060C \u0628\u0650\u060C \u0644\u0650\u060C \u0639\u064E\u0646\u0652...) \u064A\u062F\u062E\u0644 \u0639\u0644\u0649 \u0627\u0644\u0627\u0633\u0645 \u0641\u064A\u062C\u0631\u0651\u0647: \u0627\u0644\u0627\u0633\u0645 \u0628\u0639\u062F \u062D\u0631\u0641 \u0627\u0644\u062C\u0631 \u0627\u0633\u0645 \u0645\u062C\u0631\u0648\u0631\u060C \u0648\u0639\u0644\u0627\u0645\u0629 \u062C\u0631\u0647 \u0627\u0644\u0643\u0633\u0631\u0629\u060C \u0623\u0648 \u0627\u0644\u064A\u0627\u0621 \u0641\u064A \u0627\u0644\u0645\u062B\u0646\u0649 \u0648\u062C\u0645\u0639 \u0627\u0644\u0645\u0630\u0643\u0631 \u0627\u0644\u0633\u0627\u0644\u0645. \u0648\u0627\u0644\u0645\u0636\u0627\u0641 \u0625\u0644\u064A\u0647 \u0645\u062C\u0631\u0648\u0631 \u0623\u064A\u0636\u064B\u0627 \u0628\u0627\u0644\u0625\u0636\u0627\u0641\u0629: \u0628\u064E\u0627\u0628\u064F \u0627\u0644\u0645\u064E\u062F\u0652\u0631\u064E\u0633\u064E\u0629\u0650. \u0648\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 (\u062C\u0627\u0631 \u0648\u0645\u062C\u0631\u0648\u0631) \u064A\u0642\u0639 \u062E\u0628\u0631\u064B\u0627 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639.",
      examples: ["\u0630\u064E\u0647\u064E\u0628\u064E \u0625\u0650\u0644\u064E\u0649 \u0627\u0644\u0645\u064E\u062F\u0652\u0631\u064E\u0633\u064E\u0629\u0650: \u0625\u0644\u0649 \u062D\u0631\u0641 \u062C\u0631\u060C \u0648\u0627\u0644\u0645\u062F\u0631\u0633\u0629 \u0627\u0633\u0645 \u0645\u062C\u0631\u0648\u0631 \u0628\u0627\u0644\u0643\u0633\u0631\u0629", "\u0633\u064E\u0644\u064E\u0651\u0645\u0652\u062A\u064F \u0639\u064E\u0644\u064E\u0649 \u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u064A\u0652\u0646\u0650: \u0627\u0644\u0645\u0639\u0644\u0645\u064A\u0646 \u0645\u062C\u0631\u0648\u0631 \u0628\u0627\u0644\u064A\u0627\u0621"]
    },
    {
      id: "na3t-hal",
      name: "\u0627\u0644\u0646\u0639\u062A \u0648\u0627\u0644\u062D\u0627\u0644",
      card: "\u0627\u0644\u0646\u0639\u062A \u064A\u062A\u0628\u0639 \u0627\u0644\u0645\u0646\u0639\u0648\u062A \u0641\u064A \u0625\u0639\u0631\u0627\u0628\u0647: \u0645\u0631\u0641\u0648\u0639\u064B\u0627 \u0641\u0645\u0631\u0641\u0648\u0639\u060C \u0648\u0645\u0646\u0635\u0648\u0628\u064B\u0627 \u0641\u0645\u0646\u0635\u0648\u0628\u060C \u0648\u0645\u062C\u0631\u0648\u0631\u064B\u0627 \u0641\u0645\u062C\u0631\u0648\u0631. \u0648\u0627\u0644\u062D\u0627\u0644 \u064A\u0635\u0641 \u0647\u064A\u0626\u0629 \u0635\u0627\u062D\u0628\u0647 \u0648\u0642\u062A \u0648\u0642\u0648\u0639 \u0627\u0644\u0641\u0639\u0644\u060C \u0648\u0647\u0648 \u0645\u0646\u0635\u0648\u0628 \u062F\u0627\u0626\u0645\u064B\u0627\u060C \u0648\u063A\u0627\u0644\u0628\u064B\u0627 \u064A\u062C\u064A\u0628 \u0639\u0646 \u0633\u0624\u0627\u0644: \u0643\u064A\u0641\u061F",
      examples: ["\u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u0649 \u0627\u0644\u0623\u064E\u0628\u064F \u0642\u064E\u0644\u064E\u0645\u064B\u0627 \u062C\u064E\u062F\u0650\u064A\u062F\u064B\u0627: \u062C\u062F\u064A\u062F\u064B\u0627 \u0646\u0639\u062A \u0645\u0646\u0635\u0648\u0628 \u0644\u0623\u0646 \u0645\u0646\u0639\u0648\u062A\u0647 \u0645\u0646\u0635\u0648\u0628", "\u062C\u064E\u0627\u0621\u064E \u0627\u0644\u0637\u0650\u0651\u0641\u0652\u0644\u064F \u0645\u064F\u0628\u0652\u062A\u064E\u0633\u0650\u0645\u064B\u0627: \u0645\u0628\u062A\u0633\u0645\u064B\u0627 \u062D\u0627\u0644 \u0645\u0646\u0635\u0648\u0628\u0629"]
    },
    {
      id: "tamyiz",
      name: "\u0627\u0644\u062A\u0645\u064A\u064A\u0632 \u0648\u0627\u0644\u0639\u062F\u062F",
      card: "\u0627\u0644\u062A\u0645\u064A\u064A\u0632 \u0627\u0633\u0645 \u0646\u0643\u0631\u0629 \u064A\u0632\u064A\u0644 \u0627\u0644\u0625\u0628\u0647\u0627\u0645. \u062A\u0645\u064A\u064A\u0632 \u0627\u0644\u0645\u0644 \u0648\u0627\u0644\u0630\u0627\u062A \u0645\u0646\u0635\u0648\u0628: \u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u064A\u0652\u062A\u064F \u0631\u064E\u0637\u0652\u0644\u064B\u0627 \u062A\u064E\u0645\u0652\u0631\u064B\u0627. \u0648\u062A\u0645\u064A\u064A\u0632 \u0627\u0644\u0639\u062F\u062F \u0645\u0646 \u062B\u0644\u0627\u062B\u0629 \u0625\u0644\u0649 \u0639\u0634\u0631\u0629 \u062C\u0645\u0639 \u0646\u0643\u0631\u0629 \u064A\u062C\u0631\u0651\u0647 \u0627\u0644\u0639\u062F\u062F \u0628\u0627\u0644\u0625\u0636\u0627\u0641\u0629: \u0646\u064E\u062C\u064E\u062D\u064E \u062B\u064E\u0644\u064E\u0627\u062B\u064E\u0629\u064F \u062A\u064E\u0644\u064E\u0627\u0645\u0650\u064A\u0630\u0650. \u0648\u0645\u0627 \u0628\u0639\u062F \u0627\u0644\u0639\u0634\u0631\u0629 \u0645\u0646\u0635\u0648\u0628: \u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u064A\u0652\u062A\u064F \u0639\u0650\u0634\u0652\u0631\u0650\u064A\u0646\u064E \u062F\u064E\u0641\u0652\u062A\u064E\u0631\u064B\u0627. \u0648\u0627\u0644\u0638\u0631\u0641 \u0627\u0633\u0645 \u0645\u0646\u0635\u0648\u0628 \u064A\u062F\u0644 \u0639\u0644\u0649 \u0632\u0645\u0627\u0646 \u0627\u0644\u0641\u0639\u0644: \u0633\u064E\u0627\u0641\u064E\u0631\u064E \u0635\u064E\u0628\u064E\u0627\u062D\u064B\u0627.",
      examples: ["\u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u064A\u0652\u062A\u064F \u0631\u064E\u0637\u0652\u0644\u064B\u0627 \u062A\u064E\u0645\u0652\u0631\u064B\u0627: \u062A\u0645\u0631\u064B\u0627 \u062A\u0645\u064A\u064A\u0632 \u0645\u0646\u0635\u0648\u0628", "\u0646\u064E\u062C\u064E\u062D\u064E \u062E\u064E\u0645\u0652\u0633\u064E\u0629\u064F \u0637\u064F\u0644\u064E\u0651\u0627\u0628\u064D: \u0637\u0644\u0627\u0628 \u062A\u0645\u064A\u064A\u0632 \u0639\u062F\u062F \u0645\u062C\u0631\u0648\u0631 \u0628\u0627\u0644\u0625\u0636\u0627\u0641\u0629"]
    },
    {
      id: "signs",
      name: "\u0639\u0644\u0627\u0645\u0627\u062A \u0627\u0644\u0625\u0639\u0631\u0627\u0628 \u0627\u0644\u0623\u0635\u0644\u064A\u0629 \u0648\u0627\u0644\u0641\u0631\u0639\u064A\u0629",
      card: "\u0627\u0644\u0631\u0641\u0639 \u0639\u0644\u0627\u0645\u062A\u0647 \u0627\u0644\u0636\u0645\u0629\u060C \u0648\u0627\u0644\u0646\u0635\u0628 \u0639\u0644\u0627\u0645\u062A\u0647 \u0627\u0644\u0641\u062A\u062D\u0629\u060C \u0648\u0627\u0644\u062C\u0631 \u0639\u0644\u0627\u0645\u062A\u0647 \u0627\u0644\u0643\u0633\u0631\u0629. \u0648\u0644\u0644\u0639\u0644\u0627\u0645\u0627\u062A \u0627\u0644\u0641\u0631\u0639\u064A\u0629 \u0623\u0647\u0644\u0647\u0627: \u0627\u0644\u0648\u0627\u0648 \u0644\u062C\u0645\u0639 \u0627\u0644\u0645\u0630\u0643\u0631 \u0627\u0644\u0633\u0627\u0644\u0645 \u0631\u0641\u0639\u064B\u0627\u060C \u0648\u0627\u0644\u0623\u0644\u0641 \u0644\u0644\u0645\u062B\u0646\u0649 \u0631\u0641\u0639\u064B\u0627\u060C \u0648\u0627\u0644\u064A\u0627\u0621 \u0644\u0644\u0645\u062B\u0646\u0649 \u0648\u0627\u0644\u062C\u0645\u0639 \u0646\u0635\u0628\u064B\u0627 \u0648\u062C\u0631\u064B\u0627\u060C \u0648\u0627\u0644\u0643\u0633\u0631\u0629 \u0644\u062C\u0645\u0639 \u0627\u0644\u0645\u0624\u0646\u062B \u0627\u0644\u0633\u0627\u0644\u0645 \u0646\u0635\u0628\u064B\u0627\u060C \u0648\u062B\u0628\u0648\u062A \u0627\u0644\u0646\u0648\u0646 \u0644\u0644\u0623\u0641\u0639\u0627\u0644 \u0627\u0644\u062E\u0645\u0633\u0629 \u0631\u0641\u0639\u064B\u0627.",
      examples: ["\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064F\u0648\u0646\u064E: \u064A\u0631\u0641\u0639 \u0628\u0627\u0644\u0648\u0627\u0648", "\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064E\u0627\u0646\u0650: \u064A\u0631\u0641\u0639 \u0628\u0627\u0644\u0623\u0644\u0641", "\u0643\u064E\u0631\u064E\u0651\u0645\u064E \u0627\u0644\u0645\u064F\u062F\u0650\u064A\u0631\u064F \u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u0627\u062A\u0650: \u062A\u0646\u0635\u0628 \u062C\u0645\u0639 \u0627\u0644\u0645\u0624\u0646\u062B \u0627\u0644\u0633\u0627\u0644\u0645 \u0628\u0627\u0644\u0643\u0633\u0631\u0629", "\u064A\u064E\u0643\u0652\u062A\u064F\u0628\u064F\u0648\u0646\u064E: \u064A\u0631\u0641\u0639 \u0628\u062B\u0628\u0648\u062A \u0627\u0644\u0646\u0648\u0646"]
    }
  ];
  var RULE_BY_ID = Object.fromEntries(RULES.map((r) => [r.id, r]));

  // src/bank.js
  var W = (w, role, sign, note, of) => ({ w, role: ROLES[role], sign, note, of });
  var SENTENCES = [
    // ---- جمل فعلية: فعل وفاعل ومفعول به ----
    { level: 1, words: [W("\u0643\u064E\u062A\u064E\u0628\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0627\u0644\u062F\u064E\u0651\u0631\u0652\u0633\u064E", "MAF3UL", "f")] },
    { level: 1, words: [W("\u0642\u064E\u0631\u064E\u0623\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u064E\u0651\u0627\u0644\u0650\u0628\u064F", "FA3IL", "d"), W("\u0627\u0644\u0642\u0650\u0635\u064E\u0651\u0629\u064E", "MAF3UL", "f")] },
    { level: 1, words: [W("\u0634\u064E\u0631\u0650\u0628\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u0650\u0651\u0641\u0652\u0644\u064F", "FA3IL", "d"), W("\u0627\u0644\u0644\u064E\u0651\u0628\u064E\u0646\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u0632\u064E\u0631\u064E\u0639\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0641\u064E\u0644\u064E\u0651\u0627\u062D\u064F", "FA3IL", "d"), W("\u0627\u0644\u0642\u064E\u0645\u0652\u062D\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u0631\u064E\u0633\u064E\u0645\u064E\u062A\u0650", "FI3L_MADI", "b"), W("\u0627\u0644\u0641\u064E\u062A\u064E\u0627\u0629\u064F", "FA3IL", "d"), W("\u0627\u0644\u0644\u064E\u0651\u0648\u0652\u062D\u064E\u0629\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u064A\u064E\u0643\u0652\u062A\u064F\u0628\u064F\u0648\u0646\u064E", "FI3L_MUDARI", "n", "\u0648\u0627\u0644\u0648\u0627\u0648 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0627\u0644\u0648\u064E\u0627\u062C\u0650\u0628\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u0643\u064E\u0631\u064E\u0651\u0645\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0645\u064F\u062F\u0650\u064A\u0631\u064F", "FA3IL", "d"), W("\u0627\u0644\u0645\u064F\u062C\u0652\u062A\u064E\u0647\u0650\u062F\u0650\u064A\u0646\u064E", "MAF3UL", "y")] },
    { level: 2, words: [W("\u0643\u064E\u0631\u064E\u0651\u0645\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0645\u064F\u062F\u0650\u064A\u0631\u064F", "FA3IL", "d"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u0627\u062A\u0650", "MAF3UL", "p", "\u062C\u0645\u0639 \u0645\u0624\u0646\u062B \u0633\u0627\u0644\u0645 \u064A\u0646\u0635\u0628 \u0628\u0627\u0644\u0643\u0633\u0631\u0629")] },
    { level: 3, words: [W("\u0631\u064E\u0623\u064E\u0649", "FI3L_MADI", "b"), W("\u0623\u064E\u062D\u0652\u0645\u064E\u062F\u064F", "FA3IL", "d"), W("\u0627\u0644\u0637\u064E\u0651\u0627\u0626\u0650\u0631\u064E\u064A\u0652\u0646\u0650", "MAF3UL", "y")] },
    { level: 1, words: [W("\u0644\u064E\u0639\u0650\u0628\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0648\u064E\u0644\u064E\u062F\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0633\u064E\u0651\u0627\u062D\u064E\u0629\u0650", "MAJRUR", "k")] },
    // ---- جمل فعلية: فعل وفاعل وجار ومجرور ----
    { level: 1, words: [W("\u0630\u064E\u0647\u064E\u0628\u064E", "FI3L_MADI", "b"), W("\u0623\u064E\u062D\u0652\u0645\u064E\u062F\u064F", "FA3IL", "d"), W("\u0625\u0650\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u062F\u0652\u0631\u064E\u0633\u064E\u0629\u0650", "MAJRUR", "k")] },
    { level: 1, words: [W("\u062C\u064E\u0644\u064E\u0633\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u0642\u0652\u0639\u064E\u062F\u0650", "MAJRUR", "k")] },
    { level: 1, words: [W("\u064A\u064E\u062C\u0652\u0644\u0650\u0633\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0641\u064E\u0635\u0652\u0644\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u0633\u064E\u0627\u0641\u064E\u0631\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0631\u064E\u0651\u062C\u064F\u0644\u064F", "FA3IL", "d"), W("\u0625\u0650\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u062F\u0650\u064A\u0646\u064E\u0629\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u062E\u064E\u0631\u064E\u062C\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u064E\u0627\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0645\u0650\u0646\u0652", "HARF_JAR", "b"), W("\u0627\u0644\u0641\u064E\u0635\u0652\u0644\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u0627\u0650\u062C\u0652\u062A\u064E\u0647\u064E\u062F\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u064F\u0651\u0644\u064E\u0651\u0627\u0628\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0627\u0650\u0645\u0652\u062A\u0650\u062D\u064E\u0627\u0646\u0650", "MAJRUR", "k")] },
    { level: 3, words: [W("\u0627\u0650\u0633\u0652\u062A\u064E\u0645\u064E\u0639\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0625\u0650\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0646\u064E\u0651\u0635\u0650\u064A\u062D\u064E\u0629\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u062A\u064E\u0633\u0652\u0643\u064F\u0646\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u0623\u064F\u0633\u0652\u0631\u064E\u0629\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0628\u064E\u064A\u0652\u062A\u0650", "MAJRUR", "k")] },
    // ---- جمل اسمية: مبتدأ وخبر ----
    { level: 1, words: [W("\u0627\u0644\u0639\u0650\u0644\u0652\u0645\u064F", "MUBTADA", "d"), W("\u0646\u064F\u0648\u0631\u064C", "KHABAR", "d")] },
    { level: 1, words: [W("\u0627\u0644\u0635\u0650\u0651\u062F\u0652\u0642\u064F", "MUBTADA", "d"), W("\u0646\u064E\u062C\u064E\u0627\u0629\u064C", "KHABAR", "d")] },
    { level: 1, words: [W("\u0627\u0644\u0645\u064E\u062F\u0652\u0631\u064E\u0633\u064E\u0629\u064F", "MUBTADA", "d"), W("\u0646\u064E\u0638\u0650\u064A\u0641\u064E\u0629\u064C", "KHABAR", "d")] },
    { level: 1, words: [W("\u0627\u0644\u0643\u0650\u062A\u064E\u0627\u0628\u064F", "MUBTADA", "d"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u0643\u0652\u062A\u064E\u0628\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631")] },
    { level: 1, words: [W("\u0627\u0644\u0642\u064E\u0644\u064E\u0645\u064F", "MUBTADA", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u062D\u064E\u0642\u0650\u064A\u0628\u064E\u0629\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631")] },
    { level: 2, words: [W("\u0627\u0644\u0635\u064E\u0651\u0641\u064F\u0651", "MUBTADA", "d"), W("\u0647\u064E\u0627\u062F\u0650\u0626\u064C", "KHABAR", "d")] },
    { level: 2, words: [W("\u0647\u064E\u0630\u064E\u0627", "MUBTADA", "b", "\u0627\u0633\u0645 \u0625\u0634\u0627\u0631\u0629 \u0645\u0628\u0646\u064A \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0645\u0628\u062A\u062F\u0623"), W("\u0643\u0650\u062A\u064E\u0627\u0628\u064C", "KHABAR", "d")] },
    { level: 2, words: [W("\u0627\u0644\u062C\u064F\u0646\u0652\u062F\u0650\u064A\u064F\u0651", "MUBTADA", "d"), W("\u0634\u064F\u062C\u064E\u0627\u0639\u064C", "KHABAR", "d")] },
    { level: 3, words: [W("\u0627\u0644\u0627\u0650\u062C\u0652\u062A\u0650\u0647\u064E\u0627\u062F\u064F", "MUBTADA", "d"), W("\u0633\u064E\u0628\u0650\u064A\u0644\u064F", "KHABAR", "d"), W("\u0627\u0644\u0646\u064E\u0651\u062C\u064E\u0627\u062D\u0650", "MUDAF", "k")] },
    { level: 3, words: [W("\u0628\u064E\u0627\u0628\u064F", "MUBTADA", "d"), W("\u0627\u0644\u0645\u064E\u062F\u0652\u0631\u064E\u0633\u064E\u0629\u0650", "MUDAF", "k"), W("\u0645\u064E\u0641\u0652\u062A\u064F\u0648\u062D\u064C", "KHABAR", "d")] },
    // ---- مثنى وجمع مذكر سالم ----
    { level: 2, words: [W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064F\u0648\u0646\u064E", "MUBTADA", "w"), W("\u0645\u064F\u062C\u0652\u062A\u064E\u0647\u0650\u062F\u064F\u0648\u0646\u064E", "KHABAR", "w")] },
    { level: 2, words: [W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064E\u0627\u0646\u0650", "MUBTADA", "a"), W("\u0646\u064E\u0627\u062C\u0650\u062D\u064E\u0627\u0646\u0650", "KHABAR", "a")] },
    { level: 2, words: [W("\u062D\u064E\u0636\u064E\u0631\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064F\u0648\u0646\u064E", "FA3IL", "w"), W("\u0635\u064E\u0628\u064E\u0627\u062D\u064B\u0627", "ZARF", "f")] },
    { level: 3, words: [W("\u0633\u064E\u0644\u064E\u0651\u0645\u0652\u062A\u064F", "FI3L_MADI", "b", "\u0648\u0627\u0644\u062A\u0627\u0621 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u064A\u0652\u0646\u0650", "MAJRUR", "y")] },
    { level: 2, words: [W("\u0627\u0644\u0643\u0650\u062A\u064E\u0627\u0628\u064E\u0627\u0646\u0650", "MUBTADA", "a"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0637\u064E\u0651\u0627\u0648\u0650\u0644\u064E\u0629\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631")] },
    // ---- نعت وحال ----
    { level: 1, words: [W("\u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u0649", "FI3L_MADI", "b"), W("\u0627\u0644\u0623\u064E\u0628\u064F", "FA3IL", "d"), W("\u0642\u064E\u0644\u064E\u0645\u064B\u0627", "MAF3UL", "f"), W("\u062C\u064E\u062F\u0650\u064A\u062F\u064B\u0627", "NA3T", "f", "\u064A\u062A\u0628\u0639 \u0642\u0644\u0645\u064B\u0627 \u0627\u0644\u0645\u0646\u0635\u0648\u0628", 2)] },
    { level: 1, words: [W("\u0642\u064E\u0631\u064E\u0623\u0652\u062A\u064F", "FI3L_MADI", "b", "\u0648\u0627\u0644\u062A\u0627\u0621 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0642\u0650\u0635\u064E\u0651\u0629\u064B", "MAF3UL", "f"), W("\u062C\u064E\u0645\u0650\u064A\u0644\u064E\u0629\u064B", "NA3T", "f", "\u064A\u062A\u0628\u0639 \u0642\u0635\u0629\u064B \u0627\u0644\u0645\u0646\u0635\u0648\u0628\u0629", 1)] },
    { level: 2, words: [W("\u0647\u064E\u0630\u064E\u0627", "MUBTADA", "b", "\u0627\u0633\u0645 \u0625\u0634\u0627\u0631\u0629 \u0645\u0628\u0646\u064A \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0645\u0628\u062A\u062F\u0623"), W("\u0648\u064E\u0644\u064E\u062F\u064C", "KHABAR", "d"), W("\u0645\u064F\u0647\u064E\u0630\u064E\u0651\u0628\u064C", "NA3T", "d", "\u064A\u062A\u0628\u0639 \u0648\u0644\u062F\u064C \u0627\u0644\u0645\u0631\u0641\u0648\u0639", 1)] },
    { level: 2, words: [W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u062F\u0652\u0631\u064E\u0633\u064E\u0629\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631 \u0645\u0642\u062F\u0645"), W("\u0645\u064E\u0643\u0652\u062A\u064E\u0628\u064E\u0629\u064C", "MUBTADA", "d", "\u0645\u0628\u062A\u062F\u0623 \u0645\u0624\u062E\u0631"), W("\u0648\u064E\u0627\u0633\u0650\u0639\u064E\u0629\u064C", "NA3T", "d", "\u062A\u062A\u0628\u0639 \u0645\u0643\u062A\u0628\u0629\u064C \u0627\u0644\u0645\u0631\u0641\u0648\u0639\u0629", 2)] },
    { level: 1, words: [W("\u062C\u064E\u0627\u0621\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u0650\u0651\u0641\u0652\u0644\u064F", "FA3IL", "d"), W("\u0645\u064F\u0628\u0652\u062A\u064E\u0633\u0650\u0645\u064B\u0627", "HAL", "f")] },
    { level: 2, words: [W("\u0639\u064E\u0627\u062F\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u062C\u064F\u0646\u0652\u062F\u0650\u064A\u064F\u0651", "FA3IL", "d"), W("\u0645\u064F\u0646\u0652\u062A\u064E\u0635\u0650\u0631\u064B\u0627", "HAL", "f")] },
    { level: 2, words: [W("\u062F\u064E\u062E\u064E\u0644\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064F", "FA3IL", "d"), W("\u0627\u0644\u0641\u064E\u0635\u0652\u0644\u064E", "MAF3UL", "f"), W("\u0645\u064F\u062A\u064E\u0623\u064E\u062E\u0650\u0651\u0631\u064B\u0627", "HAL", "f")] },
    // ---- تمييز وعدد وظرف ----
    { level: 2, words: [W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0641\u064E\u0635\u0652\u0644\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631 \u0645\u0642\u062F\u0645"), W("\u062B\u064E\u0644\u064E\u0627\u062B\u064E\u0629\u064F", "MUBTADA", "d", "\u0645\u0628\u062A\u062F\u0623 \u0645\u0624\u062E\u0631"), W("\u062A\u064E\u0644\u064E\u0627\u0645\u0650\u064A\u0630\u0650", "TAMYIZ", "k", "\u062A\u0645\u064A\u064A\u0632 \u0627\u0644\u0639\u062F\u062F \u0645\u062C\u0631\u0648\u0631 \u0628\u0627\u0644\u0625\u0636\u0627\u0641\u0629")] },
    { level: 2, words: [W("\u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u0649", "FI3L_MADI", "b"), W("\u0623\u064E\u062D\u0652\u0645\u064E\u062F\u064F", "FA3IL", "d"), W("\u0631\u064E\u0637\u0652\u0644\u064B\u0627", "MAF3UL", "f"), W("\u062A\u064E\u0645\u0652\u0631\u064B\u0627", "TAMYIZ", "f", "\u062A\u0645\u064A\u064A\u0632 \u0645\u0644 \u0645\u0646\u0635\u0648\u0628")] },
    { level: 3, words: [W("\u0627\u0650\u0642\u0652\u0631\u064E\u0623\u0652", "FI3L_AMR", "s", "\u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0636\u0645\u064A\u0631 \u0645\u0633\u062A\u062A\u0631 \u062A\u0642\u062F\u064A\u0631\u0647 \u0623\u0646\u062A\u064E"), W("\u062E\u064E\u0645\u0652\u0633\u064E", "MAF3UL", "f"), W("\u0635\u064E\u0641\u064E\u062D\u064E\u0627\u062A\u064D", "TAMYIZ", "k", "\u062A\u0645\u064A\u064A\u0632 \u0627\u0644\u0639\u062F\u062F \u0645\u062C\u0631\u0648\u0631 \u0628\u0627\u0644\u0625\u0636\u0627\u0641\u0629")] },
    { level: 3, words: [W("\u0646\u064E\u062C\u064E\u062D\u064E", "FI3L_MADI", "b"), W("\u062E\u064E\u0645\u0652\u0633\u064E\u0629\u064F", "FA3IL", "d"), W("\u0637\u064F\u0644\u064E\u0651\u0627\u0628\u064D", "TAMYIZ", "k", "\u062A\u0645\u064A\u064A\u0632 \u0627\u0644\u0639\u062F\u062F \u0645\u062C\u0631\u0648\u0631 \u0628\u0627\u0644\u0625\u0636\u0627\u0641\u0629")] },
    { level: 3, words: [W("\u0627\u0650\u0634\u0652\u062A\u064E\u0631\u064E\u064A\u0652\u062A\u064F", "FI3L_MADI", "b", "\u0648\u0627\u0644\u062A\u0627\u0621 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0639\u0650\u0634\u0652\u0631\u0650\u064A\u0646\u064E", "MAF3UL", "y", "\u0645\u0644\u062D\u0642 \u0628\u062C\u0645\u0639 \u0627\u0644\u0645\u0630\u0643\u0631 \u0627\u0644\u0633\u0627\u0644\u0645"), W("\u062F\u064E\u0641\u0652\u062A\u064E\u0631\u064B\u0627", "TAMYIZ", "f", "\u062A\u0645\u064A\u064A\u0632 \u0645\u0627 \u0628\u0639\u062F \u0627\u0644\u0639\u0634\u0631\u0629 \u0645\u0646\u0635\u0648\u0628")] },
    { level: 2, words: [W("\u0648\u064E\u0635\u064E\u0644\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0636\u064E\u0651\u064A\u0652\u0641\u064F", "FA3IL", "d"), W("\u0645\u064E\u0633\u064E\u0627\u0621\u064B", "ZARF", "f")] },
    { level: 3, words: [W("\u0623\u064F\u0631\u064E\u0627\u062C\u0650\u0639\u064F", "FI3L_MUDARI", "d", "\u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0636\u0645\u064A\u0631 \u0645\u0633\u062A\u062A\u0631 \u062A\u0642\u062F\u064A\u0631\u0647 \u0623\u0646\u0627"), W("\u0627\u0644\u062F\u064E\u0651\u0631\u0652\u0633\u064E", "MAF3UL", "f"), W("\u0644\u064E\u064A\u0652\u0644\u064B\u0627", "ZARF", "f")] },
    // ---- فعل أمر ----
    { level: 1, words: [W("\u0627\u064F\u0643\u0652\u062A\u064F\u0628\u0652", "FI3L_AMR", "s", "\u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0636\u0645\u064A\u0631 \u0645\u0633\u062A\u062A\u0631 \u062A\u0642\u062F\u064A\u0631\u0647 \u0623\u0646\u062A\u064E"), W("\u0627\u0644\u062F\u064E\u0651\u0631\u0652\u0633\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u062D\u064E\u0627\u0641\u0650\u0638\u0652", "FI3L_AMR", "s", "\u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0636\u0645\u064A\u0631 \u0645\u0633\u062A\u062A\u0631 \u062A\u0642\u062F\u064A\u0631\u0647 \u0623\u0646\u062A\u064E"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0635\u064E\u0651\u0644\u064E\u0627\u0629\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u0627\u0650\u062D\u0652\u062A\u064E\u0631\u0650\u0645\u0652", "FI3L_AMR", "s", "\u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0636\u0645\u064A\u0631 \u0645\u0633\u062A\u062A\u0631 \u062A\u0642\u062F\u064A\u0631\u0647 \u0623\u0646\u062A\u064E"), W("\u0623\u064E\u0633\u0652\u0628\u064E\u0627\u0628\u064E", "MAF3UL", "f"), W("\u0627\u0644\u0646\u064E\u0651\u062C\u064E\u0627\u062D\u0650", "MUDAF", "k")] },
    // ---- توسعة 0.2.0: جمل جديدة ----
    { level: 1, words: [W("\u064A\u064E\u0642\u0652\u0631\u064E\u0623\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0627\u0644\u0643\u0650\u062A\u064E\u0627\u0628\u064E", "MAF3UL", "f")] },
    { level: 1, words: [W("\u0643\u064E\u062A\u064E\u0628\u064E\u062A\u0650", "FI3L_MADI", "b"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u0629\u064F", "FA3IL", "d"), W("\u0627\u0644\u062F\u064E\u0651\u0631\u0652\u0633\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u0632\u064E\u0627\u0631\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u064E\u0651\u0628\u0650\u064A\u0628\u064F", "FA3IL", "d"), W("\u0627\u0644\u0645\u064E\u0631\u0650\u064A\u0636\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u0623\u064E\u0643\u064E\u0644\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u0650\u0651\u0641\u0652\u0644\u064F", "FA3IL", "d"), W("\u0627\u0644\u062A\u064F\u0651\u0641\u064E\u0651\u0627\u062D\u064E\u0629\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u064A\u064E\u0644\u0652\u0639\u064E\u0628\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u0623\u064E\u0648\u0652\u0644\u064E\u0627\u062F\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u062D\u064E\u062F\u0650\u064A\u0642\u064E\u0629\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u064A\u064E\u0633\u0652\u0628\u064E\u062D\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u0623\u064E\u0648\u0652\u0644\u064E\u0627\u062F\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0646\u064E\u0651\u0647\u0652\u0631\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u0633\u064E\u0644\u064E\u0651\u0645\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u062A\u0650\u0651\u0644\u0652\u0645\u0650\u064A\u0630\u064F", "FA3IL", "d"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u0650", "MAJRUR", "k")] },
    { level: 2, words: [W("\u062C\u064E\u0644\u064E\u0633\u064E\u062A\u0650", "FI3L_MADI", "b"), W("\u0627\u0644\u0628\u0650\u0646\u0652\u062A\u064F", "FA3IL", "d"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0643\u064F\u0631\u0652\u0633\u0650\u064A\u0650\u0651", "MAJRUR", "k")] },
    { level: 2, words: [W("\u064A\u064E\u062C\u0652\u062A\u064E\u0647\u0650\u062F\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u0637\u064F\u0651\u0644\u064E\u0651\u0627\u0628\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u062F\u0650\u0651\u0631\u064E\u0627\u0633\u064E\u0629\u0650", "MAJRUR", "k")] },
    { level: 3, words: [W("\u0634\u064E\u0627\u0647\u064E\u062F\u0652\u062A\u064F", "FI3L_MADI", "b", "\u0648\u0627\u0644\u062A\u0627\u0621 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0627\u0644\u0637\u064E\u0651\u0627\u0626\u0650\u0631\u064E\u0627\u062A\u0650", "MAF3UL", "p", "\u062C\u0645\u0639 \u0645\u0624\u0646\u062B \u0633\u0627\u0644\u0645 \u064A\u0646\u0635\u0628 \u0628\u0627\u0644\u0643\u0633\u0631\u0629")] },
    { level: 3, words: [W("\u064A\u064E\u0643\u0652\u062A\u064F\u0628\u064F", "FI3L_MUDARI", "d"), W("\u0627\u0644\u0637\u064F\u0651\u0644\u064E\u0651\u0627\u0628\u064F", "FA3IL", "d"), W("\u0627\u0644\u0648\u064E\u0627\u062C\u0650\u0628\u064E", "MAF3UL", "f")] },
    { level: 3, words: [W("\u0644\u064E\u0639\u0650\u0628\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0623\u064E\u0637\u0652\u0641\u064E\u0627\u0644\u064F", "FA3IL", "d"), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0633\u064E\u0651\u0627\u062D\u064E\u0629\u0650", "MAJRUR", "k")] },
    { level: 3, words: [W("\u0630\u064E\u0647\u064E\u0628\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u064F\u0651\u0644\u064E\u0651\u0627\u0628\u064F", "FA3IL", "d"), W("\u0625\u0650\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u0643\u0652\u062A\u064E\u0628\u064E\u0629\u0650", "MAJRUR", "k"), W("\u0635\u064E\u0628\u064E\u0627\u062D\u064B\u0627", "ZARF", "f")] },
    { level: 1, words: [W("\u0627\u0644\u0641\u064E\u0627\u0643\u0650\u0647\u064E\u0629\u064F", "MUBTADA", "d"), W("\u0644\u064E\u0630\u0650\u064A\u0630\u064E\u0629\u064C", "KHABAR", "d")] },
    { level: 1, words: [W("\u0627\u0644\u0628\u0650\u0646\u0652\u062A\u064F", "MUBTADA", "d"), W("\u0646\u064E\u0634\u0650\u064A\u0637\u064E\u0629\u064C", "KHABAR", "d")] },
    { level: 2, words: [W("\u0627\u0644\u0641\u064E\u0644\u064E\u0651\u0627\u062D\u064F\u0648\u0646\u064E", "MUBTADA", "w"), W("\u0645\u064F\u062C\u0652\u062A\u064E\u0647\u0650\u062F\u064F\u0648\u0646\u064E", "KHABAR", "w")] },
    { level: 2, words: [W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u0627\u062A\u064F", "MUBTADA", "d"), W("\u062D\u064E\u0627\u0636\u0650\u0631\u064E\u0627\u062A\u064C", "KHABAR", "d")] },
    { level: 2, words: [W("\u0627\u0644\u0641\u064E\u062A\u064E\u064A\u064E\u0627\u062A\u064F", "MUBTADA", "d"), W("\u0646\u064E\u0627\u062C\u0650\u062D\u064E\u0627\u062A\u064C", "KHABAR", "d")] },
    { level: 2, words: [W("\u0627\u0644\u0637\u064E\u0651\u0627\u0644\u0650\u0628\u064F", "MUBTADA", "d"), W("\u0627\u0644\u0645\u064F\u062C\u0652\u062A\u064E\u0647\u0650\u062F\u064F", "NA3T", "d", "\u064A\u062A\u0628\u0639 \u0627\u0644\u0637\u0627\u0644\u0628 \u0627\u0644\u0645\u0631\u0641\u0648\u0639", 0), W("\u0646\u064E\u0627\u062C\u0650\u062D\u064C", "KHABAR", "d")] },
    { level: 3, words: [W("\u0627\u0644\u0643\u0650\u062A\u064E\u0627\u0628\u064F", "MUBTADA", "d"), W("\u0627\u0644\u062C\u064E\u062F\u0650\u064A\u062F\u064F", "NA3T", "d", "\u064A\u062A\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628 \u0627\u0644\u0645\u0631\u0641\u0648\u0639", 0), W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u062D\u064E\u0642\u0650\u064A\u0628\u064E\u0629\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631")] },
    { level: 2, words: [W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0628\u064E\u064A\u0652\u062A\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631 \u0645\u0642\u062F\u0645"), W("\u063A\u064F\u0631\u0652\u0641\u064E\u062A\u064E\u0627\u0646\u0650", "MUBTADA", "a", "\u0645\u0628\u062A\u062F\u0623 \u0645\u0624\u062E\u0631")] },
    { level: 3, words: [W("\u0641\u0650\u064A", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u0643\u0652\u062A\u064E\u0628\u064E\u0629\u0650", "MAJRUR", "k", "\u0634\u0628\u0647 \u0627\u0644\u062C\u0645\u0644\u0629 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u062E\u0628\u0631 \u0645\u0642\u062F\u0645"), W("\u0639\u0650\u0634\u0652\u0631\u064F\u0648\u0646\u064E", "MUBTADA", "w", "\u0645\u0628\u062A\u062F\u0623 \u0645\u0624\u062E\u0631\u060C \u0645\u0644\u062D\u0642 \u0628\u062C\u0645\u0639 \u0627\u0644\u0645\u0630\u0643\u0631 \u0627\u0644\u0633\u0627\u0644\u0645"), W("\u0643\u0650\u062A\u064E\u0627\u0628\u064B\u0627", "TAMYIZ", "f", "\u062A\u0645\u064A\u064A\u0632 \u0627\u0644\u0639\u0634\u0631\u064A\u0646 \u0645\u0646\u0635\u0648\u0628")] },
    { level: 2, words: [W("\u0642\u064E\u0631\u064E\u0623\u0652\u062A\u064F", "FI3L_MADI", "b", "\u0648\u0627\u0644\u062A\u0627\u0621 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0627\u0644\u0643\u0650\u062A\u064E\u0627\u0628\u064E", "MAF3UL", "f"), W("\u0627\u0644\u062C\u064E\u062F\u0650\u064A\u062F\u064E", "NA3T", "f", "\u064A\u062A\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628 \u0627\u0644\u0645\u0646\u0635\u0648\u0628", 1)] },
    { level: 2, words: [W("\u0646\u064E\u0627\u0645\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u0650\u0651\u0641\u0652\u0644\u064F", "FA3IL", "d"), W("\u0645\u064F\u0628\u064E\u0643\u0650\u0651\u0631\u064B\u0627", "HAL", "f")] },
    { level: 2, words: [W("\u0639\u064E\u0627\u062F\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0637\u064F\u0651\u0644\u064E\u0651\u0627\u0628\u064F", "FA3IL", "d"), W("\u0645\u064E\u0633\u0652\u0631\u064F\u0648\u0631\u0650\u064A\u0646\u064E", "HAL", "y")] },
    { level: 3, words: [W("\u062C\u064E\u0627\u0621\u064E", "FI3L_MADI", "b"), W("\u0627\u0644\u0645\u064F\u0639\u064E\u0644\u0650\u0651\u0645\u064E\u0627\u062A\u064F", "FA3IL", "d"), W("\u0645\u064F\u0628\u064E\u0643\u0650\u0651\u0631\u064E\u0627\u062A\u064D", "HAL", "p")] },
    { level: 3, words: [W("\u0627\u064F\u062F\u0652\u062E\u064F\u0644\u064F\u0648\u0627", "FI3L_AMR", "b", "\u0648\u0627\u0644\u0648\u0627\u0648 \u0636\u0645\u064A\u0631 \u0645\u062A\u0635\u0644 \u0641\u064A \u0645\u062D\u0644 \u0631\u0641\u0639 \u0641\u0627\u0639\u0644"), W("\u0627\u0644\u0641\u064E\u0635\u0652\u0644\u064E", "MAF3UL", "f")] },
    { level: 2, words: [W("\u0627\u0650\u062C\u0652\u0644\u0650\u0633\u0652", "FI3L_AMR", "b", "\u0648\u0627\u0644\u0641\u0627\u0639\u0644 \u0636\u0645\u064A\u0631 \u0645\u0633\u062A\u062A\u0631 \u062A\u0642\u062F\u064A\u0631\u0647 \u0623\u0646\u062A\u064E"), W("\u0639\u064E\u0644\u064E\u0649", "HARF_JAR", "b"), W("\u0627\u0644\u0645\u064E\u0642\u0652\u0639\u064E\u062F\u0650", "MAJRUR", "k")] }
  ];
  var sentenceText = (s) => s.words.map((x) => x.w).join(" ");
  var BANK_STATS = () => ({
    sentences: SENTENCES.length,
    words: SENTENCES.reduce((n, s) => n + s.words.length, 0),
    roles: Object.fromEntries(SENTENCES.flatMap((s) => s.words).reduce((m, x) => m.set(x.role, (m.get(x.role) || 0) + 1), /* @__PURE__ */ new Map()))
  });

  // src/engine.js
  var SIGN_CASE = {
    d: ["\u0645\u0631\u0641\u0648\u0639", "\u0631\u0641\u0639\u0647"],
    w: ["\u0645\u0631\u0641\u0648\u0639", "\u0631\u0641\u0639\u0647"],
    a: ["\u0645\u0631\u0641\u0648\u0639", "\u0631\u0641\u0639\u0647"],
    n: ["\u0645\u0631\u0641\u0648\u0639", "\u0631\u0641\u0639\u0647"],
    f: ["\u0645\u0646\u0635\u0648\u0628", "\u0646\u0635\u0628\u0647"],
    p: ["\u0645\u0646\u0635\u0648\u0628", "\u0646\u0635\u0628\u0647"],
    y: ["\u0645\u0646\u0635\u0648\u0628\u064B\u0627 \u0623\u0648 \u0645\u062C\u0631\u0648\u0631\u064B\u0627", "\u0646\u0635\u0628\u0647 \u0623\u0648 \u062C\u0631\u0647"],
    k: ["\u0645\u062C\u0631\u0648\u0631", "\u062C\u0631\u0647"],
    b: ["\u0645\u0628\u0646\u064A", ""],
    s: ["\u0645\u062C\u0632\u0648\u0645 \u0623\u0648 \u0645\u0628\u0646\u064A \u0639\u0644\u0649 \u0627\u0644\u0633\u0643\u0648\u0646", ""]
  };
  var signMatches = (w, sign) => {
    const L = parse(w);
    const last = L[L.length - 1];
    const before = L[L.length - 2];
    const before2 = L[L.length - 3];
    const lastVoweled = [...L].reverse().find((l) => l.v);
    switch (sign) {
      case "d":
        return !!lastVoweled && lastVoweled.v === "d";
      case "f":
        return !!lastVoweled && lastVoweled.v === "f";
      case "k":
        return !!lastVoweled && lastVoweled.v === "k";
      case "p":
        return !!lastVoweled && lastVoweled.v === "k";
      // كسرة النصب لجمع المؤنث السالم
      case "s":
        return last.v === "s";
      case "w":
        return !!before && before.c === "\u0648" && last.c === "\u0646" && last.v === "f" && !!before2 && before2.v === "d";
      case "a":
        return !!before && before.c === "\u0627" && last.c === "\u0646" && last.v === "k";
      case "y":
        return !!before && before.c === "\u064A" && last.c === "\u0646" && (last.v === "f" || last.v === "k");
      case "n":
        return !!before && (before.c === "\u0648" || before.c === "\u064A") && last.c === "\u0646" && (last.v === "f" || last.v === "k");
      case "b":
        return true;
      // مبني: لا علامة مطلوبة
      default:
        return false;
    }
  };
  var CASE_CLASS = { d: "\u0631\u0641\u0639", w: "\u0631\u0641\u0639", a: "\u0631\u0641\u0639", n: "\u0631\u0641\u0639", f: "\u0646\u0635\u0628", p: "\u0646\u0635\u0628", k: "\u062C\u0631", b: "\u0628\u0646\u0627\u0621", s: "\u062C\u0632\u0645" };
  var caseClassOf = (x) => x.sign === "y" ? ROLE_SIGNS[x.role] && ["\u0627\u0633\u0645 \u0645\u062C\u0631\u0648\u0631", "\u0645\u0636\u0627\u0641 \u0625\u0644\u064A\u0647"].includes(x.role) ? "\u062C\u0631" : "\u0646\u0635\u0628" : CASE_CLASS[x.sign];
  var verifySentence = (s) => {
    const errors = [];
    if (![1, 2, 3].includes(s.level)) errors.push("\u0645\u0633\u062A\u0648\u0649 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D");
    if (!s.words.length) errors.push("\u062C\u0645\u0644\u0629 \u0641\u0627\u0631\u063A\u0629");
    s.words.forEach((x, i) => {
      if (!Object.values(ROLES).includes(x.role)) errors.push(`\u062F\u0648\u0631 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641: ${x.role} (${x.w})`);
      const allowed = ROLE_SIGNS[x.role] || [];
      if (!allowed.includes(x.sign)) errors.push(`\u0627\u0644\u062F\u0648\u0631 ${x.role} \u0644\u0627 \u064A\u0628\u064A\u062D \u0627\u0644\u0639\u0644\u0627\u0645\u0629 ${x.sign} (${x.w})`);
      if (!signMatches(x.w, x.sign)) errors.push(`\u0631\u0633\u0645 ${x.w} \u0644\u0627 \u064A\u0637\u0627\u0628\u0642 \u0627\u0644\u0639\u0644\u0627\u0645\u0629 ${x.sign}`);
      if (x.role === ROLES.HARF_JAR) {
        const next = s.words[i + 1];
        if (!next || next.role !== ROLES.MAJRUR) errors.push(`\u062D\u0631\u0641 \u0627\u0644\u062C\u0631 ${x.w} \u0644\u0627 \u064A\u0644\u064A\u0647 \u0627\u0633\u0645 \u0645\u062C\u0631\u0648\u0631`);
      }
      if (x.role === ROLES.NA3T) {
        const target = typeof x.of === "number" ? s.words[x.of] : null;
        if (!target) errors.push(`\u0646\u0639\u062A \u0628\u0644\u0627 \u0645\u0646\u0639\u0648\u062A: ${x.w}`);
        else if (caseClassOf(x) !== caseClassOf(target)) errors.push(`\u0627\u0644\u0646\u0639\u062A ${x.w} \u0644\u0627 \u064A\u062A\u0628\u0639 \u0645\u0646\u0639\u0648\u062A\u0647 \u0641\u064A \u0627\u0644\u062D\u0627\u0644\u0629`);
      }
    });
    const has = (r) => s.words.some((x) => x.role === r);
    const noteHas = (t) => s.words.some((x) => x.note && x.note.includes(t));
    if (has(ROLES.MUBTADA) && !has(ROLES.KHABAR) && !noteHas("\u062E\u0628\u0631")) errors.push("\u0645\u0628\u062A\u062F\u0623 \u0628\u0644\u0627 \u062E\u0628\u0631");
    const hasVerb = has(ROLES.FI3L_MADI) || has(ROLES.FI3L_MUDARI) || has(ROLES.FI3L_AMR);
    if (hasVerb && !has(ROLES.FA3IL) && !noteHas("\u0641\u0627\u0639\u0644")) errors.push("\u0641\u0639\u0644 \u0628\u0644\u0627 \u0641\u0627\u0639\u0644");
    return errors;
  };
  var reasonFor = (x) => {
    if (x.sign === "b") {
      return x.role + " \u0645\u0628\u0646\u064A" + (x.note ? "\u061B " + x.note : "");
    }
    const c = SIGN_CASE[x.sign];
    const base = x.role + " " + c[0] + (c[1] ? " \u0648\u0639\u0644\u0627\u0645\u0629 " + c[1] + " " + SIGN_NAME[x.sign] : "");
    return base + (x.note ? "\u061B " + x.note : "");
  };

  // src/rng.js
  var makeRng = (seed = 1) => {
    let a = seed >>> 0;
    const next = () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    return {
      next,
      int: (n) => Math.floor(next() * n),
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      shuffle: (arr) => {
        const a2 = arr.slice();
        for (let i = a2.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [a2[i], a2[j]] = [a2[j], a2[i]];
        }
        return a2;
      }
    };
  };

  // src/generate.js
  var sentencesAt = (level) => SENTENCES.filter((s) => s.level <= level);
  var endingPool = (level) => {
    const out = [];
    for (const s of sentencesAt(level)) {
      s.words.forEach((x, i) => {
        if (kindOf(x.w, x.sign) !== "mabni") out.push({ s, x, i });
      });
    }
    return out;
  };
  var interiorPool = (level) => {
    const out = [];
    for (const s of sentencesAt(level)) {
      s.words.forEach((x, i) => {
        const { spots } = interiorSpots(x.w);
        for (const p of spots) out.push({ s, x, i, p });
      });
    }
    return out;
  };
  var withTarget = (s, i, shown) => s.words.map((w2, j) => j === i ? "\xAB" + shown + "\xBB" : canon(w2.w)).join(" ");
  var makeEnding = (rng, { s, x, i }) => {
    const v = variantsFor(x.w, x.sign);
    if (v.correct !== canon(x.w)) return null;
    const choices = rng.shuffle([v.correct, ...v.distractors]);
    return {
      type: "ending",
      level: s.level,
      prompt: "\u0623\u064E\u0643\u0652\u0645\u0650\u0644\u0652 \u062A\u064E\u0634\u0652\u0643\u0650\u064A\u0644\u064E \u0622\u062E\u0650\u0631\u0650 \u0627\u0644\u0643\u064E\u0644\u0650\u0645\u064E\u0629\u0650 \u0627\u0644\u0645\u064F\u062D\u064E\u062F\u064E\u0651\u062F\u064E\u0629\u0650:",
      text: withTarget(s, i, v.stem),
      choices,
      answer: choices.indexOf(v.correct),
      answerWord: canon(x.w),
      reason: reasonFor(x)
    };
  };
  var makeInterior = (rng, { s, x, i, p }) => {
    const m = maskInterior(x.w, p);
    if (!m) return null;
    const distract = MARKS.filter((k) => k !== m.answer);
    const choices = rng.shuffle([m.answer, ...distract]);
    return {
      type: "interior",
      level: s.level,
      prompt: "\u0623\u064E\u0643\u0652\u0645\u0650\u0644\u0650 \u0627\u0644\u062D\u064E\u0631\u064E\u0643\u064E\u0629\u064E \u0627\u0644\u0646\u064E\u0651\u0627\u0642\u0650\u0635\u064E\u0629\u064E \u062F\u064E\u0627\u062E\u0650\u0644\u064E \u0627\u0644\u0643\u064E\u0644\u0650\u0645\u064E\u0629\u0650 \u0627\u0644\u0645\u064F\u062D\u064E\u062F\u064E\u0651\u062F\u064E\u0629\u0650:",
      text: withTarget(s, i, m.masked),
      choices,
      answer: choices.indexOf(m.answer),
      answerWord: m.original,
      reason: "\u062D\u064E\u0631\u064E\u0643\u064E\u0629\u064C \u062F\u064E\u0627\u062E\u0650\u0644\u064E \u0627\u0644\u0643\u064E\u0644\u0650\u0645\u064E\u0629\u0650 \u062A\u064F\u062D\u0652\u0641\u064E\u0638\u064F \u0645\u064E\u0639\u064E \u0631\u064E\u0633\u0652\u0645\u0650\u0647\u064E\u0627\u061B \u0627\u0644\u0635\u064E\u0651\u0648\u064E\u0627\u0628\u064F \xAB" + m.original + "\xBB \u0645\u0650\u0646\u0652 \u0628\u064E\u0646\u0652\u0643\u0650 \u0627\u0644\u062C\u064F\u0645\u064E\u0644\u0650."
    };
  };
  var makeSentence = (rng, s) => {
    const items = [];
    const fixed = [];
    for (const x of s.words) {
      if (kindOf(x.w, x.sign) === "mabni") {
        fixed.push({ word: canon(x.w), reason: reasonFor(x) });
        continue;
      }
      const v = variantsFor(x.w, x.sign);
      if (v.correct !== canon(x.w)) {
        fixed.push({ word: canon(x.w), reason: reasonFor(x) });
        continue;
      }
      const choices = rng.shuffle([v.correct, ...v.distractors]);
      items.push({ stem: v.stem, choices, answer: choices.indexOf(v.correct), word: v.correct, reason: reasonFor(x) });
    }
    if (!items.length) return null;
    return {
      type: "sentence",
      level: s.level,
      prompt: "\u0634\u064E\u0643\u0650\u0651\u0644\u0652 \u0623\u064E\u0648\u064E\u0627\u062E\u0650\u0631\u064E \u0643\u064E\u0644\u0650\u0645\u064E\u0627\u062A\u0650 \u0627\u0644\u062C\u064F\u0645\u0652\u0644\u064E\u0629\u0650:",
      items,
      fixed,
      text: s.words.map((x) => kindOf(x.w, x.sign) === "mabni" ? canon(x.w) : "\xAB" + stripEnding(x.w, x.sign) + "\xBB").join(" ")
    };
  };
  var generate = ({ type = "mixed", count = 8, level = 3, seed = 1 } = {}) => {
    const rng = makeRng(seed);
    const ep = endingPool(level);
    const ip = interiorPool(level);
    const ss = sentencesAt(level);
    const out = [];
    let guard = count * 40;
    while (out.length < count && guard-- > 0) {
      const t = type === "mixed" ? rng.pick(["ending", "interior", "sentence"]) : type;
      const ex = t === "ending" ? makeEnding(rng, rng.pick(ep)) : t === "interior" ? makeInterior(rng, rng.pick(ip)) : makeSentence(rng, rng.pick(ss));
      if (ex) out.push(ex);
    }
    return out;
  };
  return __toCommonJS(all_exports);
})();
