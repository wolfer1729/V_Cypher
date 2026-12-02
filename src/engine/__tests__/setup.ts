// Node cannot fetch a file:// URL for the WebAssembly module, so hand it over as a data: URL.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { initEphemeris } from '../ephemeris';

const require = createRequire(import.meta.url);
const wasmPath = require.resolve('@swisseph/browser/dist/swisseph.wasm');
const wasm = readFileSync(wasmPath).toString('base64');

const log = console.log;
console.log = () => {}; // silence the library's init banner
await initEphemeris(`data:application/wasm;base64,${wasm}`);
console.log = log;
