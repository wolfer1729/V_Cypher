import { useMemo } from 'preact/hooks';
import { NAKSHATRAS, SIGNS } from '../engine/constants';
import { computeChart, type Settings } from '../engine/chart';
import {
  ashtakoota,
  dasaPorutham,
  kujaDosha,
  moonFromStar,
  moonPos,
  type KujaDosha,
  type MoonPos,
} from '../engine/matching';
import { useLang } from '../i18n';
import { usePersistent, type SavedChart } from '../store';
import { fmtDate } from '../format';

/** One side of the match: a saved chart, or just a birth star and pada. */
type Side = { kind: 'chart'; id: string } | { kind: 'star'; nakshatra: number; pada: number };

interface Selection {
  bride: Side;
  groom: Side;
}

interface Resolved {
  moon: MoonPos;
  kuja: KujaDosha | null;
  name: string;
}

const STAR_DEFAULT: Side = { kind: 'star', nakshatra: 0, pada: 1 };

function defaultSide(charts: SavedChart[], gender: 'female' | 'male'): Side {
  const c = [...charts].sort((a, b) => b.savedAt - a.savedAt).find((x) => x.input.gender === gender);
  return c ? { kind: 'chart', id: c.id } : STAR_DEFAULT;
}

function resolve(side: Side, charts: SavedChart[], settings: Settings): Resolved | null {
  if (side.kind === 'star') return { moon: moonFromStar(side.nakshatra, side.pada), kuja: null, name: '' };
  const saved = charts.find((c) => c.id === side.id);
  if (!saved) return null;
  const chart = computeChart(saved.input, settings);
  const moon = chart.planets.find((p) => p.id === 'Mo')!;
  const signs = Object.fromEntries(chart.planets.map((p) => [p.id, p.sign])) as Parameters<typeof kujaDosha>[1];
  return { moon: moonPos(moon.longitude), kuja: kujaDosha(chart.lagna.sign, signs), name: saved.input.name };
}

export function MatchView({ charts, settings }: { charts: SavedChart[]; settings: Settings }) {
  const { t, nm, lang } = useLang();
  const [stored, setSel] = usePersistent<Selection | null>('vedic-cypher.match.v1', null);

  // Fall back to defaults when nothing is stored or a stored chart was deleted.
  const valid = (s: Side | undefined): s is Side => !!s && (s.kind === 'star' || charts.some((c) => c.id === s.id));
  const sel: Selection = {
    bride: valid(stored?.bride) ? stored!.bride : defaultSide(charts, 'female'),
    groom: valid(stored?.groom) ? stored!.groom : defaultSide(charts, 'male'),
  };

  const bride = useMemo(() => resolve(sel.bride, charts, settings), [JSON.stringify(sel.bride), charts, settings]);
  const groom = useMemo(() => resolve(sel.groom, charts, settings), [JSON.stringify(sel.groom), charts, settings]);
  const ak = bride && groom ? ashtakoota(bride.moon, groom.moon) : null;
  const dp = bride && groom ? dasaPorutham(bride.moon, groom.moon) : null;

  const house = (n: number) =>
    lang === 'te' ? `${n}${t.houseNo}` : `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} ${t.houseNo}`;
  const half = (x: number) => (Number.isInteger(x) ? String(x) : `${Math.floor(x)}½`);

  const picker = (role: 'bride' | 'groom', side: Side, r: Resolved | null) => {
    const set = (s: Side) => setSel({ ...sel, [role]: s });
    const sorted = [...charts].sort((a, b) => b.savedAt - a.savedAt);
    return (
      <section class="card match-side">
        <h3>{role === 'bride' ? t.bride : t.groom}</h3>
        <label class="field">
          <span class="sr-only">{role === 'bride' ? t.bride : t.groom}</span>
          <select
            value={side.kind === 'chart' ? side.id : 'star'}
            onChange={(e) => {
              const v = e.currentTarget.value;
              set(v === 'star' ? (side.kind === 'star' ? side : STAR_DEFAULT) : { kind: 'chart', id: v });
            }}
          >
            {sorted.map((c) => (
              <option key={c.id} value={c.id}>
                {(c.input.name || '—') + ' · ' + fmtDate(c.input.local.year, c.input.local.month, c.input.local.day)}
              </option>
            ))}
            <option value="star">{t.starOnly}</option>
          </select>
        </label>
        {side.kind === 'star' && (
          <div class="row2">
            <label class="field">
              <span>{t.birthStar}</span>
              <select value={side.nakshatra} onChange={(e) => set({ ...side, nakshatra: Number(e.currentTarget.value) })}>
                {NAKSHATRAS.map((n, i) => (
                  <option key={i} value={i}>
                    {nm(n)}
                  </option>
                ))}
              </select>
            </label>
            <label class="field">
              <span>{t.pada}</span>
              <select value={side.pada} onChange={(e) => set({ ...side, pada: Number(e.currentTarget.value) })}>
                {[1, 2, 3, 4].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {r && (
          <p class="match-moon">
            {nm(NAKSHATRAS[r.moon.nakshatra])} {t.pada} {r.moon.pada} · {nm(SIGNS[r.moon.sign])}
          </p>
        )}
      </section>
    );
  };

  const kujaText = (k: KujaDosha | null) =>
    !k ? t.kujaNeedsChart : !k.present ? t.kujaAbsent : k.cancelled ? t.kujaCancelled : t.kujaPresent;
  const kujaActive = (k: KujaDosha | null) => !!k && k.present && !k.cancelled;

  return (
    <div class="match">
      {charts.length < 2 && <p class="hint">{t.matchHint}</p>}
      <div class="match-pickers">
        {picker('bride', sel.bride, bride)}
        <button
          type="button"
          class="btn match-swap"
          onClick={() => setSel({ bride: sel.groom, groom: sel.bride })}
          aria-label={t.swap}
          title={t.swap}
        >
          ⇄
        </button>
        {picker('groom', sel.groom, groom)}
      </div>

      {ak && dp && (
        <>
          <div class="match-summary">
            <div class={`stat match-score verdict-${ak.verdict}`}>
              <span class="stat-label">{t.ashtakoota}</span>
              <span class="stat-value">
                {half(ak.total)} <small>/ 36</small>
              </span>
              <span class="match-verdict">{t.verdicts[ak.verdict]}</span>
            </div>
            <div class={`stat match-score ${dp.essentialFailed ? 'verdict-poor' : ''}`}>
              <span class="stat-label">{t.dasaPorutham}</span>
              <span class="stat-value">
                {half(dp.score)} <small>/ 10</small>
              </span>
              <span class="match-verdict">{t.dasaPoruthamSub}</span>
            </div>
          </div>
          {dp.essentialFailed && <p class="error">{t.essentialFailed}</p>}

          <section class="card">
            <h3>
              {t.ashtakoota} <span class="muted sub">· {t.ashtakootaSub}</span>
            </h3>
            <div class="table-wrap">
              <table class="data-table match-table">
                <thead>
                  <tr>
                    <th>{t.koota}</th>
                    <th class="col-side">{t.bride}</th>
                    <th class="col-side">{t.groom}</th>
                    <th class="num">{t.points}</th>
                  </tr>
                </thead>
                <tbody>
                  {ak.kootas.map((k) => (
                    <tr key={k.id} class={k.points === 0 ? 'row-bad' : k.points === k.max ? 'row-good' : ''}>
                      <th scope="row">
                        {t.kootaNames[k.id]}
                        {k.dosha && (
                          <span class={k.dosha.cancelled ? 'badge' : 'badge badge-warn'}>
                            {k.dosha.cancelled ? t.doshaCancelled : t.dosha}
                          </span>
                        )}
                        {k.dosha?.reason && <small class="muted dosha-reason">{t.cancelReasons[k.dosha.reason]}</small>}
                        <small class="koota-pair">
                          {nm(k.bride)} · {nm(k.groom)}
                        </small>
                      </th>
                      <td class="col-side">{nm(k.bride)}</td>
                      <td class="col-side">{nm(k.groom)}</td>
                      <td class="num">
                        <strong>{half(k.points)}</strong>
                        <span class="muted"> / {k.max}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>{t.verdicts[ak.verdict]}</th>
                    <td class="col-side" colSpan={2} />
                    <td class="num">
                      <strong>{half(ak.total)}</strong>
                      <span class="muted"> / 36</span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section class="card">
            <h3>
              {t.dasaPorutham} <span class="muted sub">· {t.dasaPoruthamSub}</span>
            </h3>
            <ul class="porutham-list">
              {dp.poruthams.map((p) => (
                <li key={p.id} class={`porutham porutham-${p.result}`}>
                  <span class="porutham-mark" aria-hidden="true">
                    {p.result === 'good' ? '✓' : p.result === 'medium' ? '½' : '✗'}
                  </span>
                  <span class="porutham-name">{t.poruthamNames[p.id]}</span>
                  <span class="porutham-detail muted">{nm(p.detail)}</span>
                  <span class="porutham-result">{t.agreement[p.result]}</span>
                </li>
              ))}
            </ul>
          </section>

          <section class="card">
            <h3>{t.kujaDosha}</h3>
            <div class="kuja-grid">
              {(
                [
                  [t.bride, bride],
                  [t.groom, groom],
                ] as [string, Resolved][]
              ).map(([label, r]) => (
                <div key={label} class="kuja-side">
                  <h4>
                    {label}
                    {r.name && <span class="muted"> · {r.name}</span>}
                  </h4>
                  <p class={!r.kuja ? 'kuja-status muted' : kujaActive(r.kuja) ? 'kuja-status bad' : 'kuja-status'}>{kujaText(r.kuja)}</p>
                  {r.kuja && (
                    <dl class="kv">
                      <div>
                        <dt>{t.fromLagna}</dt>
                        <dd>{house(r.kuja.fromLagna)}</dd>
                      </div>
                      <div>
                        <dt>{t.fromMoon}</dt>
                        <dd>{house(r.kuja.fromMoon)}</dd>
                      </div>
                      <div>
                        <dt>{t.fromVenus}</dt>
                        <dd>{house(r.kuja.fromVenus)}</dd>
                      </div>
                    </dl>
                  )}
                </div>
              ))}
            </div>
            {bride!.kuja && groom!.kuja && (
              <p>
                {kujaActive(bride!.kuja) && kujaActive(groom!.kuja)
                  ? t.kujaBoth
                  : kujaActive(bride!.kuja) || kujaActive(groom!.kuja)
                    ? t.kujaOne
                    : t.kujaNone}
              </p>
            )}
            <p class="legend">{t.kujaRule}</p>
          </section>

          <p class="legend">{t.matchNote}</p>
        </>
      )}
    </div>
  );
}
