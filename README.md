# PassTape — 2026 U.S. Military WHtR (<0.55) & Tape-Test Pass Coach

Live site: https://hancheo.github.io/military-whtr-coach/
Android APK (`android-latest`): https://github.com/HanCheo/military-whtr-coach/releases/tag/android-latest

Web app, PWA, and Capacitor Android app (`com.hancheo.passtape`) for U.S. service members (Army, Navy, Air Force, Marine Corps) and MEPS recruits preparing for 2026 Waist-to-Height Ratio (`WHtR < 0.55`) body composition inspections.

## Features

- **Check — 2026 4-Branch WHtR Calculator & D-Day Simulator**:
  - **U.S. Army (`#army-whtr` · `Army Directive 2026-13`)**: `navel waist / height < 0.55` (`≤ 0.5499`), max allowable waist, margin over/under line, and legacy table rescission notice.
  - **U.S. Navy (`#navy-bca` · `PRP Guide-4`, June 2026)**: Step 1 `WHtR ≤ 0.5499` auto-pass plus conditional Step 2 DoD Hodgdon-Beckett circumference body-fat check (`≤ 26%` male, `≤ 36%` female).
  - **U.S. Air Force (`#air-force-whtr` · `PFRA 2026`)**: 20-point WHtR fitness score readout (`≤ 0.49` = 20/20, `0.50–0.54` tiered passing points, `≥ 0.55` fail/high risk).
  - **U.S. Marine Corps (`#usmc-whtr` · `2026 DoW Instruction 1308.03`)**: `WHtR < 0.55` compliance check.
  - Interactive D-Day outcome simulator (`0.15–0.50 in/wk` adherence slider), Mifflin-St Jeor calorie/macro targets, and shareable plan links (`b`, `u`, `h`, `w`, `d`).
- **Today — DFAC / PX / Home Meal Coach & Food Logger (PassTape Pro)**:
  - Daily calorie, protein, sodium ceiling (`≤ 2,300 mg`), and hydration budget bars.
  - 4 meal slots across DFAC, PX/Barracks, and Home Meal Prep modes with 1-tap meal swaps and PX grocery checklist export.
  - Natural-language food & hydration logger (`"2 grilled chicken breasts, 1 cup rice, 16oz water"`) and quick-add chips with automatic high-sodium (`≥ 650 mg`) warnings.
- **Progress — Navel Waist Tracker, 7-Day De-Bloat Protocol & Daily Reminders**:
  - Morning fasted navel waist & 4-habit adherence tracker with SVG trajectory chart and Pro Weekly Readiness Report Card (7-check delta, habit %, sodium compliance, projected D-Day WHtR, Markdown/Print export).
  - `D-7` to `D-0` de-bloat checklist and daily coaching reminders (native Android local notifications via `@capacitor/local-notifications`, Web Notification test, and `.ICS` calendar download).
- **Rules & Pro — Official 2026 Policy Reference, Plans & Android APK**:
  - Preview Pro Mode (Demo) toggle, direct MoR checkout / early access waitlist, and `PassTape-debug.apk` release link.

## Local Development

```bash
npm install
npm run dev
```

Build production web assets (GitHub Pages):

```bash
npm run build
```

Build and sync Capacitor Android assets (see [ANDROID_DEPLOY.md](ANDROID_DEPLOY.md) for keystore signing and Play Store release steps):

```bash
VITE_BASE_PATH=./ npm run build
npx cap sync android
```

## Optional Env Vars

Set any of these optional build-time variables in `.env` or GitHub Actions repository variables:

- `VITE_CHECKOUT_WEEKLY`: Direct checkout URL (Polar / Lemon Squeezy) for Weekly Pass (`$6.99/wk`).
- `VITE_CHECKOUT_SHIP_PASS`: Direct checkout URL for 8-Week MEPS Ship Pass (`$19.99`).
- `VITE_CHECKOUT_ANNUAL`: Direct checkout URL for Annual Active/Reserve (`$29.99/yr`).
- `VITE_WAITLIST_ENDPOINT`: Optional Formspree/Web3Forms HTTPS endpoint for waitlist POSTs when checkout URLs are unset.
- `VITE_FOOD_PARSE_ENDPOINT`: Optional HTTPS endpoint for server-assisted natural-language food parsing (falls back to built-in offline parser).
- `VITE_REVENUECAT_ANDROID_KEY`: Optional RevenueCat Android public SDK key for Play Billing entitlement sync.
- Load Google Tag Manager / GA4 on the host page to consume `window.dataLayer` events (`passtape_plan_select`, `passtape_waitlist_submit`).
