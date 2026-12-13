# Development History

Personal profile site of Ralph Taemin Kim. Status: **v1.0.0 released, development closed (2026-12-13).**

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
