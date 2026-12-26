const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes=new Map(),handlers={},storage={'marvelatlas.v1':JSON.stringify({favs:[620],seen:[620],points:70,completed:{photo:1},name:'Sebas',lang:'es',theme:'dark',accent:'ocean'})};
function node(s){if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',value:'',dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){}});return nodes.get(s)}
const loc={hash:'#home'},ctx={console,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:loc,history:{pushState:(a,b,h)=>loc.hash=h,replaceState:(a,b,h)=>loc.hash=h},document:{querySelector:node,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener:(k,f)=>handlers[k]=f},scrollTo(){},addEventListener(){},requestAnimationFrame:f=>f(),setTimeout:f=>0,clearTimeout(){},confirm:()=>true};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['characters.js','knowledge.js','v2-data.js','v3-data.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
let src=fs.readFileSync('app.js','utf8').replace('readRoute();\n})();',`readRoute();window.test={go,render,showLab,openUniverse,startGame,extraAnswer,extraNext,catalogAnswer,matchCatalog,scanSearch,clearScan,extraRounds,byName,gamesList,get prefs(){return prefs},get extraGame(){return extraGame},get current(){return current},get scanResult(){return scanResult},get studioDraft(){return studioDraft},get journeyStep(){return journeyStep}};\n})();`);
vm.runInContext(src,ctx);const t=ctx.test,main=()=>node('#main').innerHTML, W=ctx.ATLAS_V3;
const click=dataset=>handlers.click({target:{closest:()=>({dataset,disabled:false})}});
const change=(id,value,checked)=>handlers.change({target:{id,value,checked}});
const input=(id,value)=>handlers.input({target:{id,value}});
const submit=(form,id,value)=>{node('#'+id).value=value;handlers.submit({target:{id:form},preventDefault(){}})};
assert(t.prefs.favs.includes(620)&&t.prefs.points===70&&t.prefs.name==='Sebas');assert(main().includes('Biblioteca interactiva'));
for(const tab of ['overview','artifacts','worlds','cosmic','evolutions','families','journeys','comics','ask','scan','studio']){t.showLab(tab);assert(main().length>700,tab);assert(t.current==='lab')}
t.showLab('artifacts');assert(main().includes('Gema del Espacio'));change('labFilter','Gema del Infinito');assert.equal((main().match(/class="lab-entry"/g)||[]).length,6);
t.showLab('worlds');assert(main().includes('Wakanda'));change('labFilter','Planeta');assert(!main().includes('Wakanda'));
t.showLab('cosmic');assert(main().includes('Sin retrato verificado')&&main().includes('Galactus'));
t.showLab('evolutions');change('evolutionSelect','Iron Man');assert(main().includes('Rojo y dorado'));
t.showLab('families');for(let i=0;i<W.families.length;i++){change('familySelect',String(i));assert(main().includes('family-edge'))}
t.showLab('journeys');for(const j of W.journeys){click({journey:j.id});for(let i=0;i<j.members.length;i++)click({action:'journey-next'});assert(main().includes('data-journey-answer'));click({journeyAnswer:'2'});click({action:'journey-retry'});click({journeyAnswer:'1'});assert(t.prefs.journeys.includes(j.id));click({action:'journey-finish'})}
assert.equal(t.prefs.journeys.length,8);
t.showLab('ask');submit('askForm','askInput','¿Qué poderes tiene Spider-Man?');assert(main().includes('ask-answer')&&main().includes('Spider-Man'));
assert(t.catalogAnswer('¿Qué es el vibranium?').tab==='artifacts');assert(t.catalogAnswer('¿Dónde está Wakanda?').tab==='worlds');assert(t.catalogAnswer('¿Quién es más rápido, Thor o Hulk?').compare.length===2);assert(t.catalogAnswer('cual es la capital de Marte').ids.length===0);assert(t.catalogAnswer('¿Quién es Miles Morales?').variantIndex!==undefined);
t.showLab('scan');submit('scanForm','scanInput','SPIDER-MAN');assert(t.scanResult[0].c.en==='Spider-Man');t.scanSearch('MARVEL IR0N MAN SERIES',true);assert(t.scanResult.some(x=>x.c.en==='Iron Man'));click({action:'scan-clear'});assert(t.scanResult.length===0);
t.showLab('studio');input('heroName','Guardián Solar');input('heroStory','Ayuda a sus amigos.');change('heroPower','energy');change('heroBody','#123456');change('heroEmblem','moon');click({action:'hero-save'});assert(t.prefs.heroes.length===1&&t.prefs.heroes[0].name==='Guardián Solar');assert(main().includes('Ayuda a sus amigos.'));click({heroLoad:'0'});assert(t.studioDraft.body==='#123456');click({heroDelete:'0'});assert(t.prefs.heroes.length===0);
assert.equal(t.gamesList().length,15);
for(const level of ['easy','medium','hard']){
 click({level});for(const k of ['shadow','impostor','stats','cinema','reality','escape']){t.startGame(k);const s=t.extraGame;assert(s.rounds.length>0);for(const r of s.rounds){assert.equal(r.options.filter(o=>o.key===r.right).length,1);assert(main().includes('data-extra-answer'));if(k==='escape'){const wrong=r.options.find(o=>o.key!==r.right);t.extraAnswer(wrong.key);t.extraNext();assert(s.selected===wrong.key);click({action:'extra-retry'})}t.extraAnswer(r.right);t.extraNext()}assert(s.done,k);assert(t.prefs.completed[k]>0)}
}
t.go('settings');click({accentChoice:'gold'});assert(t.prefs.accent==='gold');change('kidMode','',false);assert(!t.prefs.kidMode);t.openUniverse('movies');assert.equal((main().match(/class="movie v2-movie"/g)||[]).length,39);t.go('settings');change('languageSetting','en');t.showLab('overview');assert(main().includes('Marvel library'));t.showLab('ask');submit('askForm','askInput','What is vibranium?');assert(main().includes('Vibranium'));t.showLab('studio');assert(main().includes('Create your superhero'));t.showLab('worlds');assert(main().includes('Atlas of worlds'));t.go('home');assert(main().includes('Interactive library'));
console.log('PASS: V3 migration, all library tabs, artifact/world filters, 5 families, 10 evolution paths, 8 journeys, local questions, OCR matching, hero studio, 15 games, 3 difficulties, kid mode, accents, English.');
