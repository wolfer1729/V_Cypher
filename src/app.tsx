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

type View =
  | { name: 'home' }
  | { name: 'form'; input?: BirthInput; savedId?: string }
  | { name: 'chart'; input: BirthInput; savedId?: string }
  | { name: 'panchangam' }
  | { name: 'matching' }
  | { name: 'settings'; back: View };

type Section = 'jathakam' | 'panchangam' | 'matching';

function sectionOf(v: View): Section | null {
  if (v.name === 'panchangam') return 'panchangam';
  if (v.name === 'matching') return 'matching';
  if (v.name === 'settings') return null;
  return 'jathakam';
}

export function App({ ready, failed }: { ready: boolean; failed: boolean }) {
  const [prefs, setPrefs] = usePrefs();
  const [charts, setCharts] = useSavedCharts();
  const [view, setView] = useState<View>({ name: 'home' });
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
        <button type="button" class="brand" onClick={() => setView({ name: 'home' })}>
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
          <button
            type="button"
            class="btn btn-ghost"
            onClick={() => view.name !== 'settings' && setView({ name: 'settings', back: view })}
            aria-label={t.settings}
          >
            ⚙
          </button>
        </div>
      </header>

      <nav class="section-nav" aria-label={t.appName}>
        {(
          [
            ['jathakam', t.navJathakam, { name: 'home' }],
            ['panchangam', t.navPanchangam, { name: 'panchangam' }],
            ['matching', t.navMatching, { name: 'matching' }],
          ] as [Section, string, View][]
        ).map(([id, label, target]) => (
          <button
            key={id}
            type="button"
            class={sectionOf(view) === id ? 'section-tab on' : 'section-tab'}
            aria-current={sectionOf(view) === id ? 'page' : undefined}
            onClick={() => setView(target)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main class="container">
        {failed && <p class="error">{t.ephemerisFailed}</p>}

        {view.name === 'panchangam' &&
          (ready ? (
            <PanchangamView place={prefs.panchangPlace} settings={prefs.settings} onPlace={(p) => setPrefs({ ...prefs, panchangPlace: p })} />
          ) : (
            !failed && <p class="muted">{t.loading}</p>
          ))}

        {view.name === 'matching' &&
          (ready ? <MatchView charts={charts} settings={prefs.settings} /> : !failed && <p class="muted">{t.loading}</p>)}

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
            onCancel={() => setView(view.input ? { name: 'chart', input: view.input, savedId: view.savedId } : { name: 'home' })}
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
              onEdit={() => setView({ name: 'form', input: view.input, savedId: view.savedId })}
              onBack={() => setView({ name: 'home' })}
            />
          ) : (
            !failed && <p class="muted">{t.loading}</p>
          ))}

        {view.name === 'settings' && <SettingsView prefs={prefs} onChange={setPrefs} onBack={() => setView(view.back)} />}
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
