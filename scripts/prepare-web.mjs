// Builds www/ for the iPhone app from the website files.
// The website (GitHub Pages) is untouched; only the app copy changes:
//  - fonts and the PDF viewer are bundled so everything works with no signal
//  - native.js adds the iPhone features (share/save exports, print to PDF, automatic backup, haptics)
//  - live.js checks for live (over-the-air) updates of these web files
//  - app.css handles the notch / status bar
// Usage: node scripts/prepare-web.mjs   (run after `npm install`)
import { mkdir, copyFile, rm, readFile, writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const dest = join(root, 'www');
const nm = join(root, 'node_modules');
const exists = p => access(p).then(() => true, () => false);

await rm(dest, { recursive: true, force: true });
await mkdir(join(dest, 'vendor/fonts'), { recursive: true });
await mkdir(join(dest, 'vendor/pdfjs'), { recursive: true });
await mkdir(join(dest, 'app'), { recursive: true });
await mkdir(join(dest, 'assets'), { recursive: true });
for(const f of ['app/premium.css','app/premium.js','assets/diagnostic-meter.png','assets/web-icon.png']) await copyFile(join(root,f),join(dest,f));

for (const f of ['index.html', 'privacy.html', 'support.html', 'icon.svg']) await copyFile(join(root, f), join(dest, f));
await copyFile(join(root, 'app/native.js'), join(dest, 'native.js'));
await copyFile(join(root, 'app/live.js'), join(dest, 'live.js'));
await copyFile(join(nm, '@capacitor/core/dist/capacitor.js'), join(dest, 'capacitor.js'));

// fonts (Barlow + Barlow Condensed) from Fontsource; falls back to the system font if a file is missing
const faces = [
  ['Barlow', 'barlow', 400], ['Barlow', 'barlow', 500], ['Barlow', 'barlow', 600],
  ['Barlow Condensed', 'barlow-condensed', 600], ['Barlow Condensed', 'barlow-condensed', 700],
];
let css = '';
for (const [family, id, weight] of faces) {
  const file = `${id}-latin-${weight}-normal.woff2`;
  const src = join(nm, `@fontsource/${id}/files/${file}`);
  if (!(await exists(src))) { console.warn(`::warning::Font file missing, using system font: ${file}`); continue; }
  await copyFile(src, join(dest, 'vendor/fonts', file));
  css += `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(${file}) format("woff2")}\n`;
}
await writeFile(join(dest, 'vendor/fonts/fonts.css'), css);

// PDF viewer (pdf.js), saved as .js so the app's web server sends a JavaScript type
const PDF = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
await copyFile(join(nm, 'pdfjs-dist/build/pdf.mjs'), join(dest, 'vendor/pdfjs/pdf.js'));
await copyFile(join(nm, 'pdfjs-dist/build/pdf.worker.mjs'), join(dest, 'vendor/pdfjs/pdf.worker.js'));

let html = await readFile(join(dest, 'index.html'), 'utf8');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('prepare-web: expected text not found: ' + from.slice(0, 70));
  html = html.split(from).join(to);
};
swap('<link rel="preconnect" href="https://fonts.googleapis.com">', '');
swap('<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">',
     '<link href="vendor/fonts/fonts.css" rel="stylesheet">');
swap(PDF + 'pdf.mjs', './vendor/pdfjs/pdf.js');
swap(PDF + 'pdf.worker.mjs', new URL('./vendor/pdfjs/pdf.worker.js', 'capacitor://localhost/').href);
swap('<meta name="viewport" content="width=device-width,initial-scale=1">',
     '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
swap('<link rel="manifest" href="./manifest.webmanifest">', '');
const appCss = (await readFile(join(root, 'app/app.css'), 'utf8')).replace(/\s*\n\s*/g, '');
html = html.replace('<head>', `<head><script>document.documentElement.classList.add('native')</script><script src="capacitor.js"></script><script src="native.js"></script><script src="live.js"></script><style id="app-css">${appCss}</style>`);
if (/fonts\.googleapis|cdn\.jsdelivr/.test(html)) throw new Error('prepare-web: an online-only link is still in index.html');
await writeFile(join(dest, 'index.html'), html);

// the privacy and support pages open from inside the app too: point their "back" link at the app
for (const f of ['privacy.html', 'support.html']) {
  const p = join(dest, f);
  await writeFile(p, (await readFile(p, 'utf8')).replace('<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{padding-top:max(24px,env(safe-area-inset-top))!important}</style>'));
}
console.log('www/ ready for the iPhone app (fonts and PDF viewer bundled, native features added)');
