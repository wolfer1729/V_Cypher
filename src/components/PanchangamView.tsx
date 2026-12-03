import { useMemo, useState } from 'preact/hooks';
import { AMAVASYA, KARANAS, NAKSHATRAS, PAKSHAS, PLANET_NAMES, SIGNS, TITHIS, WEEKDAYS, YOGAS, type Named } from '../engine/constants';
import { ADHIKA, AYANAS, MASAS, RITUS, SAMVATSARAS } from '../engine/calendar';
import type { Place, Settings } from '../engine/chart';
import { computeDaily, localDay, monthSummary, type DailyPanchangam, type Period, type Span } from '../engine/daily';
import { jdToLocal, utcMsToJd, type Zone } from '../engine/time';
import { karanaIndex } from '../engine/panchanga';
import { useLang } from '../i18n';
import { fmtDate, fmtJdTime } from '../format';
import { PlacePicker } from './PlaceSearch';

interface Props {
  place: Place;
  settings: Settings;
  onPlace: (p: Place) => void;
}

type YMD = { year: number; month: number; day: number };

function todayAt(zone: Zone): YMD {
  const l = jdToLocal(utcMsToJd(Date.now()), zone);
  return { year: l.year, month: l.month, day: l.day };
}

function addDays(d: YMD, n: number): YMD {
  const x = new Date(Date.UTC(d.year, d.month - 1, d.day + n));
  return { year: x.getUTCFullYear(), month: x.getUTCMonth() + 1, day: x.getUTCDate() };
}

/** Compact tithi label for narrow calendars: "S 3" / "K 9" (Telugu "శు 3" / "బ 9"), full-moon and new-moon days spelled short. */
function shortTithi(index: number, lang: 'en' | 'te'): string {
  if (index === 14) return lang === 'te' ? 'పౌర్ణమి' : 'Purnima';
  if (index === 29) return lang === 'te' ? 'అమా' : 'Amav.';
  const paksha = index < 15 ? (lang === 'te' ? 'శు' : 'S') : lang === 'te' ? 'బ' : 'K';
  return `${paksha} ${(index % 15) + 1}`;
}

function tithiName(index: number): Named {
  return index === 29 ? AMAVASYA : TITHIS[index % 15];
}

export function PanchangamView({ place, settings, onPlace }: Props) {
  const { t } = useLang();
  const [date, setDate] = useState<YMD>(() => todayAt(place.zone));
  const [mode, setMode] = useState<'day' | 'month'>('day');
  const [picking, setPicking] = useState(false);
  const opts = { ayanamsa: settings.ayanamsa, sunrise: settings.sunrise };

  const day = useMemo(
    () => (mode === 'day' ? computeDaily(date, place, opts) : null),
    [mode, date.year, date.month, date.day, place, settings.ayanamsa, settings.sunrise],
  );
  const month = useMemo(
    () => (mode === 'month' ? monthSummary(date.year, date.month, place, opts) : null),
    [mode, date.year, date.month, place, settings.ayanamsa, settings.sunrise],
  );

  const today = todayAt(place.zone);
  const isToday = date.year === today.year && date.month === today.month && date.day === today.day;

  return (
    <div class="panchangam">
      <div class="pg-head">
        <div class="pg-place">
          <span class="muted">{place.name}</span>
          <button type="button" class="link" onClick={() => setPicking(true)}>
            {t.changePlace}
          </button>
        </div>
        <div class="segmented" role="radiogroup">
          {(['day', 'month'] as const).map((m) => (
            <label key={m} class={mode === m ? 'on' : ''}>
              <input type="radio" name="pg-mode" checked={mode === m} onChange={() => setMode(m)} />
              {m === 'day' ? t.dayView : t.monthView}
            </label>
          ))}
        </div>
      </div>

      {picking && (
        <PlacePicker
          onPick={(p) => {
            onPlace(p);
            setPicking(false);
          }}
          onCancel={() => setPicking(false)}
        />
      )}

      <div class="pg-nav">
        <button
          type="button"
          class="btn"
          aria-label={mode === 'day' ? t.prevDay : t.prevMonth}
          onClick={() => setDate(mode === 'day' ? addDays(date, -1) : { year: date.month === 1 ? date.year - 1 : date.year, month: date.month === 1 ? 12 : date.month - 1, day: 1 })}
        >
          ‹
        </button>
        <input
          type="date"
          value={`${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`}
          min="1800-01-01"
          max="2399-12-31"
          onInput={(e) => {
            const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.currentTarget.value);
            if (m) setDate({ year: +m[1], month: +m[2], day: +m[3] });
          }}
        />
        <button
          type="button"
          class="btn"
          aria-label={mode === 'day' ? t.nextDay : t.nextMonth}
          onClick={() => setDate(mode === 'day' ? addDays(date, 1) : { year: date.month === 12 ? date.year + 1 : date.year, month: date.month === 12 ? 1 : date.month + 1, day: 1 })}
        >
          ›
        </button>
        <button type="button" class="btn" disabled={isToday && mode === 'day'} onClick={() => setDate(today)}>
          {t.today}
        </button>
      </div>

      {day && <DayView p={day} />}
      {month && (
        <MonthView
          year={date.year}
          month={date.month}
          days={month}
          today={today}
          onOpen={(d) => {
            setDate({ year: date.year, month: date.month, day: d });
            setMode('day');
          }}
        />
      )}
      <p class="legend">{t.panchangNote}</p>
      <p class="legend">{t.panchangSource}</p>
    </div>
  );
}

function DayView({ p }: { p: DailyPanchangam }) {
  const { t, nm, lang } = useLang();
  const zone = p.zone;
  const riseDay = localDay(p.sunrise, zone);
  const time = (jd: number | null) => {
    if (jd === null) return '—';
    const s = fmtJdTime(jd, zone);
    const dd = localDay(jd + 30 / 86400, zone) - riseDay;
    return dd > 0 ? `${s} (${t.nextDayMark})` : dd < 0 ? `${s} (−${-dd})` : s;
  };
  const span = (s: Span) => `${time(s.start)} – ${time(s.end)}`;
  // "until 10:31" in English; Telugu puts the postposition after the time: "10:31 వరకు".
  const until = (jd: number) => (lang === 'te' ? `${time(jd)} ${t.until}` : `${t.until} ${time(jd)}`);
  // Before "మాసం" Telugu uses the stem: కార్తీకం → కార్తీక మాసం.
  const masaStem = lang === 'te' ? nm(MASAS[p.masa.index]).replace(/ం$/, '') : nm(MASAS[p.masa.index]);
  const masaName = `${p.masa.adhika ? nm(ADHIKA) + ' ' : ''}${masaStem}`;
  const heading =
    lang === 'te'
      ? `శ్రీ ${nm(SAMVATSARAS[p.samvatsara])} ${t.samvatsaraSuffix}, ${nm(AYANAS[p.ayana])}, ${nm(RITUS[p.ritu])} ${t.rituSuffix}, ${masaName} ${t.masaSuffix}, ${nm(PAKSHAS[p.paksha])}`
      : `${nm(SAMVATSARAS[p.samvatsara])} ${t.samvatsaraSuffix} · ${nm(AYANAS[p.ayana])} · ${nm(RITUS[p.ritu])} ${t.rituSuffix} · ${masaName} ${t.masaSuffix} · ${nm(PAKSHAS[p.paksha])}`;

  /** "A until 10:31, then B until 09:15 (next day)" */
  const limb = (list: Period[], name: (i: number) => string) =>
    list.map((x, i) => (
      <div key={i} class="limb-row">
        <span class="limb-name">{name(x.index)}</span>
        <span class="limb-time">
          {until(x.end)}
        </span>
      </div>
    ));

  const timing = (label: string, spans: (Span | null)[], kind: 'good' | 'bad') => (
    <div class={`timing timing-${kind}`}>
      <span class="timing-label">{label}</span>
      <span class="timing-value">{spans.filter(Boolean).length ? spans.filter(Boolean).map((s) => span(s!)).join(', ') : t.none}</span>
    </div>
  );

  return (
    <div class="pg-day">
      <section class="card pg-title">
        <h2>
          {fmtDate(p.date.year, p.date.month, p.date.day)} · {nm(WEEKDAYS[p.vara])}
        </h2>
        <p>{heading}</p>
        <p class="muted">
          {t.shaka} {p.shaka}
        </p>
      </section>

      <div class="pg-grid">
        <section class="card">
          <h3>{t.sunMoon}</h3>
          <dl class="kv">
            <div><dt>{t.sunrise}</dt><dd>{time(p.sunrise)}</dd></div>
            <div><dt>{t.sunset}</dt><dd>{time(p.sunset)}</dd></div>
            <div><dt>{t.moonrise}</dt><dd>{time(p.moonrise)}</dd></div>
            <div><dt>{t.moonset}</dt><dd>{time(p.moonset)}</dd></div>
            <div><dt>{t.sunSign}</dt><dd>{p.sunSigns.map((s) => nm(SIGNS[s.index])).join(' → ')}</dd></div>
            <div>
              <dt>{t.moonSignNow}</dt>
              <dd>{p.moonSigns.map((s, i) => (i < p.moonSigns.length - 1 ? `${nm(SIGNS[s.index])} ${until(s.end)}` : nm(SIGNS[s.index]))).join(', ')}</dd>
            </div>
          </dl>
        </section>

        <section class="card">
          <h3>{t.fiveLimbs}</h3>
          <div class="limb"><h4>{t.tithi}</h4>{limb(p.tithis, (i) => `${nm(PAKSHAS[i < 15 ? 0 : 1])} ${nm(tithiName(i))}`)}</div>
          <div class="limb"><h4>{t.nakshatra}</h4>{limb(p.nakshatras, (i) => nm(NAKSHATRAS[i]))}</div>
          <div class="limb"><h4>{t.yoga}</h4>{limb(p.yogas, (i) => nm(YOGAS[i]))}</div>
          <div class="limb">
            <h4>{t.karana}</h4>
            {limb(p.karanas, (i) => nm(KARANAS[karanaIndex(i)]))}
          </div>
          <div class="limb">
            <h4>{t.vara}</h4>
            <div class="limb-row">
              <span class="limb-name">{nm(WEEKDAYS[p.vara])}</span>
              <span class="limb-time">{nm(PLANET_NAMES[p.varaLord])}</span>
            </div>
          </div>
        </section>

        <section class="card">
          <h3>{t.inauspicious}</h3>
          {timing(t.rahuKalam, [p.rahuKalam], 'bad')}
          {timing(t.yamagandam, [p.yamagandam], 'bad')}
          {timing(t.gulikaKalam, [p.gulikaKalam], 'bad')}
          {timing(t.durmuhurtam, p.durmuhurtam, 'bad')}
          {timing(t.varjyam, p.varjyam, 'bad')}
        </section>

        <section class="card">
          <h3>{t.auspicious}</h3>
          {timing(t.abhijit, [p.abhijit], 'good')}
          {timing(t.amritaKalam, p.amritaKalam, 'good')}
          {timing(t.brahmaMuhurtam, [p.brahmaMuhurta], 'good')}
        </section>
      </div>
    </div>
  );
}

function MonthView({
  year,
  month,
  days,
  today,
  onOpen,
}: {
  year: number;
  month: number;
  days: ReturnType<typeof monthSummary>;
  today: YMD;
  onOpen: (day: number) => void;
}) {
  const { t, nm, lang } = useLang();
  const lead = days[0].vara; // blank cells before the 1st
  const masas = [...new Map(days.map((d) => [`${d.masa.adhika}-${d.masa.index}`, d.masa])).values()];
  const special = (tithi: number) => tithi === 14 || tithi === 29 || tithi === 10 || tithi === 25;
  return (
    <section class="card pg-month">
      <h2>
        {new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })}
      </h2>
      <p class="muted">{masas.map((m) => `${m.adhika ? nm(ADHIKA) + ' ' : ''}${nm(MASAS[m.index])}`).join(' / ')}</p>
      <div class="cal" role="grid">
        {t.weekdaysShort.map((w) => (
          <div key={w} class="cal-head" role="columnheader">
            {w}
          </div>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <div key={`b${i}`} class="cal-blank" />
        ))}
        {days.map((d) => {
          const isToday = today.year === year && today.month === month && today.day === d.day;
          return (
            <button
              key={d.day}
              type="button"
              class={`cal-day${isToday ? ' cal-today' : ''}${special(d.tithi) ? ' cal-special' : ''}`}
              onClick={() => onOpen(d.day)}
            >
              <span class="cal-num">{d.day}</span>
              <span class="cal-tithi cal-long">{nm(tithiName(d.tithi))}</span>
              <span class="cal-tithi cal-short">{shortTithi(d.tithi, lang)}</span>
              <span class="cal-nak">{nm(NAKSHATRAS[d.nakshatra])}</span>
              {d.sankranti !== null && <span class="cal-tag">{nm(SIGNS[d.sankranti])} {t.sankranti}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
