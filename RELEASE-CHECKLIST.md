# Basic Diag Companion — 1.0 release checklist
## Completed in the source package
- [x] Redesigned dashboard, section cards, search, navigation, dialogs, controls, and themes.
- [x] Custom meter illustration, matching launcher and splash graphics, native and web assets.
- [x] Preserved original diagnostic material, storage keys, free limits, bundle ID, StoreKit product ID, report and diagram workflows.
- [x] Updated offline asset packaging, browser cache, version and store listing.
- [x] Added automatic browser QA and updated store-preview generation workflow.
- [x] Checked JS syntax, HTML IDs, route inventory and local assets.
## Must complete before App Store submission
- [ ] Run **Web QA & store previews** and resolve any failures. Download and inspect new screenshot PNGs; the old 1.0 screenshots were deliberately removed.
- [ ] Push the project to the existing repository, keeping its Apple signing secrets configured. Confirm the app version 1.0.0 is appropriate for App Store Connect.
- [ ] Run **iPhone app** (upload on) to compile, sign and upload to TestFlight. Do not claim a signed build until this succeeds.
- [ ] On a real iPhone: first run and notice; dark/light, portrait/landscape and compact screen sizes; search, each of ten dashboard routes, clear and resume; offline test guides; training and quiz; vehicle case save/edit/import PDF/photo, trace/markers, export/share, print/PDF, delete and backup restore; accessibility and keyboard.
- [ ] Test Basic Diag Pro in Apple's sandbox: price, buy, cancel, restore, Family Sharing (if enabled), and free limits. Confirm live in-app purchase product and privacy disclosures.
- [ ] Have qualified automotive professionals review technical content against OEM information, especially safety-related procedures. The redesign is not a fresh technical validation of all advice.
- [ ] Verify current public support and privacy-policy URLs. Confirm listing, age rating, pricing, privacy and review notes in App Store Connect. Use final device-matching screenshots.
- [ ] Submit version and applicable IAP for Apple review when all checks pass.

Existing identifiers: `com.honestech.basicdiag`, Pro `com.honestech.basicdiag.pro`.
No Apple credentials or signed IPA are included.
