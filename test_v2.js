const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes=new Map(), handlers={};
function node(s){if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){}});return nodes.get(s)}
const storage={};const loc={hash:'#home'};
const ctx={console,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:loc,history:{pushState:(a,b,h)=>loc.hash=h,replaceState:(a,b,h)=>loc.hash=h},document:{querySelector:node,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener:(k,f)=>handlers[k]=f},scrollTo(){},addEventListener(){},requestAnimationFrame:f=>f(),setTimeout:f=>0,clearTimeout(){},confirm:()=>true};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['characters.js','knowledge.js','v2-data.js','v3-data.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
let src=fs.readFileSync('app.js','utf8');src=src.replace('readRoute();\n})();',`readRoute();window.test={go,render,openUniverse,startGame,answer,nextQuestion,flip,rankIndex,byName,get prefs(){return prefs},get quiz(){return quiz},get puzzle(){return puzzle},get squad(){return squad},get mem(){return mem},get current(){return current}};\n})();`);
vm.runInContext(src,ctx);const t=ctx.test,main=()=>node('#main').innerHTML;
const C=ctx.CHARACTERS,A=ctx.ATLAS,V=ctx.ATLAS_V2;
assert.equal(C.length,254);assert.equal(new Set(C.map(c=>c.id)).size,C.length);for(const c of C){assert(A.groups[c.group]&&A.powers[c.power]&&A.roles[c.role]);assert(c.image.includes('/api/images/lg/'))}
const click=dataset=>handlers.click({target:{closest:()=>({dataset,disabled:false})}});
const change=(id,value)=>handlers.change({target:{id,value}});
for(const route of ['home','explore','universe','compare','album','games','settings','academy']){t.go(route);assert(main().length>500,route)}
t.go('detail',C[0].id);assert(main().includes('Escuchar historia'));click({fav:String(C[0].id)});assert(t.prefs.favs.includes(C[0].id));click({detailMode:'mcu'});assert(main().includes('Versión cinematográfica'));click({detailMode:'comics'});assert(main().includes('Nivel de habilidades'));
for(const tab of [...Object.keys(A.sections),'variants','relations','anatomy','gear','powers','movies']){t.openUniverse(tab);assert(main().length>1000,tab)}
t.openUniverse('variants');for(let i=0;i<V.variantGroups.length;i++){change('variantSelect',String(i));assert(main().includes(V.variantGroups[i].title[0]))}
t.openUniverse('relations','Thor');assert(main().includes('Loki'));click({relFocus:'Loki'});assert(main().includes('Loki'));click({relFilter:'family'});assert(main().includes('Thor'));
t.openUniverse('anatomy','Iron Man');click({part:'1'});assert(main().includes('Reactor ARC'));
t.openUniverse('gear','Iron Man');assert(main().includes('Mark III'));t.openUniverse('powers','physical');click({action:'explore-power'});assert(t.current==='explore');
t.openUniverse('movies');assert.equal((main().match(/class="movie v2-movie"/g)||[]).length,38);click({movieOrder:'story'});assert.equal((main().match(/class="movie v2-movie"/g)||[]).length,38);change('phaseSelect','6');assert.equal((main().match(/class="movie v2-movie"/g)||[]).length,3);
for(const type of ['photo','power','team','role','artifact','clues']){t.startGame(type);const q=t.quiz;for(let i=0;i<q.questions.length;i++){assert(q.options.includes(q.correct));assert(main().includes('data-answer'));if(type==='clues'){click({action:'more-clue'});assert(q.hint===2)}t.answer(q.correct);t.nextQuestion()}assert(q.done);assert(t.prefs.completed[type]===1,type)}
for(const level of ['easy','medium','hard']){
 click({level});t.startGame('squad');const s=t.squad;for(const id of s.correct)click({squad:String(id)});click({action:'check-squad'});assert(s.result===true);
 t.startGame('puzzle');const p=t.puzzle;for(let i=0;i<p.tiles.length;i++){if(p.tiles[i]!==i){const j=p.tiles.indexOf(i);click({puzzle:String(i)});click({puzzle:String(j)})}}assert(p.done&&p.tiles.every((v,i)=>i===v));assert(t.prefs.completed.puzzle>=1);
 t.startGame('memory');const m=t.mem;for(let i=0;i<m.cards.length;i++){if(!m.matched.includes(i)){let j=m.cards.findIndex((c,k)=>k!==i&&c.id===m.cards[i].id);t.flip(i);t.flip(j)}}assert(m.done);
}
t.go('academy');assert(main().includes('Logrado'));t.go('settings');change('languageSetting','en');assert(main().includes('Settings'));t.go('home');assert(main().includes('Character of the day'));t.go('album');assert(main().includes('Collections by universe'));t.go('settings');click({action:'reset'});assert(t.prefs.points===0&&t.prefs.seen.length===0&&Object.keys(t.prefs.completed).length===0);
console.log('PASS: 254 data records, all routes, 10 universe tabs, MCU filters, 9 games, 3 difficulty levels, missions, English, and reset.');
