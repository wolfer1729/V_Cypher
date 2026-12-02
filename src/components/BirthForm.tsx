import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { BirthInput } from '../engine/chart';
import type { Zone } from '../engine/time';
import { pad2 } from '../engine/time';
import { useLang } from '../i18n';
import { searchPlaces, type PlaceHit } from '../places';

type ZoneMode = 'city' | 'lmt' | 'offset';

interface Props {
  initial?: BirthInput;
  onSubmit: (input: BirthInput) => void;
  onCancel?: () => void;
}

/** Whether the browser can use a zone name. (Its own list may use older aliases such as Asia/Calcutta.) */
function isUsableZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

function zoneNames(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf('timeZone');
  } catch {
    return ['Asia/Kolkata', 'UTC'];
  }
}

export function BirthForm({ initial, onSubmit, onCancel }: Props) {
  const { t } = useLang();
  const init = initial;
  const [name, setName] = useState(init?.name ?? '');
  const [gender, setGender] = useState<BirthInput['gender']>(init?.gender ?? 'male');
  const [date, setDate] = useState(
    init ? `${init.local.year}-${pad2(init.local.month)}-${pad2(init.local.day)}` : '',
  );
  const [time, setTime] = useState(
    init ? `${pad2(init.local.hour)}:${pad2(init.local.minute)}:${pad2(init.local.second)}` : '',
  );
  const [placeName, setPlaceName] = useState(init?.place.name ?? '');
  const [lat, setLat] = useState(init ? String(init.place.latitude) : '');
  const [lon, setLon] = useState(init ? String(init.place.longitude) : '');
  const [zoneMode, setZoneMode] = useState<ZoneMode>(() => {
    if (!init) return 'city';
    const z = init.place.zone;
    if (z.kind === 'iana') return 'city';
    return Math.abs(z.minutes - init.place.longitude * 4) < 1e-6 ? 'lmt' : 'offset';
  });
  const [zoneName, setZoneName] = useState(init?.place.zone.kind === 'iana' ? init.place.zone.name : 'Asia/Kolkata');
  const [offsetHours, setOffsetHours] = useState(
    init?.place.zone.kind === 'offset' ? String(init.place.zone.minutes / 60) : '5.5',
  );
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [manual, setManual] = useState(!!init);
  const [error, setError] = useState('');
  const zones = useMemo(zoneNames, []);
  const seq = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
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

  const pick = (h: PlaceHit) => {
    setPlaceName([h.name, h.admin, h.country].filter(Boolean).join(', '));
    setLat(String(h.latitude));
    setLon(String(h.longitude));
    setZoneName(h.zone);
    setZoneMode('city');
    setQuery('');
    setHits([]);
    setManual(true);
  };

  const submit = (e: Event) => {
    e.preventDefault();
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!dm) return setError(t.invalidDate);
    const [year, month, day] = [+dm[1], +dm[2], +dm[3]];
    if (year < 1800 || year > 2399) return setError(t.outOfRange);
    const tm = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time);
    if (!tm || +tm[1] > 23 || +tm[2] > 59 || +(tm[3] ?? 0) > 59) return setError(t.invalidTime);
    let la = parseFloat(lat);
    let lo = parseFloat(lon);
    let zName = zoneName;
    let pName = placeName;
    if (!Number.isFinite(la) || !Number.isFinite(lo)) {
      // Typed a place but didn't tap it: accept an exact name match, otherwise ask to tap one.
      const exact = hits.find((h) => h.name.toLowerCase() === query.trim().toLowerCase());
      if (!exact) return setError(hits.length ? t.pickPlace : t.invalidPlace);
      la = exact.latitude;
      lo = exact.longitude;
      zName = exact.zone;
      pName = [exact.name, exact.admin, exact.country].filter(Boolean).join(', ');
      pick(exact);
    }
    if (Math.abs(la) > 90 || Math.abs(lo) > 180) return setError(t.invalidPlace);
    let zone: Zone;
    if (zoneMode === 'city') {
      if (!isUsableZone(zName)) return setError(t.invalidZone);
      zone = { kind: 'iana', name: zName };
    } else if (zoneMode === 'lmt') {
      zone = { kind: 'offset', minutes: lo * 4 };
    } else {
      const h = parseFloat(offsetHours);
      if (!Number.isFinite(h) || Math.abs(h) > 14) return setError(t.invalidPlace);
      zone = { kind: 'offset', minutes: Math.round(h * 60) };
    }
    setError('');
    onSubmit({
      name: name.trim(),
      gender,
      local: { year, month, day, hour: +tm[1], minute: +tm[2], second: +(tm[3] ?? 0) },
      place: {
        name: pName.trim() || `${la.toFixed(3)}, ${lo.toFixed(3)}`,
        latitude: la,
        longitude: lo,
        zone,
      },
    });
  };

  return (
    <form class="card form" onSubmit={submit} noValidate>
      <label class="field">
        <span>{t.name}</span>
        <input value={name} onInput={(e) => setName(e.currentTarget.value)} autocomplete="off" />
      </label>

      <fieldset class="field">
        <legend>{t.gender}</legend>
        <div class="segmented">
          {(['male', 'female', 'other'] as const).map((g) => (
            <label key={g} class={gender === g ? 'on' : ''}>
              <input type="radio" name="gender" value={g} checked={gender === g} onChange={() => setGender(g)} />
              {t[g]}
            </label>
          ))}
        </div>
      </fieldset>

      <div class="row2">
        <label class="field">
          <span>{t.dateOfBirth}</span>
          <input type="date" required value={date} min="1800-01-01" max="2399-12-31" onInput={(e) => setDate(e.currentTarget.value)} />
        </label>
        <label class="field">
          <span>{t.timeOfBirth}</span>
          <input type="time" step="1" required value={time} onInput={(e) => setTime(e.currentTarget.value)} />
          <small>{t.timeHint}</small>
        </label>
      </div>

      <div class="field place-field">
        <span>{t.placeOfBirth}</span>
        {placeName && manual ? <div class="place-chosen">{placeName}</div> : null}
        <input
          type="search"
          placeholder={t.searchPlace}
          value={query}
          onInput={(e) => setQuery(e.currentTarget.value)}
          autocomplete="off"
          aria-label={t.searchPlace}
        />
        {query.trim().length >= 2 && (
          <ul class="place-hits" role="listbox">
            {searching && hits.length === 0 ? <li class="muted">{t.loading}</li> : null}
            {!searching && hits.length === 0 ? <li class="muted">{t.noMatches}</li> : null}
            {hits.map((h) => (
              <li key={`${h.name}-${h.latitude}-${h.longitude}`}>
                <button type="button" onClick={() => pick(h)}>
                  <strong>{h.name}</strong>
                  <span class="muted">{[h.admin, h.country].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {!manual && (
          <button type="button" class="link" onClick={() => setManual(true)}>
            {t.enterManually}
          </button>
        )}
      </div>

      {manual && (
        <>
          <div class="row2">
            <label class="field">
              <span>{t.latitude}</span>
              <input inputMode="decimal" value={lat} onInput={(e) => setLat(e.currentTarget.value)} />
              <small>{t.latHint}</small>
            </label>
            <label class="field">
              <span>{t.longitude}</span>
              <input inputMode="decimal" value={lon} onInput={(e) => setLon(e.currentTarget.value)} />
              <small>{t.lonHint}</small>
            </label>
          </div>
          <fieldset class="field">
            <legend>{t.timeZone}</legend>
            <select value={zoneMode} onChange={(e) => setZoneMode(e.currentTarget.value as ZoneMode)}>
              <option value="city">{t.zoneCity}</option>
              <option value="lmt">{t.zoneLmt}</option>
              <option value="offset">{t.zoneCustom}</option>
            </select>
            {zoneMode === 'city' && (
              <>
                <input list="zone-list" value={zoneName} onInput={(e) => setZoneName(e.currentTarget.value)} aria-label={t.zoneName} />
                <datalist id="zone-list">
                  {zones.map((z) => (
                    <option key={z} value={z} />
                  ))}
                </datalist>
              </>
            )}
            {zoneMode === 'offset' && (
              <input inputMode="decimal" value={offsetHours} onInput={(e) => setOffsetHours(e.currentTarget.value)} aria-label={t.offsetMinutes} placeholder={t.offsetMinutes} />
            )}
          </fieldset>
        </>
      )}

      {error && <p class="error" role="alert">{error}</p>}
      <div class="actions">
        {onCancel && (
          <button type="button" class="btn" onClick={onCancel}>
            {t.back}
          </button>
        )}
        <button type="submit" class="btn btn-primary">
          {t.calculate}
        </button>
      </div>
    </form>
  );
}
