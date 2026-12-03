import { useEffect, useRef, useState } from 'preact/hooks';
import type { Place } from '../engine/chart';
import { useLang } from '../i18n';
import { searchPlaces, type PlaceHit } from '../places';

/** Debounced offline place search. */
export function usePlaceSearch(query: string) {
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [searching, setSearching] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      setSearching(false);
      return;
    }
    const n = ++seq.current;
    setSearching(true);
    const timer = setTimeout(() => {
      searchPlaces(q)
        .then((h) => n === seq.current && setHits(h))
        .catch(() => n === seq.current && setHits([]))
        .finally(() => n === seq.current && setSearching(false));
    }, 120);
    return () => clearTimeout(timer);
  }, [query]);

  return { hits, searching };
}

export function hitLabel(h: PlaceHit): string {
  return [h.name, h.admin, h.country].filter(Boolean).join(', ');
}

export function hitToPlace(h: PlaceHit): Place {
  return { name: hitLabel(h), latitude: h.latitude, longitude: h.longitude, zone: { kind: 'iana', name: h.zone } };
}

export function PlaceHits({ query, hits, searching, onPick }: { query: string; hits: PlaceHit[]; searching: boolean; onPick: (h: PlaceHit) => void }) {
  const { t } = useLang();
  if (query.trim().length < 2) return null;
  return (
    <ul class="place-hits" role="listbox">
      {searching && hits.length === 0 ? <li class="muted">{t.loading}</li> : null}
      {!searching && hits.length === 0 ? <li class="muted">{t.noMatches}</li> : null}
      {hits.map((h) => (
        <li key={`${h.name}-${h.latitude}-${h.longitude}`}>
          <button type="button" onClick={() => onPick(h)}>
            <strong>{h.name}</strong>
            <span class="muted">{[h.admin, h.country].filter(Boolean).join(', ')}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Search box + results; reports the chosen place. */
export function PlacePicker({ onPick, onCancel }: { onPick: (p: Place) => void; onCancel: () => void }) {
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const { hits, searching } = usePlaceSearch(query);
  return (
    <div class="card place-picker">
      <input
        type="search"
        placeholder={t.searchPlace}
        aria-label={t.searchPlace}
        value={query}
        autoFocus
        autocomplete="off"
        onInput={(e) => setQuery(e.currentTarget.value)}
      />
      <PlaceHits query={query} hits={hits} searching={searching} onPick={(h) => onPick(hitToPlace(h))} />
      <div class="actions">
        <button type="button" class="btn" onClick={onCancel}>
          {t.cancel}
        </button>
      </div>
    </div>
  );
}
