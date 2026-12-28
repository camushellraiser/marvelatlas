const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync('register-sw.js','utf8');
async function test({latest='3.2',visible=true,offline=false,prior=null}={}) {
 const handlers={}, data=new Map(), document={visibilityState:visible?'visible':'hidden',querySelector:()=>({content:'3.2'}),addEventListener:(k,v)=>handlers[k]=v};
 if(prior)data.set('marvelatlas.update.attempt',JSON.stringify(prior));
 let reloads=0,fetches=0;
 const navigator={onLine:!offline,serviceWorker:{register:async()=>({update:async()=>{}}),addEventListener:(k,v)=>handlers[k]=v}};
 const ctx={document,window:{isSecureContext:true,addEventListener:(k,v)=>handlers[k]=v,setInterval:()=>0},navigator,location:{href:'https://example.org/marvelatlas/',reload:()=>reloads++},URL,AbortController,setTimeout,clearTimeout,sessionStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},fetch:async(url,options)=>{fetches++;assert.equal(options.cache,'no-store');assert.ok(url.searchParams.has('_'));return {ok:true,json:async()=>({version:latest})}}};
 vm.runInNewContext(source,ctx);await new Promise(setImmediate);
 return {get reloads(){return reloads},get fetches(){return fetches},async resume(){document.visibilityState='visible';handlers.visibilitychange();await new Promise(setImmediate);},async reconnect(){navigator.onLine=true;handlers.online();await new Promise(setImmediate)}};
}
(async()=>{
 assert.equal((await test()).reloads,0);
 assert.equal((await test({latest:'3.1'})).reloads,0);
 assert.equal((await test({latest:'3.10'})).reloads,1);
 const a=await test({latest:'3.3',visible:false});assert.equal(a.fetches,0);await a.resume();assert.equal(a.reloads,1);await a.resume();assert.equal(a.reloads,1);
 const b=await test({latest:'3.3',offline:true});assert.equal(b.fetches,0);await b.reconnect();assert.equal(b.reloads,1);
 assert.equal((await test({latest:'3.3',prior:{version:'3.3',time:Date.now()}})).reloads,0);
 console.log('PASS: automatic update on open/resume/reconnect, offline, no downgrade or reload loop.');
})().catch(error=>{console.error(error);process.exitCode=1});
