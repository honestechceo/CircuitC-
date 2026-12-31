# Basic Diag Companion — App Store listing

Copy these fields into App Store Connect (My Apps → Basic Diag Companion → App Store tab).

| Field | Value |
|---|---|
| Name (max 30) | Basic Diag Companion |
| Subtitle (max 30) | Auto electrical diag guide |
| Bundle ID | com.honestech.basicdiag |
| SKU | basicdiag-ios-1 |
| Primary category | Reference |
| Secondary category | Education |
| Price | Free download, with the Basic Diag Pro in-app purchase ($4.99, one time) |
| Age rating | 4+ (answer "None" to every content question) |
| Copyright | 2026 Honestech |
| Support URL | https://honestechceo.github.io/CircuitC-/support.html |
| Privacy Policy URL | https://honestechceo.github.io/CircuitC-/privacy.html |
| Marketing URL | (optional) https://honestechmobilemechanic.com |

## Keywords (max 100 characters, commas, no spaces after commas)

```
mechanic,technician,automotive,voltage drop,parasitic,wiring,relay,CAN bus,multimeter,OBD,fuel trim
```

## Promotional text (max 170, can be changed any time without review)

Guided electrical diagnosis, Bluetooth OBD live data, scope patterns, ASE practice and customer reports. Built for the bay, written for new techs.

## Description

```
Basic Diag Companion is a pocket diagnostic guide for automotive technicians, written so even a brand-new tech can follow it. Pick the right test, set up your meter, place your leads, and know what a good reading looks like. Tests, symptom paths and safety cards are also in Spanish.

GUIDED DIAGNOSIS
Type your readings as you test. The app tells you if each one is good and what to test next: battery and charging, parasitic draw, no crank, a part that doesn't work, CAN bus and fuel trims. Results drop straight into a customer report.

LIVE DATA FROM A BLUETOOTH OBD DONGLE
Connect a Bluetooth LE ELM327-type dongle to see rpm, coolant temp, fuel trims, load, MAF, MAP, O2 and voltage, each with a plain note on what's normal at warm idle. It reads the VIN and looks up the model, engine, recalls and the most common owner complaints, then shows codes, freeze frame, emissions readiness and misfire counts by cylinder. Run a cranking test, or record a test drive and graph it. A demo engine lets you try it without a dongle.

WHICH METER SETTING?
16 common measurements: the dial setting, which jacks, where each lead goes, and what a good reading looks like.

ELECTRICAL TESTS AND SYMPTOM PATHS
Voltage drop, shorts, opens, grounds, parasitic draw (and how to fix it), relays, sensors, CAN bus, charging, starting and intermittent faults. Start from the complaint and work cheapest-first: battery dies overnight, fuse keeps blowing, no crank, U-codes, lights, windows, fans, fuel pump, plus noise, drivetrain, tire and alignment worksheets.

FUEL TRIMS, O2, A/F AND DATA LISTS
How to read trims and what each pattern means. Normal data list values, what problems look like, knock and misfire data, a Lexus/Toyota Techstream list with Active Tests, and the same data by its name at each maker.

SCOPE PATTERN LIBRARY
Good and bad waveforms side by side: crank and cam sensors, injectors, secondary ignition, CAN and alternator ripple.

CUSTOMER TEST REPORT
Readings are checked as you type. Add recommended repairs with prices, photos, a QR code to your shop, plus your logo and signature. Print, save as a PDF or text it. Shop owners can turn it into an estimate or invoice with parts, labor, tax and payments (optional).

VEHICLE CASE WORKSPACE
Import a wiring diagram photo or PDF you're authorized to use. Mark test points with a precision magnifier, trace wires in any color, add notes and connector photos. On iPad, draw with Apple Pencil.

LEARN AND PRACTICE
ASE-style A6, A8 and L1 practice tests (144 questions, every answer explained, weak-spot review), circuit and CAN simulators, an oscilloscope academy, a case library and learning paths.

BUILT FOR THE BAY
A draw test sleep timer alerts you when the modules should be asleep. Bay mode gives big glove-friendly buttons, high contrast, steps read out loud and the screen kept on. A flag-hours tracker shows flat-rate techs their weekly hours, efficiency and real hourly pay. Home Screen and Lock Screen widgets jump straight to a test, live data or a report. Works offline.

FREE: every test, symptom path, spec, safety card and calculator, the meter picker, the glossary and the battery guided session. Plus 3 customer reports, 1 saved case and a 10-question quiz.

BASIC DIAG PRO (one-time purchase, no subscription): estimates and invoices, unlimited reports with your logo, signature, photos and QR code, every guided session, Bluetooth live data, every tool marked Pro, unlimited saved cases and full ASE practice.

No account, no ads, no tracking.

Basic Diag Companion gives general educational guidance, not manufacturer repair information. Always verify specifications with OEM service information. Never probe airbag (SRS) circuits, and leave high-voltage hybrid/EV systems to trained, equipped technicians. Use at your own risk: Honestech is not responsible for damage to vehicles, electrical components, tools or equipment, or for injury, from using this app.
```

## What's New (version 1.0)

First release.

## App Privacy (Data Types)

Answer **"No, we do not collect data from this app."** The result is "Data Not Collected." Nothing is sent to Honestech; cases, reports, invoices and backups stay in the app's own storage. The only thing that leaves the device is the VIN (plus the year, make and model it returns), sent straight to NHTSA's free public database when an OBD dongle is connected, to look up the model, recalls and owner complaints. That's a lookup to answer the request, not data collection by the developer, and the privacy policy says so.

## App Review notes (App Review Information → Notes)

```
No sign-in is needed. Everything works offline except the optional VIN lookup, which uses NHTSA's free public vehicle database (vpic.nhtsa.dot.gov and api.nhtsa.gov).

Native iPhone features to try:
1) Home → Vehicle cases: use "Upload wiring diagram image or PDF" to choose a photo, take one with the camera, or pick a PDF (camera/photo permission prompts appear). Tap the diagram to place test points, add a measurement, then tap "Save case".
2) "Export case" opens the iOS share sheet (Save to Files, AirDrop, Mail).
3) "Print report / PDF" opens the iOS print sheet, where the report can also be shared as a PDF.
4) Saved cases are backed up automatically to the app's own on-device storage and restored if web storage is cleared.
5) Light haptic feedback on taps.
6) Bluetooth: Home → Live data → "Live data from a Bluetooth OBD dongle" (Pro). It connects to Bluetooth LE ELM327-type OBD-II dongles (Bluetooth permission prompt appears on "Find my dongle"). Without a dongle, tap "Try the demo (no dongle)" to see the live data screen, read codes and clear codes against a simulated engine. In the demo, the vehicle box shows the decoded VIN, recalls and owner complaints; "Cranking test" and "Misfire counts" also work; the demo menu switches between a good engine, a vacuum leak and a misfire.
7) Home Screen and Lock Screen widgets: long-press the Home Screen → + → Basic Diag. Each button opens that screen in the app.
8) iPad: works in every orientation and in Split View. Apple Pencil draws on the wiring diagram while a finger pans and zooms.
9) Local notifications: Calculators → "Draw test sleep timer" → pick a time. The notification permission prompt appears on the first start; the alert arrives when the timer ends, even with the app in the background.
10) Optional shop tools: Settings, Pro & support → Shop tools turns on Estimates & invoices in Calculators (off by default).
11) In-app purchase "Basic Diag Pro" (com.honestech.basicdiag.pro, non-consumable). To see the paywall: Calculators → Customer test report → Print 4 reports for different vehicles, or Learn → open "Interactive circuit simulator". "Restore purchase" is on the paywall and in Home → Settings, Pro & support.

Content is educational reference material for professional automotive technicians. A safety and use-at-your-own-risk notice appears on first launch.
```

## Screenshots

Upload the ten images in `store/screenshots-6.9in/` (1320 × 2868, iPhone 6.9-inch) in this order:

1. Home: "Find the fault. Verify the fix."
2. Which meter setting? (voltage drop, ground side)
3. Voltage drop test in plain words
4. Customer test report with live results
5. Symptom path: battery dies overnight
6. Parasitic draw test
7. CAN network simulator
8. Practice quiz
9. Repairing a broken wire
10. Words to know glossary

The app now runs on iPad too, so App Store Connect also asks for iPad screenshots. Upload the eleven images in `store/screenshots-ipad-13in/` (2064 × 2752, iPad 13-inch) in the same order (the 11th is the Pro screen).

## In-app purchase (create before submitting)

App Store Connect → your app → Monetization → In-App Purchases → **+**

| Field | Value |
|---|---|
| Type | Non-Consumable |
| Reference name | Basic Diag Pro |
| Product ID | com.honestech.basicdiag.pro |
| Price | $4.99 (Tier 5) |
| Family Sharing | Turn on |
| Display name | Basic Diag Pro |
| Description (max 45) | All tools, unlimited reports and saved cases |
| Review screenshot | Upload `store/pro-review-screenshot.png` |
| Review notes | Open Learn → "Interactive circuit simulator" and tap "See what's included" to see the purchase screen. |

Then, on the version page, under **In-App Purchases and Subscriptions**, add Basic Diag Pro, so it's reviewed together with the app.
