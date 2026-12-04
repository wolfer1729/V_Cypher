# Vedic Cypher

An offline Vedic astrology (Jyotisha) app in English and Telugu. It installs from the browser on Windows and Android as a Progressive Web App, and after the first visit it works with no internet connection.

**Status: Phase 4 of 5.** The calculation engine, Jathakam (birth chart), daily Panchangam, marriage matching, predictions and the plain-language Forecast (day, month, year and life) are done. More prediction sources, then Telugu/PDF export, come next.

## Features

### Forecast (Phase 4)

A **Forecast** section in plain language, for any saved chart, in English and Telugu:

- **Day**: a simple verdict (Good / Mixed / Take care), what the day holds from the Moon's transit and the day's star (tara bala), Chandrashtama warnings, the running dasha, good times (Amrita Kalam, Abhijit) and times to avoid (Rahu Kalam, Yamagandam, Varjyam, Durmuhurtam)
- **Month**: what each planet's transit brings (with the dates it changes sign), the best days, days to be careful and Chandrashtama days
- **Year** (Ugadi to Ugadi): Jupiter, Saturn, Rahu and Ketu for the year, Sade Sati / Ashtama Shani, the dasha periods and what they bring forward, a month-by-month outlook, and the almanac's **Aadayam, Vyayam, Rajapujyam and Avamanam** for your Moon sign
- **What to do**: practical tips and the traditional remedy for any planet that is troubling you (BPHS Ch. 84 and the antardasha remedy verses)
- **Life**: what the birth chart promises for six areas, each with a verdict, plain points, the dasha sub-periods in the next 15 years that bring it forward, tips and a remedy:
  - *Nature and personal life*: the lagna and Moon sign (Phaladeepika Ch. 9), the lagna lord, the strongest and weakest planet
  - *Career and work*: the kind of work from the navamsa lord of the 10th lord, counted from the strongest of lagna, Moon and Sun (Phaladeepika Ch. 5, with a modern reading of each list), easy or hard earnings, home or abroad, and through whom money comes
  - *Money*: the 2nd and 11th houses and the wealth yogas
  - *Marriage and partner*: the 7th house and its lord, Venus (Jupiter for women), the navamsa, Kuja dosha, a late-marriage indication, the kind of partner, and marriage periods by Phaladeepika 10.13
  - *Children and home*: the 5th and 4th houses with Jupiter
  - *Health*: vitality, body areas to look after and periods to take extra care (no lifespan predictions)
- A "Why?" section on every page with the astrology behind it. Transit results follow Phaladeepika Ch. 26, including the vedha (obstruction) rule. Aadayam–Vyayam use the traditional almanac arithmetic with the year's Raja, and are checked against published tables


A **Predictions** tab on every chart, with each reading cited to its chapter and verse:

- **Yogas** found in the chart, from Phaladeepika Ch. 6–7: the five Mahapurusha yogas, Sunapha, Anapha, Durudhara, Kemadruma (with its cancellation), Shubha and Papa Kartari, Amala, Mahabhagya, Gaja Kesari, Sakata, Vasumati, Adhi, the 9th–10th lord Raja yoga, the three kinds of Parivartana, Harsha, Sarala, Vimala and Neecha Bhanga. Each shows the planets that form it, the rule and the result
- **Current dasha**: the running mahadasha and antardasha with the Phaladeepika Ch. 19 results, marking which verses fit the chart (well or badly placed lord; Rahu's special cases), plus readings for every other dasha lord
- **Planets in houses**: for each planet, Phaladeepika Ch. 8 and the Bhrigu Sutras side by side
- The readings are summaries written for this app, in English and Telugu, not quotations from any translation. Each one is a single factor; the texts themselves say the sign, aspects and strength modify it

### Marriage matching (Phase 3)

- **Ashtakoota** (Guna Milan, 36 points): Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi, with each partner's classification and the points for each koota
- Nadi, Bhakoot and Gana doshas, with the commonly applied exceptions (same rasi with different stars, friendly rasi lords, and so on)
- **Dasa Porutham**, the South Indian 10-point star match: Dinam, Ganam, Mahendram, Stree Deergham, Yoni, Rasi, Rasi lord, Vasya, Rajju and Vedha, with a warning when Rajju or Vedha fails
- **Kuja dosha** for both charts, counted from the lagna, the Moon and Venus, with the own-sign and exaltation exception and dosha samya when both have it
- Match two saved charts, or use just the birth star and pada when the birth time is unknown
- Tables follow Muhurta Chintamani (Vivaha Prakarana) as used in Telugu almanacs. The Yoni, Gana, Graha Maitri and Nadi tables match Jagannatha Hora, and a unit test checks the Graha Maitri table cell by cell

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
