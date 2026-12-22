import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const edge = readFileSync(new URL('../supabase/functions/flight-search/index.ts', import.meta.url), 'utf8');
const edgeContext = vm.createContext({ Deno: { env: { get() {} }, serve() {} }, Date, URL, URLSearchParams });
vm.runInContext(stripTypeScriptTypes(edge), edgeContext);
const mapped = vm.runInContext('mapAeroFlight', edgeContext)({
  ident: 'KQA100', ident_iata: 'KQ100', fa_flight_id: 'flight-1',
  origin: { code_iata: 'NBO' }, destination: { code_iata: 'LHR' },
  scheduled_out: '2026-12-22T10:00:00Z', scheduled_off: '2026-12-22T10:15:00Z',
  estimated_out: '2026-12-22T10:30:00Z', departure_delay: 1800, arrival_delay: 600
});
assert.equal(mapped.flightNumber, 'KQ 100');
assert.equal(mapped.scheduledDeparture, '2026-12-22T10:00:00Z');
assert.equal(mapped.estimatedDeparture, '2026-12-22T10:30:00Z');
assert.equal(mapped.departureDelayMinutes, 30);
assert.equal(mapped.arrivalDelayMinutes, 10);
assert.equal(mapped.lastUpdatedAt, undefined);

const app = readFileSync(new URL('../src/social-app.js', import.meta.url), 'utf8');
const start = app.indexOf('  function flightUpdateSignature(');
const end = app.indexOf('  async function searchAirport(', start);
assert.ok(start >= 0 && end > start);
const old = { id: 'flight-1', providerFlightId: 'flight-1', flightNumber: 'KQ 100', status: 'Scheduled', departureDelayMinutes: 0 };
const updates = [];
const context = vm.createContext({
  Date, Map, JSON, Number, String,
  document: { hidden: false }, FLIGHT_REFRESH_MS: 300000, FLIGHT_TRACK_WINDOW_MS: 21600000,
  currentFlightDate: () => '2026-12-22',
  trackedFlightSearch: { number: 'KQ100', date: '2026-12-22', started: Date.now(), checked: 0, busy: false, flights: new Map([['flight-1', old]]) },
  searchProviderFlights: async () => ({ flights: [{ ...old, status: 'Delayed', departureDelayMinutes: 30 }] }),
  normalizeFlight: f => f, niceStatus: s => s, announce: item => updates.push(item), notify() {}, render() {},
  state: { flightSearchOpen: false }, CONFIG: {}
});
vm.runInContext(app.slice(start, end), context);
await vm.runInContext('refreshTrackedFlightSearch()', context);
assert.equal(updates.length, 1);
assert.match(updates[0].detail, /30 min/);
vm.runInContext('trackedFlightSearch.checked = 0', context);
await vm.runInContext('refreshTrackedFlightSearch()', context);
assert.equal(updates.length, 1);
vm.runInContext('trackedFlightSearch.started = 0', context);
await vm.runInContext('refreshTrackedFlightSearch()', context);
assert.equal(vm.runInContext('trackedFlightSearch', context), null);
console.log('Flight mapping and refresh tests passed.');
