import { NAKSHATRAS, PLANET_NAMES, SIGNS, SIGN_LORD, LAGNA_NAME } from '../engine/constants';
import type { Chart } from '../engine/chart';
import { useLang } from '../i18n';
import { dms } from '../format';

export function PlanetTable({ chart }: { chart: Chart }) {
  const { t, nm } = useLang();
  const l = chart.lagna;
  return (
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>{t.planet}</th>
            <th>{t.sign}</th>
            <th>{t.degree}</th>
            <th>{t.nakshatra}</th>
            <th>{t.house}</th>
            <th>{t.dignity}</th>
          </tr>
        </thead>
        <tbody>
          <tr class="row-lagna">
            <td>{nm(LAGNA_NAME)}</td>
            <td>{nm(SIGNS[l.sign])}</td>
            <td class="num">{dms(l.degInSign)}</td>
            <td>
              {nm(NAKSHATRAS[l.nakshatra])} {l.pada}
              <div class="sub">{nm(PLANET_NAMES[l.nakshatraLord])}</div>
            </td>
            <td class="num">1</td>
            <td>
              <span class="sub">{t.signLord}: {nm(PLANET_NAMES[SIGN_LORD[l.sign]])}</span>
            </td>
          </tr>
          {chart.planets.map((p) => {
            const isNode = p.id === 'Ra' || p.id === 'Ke';
            return (
              <tr key={p.id}>
                <td>
                  {nm(PLANET_NAMES[p.id])}
                  {p.retrograde && !isNode ? <span class="badge" title={t.retroLegend}>{t.retroShort}</span> : null}
                  {p.combust ? <span class="badge badge-warn" title={t.combustLegend}>{t.combustShort}</span> : null}
                </td>
                <td>{nm(SIGNS[p.sign])}</td>
                <td class="num">{dms(p.degInSign)}</td>
                <td>
                  {nm(NAKSHATRAS[p.nakshatra])} {p.pada}
                  <div class="sub">{nm(PLANET_NAMES[p.nakshatraLord])}</div>
                </td>
                <td class="num">{p.house}</td>
                <td>
                  {isNode && p.dignity === 'neutral' ? (
                    <span class="muted">—</span>
                  ) : (
                    <span class={`dignity dignity-${p.dignity}`}>{t.dignities[p.dignity]}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p class="legend">
        {t.retroLegend} · {t.combustLegend} · {t.nakshatra}: {t.pada} · {t.nakLord}
      </p>
    </div>
  );
}
