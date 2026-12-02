import { AMAVASYA, KARANAS, NAKSHATRAS, PAKSHAS, PLANET_NAMES, SIGNS, TITHIS, WEEKDAYS, YOGAS } from '../engine/constants';
import type { Chart } from '../engine/chart';
import { formatOffset } from '../engine/time';
import { useLang } from '../i18n';
import { dms, fmtCoord, fmtDate, fmtJdDateTime, fmtJdTime, fmtTime } from '../format';

export function DetailsView({ chart }: { chart: Chart }) {
  const { t, nm, lang } = useLang();
  const { input, panchanga: p, sunDay } = chart;
  const zone = input.place.zone;
  const moon = chart.planets.find((x) => x.id === 'Mo')!;
  const tithiName = p.tithi === 29 ? nm(AMAVASYA) : nm(TITHIS[p.tithi % 15]);
  const utc = { kind: 'offset', minutes: 0 } as const;
  const NS = lang === 'te' ? ['ఉ', 'ద'] : ['N', 'S'];
  const EW = lang === 'te' ? ['తూ', 'ప'] : ['E', 'W'];

  const rows: [string, string][] = [
    [t.name, input.name || '—'],
    [t.dateOfBirth, fmtDate(input.local.year, input.local.month, input.local.day)],
    [t.timeOfBirth, fmtTime(input.local.hour, input.local.minute, input.local.second)],
    [t.placeOfBirth, input.place.name],
    [t.coordinates, `${fmtCoord(input.place.latitude, NS[0], NS[1])}, ${fmtCoord(input.place.longitude, EW[0], EW[1])}`],
    [t.utcOffset, formatOffset(chart.utcOffsetMinutes)],
    [t.universalTime, fmtJdDateTime(chart.jd, utc)],
    [t.ayanamsaValue, `${t.ayanamsas[chart.settings.ayanamsa]} · ${dms(chart.ayanamsa)}`],
    [t.julianDay, chart.jd.toFixed(6)],
  ];

  const pRows: [string, string][] = [
    [t.vara, `${nm(WEEKDAYS[sunDay.vara])} (${nm(PLANET_NAMES[sunDay.varaLord])})`],
    [t.tithi, `${nm(PAKSHAS[p.paksha])} ${tithiName} · ${Math.round(p.tithiElapsed * 100)}%`],
    [t.nakshatra, `${nm(NAKSHATRAS[p.nakshatra])} ${t.pada} ${p.pada} · ${Math.round(p.nakshatraElapsed * 100)}%`],
    [t.yoga, nm(YOGAS[p.yoga])],
    [t.karana, nm(KARANAS[p.karana])],
    [t.moonSign, nm(SIGNS[moon.sign])],
    [t.birthStar, `${nm(NAKSHATRAS[moon.nakshatra])} (${nm(PLANET_NAMES[moon.nakshatraLord])})`],
    [t.sunrise, fmtJdTime(sunDay.sunrise, zone)],
    [t.sunset, fmtJdTime(sunDay.sunset, zone)],
    ['', sunDay.isDay ? t.dayBirth : t.nightBirth],
  ];

  return (
    <div class="details">
      <section class="card">
        <h3>{t.birthDetails}</h3>
        <dl class="kv">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section class="card">
        <h3>{t.panchanga}</h3>
        <dl class="kv">
          {pRows.map(([k, v], i) => (
            <div key={i}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p class="legend">{t.sourceNote}</p>
    </div>
  );
}
