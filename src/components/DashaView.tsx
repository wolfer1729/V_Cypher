import { useMemo, useState } from 'preact/hooks';
import { PLANET_NAMES } from '../engine/constants';
import type { Chart } from '../engine/chart';
import { runningPeriods, subPeriods, type DashaPeriod } from '../engine/dasha';
import { utcMsToJd } from '../engine/time';
import { useLang } from '../i18n';
import { fmtJdDate, fmtYears } from '../format';

const MAX_LEVEL = 5;

export function DashaView({ chart }: { chart: Chart }) {
  const { t, nm } = useLang();
  const zone = chart.input.place.zone;
  const running = useMemo(() => runningPeriods(chart.dashas, utcMsToJd(Date.now()), MAX_LEVEL), [chart]);
  const runningKeys = new Set(running.map((p) => p.path.join('-')));
  const [open, setOpen] = useState<Set<string>>(() => new Set(running.slice(0, 1).map((p) => p.path.join('-'))));

  const toggle = (key: string) => {
    const next = new Set(open);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setOpen(next);
  };

  const name = (p: DashaPeriod) => p.path.map((id) => nm(PLANET_NAMES[id])).join(' – ');

  const renderList = (list: DashaPeriod[]) => (
    <ul class={`dasha-list dasha-level-${list[0]?.level ?? 1}`}>
      {list.map((p) => {
        const key = p.path.join('-');
        const isOpen = open.has(key);
        const canOpen = p.level < MAX_LEVEL;
        const isRunning = runningKeys.has(key);
        return (
          <li key={key}>
            <button
              type="button"
              class={`dasha-row${isRunning ? ' dasha-running' : ''}`}
              onClick={() => canOpen && toggle(key)}
              aria-expanded={canOpen ? isOpen : undefined}
            >
              <span class="dasha-name">
                {canOpen ? <span class="chev">{isOpen ? '▾' : '▸'}</span> : <span class="chev" />}
                {p.level === 1 ? nm(PLANET_NAMES[p.lord]) : name(p)}
              </span>
              <span class="dasha-dates">
                {fmtJdDate(p.start, zone)} → {fmtJdDate(p.end, zone)}
              </span>
            </button>
            {isOpen && canOpen ? renderList(subPeriods(p)) : null}
          </li>
        );
      })}
    </ul>
  );

  const bal = chart.dashaBalance;
  return (
    <div class="dasha">
      <div class="card-grid">
        <div class="stat">
          <div class="stat-label">{t.dashaBalance}</div>
          <div class="stat-value">
            {nm(PLANET_NAMES[bal.lord])} · {fmtYears(bal.balanceYears, chart.settings.dashaYear, t)}
          </div>
        </div>
        {running.length > 0 && (
          <div class="stat">
            <div class="stat-label">{t.running}</div>
            <div class="stat-value">{running.slice(0, 3).map((p) => nm(PLANET_NAMES[p.lord])).join(' – ')}</div>
            <div class="sub">
              {running.slice(0, 3).map((p, i) => (
                <div key={i}>
                  {t.levels[i]}: {fmtJdDate(p.start, zone)} → {fmtJdDate(p.end, zone)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p class="hint">{t.dashaHint}</p>
      {renderList(chart.dashas)}
    </div>
  );
}
