import { useState } from 'preact/hooks';
import { vargaChart, type Chart } from '../engine/chart';
import { VARGAS, type VargaId } from '../engine/varga';
import { useLang } from '../i18n';
import type { ChartStyle } from '../store';
import { fmtDate, fmtTime } from '../format';
import { ChartDiagram } from './ChartDiagram';
import { PlanetTable } from './PlanetTable';
import { DashaView } from './DashaView';
import { DetailsView } from './DetailsView';
import { PredictionsView } from './PredictionsView';

type Tab = 'charts' | 'planets' | 'dasha' | 'predictions' | 'details';

interface Props {
  chart: Chart;
  style: ChartStyle;
  onStyle: (s: ChartStyle) => void;
  isSaved: boolean;
  onSave: () => void;
  onEdit: () => void;
  onBack: () => void;
}

export function ChartView({ chart, style, onStyle, isSaved, onSave, onEdit, onBack }: Props) {
  const { t, lang } = useLang();
  const [tab, setTab] = useState<Tab>('charts');
  const [varga, setVarga] = useState<VargaId>('D9');
  const { input } = chart;
  const vName = (id: VargaId) => {
    const v = VARGAS.find((x) => x.id === id)!;
    return `${id} ${lang === 'te' ? v.te : v.en}`;
  };
  const sub = input.name || undefined;
  const tabs: [Tab, string][] = [
    ['charts', t.tabCharts],
    ['planets', t.tabPlanets],
    ['dasha', t.tabDasha],
    ['predictions', t.tabPredictions],
    ['details', t.tabDetails],
  ];

  return (
    <div class="chart-view">
      <div class="chart-head">
        <button type="button" class="btn btn-ghost" onClick={onBack} aria-label={t.back}>
          ← {t.back}
        </button>
        <div class="chart-head-text">
          <h2>{input.name || t.newChart}</h2>
          <p class="muted">
            {fmtDate(input.local.year, input.local.month, input.local.day)} · {fmtTime(input.local.hour, input.local.minute, input.local.second)} ·{' '}
            {input.place.name}
          </p>
        </div>
        <div class="chart-head-actions">
          <button type="button" class="btn" onClick={onEdit}>
            {t.edit}
          </button>
          <button type="button" class="btn btn-primary" onClick={onSave} disabled={isSaved}>
            {isSaved ? t.saved : t.save}
          </button>
        </div>
      </div>

      <nav class="tabs" role="tablist">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} class={tab === id ? 'tab on' : 'tab'} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'charts' && (
        <section>
          <div class="toolbar">
            <div class="segmented" role="radiogroup" aria-label={t.chartStyle}>
              {(['south', 'north'] as const).map((s) => (
                <label key={s} class={style === s ? 'on' : ''}>
                  <input type="radio" name="style" checked={style === s} onChange={() => onStyle(s)} />
                  {t[s]}
                </label>
              ))}
            </div>
            <label class="inline-field">
              <span>{t.divisional}</span>
              <select value={varga} onChange={(e) => setVarga(e.currentTarget.value as VargaId)}>
                {VARGAS.filter((v) => v.id !== 'D1').map((v) => (
                  <option key={v.id} value={v.id}>
                    {vName(v.id)} · {lang === 'te' ? v.topic.te : v.topic.en}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div class="charts-pair">
            <ChartDiagram chart={chart} vc={vargaChart(chart, 'D1')} style={style} title={vName('D1')} subtitle={sub} />
            <ChartDiagram chart={chart} vc={vargaChart(chart, varga)} style={style} title={vName(varga)} subtitle={sub} />
          </div>
          <p class="legend">
            {t.retroLegend} · {t.combustLegend}
          </p>
        </section>
      )}
      {tab === 'planets' && <PlanetTable chart={chart} />}
      {tab === 'dasha' && <DashaView chart={chart} />}
      {tab === 'predictions' && <PredictionsView chart={chart} />}
      {tab === 'details' && <DetailsView chart={chart} />}
    </div>
  );
}
