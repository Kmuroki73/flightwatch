import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../src/social-app.js',import.meta.url),'utf8');
const section=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j)};
const calls=[],rows=[];
const state={user:{id:'user-1'},watches:[]};
const context=vm.createContext({state,READY:true,Date,console,encodeURIComponent,
  render(){},notify(){},loginModal(){},fn:async(name,body)=>{
    calls.push([name,body.operation]);
    if(body.operation==='list')return {rows};
    if(body.operation==='add'){
      let row=rows.find(r=>r.provider_flight_id===body.flight.providerFlightId);
      if(!row){row={id:'watch-1',provider_flight_id:body.flight.providerFlightId,flight_number:body.flight.flightNumber,origin_code:'NBO',destination_code:'LHR',status:'Scheduled'};rows.push(row)}
      return {row};
    }
    throw Error('Unexpected operation');
  }});
vm.runInContext(section('  function watchFlightFromRow','  function disrupted')+
  section('  async function addWatch','  async function loadHostHomes')+
  '\nglobalThis.testApi={addWatch,loadWatches};',context);
const flight={id:'provider-1',providerFlightId:'provider-1',flightNumber:'KQ100',origin:{code:'NBO'},destination:{code:'LHR'},dataMode:'live'};
await context.testApi.addWatch(flight);
assert.equal(state.watches.length,1);
assert.equal(state.watches[0]._watchId,'watch-1');
await context.testApi.addWatch(flight);
assert.equal(state.watches.length,1,'Saving again should not duplicate a watch');
await assert.rejects(()=>context.testApi.addWatch({...flight,dataMode:'sample'}),/live flight/);
assert.ok(calls.every(([name])=>name==='watch-flight'));
console.log('Flight watch data tests passed.');


