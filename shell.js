// Only in the Home Screen version: installing, updating, and saving backup files.
{
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.LampInstall = ios && !standalone;
if (standalone) navigator.storage?.persist?.();
// Opens the share sheet, where "Save to Files" puts it in iCloud Drive. Returns false if the person backs out.
window.saveFile = async (name, text) => {
  const f = new File([text], name, { type: 'text/plain' });
  if (ios && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); return true;
};
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }), () => {}));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; const say = () => window.LampApp?.busy() ? setTimeout(say, 5000) : LampApp.toast('A new version is ready.', () => location.reload(), 'Reload'); say(); });
}
}
