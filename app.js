{
const $ = s => document.querySelector(s), main = $('#main'), ses = $('#ses');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ---------- text of the Bible, one file per book, fetched when needed ---------- */
const books = {};
const book = b => books[b] ||= fetch(`kjv/${b}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete books[b]; throw e; });

/* ---------- saved verses. id "44.8.28" -> {id, t, level, due, last, weak, at, upd, del} ---------- */
let items = ls.get('lp-items') || {}, col = null;
const dirty = new Set(); let sending = false;
const live = () => Object.values(items).filter(i => !i.del);
const P = id => id.split('.').map(Number);
const byRef = (a, b) => { const x = P(a.id), y = P(b.id); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
const refOf = id => { const [b, c, v] = P(id); return `${bn(b)} ${c}:${v}`; };
const bn = b => b === 18 ? 'Psalm' : BOOKS[b].name;
const span = ids => { const [b, c, v] = P(ids[0]), l = P(ids.at(-1)); return `${bn(b)} ${c}:${v}${ids.length > 1 ? '\u2013' + l[2] : ''}`; };
function save(...list) { for (const i of list) { i.upd = Date.now(); items[i.id] = i; dirty.add(i.id); } ls.set('lp-items', items); send(); }
async function send() {
  if (!col || sending) return; sending = true;
  while (dirty.size) { const id = [...dirty][0]; dirty.delete(id); try { await col.doc('v' + id.replace(/\./g, '_')).set(JSON.parse(JSON.stringify(items[id]))); } catch { dirty.add(id); toast('Could not save online. Your progress is kept on this device.'); break; } }
  sending = false;
}
async function connect() {
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    const c = db.collection('data/users/' + uid);
    let first = true;
    c.onSnapshot(s => {
      let ch = false;
      s.docs.forEach(d => { const x = d.data(); if (/^\d+\.\d+\.\d+$/.test(x.id) && (!items[x.id] || x.upd > items[x.id].upd)) { items[x.id] = { ...x }; ch = true; } });
      if (s.metadata?.fromCache) return;
      if (first) { first = false; col = c; const up = new Map(s.docs.map(d => [d.data().id, d.data().upd])); Object.values(items).forEach(i => { if (!(up.get(i.id) >= i.upd)) dirty.add(i.id); }); send(); }
      if (ch) { ls.set('lp-items', items); if (ses.hidden) draw(true); }
    }, () => {});
  } catch {}
}

function toast(t, undo) { const el = $('#toast'); el.textContent = t; if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undo(); el.textContent = ''; }; el.append(b); } clearTimeout(toast.t); toast.t = setTimeout(() => el.textContent = '', undo ? 8000 : 4500); }

/* ---------- adding passages ---------- */
async function add(ref) {
  const p = typeof ref === 'string' ? parseRef(ref) : ref;
  if (!p) return { err: 'I could not read that reference. Try a form like Romans 8:28-30 or Psalm 23.' };
  let k; try { k = await book(p.b); } catch { return { err: 'The text did not load. Check your connection and try again.' }; }
  const list = [];
  for (let c = p.c1; c <= p.c2 && k[c - 1]; c++) { const vs = k[c - 1].v; for (let v = c === p.c1 ? p.v1 || 1 : 1; v <= (c === p.c2 && p.v2 ? Math.min(p.v2, vs.length) : vs.length); v++) list.push([`${p.b}.${c}.${v}`, vs[v - 1]]); }
  if (!list.length) return { err: `${bn(p.b)} ${p.c1} does not have that verse.` };
  if (list.length > 60) return { err: 'That is more than 60 verses. Add it in smaller parts.' };
  const fresh = list.filter(([id]) => !items[id] || items[id].del), at = Date.now();
  save(...fresh.map(([id, t], n) => ({ id, t, level: -1, due: 0, last: 0, weak: {}, at: at + n })));
  return { n: fresh.length, ids: list.map(l => l[0]) };
}
const due = () => live().filter(i => i.level >= 0 && i.due <= today()).sort(byRef);
const fresh = () => live().filter(i => i.level < 0).sort((a, b) => a.at - b.at);
// Runs of neighbouring verses, so the joins get practised too.
function runs(list, max = 99) { const out = []; for (const i of list) { const g = out.at(-1), a = g && P(g.at(-1).id), b = P(i.id); if (g && g.length < max && a[0] === b[0] && a[1] === b[1] && a[2] + 1 === b[2]) g.push(i); else out.push([i]); } return out; }
const inSpan = (id, s) => { const [b, c, v] = P(id), n = c * 1000 + v; return s && b === s.b && n >= s.c1 * 1000 + (s.v1 || 0) && n <= s.c2 * 1000 + (s.v2 || 999); };
const evLit = e => live().some(i => i.level >= 0 && (e.spans.some(s => inSpan(i.id, s)) || inSpan(i.id, parseRef(e.key))));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const whenDue = i => { if (i.level < 0) return 'Not learned yet'; const d = i.due - today(); return d < 0 ? `Overdue by ${plural(-d, 'day')}` : d === 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : `Due in ${d} days`; };

/* ---------- today ---------- */
function viewToday() {
  const all = live(), known = all.filter(i => i.level >= 0), d = due(), f = fresh(), day = today(), heavy = d.length > 15;
  const kept = known.filter(i => i.level >= KEPT).length;
  let h, p, a = '';
  if (!all.length) { h = 'Choose your first passage'; p = 'Learn it a verse at a time. Each verse you hold lights a lamp on the path, and it comes back for review before it fades.'; a = `<a class="btn go" href="#verses">Pick a passage</a><a class="btn line" href="#timeline">Explore the timeline</a>`; }
  else if (d.length) { h = `${plural(d.length, 'verse')} to review`; p = heavy ? 'Reviews are piling up. Clear these before you learn anything new.' : `About ${plural(Math.max(1, Math.ceil(d.length / 2)), 'minute')}.`; a = `<button class="btn go" data-a="review">Start review</button>${f.length && !heavy ? `<button class="btn line" data-a="learn" data-id="${f[0].id}">Learn ${esc(refOf(f[0].id))}</button>` : ''}`; }
  else { const nx = known.length ? Math.min(...known.map(i => i.due)) - day : 0; h = f.length ? 'Ready for a new verse' : 'Nothing due today'; p = known.length ? `Your next review is ${nx === 1 ? 'tomorrow' : `in ${nx} days`}.` : 'Learn it now and you will see it again tomorrow.'; a = f.length ? `<button class="btn go" data-a="learn" data-id="${f[0].id}">Learn ${esc(refOf(f[0].id))}</button>` : `<a class="btn go" href="#verses">Add a passage</a>`; }
  const N = 14, lit = Math.min(N, known.length), xy = i => [4 + 92 * i / (N - 1), 62 + 20 * Math.sin(i * .9 + 1)];
  const wk = [...Array(7)].map((_, i) => known.filter(k => i ? k.due === day + i : k.due <= day).length), mx = Math.max(4, ...wk);
  const dn = i => i ? new Date(Date.now() + i * 864e5).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today';
  main.innerHTML = `<section class="hero"><div class="in"><h1>${h}</h1><p>${p}</p><div class="row">${a}</div></div>${hills(5, '#c97f55', '#5a3327')}<div class="lamps" aria-hidden="true">${[...Array(N)].map((_, i) => `<i class="lamp ${i < lit ? 'on' : ''}" style="left:${xy(i)[0]}%;top:${xy(i)[1]}%"></i>`).join('')}</div></section>
  <section class="facts"><div><b>${known.length}</b><span>verses learned</span></div><div><b>${kept}</b><span>held past 30 days</span></div><div><b>${f.length}</b><span>waiting to learn</span></div></section>
  <div class="pad two"><section ${known.length ? '' : 'hidden'}><h2>Reviews this week</h2><div class="week">${wk.map((n, i) => `<div><b>${n}</b><i style="--h:${n / mx * 100}%"></i>${dn(i)}</div>`).join('')}</div></section>
  <section><h2>How a verse stays with you</h2><p>After you learn a verse it returns after 1 day, then 3, 7, 14, 30, 60 and 120. Miss it, and it comes back tomorrow with shorter gaps. Verses that sit side by side are reviewed together, so you keep the passage and not only its pieces.</p></section></div>`;
}

/* ---------- verses ---------- */
function markWeak(i) { const w = Object.entries(i.weak || {}).filter(([, n]) => n > 1).map(([k]) => +k); let n = -1; return i.t.split(/(\s+|-)/).map(x => norm(x) ? (n++, w.includes(n) ? `<span class="weak">${esc(x)}</span>` : esc(x)) : esc(x)).join(''); }
const backup = () => live().length ? 'LAMP1 ' + JSON.stringify(live().map(i => [i.id, i.level, i.due, i.last, i.weak || {}, i.at, i.upd])) : '';
async function restore(txt) {
  let l; try { l = JSON.parse(txt.trim().replace(/^LAMP1\s*/, '').replace(/[\u201c\u201d]/g, '"')); if (!Array.isArray(l)) throw 0; } catch { return toast('That is not a backup from this app.'); }
  const out = [];
  try { for (const [id, level, due, last, weak, at, upd] of l) { if (!/^\d+\.\d+\.\d+$/.test(id) || ![level, due, last, at, upd].every(Number.isFinite)) continue; const [b, c, v] = P(id), t = BOOKS[b] && (await book(b))[c - 1]?.v[v - 1]; if (!t || (items[id] && !items[id].del && items[id].upd >= upd)) continue; const w = {}; Object.entries(weak || {}).forEach(([k, n]) => { if (/^\d+$/.test(k) && Number.isFinite(n)) w[k] = n; }); out.push({ id, t, level: Math.max(-1, Math.min(STEPS.length - 1, level | 0)), due, last, weak: w, at }); } } catch { return toast('The Bible text did not load. Try again when you are online.'); }
  save(...out); draw(true); toast(out.length ? `${plural(out.length, 'verse')} restored` : 'Everything in that backup is already here.');
}
function viewVerses() {
  const day = today(), gs = runs(live().sort(byRef)), open = new Set([...main.querySelectorAll('.grp[open]')].map(g => g.dataset.k));
  const st = STARTERS.filter(([r]) => { const p = parseRef(r); return !items[`${p.b}.${p.c1}.${p.v1}`] || items[`${p.b}.${p.c1}.${p.v1}`].del; });
  main.innerHTML = `<div class="pad"><h1>Your verses</h1><form class="add" id="addF" style="margin-top:18px"><input id="ref" aria-label="Bible reference" placeholder="Romans 8:28-30" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go"><button class="btn go">Add</button></form><p class="err" id="err" role="alert"></p></div>
  ${gs.length ? `<div class="pad" style="padding-top:0">${gs.map(g => { const ids = g.map(i => i.id), known = g.filter(i => i.level >= 0), nx = g.find(i => i.level < 0), k = ids[0]; return `<details class="grp" data-k="${k}" ${open.has(k) ? 'open' : ''}><summary><h3>${esc(span(ids))}</h3><span class="small mute">${known.length} of ${g.length} learned</span><div class="bar">${g.map(i => `<i style="--l:${light(i, day).toFixed(2)}"></i>`).join('')}</div></summary><div class="vs"><div class="row" style="margin-bottom:8px">${nx ? `<button class="btn go" data-a="learn" data-id="${nx.id}">Learn verse ${P(nx.id)[2]}</button>` : ''}${known.length ? `<button class="btn" data-a="recite" data-ids="${known.map(i => i.id)}">Recite ${known.length > 1 ? 'it all' : 'it'}</button>` : ''}</div><ol>${g.map(i => `<li class="scr"><span class="n">${P(i.id)[2]}</span>${markWeak(i)}<small>${whenDue(i)}</small></li>`).join('')}</ol>${context(ids[0])}<button class="link" data-a="drop" data-ids="${ids}">Remove ${esc(span(ids))}</button></div></details>`; }).join('')}<p class="small mute" style="margin-top:14px">Words underlined in orange are ones you have missed more than once.</p></div>` : ''}
  ${st.length ? `<div class="pad" style="padding-top:0"><h2>Good places to start</h2><div class="starts">${st.map(([r, n]) => `<button data-a="add" data-ref="${r}"><b>${esc(r.replace(/^Ps /, 'Psalm ').replace('-', '\u2013'))}</b><span>${n}</span></button>`).join('')}</div></div>` : ''}
  <div class="pad" style="padding-top:0"><details class="read"><summary>Back up or move your verses</summary><p class="small mute">Copy this text somewhere safe, such as Notes. To move to another device or version of the app, paste it there and tap Restore. Newer progress wins.</p><textarea id="bak" aria-label="Backup text" spellcheck="false" autocapitalize="off">${esc(backup())}</textarea><div class="row" style="margin:8px 0 16px"><button class="btn" data-a="copy">Copy</button><button class="btn" data-a="clear">Clear the box</button><button class="btn" data-a="restore">Restore</button></div></details></div>`;
}
function context(id) { const b = BOOKS[P(id)[0]], e = EVENTS.filter(e => e.spans.some(s => inSpan(id, s))).sort((x, y) => size(x) - size(y))[0]; return `<p class="small"><b>On the timeline:</b> ${e ? `<button class="link" data-a="ev" data-id="${e.id}">${e.name}, ${lc(e.date)}</button>` : `<button class="link" data-a="era" data-id="${ERAS[b.era].id}">${ERAS[b.era].name}</button>`}<br><b>The book:</b> ${link(b.i)}</p>`; }
const size = e => Math.min(...e.spans.map(s => s.c2 - s.c1)), lc = s => s[0].toLowerCase() + s.slice(1).replace(/ bc/g, ' BC');

/* ---------- timeline ---------- */
let part = 'all', thr = null, ev = null;
const sky = e => `--s1:${e.sky[0]};--s2:${e.sky[1]};--h1:${e.sky[2]};--h2:${e.sky[3]};--sk:${e.ink}`;
const evs = n => EVENTS.filter(e => e.era === n);
const dotX = (l, i) => l.length === 1 ? 50 : 3 + 94 * i / (l.length - 1);
function viewWorld() {
  const T = THREADS.find(t => t.id === thr), on = new Map(T ? T.steps.map((s, i) => [s[0], i]) : []);
  const show = ERAS.map((e, n) => ({ ...e, n })).filter(e => part === 'all' || e.t === part), yr = ERAS.filter(e => e.yrs);
  main.innerHTML = `<div class="pad" style="padding-bottom:16px"><h1>The Bible in time</h1><p class="mute" style="margin:8px 0 14px">Tap an era to zoom in. Orange lamps are events where you hold a verse.</p>
  <div class="chips" role="group" aria-label="Part of the Bible">${[['all', 'Whole Bible'], ['ot', 'Old Testament'], ['nt', 'New Testament']].map(([k, n]) => `<button data-a="part" data-id="${k}" aria-pressed="${part === k}">${n}</button>`).join('')}</div>
  <h3 style="margin:12px 0 6px">Follow a thread</h3><div class="chips" role="group" aria-label="Threads">${THREADS.map(t => `<button data-a="thr" data-id="${t.id}" aria-pressed="${thr === t.id}">${t.name}</button>`).join('')}</div>
  ${T ? `<p style="margin-top:10px">${T.about}</p><details class="read" style="margin-top:8px"><summary>See the ${T.steps.length} links and their verses</summary><ol class="steps">${T.steps.map(s => { const e = EVENTS.find(x => x.id === s[0]); return `<li><button data-a="ev" data-id="${s[0]}"><b>${e.name}</b><span class="small">${s[2]} <span class="mute">${s[1]}${s[3] ? '. The Bible draws this link itself.' : ''}</span></span></button></li>`; }).join('')}</ol></details>` : `<div class="scale" aria-hidden="true">${yr.map((e, i) => `${i && e.yrs[0] > yr[i - 1].yrs[1] ? `<i style="flex:${e.yrs[0] - yr[i - 1].yrs[1]};background:var(--line)"></i>` : ''}<i style="flex:${e.yrs[1] - e.yrs[0]};background:${e.id === 'christ' ? '#ff7a3d' : e.sky[2]}"></i>`).join('')}</div><p class="small mute">The same eras at true scale, about 2166 BC to AD 100. The pale gap is Israel’s time in Egypt, and the thin orange line is the life of Christ.</p>`}</div>
  <div class="world ${T ? 't' : ''}">${show.map((e, k) => { const l = evs(e.n), head = part !== 'all' ? '' : e.n === 0 ? 'Old Testament' : e.id === 'christ' ? 'New Testament' : ''; return `${head ? `<h2 class="test" style="margin:0">${head}</h2>` : ''}<button class="era" data-a="era" data-id="${e.id}" style="${sky(e)};animation-delay:${Math.min(k, 6) * 35}ms">${hills(e.n * 7 + 2, e.sky[2], e.sky[3])}${glyph(e.art)}<div class="ti"><h2>${e.name}</h2><span>${e.when}</span><span class="bl">${e.books}</span></div><div class="dots">${l.map((x, i) => `<i data-e="${x.id}" class="${on.has(x.id) ? 'th' : ''} ${evLit(x) ? 'on' : ''}" style="--x:${dotX(l, i)}%"></i>`).join('')}</div></button>`; }).join('')}<svg class="thread" aria-hidden="true"></svg></div>`;
  drawThread();
}
function drawThread() {
  const w = $('.world'), T = THREADS.find(t => t.id === thr); if (!w) return;
  w.querySelectorAll('.tag').forEach(t => t.remove()); const svg = $('.thread'); svg.innerHTML = ''; if (!T) return;
  const pos = el => { let x = el.offsetLeft, y = el.offsetTop; for (let p = el.offsetParent; p && p !== w; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; } return [x + 4, y + 4]; };
  const pts = T.steps.map(s => { const d = w.querySelector(`[data-e="${s[0]}"]`); return d && [...pos(d), s[0]]; }).filter(Boolean);
  const W = w.clientWidth; let d = '';
  pts.forEach(([x, y], i) => { if (!i) { d = `M${x} ${y}`; return; } const [a, b] = pts[i - 1], g = y - b; d += g < 20 ? `Q${(a + x) / 2} ${y - 34} ${x} ${y}` : `C${a} ${b + g * .5} ${x} ${y - g * .5} ${x} ${y}`; });
  svg.setAttribute('viewBox', `0 0 ${W} ${w.clientHeight}`); svg.innerHTML = `<path class="u" d="${d}"/><path d="${d}"/>`;
  let py = -99; pts.forEach(([x, y, id]) => { const t = document.createElement('span'); t.className = 'tag'; t.textContent = EVENTS.find(e => e.id === id).name; w.append(t); const tw = t.offsetWidth, up = Math.abs(y - py) < 20 ? 58 : 32; t.style.left = Math.max(8, Math.min(W - tw - 8, x - tw / 2)) + 'px'; t.style.top = y - up + 'px'; py = up === 32 ? y : -99; });
}
const roW = new ResizeObserver(() => drawThread()); roW.observe(main);
function viewEra(id, keep) {
  const n = ERAS.findIndex(e => e.id === id), e = ERAS[n], l = evs(n), sx = keep ? $('.pan')?.scrollLeft : null; if (!l.some(x => x.id === ev)) ev = l[0].id;
  main.innerHTML = `<div class="ebar"><a class="btn" href="#timeline">All eras</a><div class="row">${n ? `<a class="btn" href="#era-${ERAS[n - 1].id}" aria-label="Earlier: ${ERAS[n - 1].name}">Earlier</a>` : ''}${ERAS[n + 1] ? `<a class="btn" href="#era-${ERAS[n + 1].id}" aria-label="Later: ${ERAS[n + 1].name}">Later</a>` : ''}</div></div>
  <div class="pad" style="padding-top:8px;padding-bottom:14px"><h1>${e.name}</h1><p class="mute">${e.when}. Events are spaced evenly, not to scale.</p>${told(n)}</div>
  <div class="pan" style="${sky(e)};--n:${l.length}" tabindex="0" aria-label="Events, in order"><div class="wide"><div class="in">${hills(n * 7 + 2, e.sky[2], e.sky[3], 400, Math.max(5, l.length))}<div class="under"></div><div class="trail"></div>${l.map(x => `<button class="ev ${evLit(x) ? 'on' : ''}" data-a="pick" data-id="${x.id}" aria-pressed="${x.id === ev}">${glyph(x.art)}<i class="nd"></i><span class="lb"><b>${x.name}</b><span>${x.date}</span><span class="pr">${x.refs.length ? short(x.spans[0]) + (x.refs.length > 1 ? ` +${x.refs.length - 1}` : '') : 'Outside the Bible'}</span></span></button>`).join('')}</div>${lanes(n, l)}</div></div><div class="pad det" id="det"></div>`;
  if (sx != null) $('.pan').scrollLeft = sx; else center(false);
  detail();
}
// "Exod 11-12" when a passage is whole chapters, otherwise with verses.
function short(s, full) {
  const b = full ? bn(s.b) : BOOKS[s.b].ab, end = LEN[s.b][s.c2 - 1], whole = (!s.v1 || s.v1 === 1) && (!s.v2 || s.v2 === end), d = '\u2013';
  if (BOOKS[s.b].ch === 1 && whole) return b;
  if (whole) return s.c1 === 1 && s.c2 === BOOKS[s.b].ch ? b : `${b} ${s.c1}${s.c2 > s.c1 ? d + s.c2 : ''}`;
  return `${b} ${s.c1}:${s.v1}${s.c2 > s.c1 ? `${d}${s.c2}:${s.v2}` : s.v2 > s.v1 ? d + s.v2 : ''}`;
}
// Books as bars, each under the first to last event it covers. Bars that overlap drop to the next line.
function lanes(n, l) {
  const at = id => l.findIndex(e => e.id === id);
  return `<div class="lanes">${[['s', 'Books that tell the story'], ['w', n === 8 || n === 11 ? 'Passages that look ahead to it' : 'Books from this time']].map(([k, t]) => {
    const list = SPANS.filter(s => s.era === n && s.row === k), ends = []; if (!list.length) return '';
    return `<h3>${t}</h3><div class="lane">${list.map(s => { const a = at(s.from), b = at(s.to); let r = ends.findIndex(e => e < a); if (r < 0) r = ends.length; ends[r] = b; const lit = live().some(i => i.level >= 0 && s.books.includes(P(i.id)[0])); return `<button class="bar2 ${k} ${lit ? 'lit' : ''}" data-a="span" data-id="${s.i}" aria-pressed="false" style="grid-column:${a + 1}/${b + 2};grid-row:${r + 1}"><span>${s.name}</span></button>`; }).join('')}</div>`; }).join('')}</div>`;
}
// The era's books in plain words above the picture, so they never depend on scrolling.
function told(n) { const li = k => SPANS.filter(s => s.era === n && s.row === k).map(s => `<button class="tl" data-a="span" data-id="${s.i}">${s.name}</button>`).join(''); const a = li('s'), b = li('w'); return `<div class="told">${a ? `<p><b>Told in</b>${a}</p>` : ''}${b ? `<p><b>${n === 8 || n === 11 ? 'Looked ahead to in' : 'From this time'}</b>${b}</p>` : ''}</div>`; }
function spanCard(i) {
  const s = SPANS[i], l = evs(s.era), a = l.findIndex(e => e.id === s.from), b = l.findIndex(e => e.id === s.to);
  document.querySelectorAll('.ev,.bar2').forEach(x => x.setAttribute('aria-pressed', x.classList.contains('bar2') && +x.dataset.id === i));
  $('#det').innerHTML = `<h2 style="margin:0 0 6px">${s.name}</h2><p>${s.note}</p><h3>When it was written</h3>${s.books.map(k => `<p>${s.books.length > 1 ? `<b>${BOOKS[k].name}:</b> ` : ''}${esc(BOOKS[k].written)}</p>`).join('')}<h3>${s.row === 's' ? 'Events it covers here' : 'Events around it'}</h3><p class="row" style="gap:0 18px">${l.slice(a, b + 1).map(e => `<button class="link" data-a="pick" data-id="${e.id}">${e.name}</button>`).join('')}</p><h3 style="margin-bottom:10px">Learn from it</h3><div class="row">${s.books.map(k => `<button class="btn" data-a="shelf" data-id="${k}">Open ${BOOKS[k].name}</button>`).join('')}</div>`;
}
function center(smooth = true) { const b = $('.ev[aria-pressed=true]'), p = $('.pan'); if (b && p) p.scrollTo({ left: b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' }); }
function detail() {
  const e = EVENTS.find(x => x.id === ev), k = parseRef(e.key), id = `${k.b}.${k.c1}.${k.v1}`, has = items[id] && !items[id].del, l = evs(e.era), i = l.indexOf(e);
  const th = THREADS.filter(t => t.steps.some(s => s[0] === e.id));
  $('#det').innerHTML = `<div class="ebar" style="padding:0 0 12px"><button class="btn" data-a="pick" data-id="${l[i - 1]?.id}" ${i ? '' : 'disabled'}>Previous</button><span class="mute">${i + 1} of ${l.length}</span><button class="btn" data-a="pick" data-id="${l[i + 1]?.id}" ${l[i + 1] ? '' : 'disabled'}>Next</button></div>
  <h2 style="margin:0">${e.name}</h2><p class="date">${e.date}${e.cert !== 'U' ? ` (${CERT[e.cert].toLowerCase()})` : ''}</p><p>${e.text}</p>${e.note ? `<p class="note small">${e.note}</p>` : ''}
  <div class="quote"><p class="scr">${esc(KEYS[e.key])}</p><footer><span>${refOf(id)}</span><button class="btn go" data-a="${has ? 'open' : 'addv'}" data-id="${id}">${has ? 'In your verses' : 'Learn this verse'}</button></footer></div>
  ${th.map(t => { const s = t.steps, n = s.findIndex(x => x[0] === e.id), b = m => m && `<button class="link" data-a="ev" data-id="${m[0]}">${EVENTS.find(x => x.id === m[0]).name}</button>`; return `<h3>Thread: ${t.name.toLowerCase()}</h3><p>${s[n][2]} <span class="mute">${s[n][1]}</span></p><p class="row small">${n ? `<span>Before: ${b(s[n - 1])}</span>` : ''}${s[n + 1] ? `<span>After: ${b(s[n + 1])}</span>` : ''}</p>`; }).join('')}
  ${e.refs.length ? `<h3>Read it</h3>${e.refs.map(r => `<details class="read" data-r="${r}"><summary>${esc(short(parseRef(r), 1))}</summary><div class="scr">Loading.</div></details>`).join('')}` : ''}`;
}
async function fillRead(d) {
  const el = d.lastElementChild, p = parseRef(d.dataset.r); if (el.dataset.ok) return;
  try { const k = await book(p.b); const last = Math.min(p.c2, p.c1 + 5); let h = ''; for (let c = p.c1; c <= last; c++) h += `<p style="margin-bottom:12px">${p.c1 !== p.c2 ? `<b>Chapter ${c}</b><br>` : ''}${k[c - 1].v.map((t, i) => [i + 1, t]).filter(([v]) => !(c === p.c1 && v < p.v1) && !(c === p.c2 && v > p.v2)).map(([v, t]) => `<sup>${v}</sup>${esc(t)}`).join(' ')}</p>`; el.innerHTML = h + (last < p.c2 ? `<p class="mute small">Showing the first six chapters.</p>` : ''); el.dataset.ok = 1; } catch { el.textContent = 'The text did not load. Close this and open it again to retry.'; }
}

/* ---------- books ---------- */
let bk = null, chp = null, sel = [];
function viewBooks() {
  const day = today(), L = {}; live().filter(i => i.level >= 0).forEach(i => (L[P(i.id)[0]] ||= []).push(i));
  main.innerHTML = `<div class="pad"><h1>The bookshelf</h1><p class="mute" style="margin:8px 0 20px">Tap a book for its story and setting. It lights up as you learn its verses and dims when reviews are overdue. ${plural(Object.keys(L).length, 'book')} of 66 lit.</p>
  ${SHELVES.map((s, n) => `<section class="shelf"><h3>${s}</h3><div class="sp">${BOOKS.filter(b => b.shelf === n).map(b => { const v = L[b.i] || [], g = v.length ? v.reduce((a, i) => a + light(i, day), 0) / v.length : 0, late = v.some(i => i.due < day); return `<button class="bk ${v.length ? 'has' : ''} ${late ? 'late' : ''}" data-a="bk" data-id="${b.i}" aria-label="${b.name}, ${plural(v.length, 'verse')}${late ? ', overdue' : ''}" style="--w:${Math.sqrt(b.ch).toFixed(1)};--b:${Math.round(38 + Math.sqrt(b.ch) * 3)}px;--f:${v.length ? Math.min(100, 28 + 16 * Math.log2(1 + v.length)).toFixed(0) : 0}%;--g:${(g * 100).toFixed(0)}%"><span>${b.name}</span></button>`; }).join('')}</div></section>`).join('')}</div>`;
}
const slug = b => 'book-' + b.name.toLowerCase().replace(/ /g, '-');
const link = i => `<button class="link" data-a="bk" data-id="${i}">${BOOKS[i].name}</button>`;
function viewBook(i) {
  if (bk !== i) { bk = i; chp = null; sel = []; }
  const b = BOOKS[i], n = BOOK_NOTES[i], e = ERAS[b.era], k = parseRef(n.key), id = `${k.b}.${k.c1}.${k.v1}`, has = items[id] && !items[id].del, tone = [e.sky[3], e.sky[2]];
  const near = EVENTS.filter(x => x.spans.some(s => s.b === i));
  main.innerHTML = `<div class="ebar"><a class="btn" href="#books">All books</a><div class="row">${i ? `<button class="btn" data-a="bk" data-id="${i - 1}" aria-label="Previous book: ${BOOKS[i - 1].name}">Previous</button>` : ''}${i < 65 ? `<button class="btn" data-a="bk" data-id="${i + 1}" aria-label="Next book: ${BOOKS[i + 1].name}">Next</button>` : ''}</div></div>
  <header class="bhero" style="${sky(e)}">${hills(b.era * 7 + 2, e.sky[2], e.sky[3])}${glyph(e.art)}<div class="in"><h1>${b.name}</h1><p>${esc(b.written)}</p></div></header>
  <div class="strip" role="img" aria-label="Its place on the timeline: ${e.name}">${ERAS.map((x, j) => `<i class="${j === b.era ? 'on' : ''}" style="background:${x.sky[2]}"></i>`).join('')}</div>
  <div class="pad bpage"><p><b>On the timeline:</b> <button class="link" data-a="era" data-id="${e.id}">${e.name}</button></p><p class="lede">${n.sum}</p>
  <div class="quote"><p class="scr">${esc(KEYS[n.key])}</p><footer><span>${refOf(id)}</span><button class="btn go" data-a="${has ? 'open' : 'addv'}" data-id="${id}">${has ? 'In your verses' : 'Learn this verse'}</button></footer></div>
  <h2>How it unfolds</h2><div class="obar" aria-hidden="true">${n.parts.map((p, j) => `<i style="flex:${p.b - p.a + 1};background:${tone[j % 2]}"></i>`).join('')}</div><ol class="parts">${n.parts.map(p => `<li><button data-a="ch" data-id="${p.a}"><b>${b.ch === 1 ? 'All' : p.a === p.b ? p.a : p.a + '\u2013' + p.b}</b><span>${p.t}</span></button></li>`).join('')}</ol>
  <div class="two"><section><h2>Where it sits</h2><p>${n.set}</p></section><section><h2>Around the world</h2><p>${n.world}</p></section></div>
  <h2 style="margin-top:28px">Meanwhile, in other books</h2><ul class="mean">${n.par.map(p => `<li>${link(p.b)}<p>${p.t}</p></li>`).join('')}</ul>
  ${near.length ? `<h2>Events on the timeline</h2><p class="row" style="gap:0 18px;margin-bottom:26px">${near.map(x => `<button class="link" data-a="ev" data-id="${x.id}">${x.name}</button>`).join('')}</p>` : ''}
  <section class="bdet" id="bdet"></section></div>`;
  bookDetail();
}
async function bookDetail() {
  const b = BOOKS[bk], el = $('#bdet'), day = today(), mine = live().filter(i => P(i.id)[0] === bk);
  const lt = c => { const v = mine.filter(i => P(i.id)[1] === c && i.level >= 0); return v.length ? Math.max(...v.map(i => light(i, day))) : 0; };
  if (!el) return;
  el.innerHTML = `<h2>Read and learn</h2><p>Pick a chapter, then the verses you want.</p><div class="cg">${[...Array(b.ch)].map((_, i) => `<button data-a="ch" data-id="${i + 1}" class="${lt(i + 1) ? 'x' : ''}" aria-pressed="${chp === i + 1}" style="--l:${lt(i + 1).toFixed(2)};${chp === i + 1 ? 'box-shadow:0 0 0 3px var(--ink)' : ''}">${i + 1}</button>`).join('')}</div><div id="pick"></div>`;
  if (chp) { const at = bk, c = chp; try { const k = await book(bk); if (at !== bk || c !== chp || !$('#pick')) return; const [x, y] = sel; $('#pick').innerHTML = `<p style="margin-bottom:6px"><b>Tap the first verse, then the last.</b></p>${sel.length ? `<div class="row" style="margin-bottom:8px;position:sticky;top:54px;z-index:3"><button class="btn go" data-a="addsel">Add ${bn(bk)} ${chp}:${x}${y && y !== x ? '\u2013' + y : ''}</button><button class="btn" data-a="clr">Clear</button></div>` : ''}${k[chp - 1].t ? `<p class="small mute"><i>${esc(k[chp - 1].t)}</i></p>` : ''}<div class="pick scr">${k[chp - 1].v.map((t, i) => { const v = i + 1, on = y ? v >= x && v <= y : v === x; return `<button data-a="vs" data-id="${v}" aria-pressed="${on}"><b class="small">${v}</b> ${esc(t)}</button>`; }).join('')}</div>`; } catch { $('#pick').textContent = 'The text did not load. Tap the chapter again to retry.'; } }
}

/* ---------- learning and reciting ---------- */
// S: {mode: learn | test, q: [[id]], n, stage, peek, first, lead, said, marks, v, done}
let S = null, back = null;
const STG = ['Read', 'Half', 'Most', 'First letters', 'From memory'];
function start(mode, q) { back = document.activeElement; S = { mode, q, n: 0, stage: 0, count: 0 }; ses.hidden = false; document.body.style.overflow = 'hidden'; drawS(); }
function stop() { S = null; ses.hidden = true; document.body.style.overflow = ''; draw(true); (back?.isConnected ? back : main).focus?.({ preventScroll: true }); }
function faded(i) {
  const total = words(i.t).length, weak = i.weak || {}, r = rnd(P(i.id).reduce((a, b) => a * 151 + b, 7)), rank = [...Array(total)].map((_, k) => [k, r() - (weak[k] || 0)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const hide = new Set(rank.slice(0, Math.round(total * [0, .45, .8, 1][S.stage]))); 
  return lined(i.t, (x, n) => { if (!hide.has(n)) return esc(x); const f = S.stage === 3; if (!f) return `<button data-a="peek" aria-label="Hidden word, tap to peek">${esc(x)}</button>`; const m = x.match(/[A-Za-zÆæ]/); return `<button data-a="peek" class="fst" data-w="${esc(x)}" aria-label="Word starting with ${m ? m[0] : ''}">${esc(m ? x.slice(0, m.index + 1) + '\u2009'.repeat(Math.max(1, x.length - 1)) : x)}</button>`; });
}
// Lays a verse out one phrase to a line. fn draws each word.
function lined(t, fn) { const st = phraseStarts(t); let n = -1, h = ''; t.split(/(\s+|-)/).forEach(x => { if (!norm(x)) { h += esc(x); return; } n++; if (st.has(n)) h += `${n ? '</span>' : ''}<span class="ln">`; h += fn(x, n); }); return h + '</span>'; }
function leadIn(id) { const [b, c, v] = P(id), p = items[`${b}.${c}.${v - 1}`]; return p && !p.del && p.level >= 0 ? '\u2026' + p.t.split(' ').slice(-6).join(' ') : ''; }
function drawS() {
  const ids = S.q[S.n], g = ids?.map(i => items[i]);
  if (S.done) {
    const f = fresh()[0], d = due().length;
    ses.innerHTML = `<header><h1 id="sesT">Finished</h1><button class="btn" data-a="stop">Close</button></header><div class="body"><div class="done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15h13c3 0 5-2 6-4-2 0-3-1-6-1H5c-2 0-3 2-2 5zM7 18h8l1.500 3h-11z" fill="currentColor"/><path class="fl" d="M20.500 1.500c.5 3 2.500 3.500 2.500 6 0 1.500-1 2.300-2.300 2.300S18.400 9 18.400 7.500c0-2.300 1.900-3 2.100-6z"/></svg><h2>${S.mode === 'learn' ? `${esc(refOf(S.last))} is lit` : `${plural(S.count, 'verse')} recited`}</h2><p>${S.mode === 'learn' ? 'It comes back tomorrow.' : d ? `${plural(d, 'verse')} still due.` : 'You are up to date.'}</p></div></div><div class="foot">${d ? `<button class="btn go" data-a="review">Review ${plural(d, 'verse')}</button>` : f ? `<button class="btn go" data-a="learn" data-id="${f.id}">Learn ${esc(refOf(f.id))}</button>` : ''}<button class="btn" data-a="stop">Done</button></div>`; return;
  }
  const head = `<header><h1 id="sesT">${esc(span(ids))}</h1>${S.q.length > 1 ? `<span>${S.n + 1} of ${S.q.length}</span>` : ''}<button class="btn" data-a="stop">Close</button></header>`;
  const meter = S.mode === 'learn' ? `<div class="meter">${STG.map((t, i) => `<button data-a="stage" data-id="${i}" class="${i < S.stage ? 'd' : ''}" ${i === S.stage ? 'aria-current="step"' : ''}>${t}</button>`).join('')}</div>` : '';
  const lead = leadIn(ids[0]);
  if (S.marks) {
    const names = ['Missed', 'Almost', 'Got it'];
    ses.innerHTML = `${head}<div class="body">${meter}${S.said ? `<div class="key"><span><i style="background:var(--bad)"></i>missed or different</span><span><i style="background:var(--warn)"></i>close, or misheard</span><span><s class="mute">extra word</s></span></div>${S.voice ? `<p class="small mute" style="margin-bottom:12px">The microphone mishears some old words. If you said a marked word correctly, tap it.</p>` : ''}` : ''}${g.map((i, n) => `<div class="res">${S.marks[n] ? S.marks[n].map((m, x) => m.k === 'ok' ? esc(m.w) : `<span class="${m.k}" ${S.voice ? `data-a="heard" data-id="${n}" data-m="${x}" role="button" tabindex="0"` : ''}>${esc(m.w)}${m.said ? ` <small>${S.voice ? 'heard' : 'you said'} ${esc(m.said)}</small>` : ''}</span>`).join(' ') : lined(i.t, esc)}</div><div class="seg" role="group" aria-label="How well did you know ${esc(refOf(i.id))}?">${names.map((t, v) => { const o = schedule(i, v, today()), d = o.due - today(); return `<button data-a="v" data-id="${n}" data-v="${v}" aria-pressed="${S.v[n] === v}">${t}${S.mode === 'learn' ? '' : `<small>${d === 1 ? 'tomorrow' : `in ${d} days`}</small>`}</button>`; }).join('')}</div>`).join('')}</div><div class="foot">${S.mode === 'learn' ? `<button class="btn" data-a="stage" data-id="2">Practise more</button>` : ''}<button class="btn go" data-a="keep">Save</button></div>`; return;
  }
  if (S.mode === 'learn' && S.stage < 4) { ses.innerHTML = `${head}<div class="body">${meter}${lead ? `<p class="lead">${esc(lead)}</p>` : ''}<p class="big">${S.stage ? faded(g[0]) : lined(g[0].t, esc)}</p><p class="mute" style="margin-top:20px">${S.stage ? 'Say it aloud. Tap a gap if you are stuck.' : 'Read it aloud two or three times, one line to a breath.'}</p></div><div class="foot"><button class="btn go" data-a="stage" data-id="${S.stage + 1}">${['Hide some words', 'Hide more', 'First letters only', 'Now from memory'][S.stage]}</button></div>`; return; }
  ses.innerHTML = `${head}<div class="body">${meter}${S.lead && lead ? `<p class="lead">${esc(lead)}</p>` : ''}${S.first ? `<p class="scr mute" style="margin-bottom:12px">${g.map(i => words(i.t).map(w => esc(w[0].match(/\w/) ? w[0] : w[1] || w[0])).join(' ')).join(' / ')}</p>` : ''}${window.Mic ? `<div id="micbox">${Mic.idle()}</div>` : ''}<label for="say" style="font-weight:700;display:block;margin-bottom:8px">${window.Mic ? 'Or type it' : 'Type it, or recite it aloud'}</label><textarea id="say" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Start here">${esc(S.said || '')}</textarea><p class="hint small mute">${window.Mic ? '' : 'To recite, tap in the box, then the microphone on your iPhone keyboard. '}Capitals and punctuation do not count.</p><div class="row">${lead && !S.lead ? `<button class="btn" data-a="lead">What comes before?</button>` : ''}${S.first ? '' : `<button class="btn" data-a="first">First letters</button>`}</div></div><div class="foot"><button class="btn" data-a="self">Show the text</button><button class="btn go" data-a="check" ${S.said ? '' : 'disabled'}>Check it</button></div>`;
  $('#say').addEventListener('input', e => { S.said = e.target.value; delete S.voice; $('[data-a=check]').disabled = !S.said.trim(); hot?.snapshot(() => ({ S, thr, part })); });
}
function check() {
  const g = S.q[S.n].map(i => items[i]), m = grade(g.map(i => i.t).join(' '), S.said, S.voice), ends = []; let t = 0; g.forEach(i => ends.push(t += words(i.t).length));
  S.marks = g.map(() => []); let n = 0; m.forEach(x => { if (x.i >= 0) while (x.i >= ends[n]) n++; S.marks[n].push(x.i >= 0 ? { ...x, i: x.i - (n ? ends[n - 1] : 0) } : x); });
  S.v = S.marks.map(x => Math.min(verdict(x), S.first ? 1 : 2)); drawS();
}
function keep() {
  const g = S.q[S.n].map(i => items[i]), day = today();
  const out = g.map((i, n) => { const o = schedule(i, S.v[n], day), w = { ...i.weak }; (S.marks[n] || []).forEach(m => { if (m.i >= 0) { if (m.k === 'miss') w[m.i] = (w[m.i] || 0) + 1; else if (w[m.i] && m.k === 'ok') w[m.i] -= .5; if (w[m.i] <= 0) delete w[m.i]; } }); return { ...o, weak: w }; });
  save(...out); S.count += g.length; S.last = g[0].id; S.n++; for (const k of ['marks', 'said', 'first', 'lead', 'v', 'voice']) delete S[k]; S.stage = 0; if (S.n >= S.q.length) S.done = 1; drawS();
}

/* ---------- actions ---------- */
const go = h => { if (location.hash === '#' + h) draw(); else location.hash = h; };
const act = {
  stop() { window.Mic?.cancel(); stop(); }, check, keep,
  heard: d => { const m = S.marks[+d.id], x = m[+d.m]; if (x.k === 'extra') m.splice(+d.m, 1); else { x.k = 'ok'; x.said = ''; } S.v[+d.id] = Math.min(verdict(m), S.first ? 1 : 2); drawS(); },
  mic: () => Mic.tap({ el: $('#micbox'), prompt: S.q[S.n], done: t => { if (!S || S.done) return; S.said = t; S.voice = 1; check(); } }),
  micx: () => { Mic.cancel(); drawS(); },
  copy: () => navigator.clipboard.writeText($('#bak').value).then(() => toast('Copied'), () => { $('#bak').select(); toast('Select the text and copy it by hand.'); }), clear: () => { $('#bak').value = ''; $('#bak').focus(); }, restore: () => restore($('#bak').value),
  review: () => start('test', runs(due(), 4).map(g => g.map(i => i.id))),
  learn: d => start('learn', [[d.id]]),
  recite: d => start('test', runs(d.ids.split(',').map(i => items[i]), 12).map(g => g.map(i => i.id))),
  stage: d => { S.stage = +d.id; delete S.marks; delete S.said; delete S.voice; drawS(); },
  peek: (d, b) => { b.classList.add('pk'); if (d.w) b.textContent = d.w; },
  lead: () => { S.lead = 1; drawS(); }, first: () => { S.first = 1; drawS(); },
  self: () => { S.marks = S.q[S.n].map(() => null); S.said = ''; S.v = S.q[S.n].map(() => S.first ? 1 : 2); drawS(); },
  v: d => { S.v[+d.id] = +d.v; drawS(); },
  async add(d) { const r = await add(d.ref); if (r.err) return toast(r.err); draw(true); const g = main.querySelector(`[data-k="${r.ids[0]}"]`); if (g) { g.open = true; g.scrollIntoView({ block: 'start' }); } toast(`${plural(r.n, 'verse')} added`); },
  async addv(d) { const [b, c, v] = P(d.id), r = await add({ b, c1: c, v1: v, c2: c, v2: v }); if (r.err) return toast(r.err); start('learn', [[d.id]]); },
  async addsel() { const [x, y] = sel, r = await add({ b: bk, c1: chp, v1: x, c2: chp, v2: y || x }); if (r.err) return toast(r.err); sel = []; toast(r.n ? `${plural(r.n, 'verse')} added` : 'Already in your verses'); go('verses'); },
  drop: d => { const old = d.ids.split(',').map(i => items[i]); save(...old.map(i => ({ ...i, del: true }))); draw(true); toast(`${span(old.map(i => i.id))} removed`, () => { save(...old.map(i => ({ ...i }))); draw(true); }); },
  open: d => { go('verses'); setTimeout(() => { const g = [...main.querySelectorAll('.grp')].filter(g => { const a = P(g.dataset.k), b = P(d.id); return a[0] === b[0] && a[1] === b[1] && a[2] <= b[2]; }).at(-1); if (g) { g.open = true; g.scrollIntoView(); } }, 60); },
  part: d => { part = d.id; if (part !== 'all') thr = null; draw(true); }, thr: d => { thr = thr === d.id ? null : d.id; if (thr) part = 'all'; const x = $('[aria-label=Threads]').scrollLeft; draw(true); $('[aria-label=Threads]').scrollLeft = x; },
  era: d => { ev = null; go('era-' + d.id); }, ev: d => { ev = d.id; go('era-' + ERAS[EVENTS.find(e => e.id === ev).era].id); },
  span: (d, b) => { spanCard(+d.id); if (b.classList.contains('tl')) $('#det').scrollIntoView({ block: 'start', behavior: 'smooth' }); }, shelf: d => go(slug(BOOKS[+d.id])),
  pick: d => { ev = d.id; document.querySelectorAll('.bar2').forEach(b => b.setAttribute('aria-pressed', false)); document.querySelectorAll('.ev').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === ev)); center(); detail(); },
  bk: d => go(slug(BOOKS[+d.id])),
  ch: d => { chp = +d.id; sel = []; bookDetail().then(() => $('#pick')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); },
  vs: d => { const v = +d.id; sel = sel.length === 1 && v >= sel[0] ? [sel[0], v] : [v]; bookDetail(); }, clr: () => { sel = []; bookDetail(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act[b.dataset.a](b.dataset, b); });
document.addEventListener('submit', async e => { e.preventDefault(); if (e.target.id !== 'addF') return; const v = $('#ref').value; if (!v.trim()) return; const r = await add(v); if (r.err) { $('#err').textContent = r.err; return; } $('#ref').value = ''; $('#ref').blur(); toast(r.n ? `${plural(r.n, 'verse')} added` : 'Already in your verses'); draw(true); const g = main.querySelector(`[data-k="${r.ids[0]}"]`); if (g) g.open = true; });
document.addEventListener('toggle', e => { if (e.target.matches?.('.read[data-r]') && e.target.open) fillRead(e.target); }, true);
document.addEventListener('keydown', e => { if (ses.hidden) { if (e.target.matches?.('.pan') && /Arrow(Left|Right)/.test(e.key)) { const l = [...document.querySelectorAll('.ev')], n = l.findIndex(b => b.dataset.id === ev) + (e.key === 'ArrowRight' ? 1 : -1); if (l[n]) { e.preventDefault(); act.pick(l[n].dataset); } } return; }
  if (e.key === 'Escape') act.stop(); if (e.key === 'Enter' && e.target.dataset?.a === 'heard') e.target.click(); if (e.key === 'Tab') { const f = [...ses.querySelectorAll('button:not(:disabled),textarea')], a = document.activeElement; if (e.shiftKey && (a === f[0] || !ses.contains(a))) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && (a === f.at(-1) || !ses.contains(a))) { e.preventDefault(); f[0].focus(); } } });

function draw(keepPos) {
  const h = location.hash.slice(1) || 'today', y = scrollY, era = h.startsWith('era-') && ERAS.some(e => 'era-' + e.id === h);
  const typed = $('#ref')?.value;
  const bi = BOOKS.findIndex(b => slug(b) === h);
  bi >= 0 ? viewBook(bi) : era ? viewEra(h.slice(4), keepPos) : ({ verses: viewVerses, timeline: viewWorld, books: viewBooks }[h] || viewToday)();
  if (typed && $('#ref')) $('#ref').value = typed;
  document.querySelectorAll('.tabs a').forEach(a => a.dataset.tab === (era ? 'timeline' : bi >= 0 ? 'books' : /^(verses|timeline|books)$/.test(h) ? h : 'today') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo({ top: keepPos ? y : h === 'timeline' && draw.ty || 0, behavior: 'instant' });
}
addEventListener('scroll', () => { if (location.hash === '#timeline') draw.ty = scrollY; }, { passive: true });
addEventListener('hashchange', () => draw());
let dayNow = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== dayNow) { dayNow = today(); if (ses.hidden) draw(true); } });
const hot = window.claude?.hot;
function boot(d) { if (d?.thr) thr = d.thr; if (d?.part) part = d.part; draw(); if (d?.S?.q?.every(q => q.every(i => items[i]))) { S = d.S; ses.hidden = false; drawS(); } hot?.snapshot(() => ({ S, thr, part })); if (window.claude?.use) connect(); }
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
