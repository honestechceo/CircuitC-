// Basic Diag Companion: iPhone-only features. Loaded only in the app build (scripts/prepare-web.mjs);
// on the website Capacitor isn't present and this file does nothing.
//  - automatic backup of saved cases, training progress and settings to the app's own storage,
//    restored automatically if the web storage is ever emptied
//  - "Export case" files open the iPhone share sheet (Save to Files, AirDrop, Mail, Messages…)
//  - "Print / PDF" opens the iPhone print sheet, which can also save or share a PDF
//  - light haptic feedback on taps
(() => {
  const C = window.Capacitor;
  if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) return;
  const plugin = n => C.registerPlugin(n);
  const fs = plugin('Filesystem'), share = plugin('Share'), haptics = plugin('Haptics'), printer = plugin('Print');
  const BACKUP = 'basic-diag-backup.json';
  const MAIN_KEYS = ['cc-smart-cases-v1', 'bdc-training-v1'];

  // ---------- automatic backup ----------
  let ready = false, lastItems = '', timer = 0;
  const hasData = () => { try { return MAIN_KEYS.some(k => localStorage.getItem(k)); } catch (e) { return true; } };
  const snapshot = () => {
    const items = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); items[k] = localStorage.getItem(k); } } catch (e) { /* storage unavailable */ }
    return items;
  };
  const backup = async () => {
    if (!ready) return;
    const items = snapshot();
    if (!Object.keys(items).length) return;
    const json = JSON.stringify(items);
    if (json === lastItems) return;
    try {
      await fs.writeFile({ path: BACKUP, directory: 'DATA', encoding: 'utf8',
        data: JSON.stringify({ app: 'Basic Diag Companion', version: 1, saved: new Date().toISOString(), items }) });
      lastItems = json;
    } catch (e) { /* try again on the next change */ }
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(backup, 2500); };
  try {
    const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { const r = set.call(this, k, v); if (this === window.localStorage) soon(); return r; };
    Storage.prototype.removeItem = function (k) { const r = remove.call(this, k); if (this === window.localStorage) soon(); return r; };
  } catch (e) { /* keep the timed backup below */ }
  setInterval(backup, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') backup(); });

  if (hasData()) { ready = true; soon(); }
  else {
    // nothing in web storage: bring back the last backup, if there is one, then reload once
    fs.readFile({ path: BACKUP, directory: 'DATA', encoding: 'utf8' }).then(r => {
      const saved = JSON.parse(r.data);
      if (!saved || typeof saved.items !== 'object' || hasData()) return;
      let n = 0;
      for (const [k, v] of Object.entries(saved.items)) if (typeof v === 'string') { localStorage.setItem(k, v); n++; }
      let again = false;
      try { again = sessionStorage.getItem('bdc-restored') === '1'; sessionStorage.setItem('bdc-restored', '1'); } catch (e) { /* ignore */ }
      if (n && !again) location.reload();
    }).catch(() => { /* no backup yet */ }).finally(() => { ready = true; });
  }

  // ---------- exported files -> share sheet ----------
  const safeName = n => (String(n || 'export').replace(/[^A-Za-z0-9._ -]+/g, '-').slice(0, 80)) || 'export';
  const shareLink = async (href, name) => {
    const blob = await (await fetch(href)).blob();
    const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
    const file = safeName(name);
    const w = await fs.writeFile({ path: file, data: b64, directory: 'CACHE' });
    await share.share({ title: file, files: [w.uri], dialogTitle: 'Save or share' });
  };
  const isFileLink = a => a && a.hasAttribute && a.hasAttribute('download') && /^(blob:|data:)/.test(a.href || '');
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (isFileLink(this)) { shareLink(this.href, this.getAttribute('download')).catch(() => {}); return; }
    return click.call(this);
  };
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (isFileLink(a)) { e.preventDefault(); shareLink(a.href, a.getAttribute('download')).catch(() => {}); }
  }, true);

  // ---------- print / save as PDF ----------
  window.print = () => {
    printer.print({ name: 'Basic Diag Companion' }).catch(() => {})
      .finally(() => window.dispatchEvent(new Event('afterprint')));
  };

  // ---------- haptics ----------
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target.closest('button,.ccnav a,.cctile,summary,select') : null;
    if (t) haptics.impact({ style: 'LIGHT' }).catch(() => {});
  }, { passive: true });
})();
