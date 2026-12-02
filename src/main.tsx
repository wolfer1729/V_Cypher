import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import wasmUrl from '@swisseph/browser/dist/swisseph.wasm?url';
import { initEphemeris } from './engine/ephemeris';
import { App } from './app';
import './styles.css';

function Root() {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    initEphemeris(wasmUrl)
      .then(() => setState('ready'))
      .catch((e) => {
        console.error(e);
        setState('failed');
      });
  }, []);
  return <App ready={state === 'ready'} failed={state === 'failed'} />;
}

render(<Root />, document.getElementById('app')!);
