// Cleans up the marks after the matcher has run, so that ordinary habits of speech are not counted as mistakes.
// It removes "extra" marks, softens a long name from "miss" to "close" when it sounds alike, and does one stricter
// thing: "righteousness" for "unrighteousness" becomes a miss. It never touches a skipped word, and when in doubt it leaves the mark alone.
(function (root) {
const clean = w => w.toLowerCase().replace(/æ/g, 'ae').replace(/[^a-z]/g, ''), split = t => String(t || '').split(/[\s-]+/).map(clean).filter(Boolean);
// Sounds people make while thinking, with the spellings the speech model tends to give them.
const HUM = new Set('um uh uhm umm er erm ah eh hm hmm mm mmm mhm huh'.split(' '));
// Whole phrases people say to themselves. Matched as phrases, so the same words inside a verse are safe.
const ASIDE = ['let me see', 'let me think', 'how does it go', 'how does that go', 'what is it', 'what comes next', 'hold on', 'hang on', 'wait', 'sorry', 'okay', 'ok', 'all right', 'alright', 'i think that is it', 'i think thats it', 'thats it', 'that is it', 'let me start again', 'let me start over', 'start over'].map(p => p.split(' '));
const NUM = new Set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred'.split(' '));
const BOOK = new Set('genesis exodus leviticus numbers deuteronomy joshua judges ruth samuel kings chronicles ezra nehemiah esther job psalm psalms proverbs ecclesiastes song isaiah jeremiah lamentations ezekiel daniel hosea joel amos obadiah jonah micah nahum habakkuk zephaniah haggai zechariah malachi matthew mark luke john acts romans corinthians galatians ephesians philippians colossians thessalonians timothy titus philemon hebrews james peter jude revelation chapter verse'.split(' '));
function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; }
// Takes out hums and asides. Stray single letters are what is left of a clipped "okay" or "er".
function strip(ws, start) {
  const o = []; for (let i = 0; i < ws.length;) {
    const a = ASIDE.find(p => p.every((x, j) => ws[i + j] === x)); if (a) { i += a.length; continue; }
    if (!HUM.has(ws[i]) && !(ws[i].length === 1 && !'aio'.includes(ws[i]))) o.push(ws[i]); i++;
  }
  // "So" and "well" (and "am", a common mishearing of "um") count as fillers only when a real one was next to them, or "so" / "well" before the first word.
  return o.length < ws.length && o.every(w => w === 'so' || w === 'well' || w === 'am') || start && o.every(w => w === 'so' || w === 'well') ? [] : o;
}
// "John three sixteen", "Psalm one", "Romans chapter eight verse one". Only asked before the first word or after the last.
function isRef(ws) { const n = ws.filter(w => NUM.has(w)).length; return ws.length <= 10 && (n >= 2 || n === 1 && ws.some(w => BOOK.has(w) || w.length > 5 && [...BOOK].some(b => b.length > 5 && lev(w, b) <= 2))); }
// Said a few words, then went back: the extra is a run of the verse that touches this spot. The last word may be cut short.
function isRestart(ws, V, g) {
  const n = ws.length, run = s => s >= 0 && ws.every((w, j) => V[s + j] && (w === V[s + j] || j === n - 1 && w.length >= 3 && V[s + j].startsWith(w)));
  if (run(g) || run(g - n)) return true;
  for (let s = Math.max(0, g - n); s < g; s++) if (run(s)) return true;
  // Started the next phrase, slipped into a like one from close by, stopped mid-word and went back: "of the ungod, of sinners".
  // Not when that opening word is part of a list ("nor ... nor"), where it could be an item that is not in the verse.
  const last = ws[n - 1];
  return n >= 2 && n <= 5 && ws[0] === V[g] && !V.slice(Math.max(0, g - 4), g).includes(ws[0]) && last.length >= 4 && V.some(v => v !== last && v.startsWith(last)) && ws.slice(1, -1).every(w => V.includes(w));
}
// Rough sound of a word: consonants, with look-alike sounds merged.
const sound = w => w.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch|sh/g, 'x').replace(/ck|[cqg]/g, 'k').replace(/z/g, 's').replace(/v/g, 'f').replace(/d/g, 't').replace(/(?!^)[aeiouhwy]/g, '').replace(/(.)\1+/g, '$1');
// Long names the model cannot spell ("melchest that" for Melchisedec). Names only: for ordinary words this would
// hide real slips such as "restores" for "restoreth".
function soundsAlike(word, said) {
  const a = clean(word), b = split(said).join(''); if (!/^[A-Z]/.test(word) || a.length < 9 || b.length < 7 || a.includes(b) || b.includes(a) || a[0] !== b[0]) return false;
  const x = sound(a), y = sound(b); return x.length >= 5 && lev(x, y) <= 2 && lev(a, b) <= a.length * .6;
}
function tidy(marks, words) {
  const V = words.map(clean), out = []; let g = 0;
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i];
    if (m.k === 'miss' && m.said && soundsAlike(m.w, m.said)) { out.push({ ...m, k: 'close' }); g = m.i + 1; continue; }
    // The one place this makes a mark stricter: losing or gaining "un" turns the meaning round, so it is never just close.
    if (m.k === 'close' && m.said) { const a = clean(m.w), b = split(m.said).join(''); if (a === 'un' + b || b === 'un' + a) { out.push({ ...m, k: 'miss' }); g = m.i + 1; continue; } }
    if (m.k !== 'extra') { out.push(m); if (m.i >= 0) g = m.i + 1; continue; }
    // Extras that sit together are read as one piece of speech.
    let j = i; const ws = []; while (j < marks.length && marks[j].k === 'extra') ws.push(...split(marks[j++].w)); i = j - 1;
    const left = strip(ws, g === 0), edge = g === 0 || g === V.length;
    if (!left.length || g === V.length && left.every(w => /^a?h?m?e+n$|^amen$/.test(w)) || edge && isRef(left) || isRestart(left, V, g)) continue;
    out.push({ ...m, w: left.join(' ') });
  }
  return out;
}
const api = { tidy }; if (typeof module !== 'undefined') module.exports = api; else root.Tidy = api;
})(typeof self !== 'undefined' ? self : globalThis);
