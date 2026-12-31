// Dates are whole local days counted from 1970.
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const STEPS = [1, 3, 7, 14, 30, 60, 120, 240];      // days until the next review
const KEPT = 5;                                       // level 5 = recalled after a 30-day gap or longer

// level -1 = not learned yet. verdict: 2 got it, 1 almost, 0 missed
function schedule(it, verdict, day) {
  const o = { ...it }, early = it.level >= 0 && it.due > day;
  o.last = day;
  if (verdict === 2) { if (!early) { o.level = Math.min(it.level + 1, STEPS.length - 1); o.due = day + STEPS[o.level]; } }
  else if (verdict === 1) { o.level = Math.max(it.level, 0); o.due = Math.min(early ? it.due : 1e9, day + STEPS[Math.max(o.level - 1, 0)]); }
  else { o.level = Math.max(it.level - 2, 0); o.due = day + 1; }
  return o;
}
// 0 = dark, 1 = full light. Fades once a review is overdue.
function light(it, day) {
  if (it.level < 0) return 0;
  const late = Math.max(0, day - it.due);
  return (0.35 + 0.65 * it.level / (STEPS.length - 1)) * Math.max(0.3, 1 - late / (STEPS[it.level] + 3));
}

const norm = w => w.toLowerCase().replace(/æ/g, 'ae').replace(/[^a-z0-9]/g, '');
const words = t => t.replace(/[-\u2013\u2014]/g, ' ').split(/\s+/).filter(norm);
const SAME = [['oh', 'o'], ['spake', 'spoke'], ['ye', 'yee'], ['thy', 'thigh'], ['thine', 'dine'], ['unto', 'onto'], ['throughly', 'thoroughly'], ['hath', 'has'], ['son', 'sun'], ['whole', 'hole'], ['holy', 'wholly'], ['reign', 'rain'], ['prophet', 'profit'], ['altar', 'alter'], ['righteousness', 'righteous'], ['lead', 'led'], ['made', 'maid'], ['heir', 'air'], ['knew', 'new'], ['right', 'write'], ['wait', 'weight'], ['sew', 'sow'], ['their', 'there'], ['to', 'too'], ['to', 'two'], ['for', 'four'], ['no', 'know'], ['our', 'hour'], ['by', 'buy'], ['through', 'threw'], ['peace', 'piece'], ['pray', 'prey'], ['praise', 'prays'], ['see', 'sea'], ['be', 'bee'], ['him', 'hymn'], ['one', 'won'], ['whether', 'weather'], ['all', 'awl']];
const pair = new Set(SAME.flatMap(([a, b]) => [a + ' ' + b, b + ' ' + a]));
function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; }
// 0 exact, .5 sounds or looks close, 1 wrong
function diff(a, b) { if (a === b) return 0; if (pair.has(a + ' ' + b)) return .5; const n = Math.max(a.length, b.length); return n >= 5 && lev(a, b) <= (n >= 8 ? 2 : 1) ? .5 : 1; }
// How a word sounds, roughly: consonants only, with look-alike sounds merged.
function sound(w) {
  const s = w.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/ph/g, 'f').replace(/th/g, '0').replace(/ti(?=on)|sh|ch/g, 'x').replace(/gh/g, '').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/[cqg]/g, 'k').replace(/z/g, 's').replace(/v/g, 'f').replace(/d/g, 't').replace(/x/g, 'x');
  return (/^[aeiou]/.test(s) ? 'A' : '') + s.replace(/(?!^)[hwy]/g, '').replace(/[aeiou]/g, '').replace(/(.)\1+/g, '$1');
}
const HEARD = new Set(['hath have', 'hath has', 'doth does', 'doeth does', 'doeth doth', 'ye you', 'thee the', 'thee me', 'thy the', 'thy my', 'thou now', 'thou that', 'yea yes', 'yea yay', 'verily very', 'verily barely', 'saith says', 'saith said', 'an and', 'lest less', 'shalt shall', 'wilt will', 'art are', 'spake speak', 'mine my', 'thine thy', 'ours our', 'unto into', 'that at', 'and in', 'is as', 'his is']);
// Spoken words come through a speech recognizer, so a word that sounds alike is "close", not wrong.
function diffHeard(a, b) {
  const d = diff(a, b); if (d < 1) return d; if (HEARD.has(a + ' ' + b)) return .5;
  const x = sound(a), y = sound(b), n = Math.min(x.length, y.length);
  if (x === y) return n > 2 || lev(a, b) <= 1 ? .5 : 1;
  return n > 2 && lev(x, y) === 1 ? .5 : 1;
}
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const spell = n => n < 20 ? ONES[n] : n < 100 ? TENS[n / 10 | 0] + (n % 10 ? ' ' + ONES[n % 10] : '') : n < 1000 ? ONES[n / 100 | 0] + ' hundred' + (n % 100 ? ' and ' + spell(n % 100) : '') : spell(n / 1000 | 0) + ' thousand' + (n % 1000 ? ' ' + spell(n % 1000) : '');
// Lines up what was said against the verse. Marks verse words ok / close / miss, with extras kept in place.
// "for ever" and "forever" count as the same. heard = the words came from the microphone.
function grade(verse, said, heard) {
  said = said.replace(/(\d),(?=\d{3})/g, '$1').replace(/\d+/g, d => +d < 1e6 ? spell(+d) : d);
  const V = words(verse), S = words(said), us = w => w.replace(/([a-z]{3})our/g, '$1or'), a = V.map(w => us(norm(w))), b = S.map(w => us(norm(w))), n = a.length, m = b.length, df = heard ? diffHeard : diff;
  const cost = c => c === 0 ? 0 : c < 1 ? .6 : 1.2;
  const join = (x, y) => { if (x === y) return 0; if (!heard || Math.min(x.length, y.length) < 6) return 1; return lev(x, y) <= 2 || lev(sound(x), sound(y)) <= 1 ? .5 : 1; };
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(1e9)), B = Array.from({ length: n + 1 }, () => new Array(m + 1)); D[0][0] = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const go = (p, q, c, k) => { if (p < 0 || q < 0) return; const t = D[p][q] + c; if (t < D[i][j] - 1e-9) { D[i][j] = t; B[i][j] = [p, q, k]; } };
    if (i && j) { const c = df(a[i - 1], b[j - 1]); go(i - 1, j - 1, cost(c), c); }
    for (const [p, q] of [[1, 2], [1, 3], [2, 1]]) if (i >= p && j >= q) { const c = join(a.slice(i - p, i).join(''), b.slice(j - q, j).join('')); if (c < 1) go(i - p, j - q, cost(c), c); }
    go(i - 1, j, 1, 1); go(i, j - 1, 1, 1);
  }
  const out = [];
  for (let i = n, j = m; i || j;) {
    const [p, q, c] = B[i][j], k = c === 0 ? 'ok' : c < 1 ? 'close' : 'miss', t = c ? S.slice(q, j).join(' ') : '';
    if (p === i) out.push({ w: S[q], i: -1, k: 'extra' }); else for (let x = i - 1; x >= p; x--) out.push({ w: V[x], i: x, k, said: t });
    i = p; j = q;
  }
  return out.reverse();
}
function verdict(marks) {
  const n = marks.filter(m => m.i >= 0).length, bad = marks.filter(m => m.k === 'miss' || m.k === 'extra').length;
  return bad === 0 ? 2 : bad <= Math.max(1, n * .12) ? 1 : 0;
}
// Where a verse breaks into phrases short enough to hold at once: after punctuation, then before joining words.
// Returns the word numbers that start a new line.
const JOINS = new Set('and but for that which who whom whose when where unto because according through though nor or with from by in to if so as not than'.split(' '));
function phraseStarts(t) {
  const w = words(t), cut = [0];
  w.forEach((x, i) => { if (i && /[,;:.?!)]['’”)]*$/.test(w[i - 1])) cut.push(i); });
  const out = [];
  for (let c = 0; c < cut.length; c++) { const s = cut[c], e = cut[c + 1] ?? w.length; if (out.length && (e - s < 3 || s - out.at(-1) < 3) && e - out.at(-1) <= 8) continue; out.push(s); }
  for (let c = 0; c < out.length; c++) {
    const s = out[c], e = out[c + 1] ?? w.length; if (e - s <= 8) continue;
    let best = -1, bd = 99; for (let i = s + 3; i <= e - 3; i++) if (JOINS.has(norm(w[i])) && !JOINS.has(norm(w[i - 1]))) { const d = Math.abs(i - (s + e) / 2); if (d < bd) { bd = d; best = i; } }
    if (best > 0) { out.splice(c + 1, 0, best); c--; }
  }
  return new Set(out);
}
if (typeof module !== 'undefined') module.exports = { schedule, light, grade, verdict, phraseStarts, words, STEPS };
