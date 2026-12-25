// public/search.js — the ONE search ranker. Used by the app (index.html) and by
// scripts/eval-kb.mjs, so the eval measures what an agent really sees.
//
// Ranks every guide by weighted word matches (rare words count more), and handles
// Hinglish, common aliases and spelling mistakes. Nothing relevant is hidden:
// weaker matches come last, marked `weak`, instead of being dropped.
(() => {
  // Words that carry no meaning for matching (English + Hinglish fillers).
  const STOP = new Set(('a an the to in on of for and or is are was it its my we us our how do does did i you your he she they ' +
    'be been being with not no there here this that these those at as am if then than so but by from into while when what which who why where ' +
    'can cannot cant could should would will wont dont doesnt didnt isnt has have had having get gets getting got ' +
    'please help need want wants issue issues problem problems merchant customer side ' +
    'ho hota hoti hote hua hui rha raha rahi rahe rhe rhi hai hain he h nahi nhi nai na ka ki ke ko se me mein main par pe aur ya toh bhi hi ' +
    'kaise kese kaisa kya kyu kyun kaha kahan kab kar karo kare karna karne karke karte kiya krna kro kr wala wali wale ek koi kuch sab ' +
    'aa aata aati aate aana jaa jata jati jate jana gaya gayi gya de dena diya do le lena liya hum mera mere meri uska iska unka wo woh ye yeh jo jab tab ab abhi').split(' '));

  // What agents type -> words the guides use. Phrases run before single words.
  const PHRASES = [
    [/\bbill\s+free\b/g, 'billfree'],
    [/\bprint\w*\s+(?:pro?bl\w*|issues?|errors?|dikkat)\b/g, 'print trouble'],
    // "nahi ja raha", "nahi gaya", "not sent" = the bill did not go out
    [/\b(?:nahi|nhi|nahin|nai)\s+(?:ja\w*|gay[aio]|gya|gyi|pahunch\w*|bhej\w*)(?:\s+(?:ra?h[aie]|hai))?\b|\bnot\s+(?:going|sent|sending|delivered|delivering|reaching)\b/g, 'undelivered'],
    // "nahi aa raha", "not coming", "not showing" all mean the thing is missing
    [/\b(?:nahi|nhi|nahin|nai)\s+(?:aa?\s*(?:ra?ha|rahi|rahe|rha|rhi|rhe|ta|ti|te|ya|yi)?|aara|aarha|dikh\w*|mil\w*)\b|\bnot\s+(?:coming|showing|appearing|visible|received|receiving)\b/g, 'missing'],
    [/\bgo[\s-]?fr?u?gal\w*|\bgo\s?frug\w*/g, 'gofrugal'], [/\bpet\s?pooja\b/g, 'petpooja'], [/\bwiz\s?app?\b/g, 'wizapp'],
    [/\be\s?shop\s?aid\b/g, 'eshopaid'], [/\bquick\s?bill\b/g, 'quickbill'], [/\bweb\s?pos\b/g, 'webpos browser'],
    [/\bpop\s?-?\s?ups?\b/g, 'popup'], [/\bwhats?\s?app?\b/g, 'whatsapp'], [/\bset\s?-?up\b/g, 'setup'], [/\bsign\s?-?up\b/g, 'signup'],
    [/\b(\d)\s?-?\s?inch(es)?\b/g, '$1inch'], [/\ba\s([345])\b/g, 'a$1'], [/\bnet\s?-?frame\s?work\b/g, 'netframework'],
    [/\bremote\s?desktop\b/g, 'rdp'], [/\bcash\s?draw\w*\b/g, 'cashdrawer cash drawer'], [/\bhead\s?office\b/g, 'ho parent'],
    [/\bmob(ile)?\.?\s?(no|num|number)\b\.?/g, 'mobile'], [/\bphone\s?(no|num|number)\b\.?/g, 'mobile'], [/\bprint\s?outs?\b/g, 'print'],
    [/\bbar\s?codes?\b/g, 'barcode'], [/\bqr\s?codes?\b/g, 'qr'], [/\bmac\s?books?\b/g, 'mac'], [/\bdo\s(page|panne|paper)\w*/g, 'two page'],
  ];
  const ALIAS = {
    integrate: 'integration', integrating: 'integration', connect: 'integration', connection: 'integration', link: 'integration', jodna: 'integration', jode: 'integration', jodo: 'integration',
    install: 'setup install', installation: 'setup install', installing: 'setup install', configure: 'config', configuration: 'config', configuring: 'config', lagana: 'setup', lagaye: 'setup',
    phone: 'mobile', mob: 'mobile', contact: 'mobile', invoice: 'bill invoice', receipt: 'bill receipt', parchi: 'bill', msg: 'whatsapp', message: 'whatsapp message', sms: 'whatsapp',
    kat: 'cut', kata: 'cut', katna: 'cut', kati: 'cut', kut: 'cut', cutting: 'cut', cutoff: 'cut', cropped: 'cut', adha: 'cut', aadha: 'cut', half: 'cut',
    niche: 'bottom', neeche: 'bottom', daye: 'right', dahine: 'right', baye: 'left', upar: 'top', khali: 'blank', kaala: 'black', kala: 'black', kali: 'black',
    chota: 'small', chhota: 'small', chhoti: 'small', bada: 'large', lamba: 'long', lambi: 'long',
    galat: 'wrong', incorrect: 'wrong', gayab: 'missing', band: 'crash', bund: 'crash', closes: 'crash', hang: 'crash', khul: 'open', khulta: 'open', khulna: 'open', chhut: 'discount', chhoot: 'discount',
    paisa: 'amount', rakam: 'amount', total: 'total amount', dukan: 'store', dukaan: 'store', shop: 'store', shakha: 'branch', bhejna: 'send', bhej: 'send',
    chapna: 'print', chhap: 'print', chap: 'print', nikal: 'print', nikalta: 'print',
    macbook: 'mac', apple: 'mac', parallels: 'mac', rdp: 'rdp remote', drawer: 'cashdrawer', galla: 'cashdrawer', dotnet: 'netframework', framework: 'netframework',
    set: 'select', choose: 'select', photo: 'image', picture: 'image', abbreviation: 'glossary', matlab: 'meaning',
    register: 'signup onboarding', registration: 'signup onboarding', computer: 'pc', laptop: 'pc', twice: 'two', double: 'two', forbidden: '403', blocked: 'block',
  };

  const stem = (w) => (w.length > 4 ? w.replace(/(ings?|edly|ed|es|s)$/, (m) => (w.length - m.length >= 3 ? '' : m)) : w);
  const words = (s) => {
    let t = ' ' + String(s || '').toLowerCase().replace(/[’'`]/g, '') + ' ';
    for (const [re, to] of PHRASES) t = t.replace(re, ' ' + to + ' ');
    return t.split(/[^a-z0-9]+/).filter(Boolean);
  };
  const bag = (s) => new Set(words(s).filter((w) => !STOP.has(w)).map(stem));

  function lev(a, b, max) { // edit distance with swaps ("pirnt" = 1); stops past max
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = null;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], p2[j - 2] + 1);
        low = Math.min(low, cur[j]);
      }
      if (low > max) return max + 1;
      p2 = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  const FIELD = { system: 5, symptom: 4, tags: 3.5, category: 1.5, body: 1 };

  function build(records) {
    const docs = records.map((r) => ({
      r,
      phrases: (r.tags || []).map((t) => [...bag(t)]).filter((p) => p.length > 1), // tags of 2+ words
      f: {
        system: bag(r.system),
        symptom: bag([r.title, r.title_hi, r.symptom].filter(Boolean).join(' ')),
        tags: bag((r.tags || []).join(' ') + ' ' + r.id.replace(/-/g, ' ')),
        category: bag(r.category),
        body: bag((r.cause || '') + ' ' + (r.solution || []).join(' ')),
      },
    }));
    const df = new Map();
    const strong = new Set();
    for (const d of docs) {
      for (const w of new Set(Object.values(d.f).flatMap((s) => [...s]))) df.set(w, (df.get(w) || 0) + 1);
      for (const k of ['system', 'symptom', 'tags']) for (const w of d.f[k]) strong.add(w);
    }
    const systems = new Set(docs.flatMap((d) => [...d.f.system]));
    return { docs, df, strong, systems, vocab: [...df.keys()].filter((w) => w.length > 2), n: docs.length, seen: new Map() };
  }

  // One typed word -> [{w, k}]: guide words it can mean, and how sure we are (k).
  // Remembered per word, so typing stays fast even with long pasted errors.
  function expand(ix, raw) {
    if (!ix.seen.has(raw)) ix.seen.set(raw, meanings(ix, raw));
    return ix.seen.get(raw);
  }
  function meanings(ix, raw) {
    const out = new Map();
    const add = (w, k) => { if (ix.df.has(w)) out.set(w, Math.max(k, out.get(w) || 0)); };
    const st = stem(raw);
    add(st, 1);
    const al = Object.hasOwn(ALIAS, raw) ? ALIAS[raw] : Object.hasOwn(ALIAS, st) ? ALIAS[st] : '';
    if (al) al.split(' ').forEach((w, i) => add(stem(w), i ? 0.8 : 0.95));
    if (raw.length >= 3) for (const w of ix.vocab) if (w !== raw && w.startsWith(raw)) add(w, 0.7); // still typing
    if (!out.size && raw.length >= 4 && !/^\d+$/.test(raw)) { // spelling mistake
      const max = raw.length >= 7 ? 2 : 1;
      for (const w of ix.vocab) {
        if (w.length < 4) continue;
        const d = Math.min(lev(raw, w, max), lev(st, w, max));
        if (d <= max) add(w, (d === 1 ? 0.8 : 0.6) * (ix.strong.has(w) ? 1 : 0.6) * (w[0] === raw[0] ? 1 : 0.7));
      }
      for (const a of Object.keys(ALIAS)) if (a.length >= 5 && lev(raw, a, max) <= max) ALIAS[a].split(' ').forEach((w) => add(stem(w), 0.6));
    }
    return [...out].map(([w, k]) => ({ w, k }));
  }

  const terms = (q) => [...new Set(words(q).filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w))))].slice(0, 25);

  function search(ix, q) {
    const qs = terms(q).map((raw) => expand(ix, raw)).filter((ex) => ex.length);
    if (!qs.length) return [];
    const idf = (w) => Math.log(1 + ix.n / (ix.df.get(w) || 1));
    // Every word of a tag typed (e.g. "busy integration") = that guide was written for this search.
    const sure = qs.map((ex) => new Set(ex.filter((e) => e.k >= 0.6).map((e) => e.w)));
    const covered = (p) => sure.filter((set) => p.some((w) => set.has(w))).length / sure.length;
    const fits = (p) => p.every((w) => sure.some((set) => set.has(w)));
    const named = new Set(qs.flat().filter((e) => e.k >= 0.6 && ix.systems.has(e.w)).map((e) => e.w));
    const res = [];
    for (const d of ix.docs) {
      let score = 0;
      let hit = 0;
      for (const ex of qs) {
        let best = 0;
        for (const { w, k } of ex) {
          let f = 0;
          for (const name in FIELD) if (d.f[name].has(w)) f = Math.max(f, FIELD[name]) + (f ? 0.5 : 0);
          best = Math.max(best, f * k * idf(w));
        }
        if (best) { hit++; score += best; }
      }
      if (!hit) continue;
      score *= 0.4 + 0.6 * (hit / qs.length); // guides that match more of the words win
      score *= 1 + 0.6 * Math.max(0, ...d.phrases.filter(fits).map(covered));
      if (named.size) score *= [...d.f.system].some((w) => named.has(w)) ? 1.25 : 0.8;
      res.push({ r: d.r, score });
    }
    res.sort((a, b) => b.score - a.score);
    const top = res.length ? res[0].score : 0;
    return res.map((x, i) => ({ ...x, weak: i >= 15 || x.score < top * 0.3 }));
  }

  // Words to highlight for this query: what was typed plus what it was understood as.
  const marks = (ix, q) => [...new Set(terms(q).flatMap((t) => [t, ...expand(ix, t).filter((e) => e.k >= 0.6).map((e) => e.w)]))];

  globalThis.KBSearch = { build, search, marks, terms };
})();
