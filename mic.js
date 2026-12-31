// Recite aloud. The phone's microphone goes piece by piece to a speech model on the phone while the person talks,
// so only the last few seconds are left to check after Stop. The model scores the sound against the known verse.
// Apple's own web speech recognition is unreliable in home-screen apps (WebKit bug 321436), so it is not used.
{
const RATE = 16000, MAX = 120, KEY = 'lp-voice2', ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
const AC = window.AudioContext || window.webkitAudioContext, nap = ms => new Promise(r => setTimeout(r, ms));
let w = null, ready = null, isUp = false, wait = null, beat = 0, limit = 60, dog = 0, solo = false, st = 'idle', o = null, k = null, job = 0, rest = 0, tapURL = '';
const had = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const show = h => { const e = o?.el?.isConnected ? o.el : document.getElementById('micbox'); if (e) e.innerHTML = h; };
const btn = (l, i, c = '') => `<button class="mic ${c}" data-a="mic" aria-label="${l}">${i}</button>`;
const idle = m => btn('Recite aloud', ICON) + `<p>${m || (had() ? '<b>Tap and recite</b>' : '<b>Recite aloud</b><br><span class="small mute">Needs one download of about 60 MB, best on Wi-Fi. After that it works offline, and your voice stays on this phone.</span>')}</p>`;
const BAR = '<div class="prog"><i></i></div><p class="small mute">Only once. Keep the app open.</p>', QUIT = '<button class="btn" data-a="micx">Cancel</button>';

/* cut:start */
// Brings any microphone rate to 16 kHz as the sound arrives. Each output sample is a windowed-sinc low-pass of the input.
function resampler(rate) {
  if (rate === RATE) return x => x;
  const g = ((a, b) => { while (b) [a, b] = [b, a % b]; return a; })(rate, RATE), up = RATE / g, down = rate / g, half = Math.ceil(16 * Math.max(1, rate / RATE)), cut = Math.min(1, RATE / rate) * .94, taps = [];
  for (let p = 0; p < up; p++) { const h = new Float32Array(2 * half); let s = 0; for (let i = 0; i < 2 * half; i++) { const x = i - half + 1 - p / up, y = Math.PI * x * cut; h[i] = (y ? Math.sin(y) / y : 1) * (.5 + .5 * Math.cos(Math.PI * x / (half + 1))); s += h[i]; } for (let i = 0; i < 2 * half; i++) h[i] /= s; taps.push(h); }
  let old = new Float32Array(half - 1), pos = 0, ph = 0;
  return x => {
    const b = new Float32Array(old.length + x.length); b.set(old); b.set(x, old.length); const out = [];
    while (pos + 2 * half <= b.length) { const h = taps[ph]; let s = 0; for (let i = 0; i < 2 * half; i++) s += h[i] * b[pos + i]; out.push(s); ph += down; pos += Math.floor(ph / up); ph %= up; }
    const from = Math.min(pos, b.length); old = b.slice(from); pos -= from; return Float32Array.from(out);
  };
}
// Cuts the sound into pieces at natural pauses and drops silence at the ends. Times are in frames of 50 ms.
function cutter(send, { min = 120, gap = 7, soon = 60, long = 16, max = 280 } = {}) {
  const F = RATE / 20, buf = new Float32Array((max + 1) * F), E = new Float32Array(max + 1);
  let n = 0, part = 0, top = 0, run = 0, begun = false, spoke = 0, total = 0;
  const loud = () => { let lo = 1; if (n >= 40) { const s = E.slice(0, n).sort(); lo = s[n >> 4]; } return Math.max(.001, top * .04, lo < 1 ? Math.min(lo * 1.8, top * .12) : 0); };
  const give = (b, keep) => { send(buf.slice(0, b * F)); buf.copyWithin(0, keep * F, n * F + part); E.copyWithin(0, keep, n); n -= keep; };
  const recount = c => { spoke = 0; run = 0; for (let i = 0; i < n; i++) if (E[i] > c) { spoke++; run = 0; } else run++; begun = spoke > 0; };
  function frame() {
    let s = 0; for (let i = n * F; i < (n + 1) * F; i++) s += buf[i] * buf[i]; const e = Math.sqrt(s / F); top = Math.max(top, e); E[n++] = e; part = 0;
    const c = loud(); if (e > c && e > .002) { begun = true; run = 0; spoke++; total++; } else run++;
    if (!begun) { if (n > 6) { buf.copyWithin(0, F, n * F); E.copyWithin(0, 1, n); n--; } return; }
    if (run > long + 4) { n--; run--; return; } // a long think: the silence is not kept
    if (spoke >= 8 && (n >= min && run >= gap || n >= soon && run >= long)) { const b = n - (run >> 1); give(b, b); recount(c); return; }
    if (n >= max) { let m = 1e9, b = max - 40; for (let i = max >> 1; i < max - 10; i++) { const q = E[i - 2] + E[i - 1] + E[i] + E[i + 1] + E[i + 2]; if (q < m) { m = q; b = i; } } give(b, b); recount(c); }
  }
  return {
    push(x) { for (let i = 0; i < x.length;) { const m = Math.min(F - part, x.length - i); buf.set(x.subarray(i, i + m), n * F + part); part += m; i += m; if (part === F) frame(); } },
    // Sends what is left. Says whether anyone was heard at all.
    end() { if (part) { buf.fill(0, n * F + part, (n + 1) * F); frame(); } if (begun && spoke >= 3) { const b = Math.max(1, n - Math.max(0, run - 8)); send(buf.slice(0, b * F)); } n = part = 0; begun = false; return top >= .002 && total >= 6; }
  };
}
/* cut:end */

function worker() {
  if (w) return ready;
  const me = w = new Worker('voice/worker.js', { type: 'module' }), born = Date.now(); isUp = false; beat = 0; limit = 60;
  ready = new Promise((ok, no) => {
    const bad = e => { if (w !== me) return; const p = wait; no(e); drop(); p?.no(e); };
    me.onmessage = ({ data: d }) => {
      if (w !== me) return; beat = 0;
      if (d.t === 'bytes') {
        // The saved copy can be cleared by the phone. Then it comes again, and the person sees why it takes long.
        if (st === 'think' && Date.now() - born > 4000 && !document.querySelector('.prog')) show('<p><b>Getting the voice model again</b></p>' + BAR + QUIT);
        const b = document.querySelector('.prog i'); if (b) b.style.width = Math.min(100, d.n / d.total * 100) + '%';
      } else if (d.t === 'ready') { isUp = true; try { localStorage.setItem(KEY, '1'); } catch {} navigator.storage?.persist?.(); if (st === 'think') thinking(); ok(); }
      else if (d.t === 'marks') { if (wait?.id === d.id) { const p = wait; wait = null; p.ok(d); } }
      else if (d.t === 'error') {
        if (d.id === undefined && /^threads/.test(d.m) && !solo) { solo = true; const p = wait; wait = null; drop(); worker().then(ok, no); wait = p; return; }
        bad(new Error(/^net/.test(d.m) ? 'net' : d.m));
      }
    };
    me.onerror = e => { e.preventDefault?.(); bad(new Error(isUp || had() ? 'worker' : 'net')); };
    // iPhone can end a worker without a word. Seconds only count while the app is awake.
    dog = setInterval(() => { if ((!isUp || wait) && !document.hidden && ++beat > limit) bad(new Error(isUp ? 'worker' : 'net')); }, 1000);
  });
  ready.catch(() => {}); me.postMessage({ t: 'load', threads: solo ? 1 : undefined }); return ready;
}
function drop() { clearInterval(dog); w?.terminate(); w = ready = wait = null; isUp = false; }
const later = () => { clearTimeout(rest); rest = setTimeout(drop, 9e4); };
// Sends the pieces the current worker has not had. After a crash the new worker gets them all.
function flush(t) { if (!w) return; if (t.w !== w) { t.w = w; t.at = 0; } while (t.at < t.sent.length) w.postMessage({ t: 'chunk', id: t.id, pcm: t.sent[t.at++] }); }

function close(t) {
  if (!t || t.shut) return; t.shut = true; clearInterval(t.clock); t.stream?.getTracks().forEach(x => { x.onended = null; x.stop(); });
  if (t.node) { if (t.node.port) t.node.port.onmessage = null; t.node.onaudioprocess = null; try { t.src.disconnect(); t.node.disconnect(); } catch {} }
  if (t.ctx) { t.ctx.onstatechange = null; if (t.ctx.state !== 'closed') t.ctx.close().catch(() => {}); } t.src = t.node = t.stream = t.ctx = null;
}
function cancel() {
  job++; const t = k; k = null; if (t) { if (t.rec) { t.rec.ondataavailable = t.rec.onstop = null; try { t.rec.stop(); } catch {} } close(t); if (w) w.postMessage({ t: 'drop', id: t.id }); }
  wait = null; st = 'idle'; later();
}
function fail(e) {
  const n = e?.name; cancel();
  show(idle(n === 'NotAllowedError' ? 'The microphone is turned off for this app. On iPhone, open Settings, find this app or Safari, and allow the microphone.' : n === 'NotFoundError' ? 'No microphone was found.' : e?.message === 'quiet' ? 'I could not hear you. Move closer and try again.' : e?.message === 'net' ? 'The voice download did not finish. Check your connection and tap to try again.' : 'That did not work. Tap to try again, or type it below.'));
}

// Runs on the audio thread and passes the raw sound along in short blocks.
const TAP = 'registerProcessor("lp-tap",class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const c=i[0]&&i[0][0];if(c){if(this.n+c.length>2048){this.port.postMessage(this.b.slice(0,this.n));this.n=0}this.b.set(c,this.n);this.n+=c.length}return true}})';
async function listen(t) {
  const c = t.ctx, src = t.src = c.createMediaStreamSource(t.stream); let node = null;
  if (c.audioWorklet) try { await (t.mod ||= c.audioWorklet.addModule(tapURL ||= URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' })))); if (t.shut) return; node = new AudioWorkletNode(c, 'lp-tap', { numberOfOutputs: 1, outputChannelCount: [1] }); node.port.onmessage = e => t.pcm(e.data); } catch { node = null; }
  if (t.shut) return;
  if (!node) { node = c.createScriptProcessor(4096, 1, 1); node.onaudioprocess = e => t.pcm(new Float32Array(e.inputBuffer.getChannelData(0))); }
  t.node = node; t.down = resampler(c.sampleRate); src.connect(node); node.connect(c.destination); // silent, but Safari only runs what leads to the speaker
}
function open(t) { const c = t.ctx = new AC(); c.onstatechange = () => { if (!t.shut && c.state !== 'running' && c.state !== 'closed' && !document.hidden) c.resume().catch(() => {}); }; c.resume?.().catch(() => {}); t.mod = null; }

async function tap(x) {
  clearTimeout(rest);
  if (st === 'rec') return finish(); if (st !== 'idle') return;
  o = x; const me = ++job;
  try {
    if (!had()) {
      st = 'load'; show('<p><b>Getting the voice model</b></p>' + BAR); await worker();
      if (me !== job) return; st = 'idle'; later(); return show(idle('<b>Ready. Tap and recite.</b>'));
    }
    st = 'ask'; const t = k = { id: me, sent: [], blobs: [], n: 0, t0: 0 };
    open(t); worker().catch(() => {}); // both start inside the tap, as iPhone requires for sound
    t.cut = cutter(p => { t.sent.push(p); flush(t); });
    t.pcm = a => { if (t.shut) return; t.n += a.length / t.ctx.sampleRate; let m = 0; for (let i = 0; i < a.length; i += 4) m = Math.max(m, Math.abs(a[i])); t.top = Math.max(.04, m, t.top * .995 || 0); t.b?.style.setProperty('--v', (m / t.top).toFixed(2)); t.first?.(); t.cut.push(t.down(a)); };
    // The phone's call clean-up swallows first words and blurs others. The model does better on the plain sound, and loudness does not matter to it.
    const s = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (me !== job) return s.getTracks().forEach(y => y.stop());
    t.stream = s; s.getTracks().forEach(y => y.onended = () => { if (k === t && st === 'rec') finish(true); });
    // The recorder is the safety net, for when the live sound never comes.
    if (window.MediaRecorder) try { const r = t.rec = new MediaRecorder(s); r.ondataavailable = e => e.data.size && t.blobs.push(e.data); r.start(1000); } catch { t.rec = null; }
    t.t0 = Date.now(); const heard = new Promise(r => t.first = r); if (t.ctx.state !== 'running') t.ctx.resume().catch(() => {});
    await Promise.race([listen(t), nap(1500)]); await Promise.race([heard, nap(700)]);
    if (me === job && !t.n) { // the sound engine stalled: once more, with a new one
      const c = t.ctx; c.onstatechange = null; if (t.node?.port) t.node.port.onmessage = null; c.close().catch(() => {}); t.node = null; open(t); await Promise.race([listen(t), nap(1000)]); await Promise.race([heard, nap(500)]);
    }
    if (me !== job) return; if (!t.n && !t.rec) throw new Error('no sound');
    st = 'rec'; if (document.hidden) return away();
    const t0 = Date.now(); show(btn('Stop and check', STOP, 'on') + '<p><b>Listening</b> <span id="micT">0:00</span><br><span class="small mute">Tap when you finish.</span></p>');
    t.b = document.querySelector('.mic.on'); const T = document.getElementById('micT');
    t.clock = setInterval(() => { const n = (Date.now() - t0) / 1000 | 0; if (T) T.textContent = `${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`; if (n >= MAX) finish(); }, 250);
  } catch (e) { if (me === job) fail(e); }
}
const thinking = () => show('<div class="mic" aria-hidden="true">' + ICON + '</div><p><b>Checking what you said</b></p>' + QUIT);
// now: the app is being hidden or the microphone was taken, so do not wait for the last bit of sound.
async function finish(now) {
  const t = k; if (st !== 'rec' || !t) return; st = 'think'; clearInterval(t.clock); thinking();
  try {
    const secs = (Date.now() - t.t0) / 1000; if (!now) await nap(150); if (k !== t) return;
    const lost = t.n < secs * .6; let over = null;
    if (t.rec && t.rec.state !== 'inactive') { over = new Promise(r => { t.rec.onstop = r; }); try { t.rec.stop(); } catch { over = null; } }
    if (lost && over) await Promise.race([over, nap(3000)]); if (k !== t) return;
    close(t); let ok = t.cut.end();
    if (lost && t.blobs.length) { const a = await decode(t).catch(() => null); if (k !== t) return; if (a && a.length / RATE > t.n + .5) { if (w) w.postMessage({ t: 'drop', id: t.id }); t.id = 'r' + t.id; t.sent = []; t.at = 0; const c = cutter(p => t.sent.push(p)); c.push(a); ok = c.end(); } }
    t.blobs = []; if (!ok) throw new Error('quiet');
    const words = o.words || [], len = t.sent.reduce((a, p) => a + p.length, 0) / RATE; let r;
    for (let go = 0; ; go++) try { // a worker that died gets one fresh start with the same sound
      await worker(); if (k !== t) return; flush(t); beat = 0; limit = 40 + len;
      r = await new Promise((ok, no) => { wait = { id: t.id, ok, no }; w.postMessage({ t: 'end', id: t.id, words }); }); break;
    } catch (e) { if (k !== t) return; if (go || e.message === 'net') throw e; drop(); }
    if (k !== t) return; if (!r.heard.trim()) throw new Error('quiet');
    k = null; st = 'idle'; later(); o.done(r.marks, r.heard);
  } catch (e) { if (k === t) fail(e); }
}
async function decode(t) {
  const raw = await new Blob(t.blobs, { type: t.rec?.mimeType || t.blobs[0].type }).arrayBuffer(), c = new OfflineAudioContext(1, 1, 44100), a = await new Promise((ok, no) => { const p = c.decodeAudioData(raw, ok, no); p?.catch?.(no); });
  const f = resampler(a.sampleRate), x = f(a.getChannelData(0)), z = f(new Float32Array(200)), out = new Float32Array(x.length + z.length); out.set(x); out.set(z, x.length); return out;
}
// The app is leaving the screen. iPhone stops the microphone then, so check what was said, or start over if it was nothing.
function away() { if (st !== 'rec' || !k) return; if (k.n > 1.5) finish(true); else { cancel(); show(idle()); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) away(); }); addEventListener('pagehide', away);
if (navigator.mediaDevices?.getUserMedia && AC && window.Worker) window.Mic = { idle, tap, cancel };
}
