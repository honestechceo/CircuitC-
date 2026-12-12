# Basic Diag Companion — release checklist

Version 1.0.0 · iPhone app (Capacitor) built by GitHub Actions, the same way as Where's My 10MM.
The website (GitHub Pages) keeps working exactly as before; the app build only adds `www/` on the build Mac.

## Done in this repo
- [x] Placeholder and preview text removed ("AI not connected", "Web preview 0.7"); version shows 1.0.
- [x] Symptom worksheets (engine noise, drivetrain, tires, alignment, suspension, rattles) display again; their save buttons work, and the page loads with no script errors.
- [x] One-time safety notice on first launch (OEM info, SRS, high voltage, simulators).
- [x] Fuse mV → current draw calculator and conversion table; Delete case button.
- [x] iPhone app build: fonts and PDF viewer bundled (fully offline), notch/status-bar handling, portrait + landscape.
- [x] Native features: share sheet for exported cases, iOS print sheet / PDF for reports, automatic on-device backup and restore, haptics, camera/photo permission wording.
- [x] 1024 × 1024 opaque app icon (`assets/icon-only.png`) and launch screen (`assets/splash.png`).
- [x] Six 6.9-inch screenshots (`store/screenshots-6.9in/`).
- [x] Privacy policy and support pages rewritten for the app, with contact email.
- [x] Listing copy, keywords, privacy answers and review notes (`store/STORE-LISTING.md`).

## Your steps (about 30 minutes)
1. **Merge the pull request.** The website updates as usual.
2. **Add the 4 Apple secrets to this repo** (Settings → Secrets and variables → Actions → New repository secret). Copy the same values you used in the 10mm repo: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`.
3. **Create the app in App Store Connect:** My Apps → + → New App → iOS, name "Basic Diag Companion", bundle ID `com.honestech.basicdiag`, SKU `basicdiag-ios-1`.
   If the bundle ID isn't in the list yet, run the workflow once (step 4). It registers the ID, and then it appears.
4. **Build and upload:** Actions → "iPhone app" → Run workflow (upload ticked). About 15 minutes later the build appears in TestFlight.
5. **Test on your iPhone with TestFlight:**
   - The first-launch notice appears once.
   - Tests, Symptoms, Specs, Calculators and the Lab all open.
   - Airplane mode: the app still works, and PDF import still opens.
   - Workspace: import a diagram photo, place points, save a case, Export case (share sheet), Print report / PDF, Delete case.
   - Rotate the phone with a diagram open.
6. **Create the in-app purchase** "Basic Diag Pro" (`com.honestech.basicdiag.pro`, Non-Consumable, $4.99, Family Sharing on). Details are at the bottom of `store/STORE-LISTING.md`. Add it to the version before submitting.
7. **Fill in the listing** from `store/STORE-LISTING.md`, upload the screenshots, choose the TestFlight build and submit for review.

## Later ideas (not needed for 1.0)
- iPad layout and iPad screenshots.
- A Pro unlock (for example, the Lab and Workspace) once 1.0 has reviews.
- Have a second qualified technician review the diagnostic content against OEM procedures.
