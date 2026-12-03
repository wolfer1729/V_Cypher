# Vedic Cypher

An offline Vedic astrology (Jyotisha) app in English and Telugu. It installs from the browser on Windows and Android as a Progressive Web App, and after the first visit it works with no internet connection.

**Status: Phase 2 of 5.** The calculation engine, Jathakam (birth chart) and daily Panchangam are done. Marriage matching and predictions come next.

## Features

### Panchangam (Phase 2)

- Daily Panchangam for any place and date: tithi, nakshatra, yoga and karana with exact end times; vara; Sun and Moon signs
- Sunrise, sunset, moonrise and moonset
- Telugu calendar: samvatsara (60-year cycle), ayana, ritu, amanta masa (with adhika masa), paksha, Shaka year
- Rahu Kalam, Yamagandam, Gulika Kalam, Durmuhurtam, Varjyam; Abhijit, Amrita Kalam, Brahma Muhurtam
- Month calendar with tithi and nakshatra for each day, highlighting Ekadashi, Purnima, Amavasya and Sankranti
- Checked against Drik Panchang (Hyderabad): timings agree within 1–2 minutes, and Varjyam and Amrita Kalam match exactly

### Jathakam (Phase 1)

- Birth chart in **South Indian** and **North Indian** styles
- All 16 **Shodasha Varga** divisional charts, D1 to D60 (BPHS Ch. 6–7)
- Planet table: sign, degree, nakshatra and pada, star lord, house, dignity (exalted, moolatrikona, own, compound friendship, debilitated), retrograde, combust
- **Vimshottari dasha** to five levels (maha, antar, pratyantar, sookshma, prana), with the running period highlighted
- **Panchanga at birth**: tithi, vara (sunrise to sunrise), nakshatra, yoga, karana, sunrise and sunset
- Offline search across 38,000 places (all South Asian towns over 1,000 people), or coordinates entered by hand
- Time zones with full history (for example India's 1942–45 war time), Local Mean Time for old records, or a fixed offset
- Settings: ayanamsa (Lahiri, Raman, KP, Yukteshwar, Bhasin, tropical), true or mean node, dasha year length, sunrise definition
- Charts are saved **only on the device**, with JSON export and import

## How it works

| Part | Choice |
|---|---|
| Astronomy | [Swiss Ephemeris](https://www.astro.com/swisseph/) 2.10 compiled to WebAssembly (`@swisseph/browser`), using the built-in Moshier ephemeris (sub-arcsecond accuracy, no data files) |
| UI | Preact + TypeScript, built with Vite |
| Offline | `vite-plugin-pwa` precaches the app, the ephemeris and the city list |
| Places | GeoNames `cities1000`, filtered by `scripts/build-cities.mjs` |

The calculation code lives in [`src/engine/`](src/engine) and has no UI dependencies. Every rule cites its classical source in comments.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/V_Cypher/
npm test           # engine unit tests
npm run typecheck
npm run build      # production build in dist/
```

To regenerate the city list, download `cities1000.zip` (unzipped), `admin1CodesASCII.txt` and `countryInfo.txt` from <https://download.geonames.org/export/dump/> into a folder, then run:

```bash
node scripts/build-cities.mjs <that-folder>
```

## Deploy

Every push to `main` runs the tests and publishes `dist/` to GitHub Pages (see [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). In the repository settings, go to **Pages** and set the source to **GitHub Actions**.

## Verifying accuracy

Compare charts against Jagannatha Hora or Drik Panchang with matching settings: Lahiri ayanamsa, true node and the same dasha year length. Any differences should come from settings, not from the astronomy.

## Licence and credits

- Code: **AGPL-3.0-or-later**, as required by the Swiss Ephemeris licence. See [LICENSE](LICENSE).
- Swiss Ephemeris © Astrodienst AG (AGPL).
- Place data © [GeoNames](https://www.geonames.org), CC BY 4.0.
- Interpretation rules (later phases) are paraphrased from classical texts with chapter citations. No copyrighted translation text is included.

Astrology is a traditional practice, and its predictions are not scientifically validated.
