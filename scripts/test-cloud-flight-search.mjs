import assert from 'node:assert/strict';
import {onRequest} from '../functions/api/flights/search.js';
const request=body=>new Request('https://songa.co.ke/api/flights/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
const env={AEROAPI_API_KEY:'test-fixture',AEROAPI_COMMERCIAL_USE_CONFIRMED:'true'};
let calls=[];
const originalFetch=globalThis.fetch;
try{
  globalThis.fetch=async url=>{
    calls.push(String(url));
    const flight={ident_iata:'KQ100',fa_flight_id:'fixture',origin:{code_iata:'NBO'},destination:{code_iata:'LHR'},scheduled_out:'2026-12-22T10:00:00Z',departure_delay:1800,status:'Delayed'};
    return Response.json(String(url).includes('/airports/')?{scheduled_departures:[flight]}:{flights:[flight]});
  };
  assert.equal((await onRequest({request:request({flightNumber:'KQ100'}),env:{}})).status,503);
  assert.equal((await onRequest({request:request({flightNumber:'KQ100'}),env:{AEROAPI_API_KEY:'fixture'}})).status,503);
  assert.equal(calls.length,0);
  assert.equal((await onRequest({request:request({flightNumber:'bad!' }),env})).status,400);
  let response=await onRequest({request:request({flightNumber:'KQ100',travelDate:'2026-12-22'}),env});
  assert.equal(response.status,200);
  let data=await response.json();assert.equal(data.flights[0].departureDelayMinutes,30);assert.equal(data.flights[0].origin.code,'NBO');
  response=await onRequest({request:request({airport:'NBO',direction:'departures'}),env});
  assert.equal((await response.json()).flights.length,1);
  assert.ok(calls.some(x=>x.includes('/airports/NBO/flights/scheduled_departures')));
  globalThis.fetch=async()=>new Response('',{status:429});
  assert.equal((await onRequest({request:request({flightNumber:'KQ100'}),env})).status,429);
}finally{globalThis.fetch=originalFetch;}
console.log('Cloudflare flight search tests passed.');
