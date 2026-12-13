# Ralph Taemin Kim — Personal Branding Site

Personal branding site of Ralph Taemin Kim, Product Owner of HealthPro & HealthPro Bridge at Hanwha Vision.

**Live site:** https://ralph1671.github.io

## Pages

| Page | Content |
|---|---|
| About | Career summary, education, certifications, patent filing, publications, awards |
| Product | HealthPro overview, official UI images, key capabilities, release history |
| Game | **All Green!** — a 60-second tap/click game: keep 24 cameras at 4 fictional sites healthy with HealthPro-style actions (firmware update, remote diagnosis, reboot, PoE power-cycle, remote config) |
| Contact | Message form and profile links |

## Features

- English by default, Korean via the **KO** toggle
- Light / dark theme
- Four selectable background animations (Sprinkles, Pulse, Network, Radar) that run regardless of OS or browser reduced-motion settings
- Optional background music, generated in the browser with the Web Audio API (no audio files, no third-party recordings)
- Mini game with touch / mouse-click controls only; it adds no canvas, images or sounds (the background music is the only audio) and caps the background at ~30 fps while a round is running
- Hash-based routing (`#about`, `#product`, `#game`, `#contact`), no build step, no dependencies

## Project structure

```
index.html          Markup and content (English text, Korean in data-ko attributes)
css/style.css       Styles
js/app.js           Language, theme, routing, contact form, controls
js/canvas.js        Background animations
js/game.js          "All Green!" mini game (DOM-based, EN/KO strings inside)
js/sound.js         Generative music engine
js/config.js        Site settings (links, contact form endpoint)
assets/healthpro/   Official HealthPro product images (WebP)
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Configuration

Edit `js/config.js`:

- `github`, `linkedin`: profile links shown on the Contact page
- `contactEmail`, `formEndpoint`: where the contact form delivers messages

The form uses [FormSubmit](https://formsubmit.co). It needs a one-time activation: put the recipient address in `formEndpoint` (`https://formsubmit.co/ajax/<address>`), submit a test message, then confirm the activation email. Afterwards, replace the address in `formEndpoint` with the random alias FormSubmit provides. `contactEmail` is used by the fallback shown when sending fails (mail link and copy), so it remains visible in the page source.

## Notes

- HealthPro product images and names are © Hanwha Vision. Release information comes from the public HealthPro release notes.
- Music is synthesized live from oscillators and noise; each track reacts to events in its animation.
- Add a license file if you want to set terms for reuse of the code.
