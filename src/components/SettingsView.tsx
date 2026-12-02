import type { Settings } from '../engine/chart';
import type { DashaYear } from '../engine/dasha';
import type { AyanamsaId, NodeType, SunriseMode } from '../engine/ephemeris';
import { useLang, type Lang } from '../i18n';
import type { ChartStyle, Prefs } from '../store';

interface Props {
  prefs: Prefs;
  onChange: (p: Prefs) => void;
  onBack: () => void;
}

export function SettingsView({ prefs, onChange, onBack }: Props) {
  const { t } = useLang();
  const set = (s: Partial<Settings>) => onChange({ ...prefs, settings: { ...prefs.settings, ...s } });

  return (
    <div class="settings">
      <div class="chart-head">
        <button type="button" class="btn btn-ghost" onClick={onBack}>
          ← {t.back}
        </button>
        <h2>{t.settings}</h2>
      </div>
      <div class="card form">
        <label class="field">
          <span>{t.language}</span>
          <select value={prefs.lang} onChange={(e) => onChange({ ...prefs, lang: e.currentTarget.value as Lang })}>
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
          </select>
        </label>
        <label class="field">
          <span>{t.chartStyle}</span>
          <select value={prefs.style} onChange={(e) => onChange({ ...prefs, style: e.currentTarget.value as ChartStyle })}>
            <option value="south">{t.south}</option>
            <option value="north">{t.north}</option>
          </select>
        </label>
        <label class="field">
          <span>{t.ayanamsa}</span>
          <select value={prefs.settings.ayanamsa} onChange={(e) => set({ ayanamsa: e.currentTarget.value as AyanamsaId })}>
            {(Object.keys(t.ayanamsas) as AyanamsaId[]).map((a) => (
              <option key={a} value={a}>
                {t.ayanamsas[a]}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          <span>{t.nodeType}</span>
          <select value={prefs.settings.node} onChange={(e) => set({ node: e.currentTarget.value as NodeType })}>
            <option value="true">{t.trueNode}</option>
            <option value="mean">{t.meanNode}</option>
          </select>
        </label>
        <label class="field">
          <span>{t.dashaYear}</span>
          <select value={String(prefs.settings.dashaYear)} onChange={(e) => set({ dashaYear: Number(e.currentTarget.value) as DashaYear })}>
            {(Object.keys(t.yearLengths) as (keyof typeof t.yearLengths)[]).map((y) => (
              <option key={y} value={y}>
                {t.yearLengths[y]}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          <span>{t.sunriseDef}</span>
          <select value={prefs.settings.sunrise} onChange={(e) => set({ sunrise: e.currentTarget.value as SunriseMode })}>
            <option value="upper-limb">{t.upperLimb}</option>
            <option value="disc-centre">{t.discCentre}</option>
          </select>
        </label>
      </div>
      <section class="card">
        <h3>{t.about}</h3>
        <p>{t.aboutText}</p>
        <p class="legend">{t.sourceNote}</p>
        <p class="legend">{t.places}</p>
      </section>
    </div>
  );
}
