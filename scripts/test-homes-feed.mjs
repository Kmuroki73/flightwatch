import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../src/social-app.js',import.meta.url),'utf8');
const start=app.indexOf('// Public property discovery.');
const end=app.indexOf('  function homesDirectoryPage(',start);
assert.ok(start>=0&&end>start,'Homes feed functions are present');
const state={homeQuery:'',homes:[
  {id:'1',title:'Kilimani bedsitter',city:'Nairobi',neighborhood:'Kilimani',country:'Kenya',bedrooms:0,latitude:-1.29,longitude:36.78,images:[]},
  {id:'2',title:'London flat',city:'London',country:'United Kingdom',bedrooms:1}
],staybnbProperties:[
  {slug:'guide',listing_kind:'destination_guide',title:'Kenya guide'},
  {slug:'lantern',listing_kind:'external_property',title:'Lantern Serviced Apartments',destination:'Nairobi',source_url:'https://lantern.co.ke/our-apartments/'}
]};
const context=vm.createContext({state,URL,URLSearchParams,
  esc:v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),
  safeUrl:v=>{try{return new URL(v).href}catch{return '#'}},
  money:v=>String(v)
});
vm.runInContext(app.slice(start,end)+'\n globalThis.feed={homeFeedRows,homeFeedTypes,homeFeedDistance,homesFeedPage,homesFeed};',context);
const {feed}=context;
let rows=feed.homeFeedRows();
assert.ok(rows.some(r=>r.key==='host-1'&&r.types.includes('studio')));
assert.ok(!rows.some(r=>r.key==='host-2'||r.key==='stay-guide'));
assert.equal(rows.filter(r=>r.title==='Lantern Serviced Apartments').length,1,'Directory and database entries deduplicate');
assert.ok(rows.find(r=>r.key==='stay-lantern').types.includes('one'));
assert.ok(feed.homeFeedDistance(-1.29,36.78,{latitude:-1.29,longitude:36.78})<0.001);
state.homeQuery='Kilimani';
assert.ok(feed.homesFeedPage().includes('Kilimani bedsitter'));
assert.ok(!feed.homesFeedPage().includes('London flat'));
feed.homesFeed.type='one';
assert.ok(!feed.homesFeedPage().includes('Kilimani bedsitter'));
state.homeQuery='';feed.homesFeed.type='all';
feed.homesFeed.nearby=true;feed.homesFeed.position={latitude:-1.29,longitude:36.78};
assert.ok(feed.homeFeedRows().find(r=>r.key==='host-1').distance<0.001);
assert.ok(feed.homeFeedRows().find(r=>r.key==='stay-lantern').approximate);
assert.ok(feed.homesFeedPage().includes('Nearest first'));
console.log('SongaHomes feed tests passed.');
