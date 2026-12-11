# Live updates (no App Store review)

The iPhone app can update its own **web files** (tests, symptoms, specs, calculators, Lab, wording, fixes)
without a new App Store version. It's the same system as Where's My 10MM.

## How it works
1. Every merge to `main` that changes the web files (`index.html`, `privacy.html`, `support.html`, `app/**`)
   runs the **Live update** workflow. It builds `www/` and publishes it as a GitHub Release
   (`live-<time>`, with `bundle.zip`, `files.json` and `live.json`). Only the last 5 are kept.
   Every file is also stored under `f/<sha256>` on the `live-files` branch, so phones can fetch just what changed.
2. In the app, `app/live.js` checks `releases/latest/download/live.json` 5 seconds after launch, and again when
   the app comes back to the front (at most every 10 minutes).
3. If the update is newer and made for the same App Store build, the phone downloads **only the files that
   changed** and switches to it **the next time the app restarts** (swipe it closed and reopen it).
4. Once the app loads, it tells the updater the version works. If a bad update never loads, the phone
   **rolls back** to the last working version by itself.

## What still needs an App Store update
Anything native: Capacitor plugins (`package.json`), Swift code in `ci/`, `capacitor.config.json`, the icon and
launch screen (`assets/`), or the App Store version (`APP_VERSION` in `ios.yml`). These change the app's
*native fingerprint* (`scripts/live-version.mjs`). Phones only take live updates with their own fingerprint, so
older App Store builds keep running safely until people update. A push that changes native parts also starts a
new TestFlight build automatically; web-only changes don't.

Big new features should still go through App Review. Apple's rule is that live updates can't change what the
app is. Fixes, wording, new tests and specs are fine.

When someone installs a new App Store version, the phone starts fresh from that version (`resetWhenUpdate`).
