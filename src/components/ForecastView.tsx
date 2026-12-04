import type { JSX } from 'preact';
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
import { fmtDate, fmtHouse, fmtJdDate, fmtJdTime } from '../format';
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
import { LIFE_AREAS, lifeReading, type HouseReport, type LifeArea, type LifePeriod, type LifeReading } from '../engine/life';
import {
  AREA_HEADLINE,
  AREA_NAME,
  AREA_TIPS,
  BODY,
  CAREER_FIELDS,
  CHILDREN_LINE,
  HELPER,
  HOME_LINE,
  LAGNA_NATURE,
  LIFE_TOPICS,
  OCCUPANT,
  PARTNER,
  PLANET_GIFT,
  PLANET_WORK_ON,
} from '../readings/life';
import { YOGA_TEXTS } from '../readings/yogas';

type Mode = 'day' | 'month' | 'year' | 'life';
const LIFE_YEARS = 15;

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
  const lifeF = useMemo(() => (chart && sel.mode === 'life' ? lifeReading(chart, nowJd, LIFE_YEARS) : null), [sel.mode, chart]);
  const [lifeArea, setLifeArea] = useState<LifeArea>('nature');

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

  // ------------------------------------------------------------ life
  const renderLife = (r: LifeReading) => {
    const house = (n: number) => fmtHouse(n, lang, t.houseNo);
    const topics = (h: number) => tx(LIFE_TOPICS[h - 1]);
    const list = (ids: PlanetId[]) => ids.map(pName).join(', ');
    const occupantLines = (h: HouseReport, max = 3) =>
      h.occupants.slice(0, max).map((id) => <li key={`o-${h.house}-${id}`}>{fill(t.occupantLine, { planet: pName(id), what: tx(OCCUPANT[id]) })}</li>);
    const whyHouse = (h: HouseReport) => (
      <li key={`wh-${h.house}`}>
        {fill(t.whyHouse, {
          house: house(h.house),
          sign: nm(SIGNS[h.sign]),
          lord: pName(h.lord),
          lordHouse: house(h.lordHouse),
          strength: t.strength[h.lordStrength],
        })}{' '}
        {h.occupants.length > 0 && fill(t.whyIn, { list: list(h.occupants) })}{' '}
        {h.aspectedBy.length > 0 && fill(t.whyAspects, { list: list(h.aspectedBy) })}
      </li>
    );
    const periodList = (ps: LifePeriod[], extra?: (p: LifePeriod) => string) =>
      ps.length ? (
        <ul class="fc-points">
          {ps.map((p, i) => (
            <li key={i}>
              {pill(p.tone)} <strong>{periodName(p.period)}</strong>{' '}
              <span class="muted small">
                ({shortDate(p.period.start, true)} – {shortDate(p.period.end, true)})
              </span>
              {p.now && <span class="chip chip-now">{t.runningNow}</span>}
              {extra && <span class="muted small"> · {extra(p)}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p class="muted">{fill(t.noPeriods, { n: LIFE_YEARS })}</p>
      );

    const tone = r[lifeArea].tone;
    const remedyPlanet = r[lifeArea].remedy;
    let points: JSX.Element[] = [];
    let periods: JSX.Element | null = null;
    let why: JSX.Element[] = [];
    let cite = '';

    if (lifeArea === 'nature') {
      const n = r.nature;
      points = [
        <li key="lagna">
          <strong>{fill(t.natureLagna, { sign: nm(SIGNS[n.lagnaSign]) })}:</strong> {tx(LAGNA_NATURE[n.lagnaSign])}
        </li>,
        n.moonSign !== n.lagnaSign ? (
          <li key="moon">
            <strong>{fill(t.natureMoon, { sign: nm(SIGNS[n.moonSign]) })}:</strong> {tx(LAGNA_NATURE[n.moonSign])} {t.moonLine[n.moonStrength]}
          </li>
        ) : (
          <li key="moon">{t.moonLine[n.moonStrength]}</li>
        ),
        <li key="self">
          {t.selfLine[n.lagnaLordStrength]} {fill(t.lifeCentres, { topics: topics(n.lagnaLordHouse) })}
        </li>,
        <li key="gift">{fill(t.strongPoint, { planet: pName(n.strongest), gift: tx(PLANET_GIFT[n.strongest]) })}</li>,
        <li key="work">{fill(t.workOn, { planet: pName(n.weakest), what: tx(PLANET_WORK_ON[n.weakest]) })}</li>,
      ];
      why = [
        <li key="wl">
          {fill(t.whyLagna, { sign: nm(SIGNS[n.lagnaSign]), moon: nm(SIGNS[n.moonSign]), lord: pName(n.lagnaLord), house: house(n.lagnaLordHouse) })}
        </li>,
        whyHouse(r.health.lagna),
      ];
      cite = 'Phaladeepika 9.1–13';
    } else if (lifeArea === 'career') {
      const c = r.career;
      const f = CAREER_FIELDS[c.fieldLord];
      points = [
        <li key="fields">
          <strong>{t.careerFields}:</strong> {fill(t.todayList, { list: tx(f.modern) })}{' '}
          <span class="muted">{fill(t.classicList, { list: tx(f.classic) })}</span>
        </li>,
        <li key="earn">{t.earn[c.fieldStrength]}</li>,
        ...(c.place ? [<li key="place">{t.earnPlace[c.place]}</li>] : []),
        ...(c.helpers.length ? [<li key="help">{fill(t.careerHelp, { who: c.helpers.map((h) => tx(HELPER[h])).join(lang === 'te' ? ', ' : ' or ') })}</li>] : []),
        ...(c.house.lordHouse !== 10 ? [<li key="link">{fill(t.careerLinked, { topics: topics(c.house.lordHouse) })}</li>] : []),
        ...occupantLines(c.house),
        ...(c.house.jupiter && !c.house.occupants.includes('Ju') ? [<li key="ju">{t.jupiterBlesses}</li>] : []),
      ];
      periods = periodList(c.periods);
      why = [
        <li key="wc">
          {fill(t.whyCareer, {
            from: c.from === 'lagna' ? t.lagnaWord : pName(c.from),
            sign: nm(SIGNS[c.tenthSign]),
            lord: pName(c.tenthLord),
            nsign: nm(SIGNS[c.navamsaSign]),
            field: pName(c.fieldLord),
            strength: t.strength[c.fieldStrength],
          })}
        </li>,
        whyHouse(c.house),
      ];
      cite = 'Phaladeepika 5.1–9';
    } else if (lifeArea === 'money') {
      const m = r.money;
      points = [
        ...(m.eleventh.lordHouse !== 11 ? [<li key="inc">{fill(t.incomeVia, { topics: topics(m.eleventh.lordHouse) })}</li>] : []),
        ...(m.second.lordHouse !== 2 ? [<li key="sav">{fill(t.savingsVia, { topics: topics(m.second.lordHouse) })}</li>] : []),
        ...occupantLines(m.eleventh, 2),
        ...occupantLines(m.second, 2),
        ...(m.eleventh.jupiter || m.second.jupiter ? [<li key="ju">{t.jupiterBlesses}</li>] : []),
        ...(m.yogas.length ? [<li key="yg">{fill(t.wealthYogas, { list: m.yogas.map((y) => tx(YOGA_TEXTS[y].name)).join(', ') })}</li>] : []),
        ...(m.kemadruma ? [<li key="kd">{t.kemadrumaLine}</li>] : []),
      ];
      periods = periodList(m.periods);
      why = [whyHouse(m.second), whyHouse(m.eleventh)];
      cite = 'Phaladeepika 6 (yogas)';
    } else if (lifeArea === 'marriage') {
      const m = r.marriage;
      const kujaHow = m.kuja.present ? (m.kuja.cancelled ? `${t.kujaDosha}: ${t.kujaCancelled}.` : t.kujaYes) : t.kujaNo;
      const d9 = (p: PlanetId, d: typeof m.lordD9) =>
        d === 'own' || d === 'exalted' ? fill(t.d9Good, { planet: pName(p) }) : d === 'debilitated' ? fill(t.d9Weak, { planet: pName(p) }) : null;
      const d9Lines = [d9(m.house.lord, m.lordD9), m.karaka !== m.house.lord ? d9(m.karaka, m.karakaD9) : null].filter(Boolean) as string[];
      points = [
        <li key="partner">{fill(t.partnerLine, { desc: tx(PARTNER[m.partner]) })}</li>,
        ...occupantLines(m.house),
        ...(m.house.lordHouse !== 7 ? [<li key="link">{fill(t.marriageLinked, { topics: topics(m.house.lordHouse) })}</li>] : []),
        ...(m.late ? [<li key="late">{t.lateMarriage}</li>] : []),
        ...(m.house.jupiter && !m.house.occupants.includes('Ju') ? [<li key="ju">{t.jupiterBlesses}</li>] : []),
        <li key="karaka">{fill(t.karakaLine, { planet: pName(m.karaka), strength: t.strength[m.karakaStrength] })}</li>,
        ...d9Lines.map((x, i) => <li key={`d9${i}`}>{x}</li>),
        <li key="kuja">{kujaHow}</li>,
      ];
      periods = (
        <>
          <h4>{t.marriagePeriods}</h4>
          {periodList(m.periods, (p) => {
            const reasons = m.periods.find((x) => x.period === p.period)?.reasons ?? [];
            return `${pName(p.period.lord)}: ${reasons.map((x) => t.marriageReasons[x]).join(', ')}`;
          })}
        </>
      );
      why = [
        whyHouse(m.house),
        <li key="kuja">
          {fill(t.whyKuja, { a: house(m.kuja.fromLagna), b: house(m.kuja.fromMoon), c: house(m.kuja.fromVenus) })} {t.kujaRule}
        </li>,
        <li key="timing">{t.whyTiming}</li>,
      ];
      cite = 'Phaladeepika 10.1–15 (timing 10.13)';
    } else if (lifeArea === 'family') {
      const f = r.family;
      points = [
        <li key="ch">
          <strong>{t.childrenHead}:</strong> {tx(CHILDREN_LINE[f.children.tone])}
        </li>,
        ...occupantLines(f.children, 2),
        <li key="home">
          <strong>{t.homeHead}:</strong> {tx(HOME_LINE[f.home.tone])}
        </li>,
        ...occupantLines(f.home, 2),
      ];
      periods = (
        <>
          <h4>{t.childPeriods}</h4>
          {periodList(f.childPeriods)}
          <h4>{t.homePeriods}</h4>
          {periodList(f.homePeriods)}
        </>
      );
      why = [whyHouse(f.children), whyHouse(f.home)];
      cite = 'Phaladeepika 8; 10.1';
    } else {
      const h = r.health;
      points = [
        <li key="vit">{t.vitality[h.vitality]}</li>,
        ...(h.watch.length ? [<li key="watch">{fill(t.watchAreas, { list: h.watch.map((p) => `${tx(BODY[p])} (${pName(p)})`).join('; ') })}</li>] : []),
        <li key="sixth">{t.sixthLine[h.sixth.tone]}</li>,
      ];
      periods = (
        <>
          <h4>{t.carePeriods}</h4>
          {h.carePeriods.length ? periodList(h.carePeriods) : <p class="muted">{fill(t.noCarePeriods, { n: LIFE_YEARS })}</p>}
        </>
      );
      why = [whyHouse(h.lagna), whyHouse(h.sixth)];
    }

    const tips = AREA_TIPS[lifeArea];
    return (
      <>
        <section class="card">
          <h3>{t.lifeGlance}</h3>
          <ul class="life-glance">
            {LIFE_AREAS.map((a) => (
              <li key={a}>
                <button
                  type="button"
                  class={a === lifeArea ? 'on' : ''}
                  aria-pressed={a === lifeArea}
                  onClick={() => {
                    setLifeArea(a);
                    requestAnimationFrame(() => document.getElementById('life-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
                  }}
                >
                  <span class="life-name">{tx(AREA_NAME[a])}</span>
                  {pill(r[a].tone)}
                  <span class="life-head muted small">{tx(AREA_HEADLINE[a][r[a].tone])}</span>
                </button>
              </li>
            ))}
          </ul>
          <p class="hint">{t.lifePick}</p>
        </section>

        <section id="life-detail" class={`card fc-verdict fc-${tone}`}>
          <p class="muted small life-area">{tx(AREA_NAME[lifeArea])}</p>
          <div class="fc-verdict-head">
            {pill(tone)}
            <h3>{tx(AREA_HEADLINE[lifeArea][tone])}</h3>
          </div>
          <ul class="fc-points">{points}</ul>
        </section>

        {lifeArea !== 'nature' && (
          <section class="card">
            {lifeArea === 'career' || lifeArea === 'money' ? <h3>{t.keyPeriods}</h3> : null}
            {periods}
          </section>
        )}

        <section class="card">
          <h3>{t.whatToDo}</h3>
          <ul class="fc-points">
            {tips.always.map((x, i) => (
              <li key={i}>{tx(x)}</li>
            ))}
            {tone === 'care' && <li>{tx(tips.care)}</li>}
            {lifeArea === 'health' && <li>{t.healthDisclaimer}</li>}
          </ul>
          {remedyPlanet && remedy(remedyPlanet)}
        </section>

        <details class="card fc-why">
          <summary>{t.why}</summary>
          <ul>
            {why}
            {lifeArea !== 'nature' && <li>{fill(t.periodsNote, { n: LIFE_YEARS })}</li>}
          </ul>
          {cite && <cite>{cite}</cite>}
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
          {(['day', 'month', 'year', 'life'] as const).map((m) => (
            <label key={m} class={sel.mode === m ? 'on' : ''}>
              <input type="radio" name="fc-mode" checked={sel.mode === m} onChange={() => setMode(m)} />
              {m === 'day' ? t.fcToday : m === 'month' ? t.fcMonth : m === 'year' ? t.fcYear : t.fcLife}
            </label>
          ))}
        </div>
      </div>

      {sel.mode !== 'life' && <div class="pg-nav fc-nav">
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
      </div>}

      {dayF && renderDay(dayF)}
      {monthF && renderMonth(monthF)}
      {yearF && renderYear(yearF)}
      {lifeF && renderLife(lifeF)}

      <p class="hint">{sel.mode === 'life' ? t.lifeNote : t.forecastNote}</p>
    </div>
  );
}

