import { useMemo } from 'preact/hooks';
import { PLANETS, PLANET_NAMES, SIGNS, type PlanetId } from '../engine/constants';
import type { Chart, PlanetInfo } from '../engine/chart';
import { runningPeriods } from '../engine/dasha';
import { utcMsToJd } from '../engine/time';
import { findYogas } from '../engine/yogas';
import { useLang } from '../i18n';
import { fmtHouse, fmtJdDate } from '../format';
import { YOGA_TEXTS } from '../readings/yogas';
import { DASHA_TEXTS, dashaFits, placementOf } from '../readings/dasha';
import { PHALADEEPIKA_HOUSES, bhriguReading, phaladeepikaVerse, type Pair } from '../readings/houses';

export function PredictionsView({ chart }: { chart: Chart }) {
  const { t, nm, lang } = useLang();
  const tx = (p: Pair) => (lang === 'te' ? p[1] : p[0]);
  const house = (n: number) => fmtHouse(n, lang, t.houseNo);
  const zone = chart.input.place.zone;
  const byId = Object.fromEntries(chart.planets.map((p) => [p.id, p])) as Record<PlanetId, PlanetInfo>;
  const pName = (id: PlanetId) => nm(PLANET_NAMES[id]);
  const where = (id: PlanetId) => `${pName(id)} (${nm(SIGNS[byId[id].sign])}, ${house(byId[id].house)})`;

  const yogas = useMemo(() => {
    const list = findYogas(chart);
    return [...list.filter((y) => !y.cancelled), ...list.filter((y) => y.cancelled)];
  }, [chart]);
  const running = useMemo(() => runningPeriods(chart.dashas, utcMsToJd(Date.now()), 2), [chart]);
  const [maha, antar] = running;

  const dashaReadings = (lord: PlanetId) => {
    const p = byId[lord];
    return (
      <ul class="reading-list">
        {DASHA_TEXTS[lord].map((d) => {
          const fits = dashaFits(d.when, p, chart.planets);
          return (
            <li key={d.ref} class={d.when !== 'always' && !fits ? 'reading dim' : 'reading'}>
              <div class="reading-meta">
                <span>{t.dashaWhen[d.when]}</span>
                {d.when !== 'always' && fits && <span class="pill pill-good">{t.fitsChart}</span>}
              </div>
              <p>{tx(d.text)}</p>
              <cite>
                {t.phaladeepika} {d.ref}
              </cite>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div class="predictions">
      <p class="notice">{t.predNote}</p>

      <section class="card">
        <h3>{t.yogasFound}</h3>
        {yogas.length === 0 ? (
          <p class="muted">{t.noYogas}</p>
        ) : (
          <ul class="yoga-list">
            {yogas.map((y, i) => {
              const yt = YOGA_TEXTS[y.id];
              const cls = ['yoga', yt.hard && !y.cancelled ? 'yoga-hard' : '', y.cancelled ? 'yoga-cancelled' : ''].filter(Boolean).join(' ');
              return (
                <li key={`${y.id}-${i}`} class={cls}>
                  <div class="yoga-head">
                    <strong>{tx(yt.name)}</strong>
                    {y.cancelled && <span class="pill">{t.yogaCancelled}</span>}
                  </div>
                  <p class="yoga-formed muted">
                    {t.formedBy}: {y.planets.map(where).join(', ')}
                  </p>
                  <p>{tx(yt.result)}</p>
                  <p class="yoga-rule muted">
                    {t.rule}: {tx(yt.rule)}
                  </p>
                  <cite>
                    {t.phaladeepika} {yt.ref}
                  </cite>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {maha && (
        <section class="card">
          <h3>{t.currentDasha}</h3>
          <p class="dasha-now">
            <strong>{pName(maha.lord)}</strong> {t.levels[0]} · {fmtJdDate(maha.start, zone)} → {fmtJdDate(maha.end, zone)}
            {antar && (
              <>
                <br />
                <span class="muted">
                  {pName(antar.lord)} {t.levels[1]} · {fmtJdDate(antar.start, zone)} → {fmtJdDate(antar.end, zone)}
                </span>
              </>
            )}
          </p>
          <p class="muted small">
            {where(maha.lord)} · {t.dignities[byId[maha.lord].dignity]} · <strong>{t.placement[placementOf(byId[maha.lord])]}</strong>
          </p>
          {dashaReadings(maha.lord)}
          <p class="hint">{t.placementRule}</p>
          <details class="all-dashas">
            <summary>{t.allDashas}</summary>
            {PLANETS.filter((p) => p !== maha.lord).map((p) => (
              <div key={p} class="all-dasha">
                <h4>
                  {pName(p)} <span class="muted small">· {t.placement[placementOf(byId[p])]}</span>
                </h4>
                {dashaReadings(p)}
              </div>
            ))}
          </details>
        </section>
      )}

      <section class="card">
        <h3>{t.planetsInHouses}</h3>
        <ul class="house-readings">
          {PLANETS.map((id) => {
            const p = byId[id];
            const b = bhriguReading(id, p.house);
            return (
              <li key={id} class="house-reading">
                <h4>
                  {pName(id)} <span class="muted">· {nm(SIGNS[p.sign])} · {house(p.house)}</span>
                </h4>
                <div class="source-pair">
                  <div>
                    <p>{tx(PHALADEEPIKA_HOUSES[id][p.house - 1])}</p>
                    <cite>
                      {t.phaladeepika} {phaladeepikaVerse(id, p.house)}
                    </cite>
                  </div>
                  <div>
                    <p>{tx(b.text)}</p>
                    <cite>
                      {t.bhriguSutras}, {pName(id === 'Ke' ? 'Ra' : id)}
                      {b.sutras && `, ${t.sutras} ${b.sutras}`}
                    </cite>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p class="hint">{t.nodesShared}</p>
      </section>

      <p class="hint">{t.predSources}</p>
    </div>
  );
}
