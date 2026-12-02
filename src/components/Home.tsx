import { useRef, useState } from 'preact/hooks';
import { useLang } from '../i18n';
import { newId, parseImport, type SavedChart } from '../store';
import { parseJhd } from '../engine/jhd';
import { fmtDate, fmtTime } from '../format';

interface Props {
  charts: SavedChart[];
  onNew: () => void;
  onOpen: (c: SavedChart) => void;
  onDelete: (id: string) => void;
  onImport: (charts: SavedChart[]) => void;
}

export function Home({ charts, onNew, onOpen, onDelete, onImport }: Props) {
  const { t } = useLang();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const exportCharts = () => {
    const blob = new Blob([JSON.stringify({ app: 'vedic-cypher', version: 1, charts }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vedic-cypher-charts.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Accepts our own JSON exports and Jagannatha Hora .jhd files (several at once).
  const importCharts = async (files: FileList | null | undefined) => {
    if (!files?.length) return;
    const found: SavedChart[] = [];
    let failed = 0;
    for (const f of Array.from(files)) {
      if (/\.jhd$/i.test(f.name)) {
        const input = parseJhd(await f.text(), f.name.replace(/\.jhd$/i, ''));
        if (input) found.push({ id: newId(), input, savedAt: Date.now() });
        else failed++;
      } else {
        const parsed = parseImport(await f.text());
        if (parsed) found.push(...parsed);
        else failed++;
      }
    }
    if (found.length) onImport(found);
    setMessage(found.length ? `${t.imported}: ${found.length}${failed ? ` · ${t.importFailed}` : ''}` : t.importFailed);
    if (file.current) file.current.value = '';
  };

  const sorted = [...charts].sort((a, b) => b.savedAt - a.savedAt);

  return (
    <div class="home">
      <button type="button" class="btn btn-primary btn-big" onClick={onNew}>
        + {t.newChart}
      </button>
      <section>
        <h2>{t.savedCharts}</h2>
        {sorted.length === 0 ? (
          <p class="muted">{t.noCharts}</p>
        ) : (
          <ul class="saved-list">
            {sorted.map((c) => (
              <li key={c.id} class="saved-item">
                <button type="button" class="saved-open" onClick={() => onOpen(c)}>
                  <strong>{c.input.name || '—'}</strong>
                  <span class="muted">
                    {fmtDate(c.input.local.year, c.input.local.month, c.input.local.day)} ·{' '}
                    {fmtTime(c.input.local.hour, c.input.local.minute)} · {c.input.place.name}
                  </span>
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-danger"
                  onClick={() => confirm(t.confirmDelete) && onDelete(c.id)}
                  aria-label={`${t.delete} ${c.input.name}`}
                >
                  {t.delete}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div class="actions">
        <button type="button" class="btn" onClick={exportCharts} disabled={charts.length === 0}>
          {t.exportCharts}
        </button>
        <button type="button" class="btn" onClick={() => file.current?.click()}>
          {t.importCharts}
        </button>
        <input ref={file} type="file" accept="application/json,.json,.jhd" multiple hidden onChange={(e) => importCharts(e.currentTarget.files)} />
      </div>
      {message && <p class="hint">{message}</p>}
    </div>
  );
}
