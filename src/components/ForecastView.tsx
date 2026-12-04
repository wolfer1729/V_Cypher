import { useMemo, useState } from 'preact/hooks';
import { PLANET_NAMES, SIGNS, WEEKDAYS, type PlanetId } from '../engine/constants';
import { SAMVATSARAS } from '../engine/calendar';
import { computeChart, type Place, type Settings } from '../engine/chart';
import type { Span } from '../engine/daily';
import type { DashaPeriod } from '../engine/dasha';
import { TARAS } from '../engine/matching';
import { jdToLocal, utcMsToJd } from '../engine/time';
import { teluguYearAt } from '../engine/aadaya';
import type { Tone, Transit } from '../engine/transit';
import {
  dashaTheme,
  dayForecast,
  monthForecast,
  yearForecast,
  type DayForecast,
  type MonthForecast,
  type TransitSpan,
  type YearForecast,
  type YMD,
} from '../engine/forecast';
import { useLang } from '../i18n';
import { fmtDate, fmtJdDate, fmtJdTime } from '../format';
import { usePersistent, type SavedChart } from '../store';
import type { Pair } from '../readings/houses';
import {
  DAY_TIPS,
  HOUSE_TOPICS,
  PLANET_AREA,
  REMEDIES,
  SATURN_PHASE_TEXT,
  TARA_TEXT,
  TIPS,
  TRANSIT_REF,
  transitText,
} from '../readings/forecast';

type Mode = 'day' | 'month' | 'year';

interface Sel {
  chartId: string | null;
  mode: Mode;
}

interface Props {
  charts: SavedChart[];
  settings: Settings;
  place: Place;
}

function addDays(d: YMD, n: number): YMD {
  const x = new Date(Date.UTC(d.year, d.month - 1, d.day + n));
  return { year: x.getUTCFullYear(), month: x.getUTCMonth() + 1, day: x.getUTCDate() };
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

export function ForecastView({ charts, settings, place }: Props) {
  const { t, nm, lang } = useLang();
  const [sel, setSel] = usePersistent<Sel>('vedic-cypher.forecast.v1', { chartId: null, mode: 'day' });
  const sorted = useMemo(() => [...charts].sort((a, b) => b.savedAt - a.savedAt), [charts]);
  const saved = sorted.find((c) => c.id === sel.chartId) ?? sorted[0];

  const nowJd = utcMsToJd(Date.now());
  const todayLocal = jdToLocal(nowJd, place.zone);
  const today: YMD = { year: todayLocal.year, month: todayLocal.month, day: todayLocal.day };
  // The person and the view are remembered; the date always starts at today.
  const [day, setDay] = useState<YMD | null>(null);
  const [ym, setYm] = useState<{ year: number; month: number } | null>(null);
  const [ty, setTy] = useState<number | null>(null);
  const curDay = day ?? today;
  const curMonth = ym ?? { year: today.year, month: today.month };
  const curYear = useMemo(
    () => ty ?? teluguYearAt(nowJd, place, settings.ayanamsa, settings.sunrise).startYear,
    [ty, place, settings.ayanamsa, settings.sunrise],
  );

  const chart = useMemo(() => (saved ? computeChart(saved.input, settings) : null), [saved, settings]);
  const dayF = useMemo(
    () => (chart && sel.mode === 'day' ? dayForecast(chart, curDay, place, settings) : null),
    [sel.mode, chart, JSON.stringify(curDay), place, settings],
  );
  const monthF = useMemo(
    () => (chart && sel.mode === 'month' ? monthForecast(chart, curMonth.year, curMonth.month, place, settings) : null),
    [sel.mode, chart, curMonth.year, curMonth.month, place, settings],
  );
  const yearF = useMemo(
    () => (chart && sel.mode === 'year' ? yearForecast(chart, curYear, place, settings) : null),
    [sel.mode, chart, curYear, place, settings],
  );

  if (!saved || !chart) {
    return (
      <div class="forecast">
        <p class="notice">{t.forecastNeedsChart}</p>
      </div>
    );
  }

  const tx = (p: Pair) => (lang === 'te' ? p[1] : p[0]);
  const pName = (id: PlanetId) => nm(PLANET_NAMES[id]);
  const zone = place.zone;
  const date = (jd: number) => fmtJdDate(jd, zone);
  const shortDate = (jd: number, withYear = false) => {
    const l = jdToLocal(jd, zone);
    return new Date(Date.UTC(l.year, l.month - 1, l.day)).toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
      timeZone: 'UTC',
    });
  };
  const area = (id: PlanetId) => (
    <>
      {tx(PLANET_AREA[id])} <span class="fc-planet">({pName(id)})</span>:
    </>
  );
  /** One planet's transit over a period: a single line, or one line per sign it passes through. */
  const spansView = (id: PlanetId, spans: TransitSpan[], withYear: boolean) => {
    if (spans.length === 1)
      return (
        <>
          {pill(spans[0].transit.effect)} {tx(transitText(id, spans[0].transit.house))}
        </>
      );
    return (
      <ul class="fc-spans">
        {spans.map((s, i) => (
          <li key={i}>
            <span class="fc-when">
              {i === 0
                ? `${t.until} ${shortDate(s.end, withYear)}`
                : i === spans.length - 1
                  ? `${t.from} ${shortDate(s.start, withYear)}`
                  : `${shortDate(s.start, withYear)} – ${shortDate(s.end, withYear)}`}
            </span>{' '}
            {pill(s.transit.effect)} {tx(transitText(id, s.transit.house))}
          </li>
        ))}
      </ul>
    );
  };
  const time = (jd: number) => fmtJdTime(jd, zone);
  const monthName = (y: number, m: number) =>
    new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const pill = (tone: Tone) => <span class={`tone tone-${tone}`}>{t.tones[tone]}</span>;
  const periodName = (p: DashaPeriod) => p.path.map(pName).join(' – ');
  const themeLine = (lord: PlanetId) => {
    const th = dashaTheme(chart, lord);
    return { tone: th.tone, topics: th.houses.map((h) => tx(HOUSE_TOPICS[h - 1])).join('; ') };
  };
  const transitWhy = (tr: Transit) => {
    const bits = [`${pName(tr.id)}: ${nm(SIGNS[tr.sign])}, ${fill(t.houseFromMoon, { n: tr.house })}`];
    if (tr.blockedBy) bits.push(fill(t.blockedBy, { planet: pName(tr.blockedBy) }));
    if (tr.dignity === 'own' || tr.dignity === 'exalted') if (!tr.goodHouse) bits.push(t.ownSoftens);
    if (tr.dignity === 'debilitated' && tr.goodHouse) bits.push(t.debilWeakens);
    bits.push(fill(t.transitsRef, { ref: TRANSIT_REF[tr.id] }));
    return bits.join(' · ');
  };
  const remedy = (p: PlanetId) => {
    const r = REMEDIES[p];
    return (
      <div class="remedy" key={`rem-${p}`}>
        <h4>{fill(t.remedyTitle, { planet: pName(p) })}</h4>
        <p>{tx(r.text)}</p>
        <p class="muted small">
          {t.remedyMantra}: {tx(r.mantra)} · {t.remedyDay}: {tx(r.day)}
        </p>
        <cite>{r.ref}</cite>
      </div>
    );
  };

  const setMode = (mode: Mode) => setSel({ ...sel, mode });

  // ------------------------------------------------------------ day
  const renderDay = (f: DayForecast) => {
    const d = f.daily;
    const good: [string, Span][] = [
      ...d.amritaKalam.map((s) => [t.amritaKalam, s] as [string, Span]),
      ...(d.abhijit ? [[t.abhijit, d.abhijit] as [string, Span]] : []),
      [t.brahmaMuhurtam, d.brahmaMuhurta],
    ];
    const bad: [string, Span][] = [
      [t.rahuKalam, d.rahuKalam],
      [t.yamagandam, d.yamagandam],
      ...d.varjyam.map((s) => [t.varjyam, s] as [string, Span]),
      ...d.durmuhurtam.map((s) => [t.durmuhurtam, s] as [string, Span]),
    ];
    const span = (s: Span) => `${time(s.start)}–${time(s.end)}`;
    const [maha, antar] = f.dashas;
    const troubled: PlanetId[] = [];
    if (f.moon.effect === 'care') troubled.push('Mo');
    if (f.saturnPhase) troubled.push('Sa');
    return (
      <>
        <section class={`card fc-verdict fc-${f.tone}`}>
          <div class="fc-verdict-head">
            {pill(f.tone)}
            <h3>{t.dayHeadline[f.tone]}</h3>
          </div>
          <p class="muted small">
            {nm(WEEKDAYS[d.vara])}, {fmtDate(f.date.year, f.date.month, f.date.day)}
          </p>
          <ul class="fc-points">
            <li>
              <strong>{area('Mo')}</strong> {tx(transitText('Mo', f.moon.house))}
              {f.moonLater && (
                <span class="muted">
                  {' '}
                  {fill(t.moonAfter, { time: time(f.moonLater.from) })}: {tx(transitText('Mo', f.moonLater.transit.house))}
                </span>
              )}
            </li>
            <li>
              <strong>{t.dayStar}:</strong> {tx(TARA_TEXT[f.tara])}
              {f.taraLater && f.taraLater.tara !== f.tara && (
                <span class="muted">
                  {' '}
                  {fill(t.starAfter, { time: time(f.taraLater.from) })}: {tx(TARA_TEXT[f.taraLater.tara])}
                </span>
              )}
            </li>
            {f.saturnPhase && (
              <li>
                <strong>{tx(SATURN_PHASE_TEXT[f.saturnPhase].name)}:</strong> {tx(SATURN_PHASE_TEXT[f.saturnPhase].text)}
              </li>
            )}
            {antar && (
              <li>
                <strong>
                  {t.runningPeriod} ({periodName(antar)}):
                </strong>{' '}
                {t.periodAbout} {themeLine(antar.lord).topics}.
              </li>
            )}
          </ul>
        </section>

        <section class="card">
          <div class="fc-times">
            <div>
              <h4>{t.bestTimes}</h4>
              <ul>
                {good.map(([label, s], i) => (
                  <li key={i}>
                    <span>{label}</span> <span class="fc-time">{span(s)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>{t.avoidTimes}</h4>
              <ul>
                {bad.map(([label, s], i) => (
                  <li key={i}>
                    <span>{label}</span> <span class="fc-time">{span(s)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p class="hint">{fill(t.timesAt, { place: place.name })}</p>
        </section>

        <section class="card">
          <h3>{t.whatToDo}</h3>
          <p>{tx(DAY_TIPS[f.tone])}</p>
          <p>
            {fill(t.useTimes, {
              good: d.abhijit ? `${t.abhijit} (${span(d.abhijit)})` : d.amritaKalam[0] ? `${t.amritaKalam} (${span(d.amritaKalam[0])})` : `${t.brahmaMuhurtam} (${span(d.brahmaMuhurta)})`,
              rahu: span(d.rahuKalam),
            })}
          </p>
          {f.moon.effect === 'care' && <p>{tx(TIPS.Mo.care)}</p>}
          {troubled.map(remedy)}
        </section>

        <details class="card fc-why">
          <summary>{t.why}</summary>
          <ul>
            <li>{transitWhy(f.moon)}</li>
            <li>
              {t.dayStar}: {nm(TARAS[f.tara])} ({f.tara + 1})
            </li>
            <li>{transitWhy(f.saturn)}</li>
            <li>{transitWhy(f.jupiter)}</li>
            {maha && (
              <li>
                {t.levels[0]}: {pName(maha.lord)} ({date(maha.start)} → {date(maha.end)})
              </li>
            )}
            {f.dashas.slice(1).map((p, i) => (
              <li key={i}>
                {t.levels[i + 1]}: {periodName(p)} ({date(p.start)} → {date(p.end)})
              </li>
            ))}
          </ul>
        </details>
      </>
    );
  };

  // ------------------------------------------------------------ month
  const renderMonth = (f: MonthForecast) => {
    const good = f.days.filter((d) => d.tone === 'good').sort((a, b) => b.score - a.score);
    const care = f.days.filter((d) => d.tone === 'care' && !d.chandrashtama);
    const cs = f.days.filter((d) => d.chandrashtama);
    const dayChip = (d: { day: number; vara: number }) => (
      <span class="chip" key={d.day}>
        {t.weekdaysShort[d.vara]} {d.day}
      </span>
    );
    const mid = f.planets.map((p) => ({ id: p.id, tr: p.spans[Math.floor(p.spans.length / 2)].transit }));
    const helping = mid.filter((x) => x.tr.effect === 'good').slice(0, 3);
    const troubling = mid.filter((x) => x.tr.effect === 'care').slice(0, 3);
    const antar = f.periods.length ? f.periods[0].path[1] : undefined;
    const antarTone = antar ? dashaTheme(chart, antar).tone : 'mixed';
    const remedyFor = troubling.find((x) => ['Sa', 'Ju', 'Ra', 'Ke'].includes(x.id))?.id ?? (antarTone === 'care' ? antar : undefined);
    return (
      <>
        <section class={`card fc-verdict fc-${f.tone}`}>
          <div class="fc-verdict-head">
            {pill(f.tone)}
            <h3>{t.monthHeadline[f.tone]}</h3>
          </div>
          <p class="muted small">{monthName(f.year, f.month)}</p>
          <ul class="fc-points">
            {f.planets.map((p) => (
              <li key={p.id}>
                <strong>{area(p.id)}</strong> {spansView(p.id, p.spans, false)}
              </li>
            ))}
          </ul>
        </section>

        <section class="card">
          <h4>{t.goodDays}</h4>
          <p class="chips">{good.length ? good.map(dayChip) : '—'}</p>
          <h4>{t.careDays}</h4>
          <p class="chips">{care.length ? care.map(dayChip) : '—'}</p>
          <h4>{t.chandrashtamaDays}</h4>
          <p class="chips">{cs.length ? cs.map(dayChip) : '—'}</p>
        </section>

        <section class="card">
          <h3>{t.whatToDo}</h3>
          <ul class="fc-points">
            {helping.map((x) => (
              <li key={`g-${x.id}`}>
                <strong>{pName(x.id)}:</strong> {tx(TIPS[x.id].good)}
              </li>
            ))}
            {troubling.map((x) => (
              <li key={`c-${x.id}`}>
                <strong>{pName(x.id)}:</strong> {tx(TIPS[x.id].care)}
              </li>
            ))}
          </ul>
          {remedyFor && remedy(remedyFor)}
        </section>

        <details class="card fc-why">
          <summary>{t.why}</summary>
          <h4>{t.periodsThisMonth}</h4>
          <ul>
            {f.periods.map((p, i) => (
              <li key={i}>
                {periodName(p)}: {date(p.start)} → {date(p.end)}
              </li>
            ))}
          </ul>
          <ul>
            {f.planets.flatMap((p) => p.spans.map((s, i) => <li key={`${p.id}${i}`}>{transitWhy(s.transit)}</li>))}
          </ul>
        </details>
      </>
    );
  };

  // ------------------------------------------------------------ year
  const renderYear = (f: YearForecast) => {
    const n = f.numbers;
    const money = n.aadayam - n.vyayam;
    const honour = n.rajapujyam - n.avamanam;
    const sam = SAMVATSARAS[f.telugu.samvatsara];
    const yearLabel = `${nm(sam)} ${t.samvatsaraSuffix}`;
    const antarRemedy = f.antardashas.map((a) => a.lord).find((l) => dashaTheme(chart, l).tone === 'care');
    const slowCare = f.slow.filter((p) => p.spans.some((s) => s.transit.effect === 'care')).map((p) => p.id);
    const remedies = [...new Set([...(f.saturnPhases.length ? (['Sa'] as PlanetId[]) : []), ...slowCare, ...(antarRemedy ? [antarRemedy] : [])])].slice(0, 2);
    return (
      <>
        <section class={`card fc-verdict fc-${f.tone}`}>
          <div class="fc-verdict-head">
            {pill(f.tone)}
            <h3>{t.yearHeadline[f.tone]}</h3>
          </div>
          <p class="muted small">
            {yearLabel} · {fmtDate(f.telugu.ugadi.year, f.telugu.ugadi.month, f.telugu.ugadi.day)} →{' '}
            {fmtDate(f.next.ugadi.year, f.next.ugadi.month, f.next.ugadi.day)}
          </p>
          <ul class="fc-points">
            {f.slow.map((p) => (
              <li key={p.id}>
                <strong>{area(p.id)}</strong> {spansView(p.id, p.spans, true)}
              </li>
            ))}
            {f.saturnPhases.map((s, i) => (
              <li key={`sp${i}`}>
                <strong>{tx(SATURN_PHASE_TEXT[s.phase].name)}</strong>{' '}
                <span class="muted small">
                  ({shortDate(s.start, true)} – {shortDate(s.end, true)})
                </span>
                : {tx(SATURN_PHASE_TEXT[s.phase].text)}
              </li>
            ))}
          </ul>
        </section>

        <section class="card">
          <h3>{t.aadayaTitle}</h3>
          <div class="aadaya-grid">
            <div class="stat">
              <div class="stat-label">{t.aadayam}</div>
              <div class="stat-value">{n.aadayam}</div>
            </div>
            <div class="stat">
              <div class="stat-label">{t.vyayam}</div>
              <div class="stat-value">{n.vyayam}</div>
            </div>
            <div class="stat">
              <div class="stat-label">{t.rajapujyam}</div>
              <div class="stat-value">{n.rajapujyam}</div>
            </div>
            <div class="stat">
              <div class="stat-label">{t.avamanam}</div>
              <div class="stat-value">{n.avamanam}</div>
            </div>
          </div>
          <p>
            {money >= 3 ? t.aadayaRead.incomeAhead : money <= -3 ? t.aadayaRead.expenseAhead : t.aadayaRead.even}{' '}
            {honour >= 2 ? t.aadayaRead.honourAhead : honour <= -2 ? t.aadayaRead.shameAhead : t.aadayaRead.honourEven}
          </p>
          <p class="hint">
            {fill(t.aadayaNote, { rasi: nm(SIGNS[chart.planets.find((p) => p.id === 'Mo')!.sign]), year: yearLabel, raja: pName(f.telugu.raja) })}
          </p>
        </section>

        <section class="card">
          <h3>{t.periodsThisYear}</h3>
          <ul class="fc-points">
            {f.antardashas.map((a, i) => {
              const th = themeLine(a.lord);
              return (
                <li key={i}>
                  {pill(th.tone)} <strong>{periodName(a)}</strong>{' '}
                  <span class="muted small">
                    ({shortDate(a.start, true)} – {shortDate(a.end, true)})
                  </span>
                  : {t.periodAbout} {th.topics}.
                </li>
              );
            })}
          </ul>
        </section>

        <section class="card">
          <h3>{t.monthByMonth}</h3>
          <ul class="fc-months">
            {f.months.map((m) => {
              return (
                <li key={`${m.year}-${m.month}`}>
                  <span class="fc-month-name">{monthName(m.year, m.month)}</span>
                  {pill(m.tone)}
                  <span class="muted small">
                    {m.best && (
                      <>
                        {t.monthGood}: {pName(m.best.id)}, {tx(transitText(m.best.id, m.best.house))}{' '}
                      </>
                    )}
                    {m.worst && (
                      <>
                        {t.monthCare}: {pName(m.worst.id)}, {tx(transitText(m.worst.id, m.worst.house))}
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section class="card">
          <h3>{t.whatToDo}</h3>
          <ul class="fc-points">
            {f.slow
              .filter((p) => p.id !== 'Ke')
              .map((p) => {
                const tr = p.spans[0].transit;
                return (
                  <li key={p.id}>
                    <strong>{pName(p.id)}:</strong> {tx(tr.effect === 'good' ? TIPS[p.id].good : TIPS[p.id].care)}
                  </li>
                );
              })}
          </ul>
          {remedies.map(remedy)}
        </section>

        <details class="card fc-why">
          <summary>{t.why}</summary>
          <ul>
            {f.slow.flatMap((p) => p.spans.map((s, i) => <li key={`${p.id}${i}`}>{transitWhy(s.transit)}</li>))}
          </ul>
        </details>
      </>
    );
  };

  // ------------------------------------------------------------ compute + layout
  const shiftMonth = (n: number) => {
    const m0 = curMonth.year * 12 + curMonth.month - 1 + n;
    setYm({ year: Math.floor(m0 / 12), month: (m0 % 12) + 1 });
  };
  const isToday = curDay.year === today.year && curDay.month === today.month && curDay.day === today.day;

  return (
    <div class="forecast">
      <div class="fc-top">
        <label class="inline-field">
          <span>{t.forecastFor}</span>
          <select value={saved.id} onChange={(e) => setSel({ ...sel, chartId: e.currentTarget.value })}>
            {sorted.map((c) => (
              <option key={c.id} value={c.id}>
                {c.input.name || t.newChart} · {fmtDate(c.input.local.year, c.input.local.month, c.input.local.day)}
              </option>
            ))}
          </select>
        </label>
        <div class="segmented" role="radiogroup">
          {(['day', 'month', 'year'] as const).map((m) => (
            <label key={m} class={sel.mode === m ? 'on' : ''}>
              <input type="radio" name="fc-mode" checked={sel.mode === m} onChange={() => setMode(m)} />
              {m === 'day' ? t.fcToday : m === 'month' ? t.fcMonth : t.fcYear}
            </label>
          ))}
        </div>
      </div>

      <div class="pg-nav fc-nav">
        {sel.mode === 'day' && (
          <>
            <button type="button" class="btn" aria-label={t.prevDay} onClick={() => setDay(addDays(curDay, -1))}>
              ‹
            </button>
            <input
              type="date"
              value={`${curDay.year}-${String(curDay.month).padStart(2, '0')}-${String(curDay.day).padStart(2, '0')}`}
              min="1800-01-01"
              max="2399-12-31"
              onInput={(e) => {
                const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.currentTarget.value);
                if (m) setDay({ year: +m[1], month: +m[2], day: +m[3] });
              }}
            />
            <button type="button" class="btn" aria-label={t.nextDay} onClick={() => setDay(addDays(curDay, 1))}>
              ›
            </button>
            <button type="button" class="btn" disabled={isToday} onClick={() => setDay(null)}>
              {t.today}
            </button>
          </>
        )}
        {sel.mode === 'month' && (
          <>
            <button type="button" class="btn" aria-label={t.prevMonth} onClick={() => shiftMonth(-1)}>
              ‹
            </button>
            <span class="fc-nav-label">{monthName(curMonth.year, curMonth.month)}</span>
            <button type="button" class="btn" aria-label={t.nextMonth} onClick={() => shiftMonth(1)}>
              ›
            </button>
            <button type="button" class="btn" disabled={!ym} onClick={() => setYm(null)}>
              {t.thisMonth}
            </button>
          </>
        )}
        {sel.mode === 'year' && (
          <>
            <button type="button" class="btn" aria-label={t.prevYear} onClick={() => setTy(curYear - 1)}>
              ‹
            </button>
            <span class="fc-nav-label">
              {curYear}–{String(curYear + 1).slice(2)}
            </span>
            <button type="button" class="btn" aria-label={t.nextYear} onClick={() => setTy(curYear + 1)}>
              ›
            </button>
          </>
        )}
      </div>

      {dayF && renderDay(dayF)}
      {monthF && renderMonth(monthF)}
      {yearF && renderYear(yearF)}

      <p class="hint">{t.forecastNote}</p>
    </div>
  );
}

