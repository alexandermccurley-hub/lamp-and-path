// Recite aloud. Records with the phone's microphone, then a speech model on the phone turns it into text.
// Apple's own web speech recognition is unreliable in home-screen apps (WebKit bug 321436), so it is not used.
{
const TOTAL = 43.6e6, RATE = 16000, MAX = 240, ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
let w = null, ready = null, wait = null, bytes = {}, st = 'idle', o = null, rec = null, stream = null, ctx = null, raf = 0, clock = 0, job = 0, rest = 0;
const had = () => { try { return localStorage.getItem('lp-voice') === '1'; } catch { return false; } };
const show = h => { const e = o?.el?.isConnected ? o.el : document.getElementById('micbox'); if (e) e.innerHTML = h; };
const btn = (l, i, c = '') => `<button class="mic ${c}" data-a="mic" aria-label="${l}">${i}</button>`;
const idle = m => btn('Recite aloud', ICON) + `<p>${m || (had() ? '<b>Tap and recite</b>' : '<b>Recite aloud</b><br><span class="small mute">Needs one download of about 60 MB, best on Wi-Fi. After that it works offline, and your voice stays on this phone.</span>')}</p>`;
function worker() {
  if (w) return ready;
  w = new Worker('voice/worker.js', { type: 'module' }); bytes = {};
  ready = new Promise((ok, no) => {
    w.onmessage = ({ data: d }) => {
      if (d.t === 'bytes') { bytes[d.f] = d.n; const b = document.querySelector('.prog i'); if (b) b.style.width = Math.min(100, Object.values(bytes).reduce((a, n) => a + n, 0) / TOTAL * 100) + '%'; }
      else if (d.t === 'ready') { try { localStorage.setItem('lp-voice', '1'); } catch {} navigator.storage?.persist?.(); ok(); }
      else if (d.t === 'text') wait?.[0](d.text); else { no(new Error(d.m)); wait?.[1](new Error(d.m)); }
    };
    w.onerror = e => { no(new Error(e.message || 'worker')); wait?.[1](new Error('worker')); };
  });
  ready.catch(() => drop()); w.postMessage({ t: 'load' }); return ready;
}
function drop() { w?.terminate(); w = ready = wait = null; }
function close() { cancelAnimationFrame(raf); clearInterval(clock); stream?.getTracks().forEach(t => t.stop()); ctx?.close().catch(() => {}); stream = ctx = rec = null; }
function cancel() { job++; if (rec) { rec.onstop = null; try { rec.stop(); } catch {} } close(); st = 'idle'; clearTimeout(rest); rest = setTimeout(drop, 9e4); }
function fail(e) {
  close(); st = 'idle'; const n = e?.name;
  show(idle(n === 'NotAllowedError' ? 'The microphone is turned off for this app. On iPhone, open Settings, find this app or Safari, and allow the microphone.' : n === 'NotFoundError' ? 'No microphone was found.' : e?.message === 'quiet' ? 'I could not hear you. Move closer and try again.' : e?.message === 'net' || !navigator.onLine ? 'The voice download did not finish. Check your connection and tap to try again.' : 'That did not work. Tap to try again, or type it below.'));
}
async function tap(x) {
  clearTimeout(rest);
  if (st === 'rec') return finish(); if (st !== 'idle') return;
  o = x; const me = ++job;
  try {
    if (!w && !had()) {
      st = 'load'; show('<p><b>Getting the voice model</b></p><div class="prog"><i></i></div><p class="small mute">Only once. Keep the app open.</p>');
      try { await worker(); } catch { throw new Error('net'); }
      if (me !== job) return; st = 'idle'; return show(idle('<b>Ready. Tap and recite.</b>'));
    }
    worker().catch(() => {}); st = 'ask';
    const s = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, autoGainControl: true } });
    if (me !== job) return s.getTracks().forEach(t => t.stop());
    stream = s; ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.().catch(() => {});
    const an = ctx.createAnalyser(), buf = new Uint8Array(an.fftSize = 512); ctx.createMediaStreamSource(s).connect(an);
    const got = []; rec = new MediaRecorder(s); rec.ondataavailable = e => e.data.size && got.push(e.data); rec.onstop = () => hear(new Blob(got, { type: rec?.mimeType || got[0]?.type }), me);
    rec.start(1000); st = 'rec'; const t0 = Date.now();
    show(btn('Stop and check', STOP, 'on') + '<p><b>Listening</b> <span id="micT">0:00</span><br><span class="small mute">Tap when you finish.</span></p>');
    const b = document.querySelector('.mic'), T = document.getElementById('micT');
    clock = setInterval(() => { const n = (Date.now() - t0) / 1000 | 0; if (T) T.textContent = `${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`; if (n >= MAX) finish(); }, 250);
    const lv = () => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); b?.style.setProperty('--v', Math.min(1, m / 60).toFixed(2)); raf = requestAnimationFrame(lv); }; lv();
  } catch (e) { if (me === job) fail(e); }
}
function finish() { if (st !== 'rec') return; st = 'think'; try { rec.stop(); } catch (e) { fail(e); } show('<div class="mic" aria-hidden="true">' + ICON + '</div><p><b>Checking what you said</b></p><button class="btn" data-a="micx">Cancel</button>'); }
async function hear(blob, me) {
  try {
    const raw = await blob.arrayBuffer(), c = ctx; stream?.getTracks().forEach(t => t.stop()); cancelAnimationFrame(raf); clearInterval(clock);
    const a = await c.decodeAudioData(raw), off = new OfflineAudioContext(1, Math.max(1, Math.ceil(a.duration * RATE)), RATE), s = off.createBufferSource(); s.buffer = a; s.connect(off.destination); s.start();
    const parts = split((await off.startRendering()).getChannelData(0)); close(); if (!parts.length) throw new Error('quiet');
    await worker(); if (me !== job) return;
    const text = await new Promise((ok, no) => { wait = [ok, no]; w.postMessage({ t: 'go', parts }, parts.map(p => p.buffer)); });
    if (me !== job) return; st = 'idle'; const t = text.replace(/\[[^\]]*\]|\([^)]*\)|[♪*]/g, ' ').trim(); if (!t) throw new Error('quiet');
    rest = setTimeout(drop, 9e4); o.done(t);
  } catch (e) { if (me === job) { fail(e); } }
}
// Trims silence at the ends and cuts long takes at pauses, since the model hears 30 seconds at a time.
function split(d) {
  const F = RATE / 20, n = Math.floor(d.length / F), E = Float32Array.from({ length: n }, (_, i) => { let s = 0; for (let k = i * F; k < (i + 1) * F; k++) s += d[k] * d[k]; return Math.sqrt(s / F); });
  const top = E.reduce((a, b) => Math.max(a, b), 0); if (top < .004) return [];
  const cut = Math.max(.002, top * .04); let a = E.findIndex(v => v > cut), z = n; while (z > a && E[z - 1] <= cut) z--; a = Math.max(0, a - 6); z = Math.min(n, z + 8); if (z - a < 14) return [];
  const out = [];
  while (z - a > 560) { let b = a + 360, m = 1e9; for (let i = a + 360; i < a + 550; i++) { const q = E[i - 2] + E[i - 1] + E[i] + E[i + 1] + E[i + 2]; if (q < m) { m = q; b = i; } } out.push(d.slice(a * F, b * F)); a = b; }
  out.push(d.slice(a * F, z * F)); return out;
}
if (navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.Worker) window.Mic = { idle, tap, cancel };
}
