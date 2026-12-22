import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {parseStayCommand,stayCommandReply} from '../supabase/functions/whatsapp-webhook/stay-commands.ts';

assert.deepEqual(parseStayCommand('  stays Diani '),{kind:'search',query:'Diani'});
assert.deepEqual(parseStayCommand('MY   STAYS'),{kind:'stays',query:''});
assert.deepEqual(parseStayCommand('my flights'),{kind:'flights',query:''});
assert.deepEqual(parseStayCommand('track kq-100'),{kind:'track',query:'KQ100'});
assert.equal(parseStayCommand('STOP'),null);
assert.equal(parseStayCommand('KQ100'),null);
assert.equal(parseStayCommand('TRACK invalid'),null);
assert.match((await stayCommandReply(parseStayCommand('TRACK KQ100'),'',{})).reply,/flight=KQ100/);

function fakeDb(linked){
  return {from(table){
    const filters=[];
    const q={
      select(){return q},eq(k,v){filters.push([k,v]);return q},ilike(){return q},order(){return q},limit(){return q},
      maybeSingle(){return Promise.resolve({data:linked?{user_id:'user-1'}:null,error:null})},
      then(resolve){let data=table==='songa_homes'?[{id:'1',slug:'diani-villa',title:'Diani Villa',city:'Diani',currency:'KES',nightly_rate:5000,rental_period:'night'}]:
      table==='songa_home_enquiries'?[{property_id:'1',status:'qualified',message:'SONGA_BOOKING_V1\n{"checkIn":"2027-01-01","checkOut":"2027-01-03"}'}]:
      [{flights:{ident:'KQ100',status:'Delayed',last_checked_at:'2026-12-22'}}];
      if(table!=='songa_homes')assert.ok(filters.some(([k,v])=>k==='user_id'&&v==='user-1'));
      return Promise.resolve({data,error:null}).then(resolve);}
    };return q;
  }};
}
assert.match((await stayCommandReply(parseStayCommand('STAYS Diani'),'+254',fakeDb(true))).reply,/diani-villa/);
assert.match((await stayCommandReply(parseStayCommand('MY STAYS'),'+254',fakeDb(true))).reply,/Request accepted/);
assert.match((await stayCommandReply(parseStayCommand('MY FLIGHTS'),'+254',fakeDb(true))).reply,/last stored status/);
assert.match((await stayCommandReply(parseStayCommand('MY STAYS'),'+254',fakeDb(false))).reply,/Link this number/);

const source=await readFile(new URL('../src/social-app.js',import.meta.url),'utf8');
new vm.Script(source);
const start=source.indexOf('  const BOOKING_SOURCE='),end=source.indexOf('  function homeDetail(){',start);
assert.ok(start>=0&&end>start);
const context=vm.createContext({});
vm.runInContext(source.slice(start,end)+';globalThis.test={bookingNights,bookingFromEnquiry,bookingMoney,bookingStatus};',context);
assert.equal(context.test.bookingNights('2027-01-01','2027-01-04'),3);
assert.ok(Number.isNaN(context.test.bookingNights('2027-02-30','2027-03-05')));
assert.equal(context.test.bookingNights('2027-01-04','2027-01-01'),-3);
assert.equal(context.test.bookingFromEnquiry({enquiry_source:'other',message:'x'}),null);
assert.equal(context.test.bookingFromEnquiry({enquiry_source:'songa-booking-request',message:'SONGA_BOOKING_V1\n{"checkIn":"2027-01-01","checkOut":"2027-01-02"}'}).checkIn,'2027-01-01');
assert.equal(context.test.bookingStatus({status:'qualified'}),'Request accepted');
console.log('Stay requests and WhatsApp command tests passed.');
