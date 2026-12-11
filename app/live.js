// Live updates for the iPhone app (same system as Where's My 10MM).
// The app checks GitHub for a newer copy of its web files (text, tests, specs, fixes) and switches to it
// the next time the app restarts. No App Store review needed for web-only changes.
// Native changes (plugins, Swift code, capacitor.config.json, the App Store version) still need an
// App Store update; see scripts/live-version.mjs.
//
// Small downloads: live.json points at files.json, a list of every file with its SHA-256. The updater
// reuses every file the phone already has and downloads only the ones that changed. If that fails it
// falls back to the whole bundle.zip, checked against its SHA-256.
// If a new version fails to load, the updater rolls back to the last working version by itself.
(() => {
  const C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform() && C.registerPlugin)) return;
  const U = C.registerPlugin('CapacitorUpdater');
  const Http = C.registerPlugin('CapacitorHttp');
  const MANIFEST = 'https://github.com/honestechceo/CircuitC-/releases/latest/download/live.json';
  const log = [];
  const note = m => { log.push(new Date().toLocaleTimeString() + ' ' + m); if (log.length > 30) log.shift(); };
  window.BDC_LIVE_LOG = log;

  // once the app has really loaded, tell the updater this version works
  window.addEventListener('load', () => setTimeout(() => {
    const ok = document.getElementById('p-home') && window.BDC_GLOSSARY && document.querySelector('#tests details.card');
    if (ok) { try { U.notifyAppReady().catch(() => {}); } catch (e) { /* ignore */ } }
  }, 1500));

  const getJson = async url => {
    const r = await Http.get({ url, params: { t: String(Date.now()) }, responseType: 'json' });
    return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
  };
  let busy = false, lastCheck = 0;
  async function check() {
    if (busy || Date.now() - lastCheck < 10 * 60 * 1000) return;
    busy = true; lastCheck = Date.now();
    try {
      const local = await (await fetch('live-version.json', { cache: 'no-store' })).json();
      const m = await getJson(MANIFEST);
      if (!m || !m.url || !m.version) return note('no update info');
      if (m.fp !== local.fp) return note('update ' + m.version + ' is for a different App Store build');
      if (!(+m.n > +local.n)) return note('up to date (' + (local.sha || local.n) + ')');
      let b = null;
      try { const l = await U.list(); b = ((l && l.bundles) || []).find(x => x.version === m.version && x.status !== 'error' && x.status !== 'downloading'); } catch (e) { /* ignore */ }
      if (b) note('already downloaded ' + m.version);
      if (!b && m.files && m.base) {
        try {
          const files = await getJson(m.files);
          const manifest = Object.keys(files).map(name => ({ file_name: name, file_hash: files[name], download_url: m.base + files[name] }));
          note('downloading changed files for ' + m.version);
          b = await U.download({ url: m.url, version: m.version, manifest });
        } catch (e) { b = null; note('small download failed: ' + ((e && e.message) || e)); }
      }
      if (!b && m.checksum) {
        note('downloading full update ' + m.version);
        b = await U.download({ url: m.url, version: m.version, checksum: m.checksum });
      }
      if (b && b.id) { await U.next({ id: b.id }); note('ready; it switches on the next restart: ' + m.version); }
    } catch (e) {
      note('check failed (no signal?): ' + ((e && e.message) || e));
    } finally { busy = false; }
  }
  setTimeout(check, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 3000); });
})();
