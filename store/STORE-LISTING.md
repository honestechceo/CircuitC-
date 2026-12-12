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
mechanic,technician,automotive,voltage drop,parasitic,wiring,relay,CAN bus,multimeter,short,fuse
```

## Promotional text (max 170, can be changed any time without review)

Find the fault, follow the circuit. Step-by-step electrical tests, symptom paths, specs, calculators and practice simulators for automotive technicians.

## Description

```
Basic Diag Companion is a pocket electrical diagnostic guide for automotive technicians. Use it in the bay to pick the right test, place your meter leads correctly, and know what a good reading looks like.

ELECTRICAL TESTS
Step-by-step procedures with what each test finds, the tools you need, good and bad values, and pro tips: voltage drop, short to ground, open circuit, short to power, ground circuits, parasitic draw, relays, 3-wire sensors, CAN bus, battery and charging, starter circuits, intermittent faults and resistance checks. An interactive lead guide shows exactly where the red and black leads go.

SYMPTOM PATHS
Start from the complaint and work cheapest-and-fastest first: component dead, fuse keeps blowing, battery dies overnight, dim or slow, click/no crank, U-codes and module communication, intermittent faults, plus engine noise, drivetrain, tire and alignment, suspension and rattle worksheets.

SPECS AND CALCULATORS
Battery state of charge, charging and cranking values, voltage drop limits, parasitic draw limits, ISO relay pin-out, OBD-II/CAN pins, blade fuse colors, wire color codes and a fuse millivolt-to-milliamp table. Calculators for Ohm's law, voltage drop pass/fail, fuse mV to current draw, time until a draw causes a no-start, and wire gauge.

SCHEMATICS LAB
Practice safely with a relay workbench, circuit simulator, oscilloscope and CAN network simulators, wiring diagram reading guides, a no-start assistant, freeze-frame and scan-tool data guides, a sensor and component testing library, and learning paths by skill level.

VEHICLE CASE WORKSPACE
Import a wiring diagram photo or PDF page you're authorized to use, mark numbered test points, log measurements and get next-check suggestions. Share cases from the share sheet or print/save a PDF report. Everything stays on your device, with an automatic on-device backup.

FREE: every test, symptom path, spec, safety card and calculator, the meter setting picker and the glossary. Plus 3 customer reports, 1 saved case, a 10-question quiz and lesson 1 of the Academy to try.

BASIC DIAG PRO (one-time purchase, no subscription): unlimited customer test reports, every Lab tool, unlimited saved cases, every quiz length and glossary flashcards.

• Works offline: nothing to download in the bay
• No account, no ads, no tracking

Basic Diag Companion gives general educational guidance, not manufacturer repair information. Always verify specifications and procedures with OEM service information. Never probe airbag (SRS) circuits, and leave high-voltage hybrid/EV systems to trained, equipped technicians.
```

## What's New (version 1.0)

First release.

## App Privacy (Data Types)

Answer **"No, we do not collect data from this app."** The result is "Data Not Collected." Nothing is sent off the device; cases and backups stay in the app's own storage.

## App Review notes (App Review Information → Notes)

```
No sign-in is needed. Everything works offline.

Native iPhone features to try:
1) Home → Workspace: use "Upload wiring diagram image or PDF" to choose a photo, take one with the camera, or pick a PDF (camera/photo permission prompts appear). Tap the diagram to place test points, add a measurement, then tap "Save case".
2) "Export case" opens the iOS share sheet (Save to Files, AirDrop, Mail).
3) "Print report / PDF" opens the iOS print sheet, where the report can also be shared as a PDF.
4) Saved cases are backed up automatically to the app's own on-device storage and restored if web storage is cleared.
5) Light haptic feedback on taps.
6) In-app purchase "Basic Diag Pro" (com.honestech.basicdiag.pro, non-consumable). To see the paywall: Calculators → Customer test report → Print 4 reports for different vehicles, or Learn → Lab → open "Interactive circuit simulator". "Restore purchase" is on the paywall and in Home → Getting started → Basic Diag Pro.

Content is educational reference material for professional automotive technicians. A safety notice appears on first launch.
```

## Screenshots

Upload the six images in `store/screenshots-6.9in/` (1320 × 2868, iPhone 6.9-inch). App Store Connect scales them for smaller iPhones. They were rendered from the same page the app uses. Once the TestFlight build is on your phone, you can swap in real screenshots if you prefer.

1. Home: "What are you working on?"
2. Voltage drop test, step by step
3. Relay diagnostic workbench (simulator)
4. Symptom path: battery dies overnight
5. Blade fuse colors
6. Ohm's law calculator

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
| Description | Unlimited reports, all Lab tools and unlimited saved cases. |
| Review screenshot | Screenshot of the Basic Diag Pro screen in the app |
| Review notes | Open Learn → Lab → "Interactive circuit simulator" and tap "See what's included" to see the purchase screen. |

Then, on the version page, under **In-App Purchases and Subscriptions**, add Basic Diag Pro, so it's reviewed together with the app.
