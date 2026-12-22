import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../src/social-app.js',import.meta.url),'utf8');
const app={innerHTML:'',setAttribute(){},removeAttribute(){}};
const main={innerHTML:''};
const element=()=>({style:{},appendChild(){},setAttribute(){},addEventListener(){}});
const document={querySelector:q=>q==='#app'?app:q==='#sg-main'?main:null,querySelectorAll:()=>[],addEventListener(){},createElement:element,body:element(),documentElement:{scrollHeight:0}};
const storage={getItem:()=>null,setItem(){},removeItem(){}};
const location=new URL('https://songa.co.ke/');
const window={SONGA_CONFIG:{},scrollX:0,scrollY:0,innerHeight:900,scrollTo(){},addEventListener(){}};
const context=vm.createContext({window,document,location,localStorage:storage,sessionStorage:storage,URL,URLSearchParams,console:{error(){},warn(){},info(){}},setInterval(){},setTimeout(){},navigator:{}});
const instrumented=source.replace(/\n  init\(\);\n\}\)\(\);/, '\n  globalThis.testApi={state,pageFromPath,applyHomesFeedRoute,pageContent,render,shell,fail:()=>{shell=()=>{throw Error("navigation")};currentBody=()=>{throw Error("page")};activateVideos=()=>{throw Error("media")}}};\n})();');
assert.notEqual(instrumented,source,'Test harness must replace startup');
vm.runInContext(instrumented,context);
const t=context.testApi;
for(const path of ['/about','/services','/connect','/privacy','/terms','/carpool','/cargo','/disruptions','/ai']){
  assert.equal(t.pageFromPath(path),'info');
  t.state.page='info';t.state.route=path;
  assert.match(t.pageContent(),/<h1>/);
}
assert.equal(t.pageFromPath('/social'),'live');
for(const path of ['/homes/','/homes/listings/','/homes/nairobi/'])assert.equal(t.pageFromPath(path),path==='/homes/'?'staysbnb':'homes');
assert.equal(t.pageFromPath('/about/'),'info');
assert.equal(t.pageFromPath('/homes/nashipai-mara-river-view-villa/'),'staysbnb-detail');
t.applyHomesFeedRoute('/homes','?q=Nairobi');
assert.equal(t.state.homeQuery,'Nairobi');
t.applyHomesFeedRoute('/homes','?location=Diani');
assert.equal(t.state.homeQuery,'Diani');
t.state.page='staysbnb';t.state.route='/homes';
assert.match(t.pageContent(),/Find your next stay/);
assert.ok(!t.shell().includes('undefinedMy flights'));
t.fail();t.render();
assert.match(app.innerHTML,/Main navigation/);
assert.match(main.innerHTML,/This page could not finish loading/);
console.log('Songa rendering and navigation tests passed.');
