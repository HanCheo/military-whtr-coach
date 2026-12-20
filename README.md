# PassTape — 2026 U.S. Military WHtR (<0.55) & Tape-Test Pass Coach

Live site: https://hancheo.github.io/military-whtr-coach/

Static web app & PWA for U.S. service members (Army, Navy, Air Force, Marine Corps) and MEPS recruits preparing for 2026 Waist-to-Height Ratio (`WHtR < 0.55`) body composition inspections.

## Features

- **2026 4-Branch WHtR Calculator & Deep-Link Landing Routes**:
  - **U.S. Army (`#army-whtr` · `Army Directive 2026-13`)**: `navel waist / height < 0.55` (`≤ 0.5499`), max allowable waist, margin over/under line, and legacy table rescission notice.
  - **U.S. Navy (`#navy-bca` · `PRP Guide-4`, June 2026)**: Step 1 `WHtR ≤ 0.5499` auto-pass plus conditional Step 2 DoD Hodgdon-Beckett circumference body-fat check (`≤ 26%` male, `≤ 36%` female).
  - **U.S. Air Force (`#air-force-whtr` · `PFRA 2026`)**: 20-point WHtR fitness score readout (`≤ 0.49` = 20/20, `0.50–0.54` tiered passing points, `≥ 0.55` fail/high risk).
  - **U.S. Marine Corps (`#usmc-whtr` · `2026 DoW Instruction 1308.03`)**: `WHtR < 0.55` compliance check.
  - Imperial (`ft/in`, `lb`) and Metric (`cm`, `kg`) unit switching.
- **Interactive D-Day Outcome Simulator & Shareable Plan Links**:
  - Side-by-side comparison of baseline D-Day trajectory (`FLAGGED` vs `PASS`) against simulated weekly protocol adherence (`0.15–0.50 in/wk` slider).
  - URL query parameter encoding (`b`, `u`, `h`, `w`, `d`) with one-click **Copy Plan Link** for bookmarking or sharing with recruiters.
  - Mifflin-St Jeor calorie/macro targets, safe weekly pace guardrails (`> 0.5 in/wk` warning), 7-day (`D-7` to `D-0`) de-bloat checklist, print stylesheet, and Markdown export.
- **Local Daily Waist & Habit Tracker**: `localStorage` persistence with a lightweight SVG trajectory chart plotted against the `<0.55` pass line.
- **Web-Direct Checkout & Early Access Waitlist**: Optional Polar / Lemon Squeezy MoR checkout URLs per tier with automatic fallback to the waitlist modal and `window.dataLayer` analytics (`passtape_plan_select`, `passtape_waitlist_submit`).

## Local Development

```bash
npm install
npm run dev
```

Build production assets:

```bash
npm run build
```

## Optional Checkout, Waitlist & Analytics Env Vars

Set any of these optional build-time variables in `.env` or GitHub Actions repository variables:

- `VITE_CHECKOUT_WEEKLY`: Direct checkout URL (Polar / Lemon Squeezy) for Weekly Pass (`$6.99/wk`).
- `VITE_CHECKOUT_SHIP_PASS`: Direct checkout URL for 8-Week MEPS Ship Pass (`$19.99`).
- `VITE_CHECKOUT_ANNUAL`: Direct checkout URL for Annual Active/Reserve (`$29.99/yr`).
- `VITE_WAITLIST_ENDPOINT`: Optional Formspree/Web3Forms HTTPS endpoint for waitlist POSTs when checkout URLs are unset.
- Load Google Tag Manager / GA4 on the host page to consume `window.dataLayer` events (`passtape_plan_select`, `passtape_waitlist_submit`).
