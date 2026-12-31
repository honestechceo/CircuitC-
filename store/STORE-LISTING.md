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

Electrical diagnosis made simple: step-by-step tests, a meter setup guide, symptom paths, specs and customer test reports for automotive technicians.

## Description

```
Basic Diag Companion is a pocket electrical diagnostic guide for automotive technicians, written so even a brand-new tech can follow it. Pick the right test, set up your meter, place your leads correctly, and know what a good reading looks like.

START HERE
New to electrical work? Two Start Here cards explain the basics (power, path, load and ground) and how to use a multimeter. Tap any underlined word for a plain-English definition, anywhere in the app.

WHICH METER SETTING?
Pick what you want to measure and the app shows the dial setting, which jacks to use, where the red and black leads go, what the circuit should be doing, and what a good reading looks like. 16 common measurements, from voltage drop to fuse millivolts to CAN resistance.

ELECTRICAL TESTS
Step-by-step procedures, each with an "In plain words" summary, the tools you need, good and problem readings, and a pro tip: voltage drop, short to ground, open circuit, short to power, grounds, parasitic draw (plus how to fix the draw once you find it), relays, 3-wire sensors, CAN bus, battery and charging, starter circuits, intermittent faults and resistance checks.

FUEL TRIMS, O2 AND A/F SENSORS
Learn how and when to read short- and long-term fuel trims, what each pattern points to (vacuum leak, MAF, fuel delivery, one bank or both), and how to test O2 and wideband A/F sensors. Includes a lean/rich code (P0171–P0175) symptom path.

COMPONENT TESTS AND WIRE REPAIR
Wheel speed sensors, crank and cam sensors, fuel injectors, ignition coils, solenoids and motors. Plus the right way to splice a wire, release and re-pin terminals, check terminal tension, and repair CAN twisted-pair wiring.

SYMPTOM PATHS
Start from the complaint and work cheapest-and-fastest first: part doesn't work, fuse keeps blowing, battery dies overnight, dim or slow, click/no crank, U-codes, lights, power windows, blower motor, cooling fan, horn, fuel pump, plus engine noise, drivetrain, tire, alignment, suspension and rattle worksheets.

SPECS AND CALCULATORS
Battery state of charge, charging and cranking values, voltage drop limits, draw limits, common draw causes and fixes, relay and OBD-II pinouts, fuse colors, wire color codes and a fuse millivolt-to-milliamp table. Calculators for Ohm's law, voltage drop pass/fail, fuse mV to current draw, time until a draw causes a no-start, and wire gauge.

CUSTOMER TEST REPORT
Enter your battery, charging, draw and voltage drop readings. Each one is checked against normal ranges as you type, and you get a clean report with your shop name to print, save as a PDF, or text to the customer. Pro adds your shop logo and signature.

LEARN AND PRACTICE
Practice safely with a relay workbench, circuit and CAN network simulators, an oscilloscope academy, a no-start assistant, freeze frame and scan data guides, a case library, learning paths, and a 90-question practice quiz that explains every answer.

VEHICLE CASE WORKSPACE
Import a wiring diagram photo or PDF page you're authorized to use. Mark test points with a precision magnifier, trace wires in any color, add notes and attach connector photos. Log measurements and get next-check suggestions. Everything stays on your device, with an automatic on-device backup.

FREE: every test, symptom path, spec, safety card and calculator, the meter setting picker and the glossary. Plus 3 customer reports, 1 saved case, a 10-question quiz and lesson 1 of the Academy to try.

BASIC DIAG PRO (one-time purchase, no subscription): unlimited customer reports with your logo and signature, every tool marked Pro, unlimited saved cases, every quiz length and glossary flashcards.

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
1) Home → Vehicle cases: use "Upload wiring diagram image or PDF" to choose a photo, take one with the camera, or pick a PDF (camera/photo permission prompts appear). Tap the diagram to place test points, add a measurement, then tap "Save case".
2) "Export case" opens the iOS share sheet (Save to Files, AirDrop, Mail).
3) "Print report / PDF" opens the iOS print sheet, where the report can also be shared as a PDF.
4) Saved cases are backed up automatically to the app's own on-device storage and restored if web storage is cleared.
5) Light haptic feedback on taps.
6) In-app purchase "Basic Diag Pro" (com.honestech.basicdiag.pro, non-consumable). To see the paywall: Calculators → Customer test report → Print 4 reports for different vehicles, or Learn → open "Interactive circuit simulator". "Restore purchase" is on the paywall and in Home → Getting started → Basic Diag Pro.

Content is educational reference material for professional automotive technicians. A safety notice appears on first launch.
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
