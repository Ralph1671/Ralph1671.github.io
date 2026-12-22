# Development History

Personal branding site of Ralph Taemin Kim. Status: **v1.1.1 (2026-12-22); v1.1.0 closed and tagged on GitHub (2026-12-13); v1.0.0 released earlier the same day.**

## v1.1.1 — 2026-12-22

Content fix: the Product > Release track was missing **v1.7**. Added "Jun 2025 — v1.7: Scale to 5,000 locations, privacy controls, deeper WAVE monitoring" (KO included), between v1.6 and v1.8. Source: the public HealthPro release notes (v1.7.0, released 2025-06-11; summary: scalability up to 5,000 locations, privacy options for camera thumbnails, stronger WAVE monitoring). Patch releases 1.7.1 to 1.7.3 (bug fixes, WiseAI indicator beta) are not listed separately, in line with the other entries. Files: `index.html`, docs.

## v1.1.0 — 2026-12-13

Goal: product promotion. One new menu, **Game**, placed above Contact. Nothing else in scope changed.

| Area | What changed |
|---|---|
| Menu / routing | Home menu is now About · Product · **Game** · Contact; new `#game` route. Product ends with a next-link to Game, and a "Play All Green!" link sits directly under the Product intro. |
| Game "All Green!" | 60-second round, 4 fictional sites x 6 cameras. Amber = outdated firmware (tap to update; ignored for 9 s it turns into a fault). Red = fault: tap to open the remote diagnosis panel and pick the fix. A wrong fix costs 3 s and points. Score = uptime % x 10 + fixes x 20 − wrong x 30; grade S ≥ 90 %, A ≥ 75 %, else B; best score in `localStorage` (`rk-game-best`). |
| Fault icons | Each fault has one icon and colour, shown on the symptom badge and on its fix button, so players match the picture instead of reading: power icon (violet) = no response → Reboot; bolt (cyan) = unstable power → PoE power-cycle; sliders (pink) = wrong settings → Remote config. Short text stays for clarity; `aria-label` holds the full sentence. |
| Controls | Click / tap only (DOM buttons, 44 px minimum touch height, `touch-action: manipulation`). |
| Graphics | Panels on the site's design tokens; no extra canvas, no images. The background keeps running but is dimmed (.42) on the Game page and capped at ~30 fps while a round is playing (`FX.setFps`, `canvas.js`). |
| Sound | None of its own. The existing background music is unchanged. |
| i18n | Static game text in `index.html` (`data-ko`); dynamic text (site names, panel, results) in the `L` dictionary of `js/game.js`. |
| Files | New: `js/game.js`. Changed: `index.html`, `css/style.css`, `js/app.js` (route + language hooks, page titles), `js/canvas.js` (frame cap), `README.md`, `CHANGELOG.md`, `HANDOFF-v1.1.md`. |

Decisions for v1.1: contact e-mail exposure stays as is (backlog); no new languages; no analytics, blog or case pages; public HealthPro features only and self-drawn graphics (no product UI images in the game).

Verification (local static server + Playwright/Chromium): menu order and routing; full round (start, firmware update, correct and wrong fix, result, play again, KO toggle mid-round, leaving the page resets the round); no console or page errors; no horizontal overflow, no overlap with the fixed controls and touch targets ≥ 44 px at 360x640, 390x844, 844x390, 768x1024, 1024x768 and 1440x900; icon matching checked in light, dark and KO; difficulty sampled with scripted players; also viewed in the artifact viewer (play flow). **Not verified:** real devices and iOS Safari, real touch input (Chromium touch emulation only), low-end device frame rates, audio with the game running, and whether icon matching is actually faster for people (no playtest).

## v1.0.0 — 2026-12-13

Built over one working session in seven iterations.

| # | Iteration | What changed |
|---|---|---|
| 1 | Initial site | Modeled on a shared reference portfolio: large display type over a falling-sprinkles canvas, hash-routed pages, KO/EN switch, light/dark theme, gravity control. Local git repo created. |
| 2 | Profile content | Name, role, experience and credentials from the owner's profile summary. Unknown dates left blank rather than invented. |
| 3 | Restructure | Menu reduced to **About / Product / Contact**. English default, Korean via toggle. HealthPro page with 4 official product images (sample data; a sample e-mail in the map image was masked), key capabilities and public release history. Contact form with copy/mail fallback. Animation always on, independent of reduced-motion settings. |
| 4 | Scroll fix | Wheel/touch scrolling failed outside the text column because the canvas caught the events. Fixed by making reading pages receive pointer events. |
| 5 | LinkedIn + product profile | About condensed into selling points; education, certifications and career dates aligned to LinkedIn; Product copy aligned to the v1.12 product profile (internal specs excluded); LinkedIn link added. |
| 6 | Backgrounds + music | Three new animations (Pulse, Network, Radar) with a selector. Original generative music via Web Audio (no recordings, no licensing concerns), one track per animation, driven by animation events. Background dimmed on reading pages. |
| 7 | Credentials pass | Patent filing added; 8 certifications and 6 publications emphasized; awards corrected against the LinkedIn capture (removed the unsupported "Superior Staff"); Coupang corporate-security wording added; ADT role corrected to Product Manager. |

Also delivered: README, GitHub release title and notes, and a private artifact copy of the site.

## Decisions

- **No unreleased or internal content.** The v1.13 roadmap, internal release process, team member names and internal specs are not on the site.
- **Contact e-mail kept off the page markup.** It appears only in `js/config.js` (form endpoint uses an alias; `contactEmail` feeds the fallback).
- **Official images only for the product UI**, credited to Hanwha Vision.
- **Music is synthesized**, so there are no third-party rights to clear.
- **Screenshots win over text exports** when profile sources conflicted (awards).

## Post-release configuration changes (2026-12-13)

No code, dependency or package version changes; `js/config.js` only. Version stays v1.0.0.

| Change | Detail |
|---|---|
| Recipient changed | Contact messages and the send-failure fallback (mailto/copy) now use the owner's personal address instead of the company address. |
| FormSubmit re-activated | The new address was activated by the owner; delivery to it was confirmed. |
| Alias applied | `formEndpoint` now uses FormSubmit's random alias, so the address is not in the endpoint URL. |

The alias is bound to the activated address. If the recipient changes again, activate the new address and replace the alias.

## Known limitations

- The contact form was **verified end to end on GitHub Pages** (e-mail delivery confirmed by the owner). It cannot send from the artifact copy (external requests are blocked there); it falls back to copy/mail.
- Korean credential names, touch-drag scrolling and audio loudness were **verified by the owner** on real devices (no issues).
- LinkedIn still lists the ADT Caps roles as "PO" while the site says Product Manager.

## Backlog (not scheduled)

- Add LinkedIn "Projects" and "Courses" items to About.
- `contactEmail` is still present in `js/config.js` for the mailto fallback, so the address is visible in page source. Remove the mailto link and keep copy-only to hide it.
- Add a license file and README screenshots.
- Review the use of product images with Hanwha Vision brand/communications.
