// South Indian (signs fixed, 4×4 grid) and North Indian (houses fixed,
// diamond) chart diagrams, drawn as SVG.

import { LAGNA_NAME, PLANETS, PLANET_NAMES, type PlanetId } from '../engine/constants';
import type { Chart, VargaChart } from '../engine/chart';
import { useLang } from '../i18n';
import type { ChartStyle } from '../store';

const SIGN_SHORT = {
  en: ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'],
  te: ['మేష', 'వృష', 'మిథు', 'కర్క', 'సింహ', 'కన్య', 'తుల', 'వృశ్చి', 'ధను', 'మకర', 'కుంభ', 'మీన'],
};

interface Item {
  key: string;
  label: string;
  mark?: string;
  lagna?: boolean;
}

interface Props {
  chart: Chart;
  vc: VargaChart;
  style: ChartStyle;
  title: string;
  subtitle?: string;
}

export function ChartDiagram(props: Props) {
  return props.style === 'south' ? <SouthChart {...props} /> : <NorthChart {...props} />;
}

function useItems(chart: Chart, vc: VargaChart) {
  const { lang, t } = useLang();
  const bySign: Item[][] = Array.from({ length: 12 }, () => []);
  bySign[vc.lagnaSign].push({ key: 'As', label: LAGNA_NAME.short[lang], lagna: true });
  for (const id of PLANETS) {
    const p = chart.planets.find((x) => x.id === id)!;
    const isNode = id === 'Ra' || id === 'Ke';
    let mark = '';
    if (p.retrograde && !isNode) mark += t.retroShort;
    if (p.combust) mark += t.combustShort;
    bySign[vc.signs[id as PlanetId]].push({ key: id, label: PLANET_NAMES[id].short[lang], mark });
  }
  return bySign;
}

/** Lay items out in rows of `perRow`, centred on (cx, cy). */
function Items({ items, cx, cy, perRow, lineH = 19 }: { items: Item[]; cx: number; cy: number; perRow: number; lineH?: number }) {
  const rows: Item[][] = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  const top = cy - ((rows.length - 1) * lineH) / 2;
  return (
    <>
      {rows.map((row, r) => (
        <text key={r} x={cx} y={top + r * lineH} class="chart-items" text-anchor="middle" dominant-baseline="central">
          {row.map((it, i) => (
            <tspan key={it.key} class={it.lagna ? 'chart-lagna' : 'chart-planet'} dx={i ? 6 : 0}>
              {it.label}
              {it.mark ? (
                <tspan class="chart-mark" baseline-shift="super">
                  {it.mark}
                </tspan>
              ) : null}
            </tspan>
          ))}
        </text>
      ))}
    </>
  );
}

// South Indian: Pisces top-left, signs run clockwise.
const SOUTH_CELLS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0],
]; // [row, col] for Aries … Pisces

function SouthChart({ chart, vc, title, subtitle }: Props) {
  const { lang } = useLang();
  const items = useItems(chart, vc);
  const C = 100;
  return (
    <svg viewBox="0 0 400 400" class="chart-svg" role="img" aria-label={title}>
      <rect x="1" y="1" width="398" height="398" class="chart-frame" />
      {SOUTH_CELLS.map(([r, c], sign) => {
        const x = c * C;
        const y = r * C;
        const isLagna = sign === vc.lagnaSign;
        return (
          <g key={sign}>
            <rect x={x} y={y} width={C} height={C} class={isLagna ? 'chart-cell chart-cell-lagna' : 'chart-cell'} />
            {isLagna && <line x1={x} y1={y + 22} x2={x + 22} y2={y} class="chart-lagna-line" />}
            <text x={x + C - 5} y={y + C - 6} class="chart-sign" text-anchor="end">
              {SIGN_SHORT[lang][sign]}
            </text>
            <Items items={items[sign]} cx={x + C / 2} cy={y + C / 2 - 4} perRow={3} />
          </g>
        );
      })}
      <text x="200" y={subtitle ? 188 : 200} class="chart-title" text-anchor="middle" dominant-baseline="central">
        {title}
      </text>
      {subtitle && (
        <text x="200" y="214" class="chart-subtitle" text-anchor="middle" dominant-baseline="central">
          {subtitle}
        </text>
      )}
    </svg>
  );
}

// North Indian: house 1 is the top diamond, houses run anticlockwise.
const NORTH_HOUSES: { poly: string; label: [number, number]; num: [number, number]; perRow: number }[] = [
  { poly: '200,0 300,100 200,200 100,100', label: [200, 95], num: [200, 178], perRow: 3 },
  { poly: '0,0 200,0 100,100', label: [100, 36], num: [100, 82], perRow: 3 },
  { poly: '0,0 100,100 0,200', label: [34, 100], num: [82, 100], perRow: 2 },
  { poly: '0,200 100,100 200,200 100,300', label: [100, 195], num: [178, 200], perRow: 3 },
  { poly: '0,200 100,300 0,400', label: [34, 300], num: [82, 300], perRow: 2 },
  { poly: '0,400 100,300 200,400', label: [100, 364], num: [100, 318], perRow: 3 },
  { poly: '200,400 100,300 200,200 300,300', label: [200, 300], num: [200, 222], perRow: 3 },
  { poly: '200,400 300,300 400,400', label: [300, 364], num: [300, 318], perRow: 3 },
  { poly: '400,400 300,300 400,200', label: [366, 300], num: [318, 300], perRow: 2 },
  { poly: '400,200 300,300 200,200 300,100', label: [300, 195], num: [222, 200], perRow: 3 },
  { poly: '400,200 300,100 400,0', label: [366, 100], num: [318, 100], perRow: 2 },
  { poly: '400,0 300,100 200,0', label: [300, 36], num: [300, 82], perRow: 3 },
];

function NorthChart({ chart, vc, title, subtitle }: Props) {
  const items = useItems(chart, vc);
  return (
    <figure class="chart-figure">
      <svg viewBox="0 0 400 400" class="chart-svg" role="img" aria-label={title}>
        <rect x="1" y="1" width="398" height="398" class="chart-frame" />
        {NORTH_HOUSES.map((h, i) => {
          const sign = (vc.lagnaSign + i) % 12;
          return (
            <g key={i}>
              <polygon points={h.poly} class={i === 0 ? 'chart-cell chart-cell-lagna' : 'chart-cell'} />
              <text x={h.num[0]} y={h.num[1]} class="chart-sign-num" text-anchor="middle" dominant-baseline="central">
                {sign + 1}
              </text>
              <Items items={items[sign]} cx={h.label[0]} cy={h.label[1]} perRow={h.perRow} lineH={17} />
            </g>
          );
        })}
      </svg>
      <figcaption class="chart-caption">
        <strong>{title}</strong>
        {subtitle ? <span> · {subtitle}</span> : null}
      </figcaption>
    </figure>
  );
}
