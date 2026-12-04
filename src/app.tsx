import { useEffect, useMemo, useState } from 'preact/hooks';
import { useRegisterSW } from 'virtual:pwa-register/preact';
import { computeChart, type BirthInput } from './engine/chart';
import { LangContext, makeLangCtx } from './i18n';
import { newId, usePrefs, useSavedCharts, type SavedChart } from './store';
import { Home } from './components/Home';
import { BirthForm } from './components/BirthForm';
import { ChartView } from './components/ChartView';
import { SettingsView } from './components/SettingsView';
import { PanchangamView } from './components/PanchangamView';
import { MatchView } from './components/MatchView';
import { ForecastView } from './components/ForecastView';

/** Screens inside the Jathakam section. */
type View =
  { name: 'home' } | { name: 'form'; input?: BirthInput; savedId?: string } | { name: 'chart'; input: BirthInput; savedId?: string };

type Section = 'jathakam' | 'forecast' | 'panchangam' | 'matching';

export function App({ ready, failed }: { ready: boolean; failed: boolean }) {
  const [prefs, setPrefs] = usePrefs();
  const [charts, setCharts] = useSavedCharts();
  // Every section stays mounted once opened (hidden when not in front), so a half-filled form,
  // an open chart, its tab, or the Panchangam date are still there after visiting another section.
  const [section, setSection] = useState<Section>('jathakam');
  const [visited, setVisited] = useState<Set<Section>>(() => new Set(['jathakam']));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [view, setView] = useState<View>({ name: 'home' });
  const goSection = (s: Section) => {
    setSettingsOpen(false);
    setSection(s);
    if (!visited.has(s)) setVisited(new Set([...visited, s]));
  };
  const shown = (s: Section) => section === s && !settingsOpen;
  const ctx = useMemo(() => makeLangCtx(prefs.lang), [prefs.lang]);
  const { t } = ctx;

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    document.documentElement.lang = prefs.lang;
    document.title = t.appName;
  }, [prefs.lang, t.appName]);

  const chart = useMemo(() => {
    if (!ready || view.name !== 'chart') return null;
    return computeChart(view.input, prefs.settings);
  }, [ready, view, prefs.settings]);

  const save = (input: BirthInput, savedId?: string) => {
    const id = savedId ?? newId();
    const entry: SavedChart = { id, input, savedAt: Date.now() };
    setCharts([...charts.filter((c) => c.id !== id), entry]);
    return id;
  };

  const isSaved =
    view.name === 'chart' &&
    !!view.savedId &&
    JSON.stringify(charts.find((c) => c.id === view.savedId)?.input) === JSON.stringify(view.input);

  return (
    <LangContext.Provider value={ctx}>
      <header class="app-bar">
        <button
          type="button"
          class="brand"
          onClick={() => {
            goSection('jathakam');
            setView({ name: 'home' });
          }}
        >
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="28" height="28" />
          <span>{t.appName}</span>
        </button>
        <div class="app-bar-actions">
          <button
            type="button"
            class="btn btn-ghost lang-toggle"
            onClick={() => setPrefs({ ...prefs, lang: prefs.lang === 'en' ? 'te' : 'en' })}
            aria-label={t.language}
          >
            {prefs.lang === 'en' ? 'తెలుగు' : 'English'}
          </button>
          <button type="button" class="btn btn-ghost" onClick={() => setSettingsOpen(true)} aria-label={t.settings}>
            ⚙
          </button>
        </div>
      </header>

      <nav class="section-nav" aria-label={t.appName}>
        {(
          [
            ['jathakam', t.navJathakam],
            ['forecast', t.navForecast],
            ['panchangam', t.navPanchangam],
            ['matching', t.navMatching],
          ] as [Section, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            class={shown(id) ? 'section-tab on' : 'section-tab'}
            aria-current={shown(id) ? 'page' : undefined}
            onClick={() => goSection(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main class="container">
        {failed && <p class="error">{t.ephemerisFailed}</p>}

        {visited.has('forecast') && (
          <div hidden={!shown('forecast')}>
            {ready ? (
              <ForecastView charts={charts} settings={prefs.settings} place={prefs.panchangPlace} />
            ) : (
              !failed && <p class="muted">{t.loading}</p>
            )}
          </div>
        )}

        {visited.has('panchangam') && (
          <div hidden={!shown('panchangam')}>
            {ready ? (
              <PanchangamView
                place={prefs.panchangPlace}
                settings={prefs.settings}
                onPlace={(p) => setPrefs({ ...prefs, panchangPlace: p })}
              />
            ) : (
              !failed && <p class="muted">{t.loading}</p>
            )}
          </div>
        )}

        {visited.has('matching') && (
          <div hidden={!shown('matching')}>
            {ready ? <MatchView charts={charts} settings={prefs.settings} /> : !failed && <p class="muted">{t.loading}</p>}
          </div>
        )}

        <div hidden={!shown('jathakam')}>
          {view.name === 'home' && (
            <Home
              charts={charts}
              onNew={() => setView({ name: 'form' })}
              onOpen={(c) => setView({ name: 'chart', input: c.input, savedId: c.id })}
              onDelete={(id) => setCharts(charts.filter((c) => c.id !== id))}
              onImport={(list) => {
                const ids = new Set(list.map((c) => c.id));
                setCharts([...charts.filter((c) => !ids.has(c.id)), ...list]);
              }}
            />
          )}

          {view.name === 'form' && (
            <BirthForm
              initial={view.input}
              onCancel={() =>
                setView(
                  view.input
                    ? {
                        name: 'chart',
                        input: view.input,
                        savedId: view.savedId,
                      }
                    : { name: 'home' },
                )
              }
              onSubmit={(input) => setView({ name: 'chart', input, savedId: view.savedId })}
            />
          )}

          {view.name === 'chart' &&
            (chart ? (
              <ChartView
                chart={chart}
                style={prefs.style}
                onStyle={(style) => setPrefs({ ...prefs, style })}
                isSaved={isSaved}
                onSave={() => setView({ ...view, savedId: save(view.input, view.savedId) })}
                onEdit={() =>
                  setView({
                    name: 'form',
                    input: view.input,
                    savedId: view.savedId,
                  })
                }
                onBack={() => setView({ name: 'home' })}
              />
            ) : (
              !failed && <p class="muted">{t.loading}</p>
            ))}
        </div>

        {settingsOpen && <SettingsView prefs={prefs} onChange={setPrefs} onBack={() => setSettingsOpen(false)} />}
      </main>

      {(needRefresh || offlineReady) && (
        <div class="toast" role="status">
          <span>{needRefresh ? t.updateAvailable : t.offlineReady}</span>
          {needRefresh && (
            <button type="button" class="btn btn-primary" onClick={() => updateServiceWorker(true)}>
              {t.update}
            </button>
          )}
          <button
            type="button"
            class="btn btn-ghost"
            onClick={() => {
              setNeedRefresh(false);
              setOfflineReady(false);
            }}
          >
            {t.dismiss}
          </button>
        </div>
      )}
    </LangContext.Provider>
  );
}
