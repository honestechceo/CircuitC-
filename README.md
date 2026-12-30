# Basic Diag Companion
Honestech's automotive diagnostic field guide — redesigned around symptoms,
testing, documentation, reference and learning.

## Run the web app
From this folder:
```sh
python3 -m http.server 8766
```
Open http://localhost:8766/ in a browser. The web app does not require an account.
The original browser-storage keys and App Store product remain unchanged.

## iOS
```sh
npm install
npm run www
npx cap add ios
npx cap sync ios
```
For the shipping configuration (branding, signing, native print plugin,
offline dependencies and upload), use the existing **iPhone app** GitHub Actions
workflow. The version is 1.0.0 and the bundle ID remains
`com.honestech.basicdiag`. Follow RELEASE-CHECKLIST.md before submission.

## Design
- Instrument-inspired dark/light theme with original raster meter art,
  a matching opaque 1024px launcher icon, splash artwork, and web app icon.
- Dashboard organized around Diagnose & document, Reference & tools and Build your skills.
- Existing five-tab navigation, consistent card styles, search across all tools,
  and a locally stored last-tool shortcut.
- All existing procedures, simulators, case storage, reports, training content
  and access limits retained. No external visual asset dependency in the native build.

## Verify
Run **Web QA & store previews** in GitHub Actions, or install Playwright and its
Chromium browser locally and run the three scripts in `tests/` after starting the
web app. StoreKit is mocked in the browser tests; signed device tests remain
necessary. The screenshot script generates updated store preview PNGs. Do not
use the old 1.0 screenshots.

## Verification performed for this delivery
- Syntax check of all inline and standalone JavaScript.
- Static check of HTML IDs, routes, asset paths, and preservation of original diagnostic cards.
- Asset graphic dimensions, format, and ZIP integrity checked.
- The available environment did not have a runnable local Chromium or Xcode,
  and remote browser access to the local preview failed, so browser/mobile
  interaction tests, screenshot generation and signed IPA/TestFlight validation
  must be performed through CI and an iPhone before submission.
