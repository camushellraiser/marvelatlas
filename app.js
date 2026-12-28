(() => {
'use strict';
const C=window.CHARACTERS||[], A=window.ATLAS, $=s=>document.querySelector(s), STORE='marvelatlas.v1';
let prefs={lang:'es',theme:'dark',accent:'ruby',name:'',favs:[],seen:[],points:0,wins:0,completed:{},daily:[]};
try{const old=JSON.parse(localStorage.getItem(STORE)||'{}');prefs={...prefs,...old};if(!Array.isArray(prefs.favs))prefs.favs=[];if(!Array.isArray(prefs.seen))prefs.seen=[]}catch(e){}
if(!prefs.completed||typeof prefs.completed!=='object'||Array.isArray(prefs.completed))prefs.completed={};if(!Array.isArray(prefs.daily))prefs.daily=[];
const byId=new Map(C.map(x=>[x.id,x])), byName=n=>C.find(x=>x.en===n);
const roleOverrides={'Deadpool':'neutral','Venom':'neutral','Loki':'neutral','Magneto':'neutral','Galactus':'neutral','Black Cat':'neutral','Nebula':'neutral','Emma Frost':'neutral','Mystique':'neutral','Doctor Doom':'bad','Thanos':'bad','Scarlet Witch':'neutral','Shadow King':'bad','Fin Fang Foom':'bad','Ymir':'bad','Siryn':'good','Mach-IV':'good','Frenzy':'neutral','Feral':'neutral','Ares':'neutral','Beyonder':'neutral','Namor':'neutral','Anti-Venom':'neutral','Ego':'neutral','Destroyer':'neutral','Sentry':'neutral','Mimic':'neutral','Phoenix':'neutral','Hydro-Man':'bad'};
const role=c=>roleOverrides[c.en]||c.role;
const L=(es,en)=>prefs.lang==='en'?en:es, label=a=>a?.[prefs.lang==='en'?1:0]||'', name=c=>prefs.lang==='en'?(c.displayEn||c.en):c.es, group=c=>label(A.groups[c.group]), pow=c=>label(A.powers[c.power]);
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(prefs))}catch(e){}};
const getFav=c=>prefs.favs.includes(c.id), getSeen=c=>prefs.seen.includes(c.id);
const el=$('#main');let current='home',detailId=null,detailBack='explore',scrollMemory=0,filters={q:'',group:'',power:'',role:'',sort:'featured',limit:24},universeTab='teams',albumMode='favs',compareIds=[C[1]?.id,C.find(x=>x.en==='Doctor Doom')?.id],difficulty='easy',quiz=null,mem=null,gameSerial=0,toastId=null;
const shuffle=arr=>{let a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const portrait=(c,extra='')=>c?'<div class="portrait '+extra+'"><img '+(extra.includes('eager')?'fetchpriority="high"':'loading="lazy"')+' src="'+escape(c.image)+'" alt="'+escape(extra.includes('shadow-portrait')||extra.includes('silhouette')?L('Personaje misterioso','Mystery character'):name(c))+'" width="480" height="640"><span class="missing" aria-hidden="true">'+escape(name(c).slice(0,2).toUpperCase())+'</span></div>':'<div class="portrait failed"><span class="missing" style="display:block">MA</span></div>';
const button=(txt,action,cls='secondary',extra='')=>'<button class="btn '+cls+'" data-action="'+action+'" '+extra+'>'+txt+'</button>';
const navBtn=(txt,route,cls='secondary')=>'<button class="btn '+cls+'" data-nav="'+route+'">'+txt+'</button>';
const section=(title,sub='')=>'<div class="page-title"><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
const roleTag=c=>'<span class="role '+role(c)+'">'+escape(label(A.roles[role(c)]))+'</span>';
const navs=()=>[['home','⌂',L('Inicio','Home')],['explore','▤',L('Personajes','Characters')],['universe','◈',L('Universo','Universe')],['games','✦',L('Juegos','Games')],['compare','⇄',L('Comparar','Compare')],['academy','✧',L('Academia','Academy')],['album','♡',L('Álbum','Album')]];
function renderNav(){
 $('#desktopNav').innerHTML=navs().map(([r,i,t])=>'<button class="navbtn '+(current===r||current==='detail'&&r==='explore'||current==='lab'&&r==='universe'?'active':'')+'" data-nav="'+r+'">'+escape(t)+'</button>').join('');
 $('#bottomNav').innerHTML=navs().filter(([r])=>r!=='compare'&&r!=='academy').map(([r,i,t])=>'<button class="navbtn '+(current===r||current==='detail'&&r==='explore'||current==='lab'&&r==='universe'?'active':'')+'" data-nav="'+r+'"><span aria-hidden="true" class="navicon">'+i+'</span><span>'+escape(t)+'</span></button>').join('');
 $('#profileName').textContent=prefs.name||L('Explorador','Explorer');
 $('#profileButton').title=L('Configuración de ','Settings for ')+(prefs.name||L('Explorador','Explorer'));
 $('#profileButton').setAttribute('aria-label',L('Configuración','Settings'));
 document.documentElement.lang=prefs.lang; $('#desktopNav').setAttribute('aria-label',L('Menú principal','Main menu')); $('#bottomNav').setAttribute('aria-label',L('Navegación','Navigation')); $('.skip').textContent=L('Saltar al contenido','Skip to content');
 document.documentElement.dataset.theme=prefs.theme==='light'?'light':'dark';
 document.documentElement.dataset.accent=prefs.accent;
 document.querySelector('meta[name="theme-color"]').content=prefs.theme==='light'?'#f4f4f9':'#141623';
}
function go(route,id=null,{replace=false,restore=false}={}){
 if(current==='lab'&&route!=='lab'&&labTab==='scan')clearScan();if(current==='detail'&&route!=='detail')detailId=null;
 if(route==='detail'&&current!=='detail'){detailBack=current==='detail'?'explore':current;scrollMemory=window.scrollY;}
 if('speechSynthesis' in window)try{speechSynthesis.cancel()}catch(e){};current=route;detailId=id;if(route==='detail')detailMode='comics';if(route!=='games'){gameSerial++;quiz=null;mem=null;puzzle=null;squad=null;extraGame=null}
 const hash=route==='detail'?'#character/'+id:'#'+route;
 if(location.hash!==hash){history[replace?'replaceState':'pushState'](null,'',hash)}
 render();if(restore) requestAnimationFrame(()=>window.scrollTo({top:scrollMemory,behavior:'instant'}));else window.scrollTo({top:0,behavior:'instant'});
}
function readRoute(){const hash=location.hash.slice(1);if(current==='lab'&&hash!=='lab'&&labTab==='scan')clearScan();const m=hash.match(/^character\/(\d+)$/);if(m&&byId.has(Number(m[1]))){current='detail';detailId=Number(m[1])}else{current=['home','explore','universe','games','compare','album','settings','academy','lab'].includes(hash)?hash:'home';detailId=null}if(current!=='games'){gameSerial++;quiz=null;mem=null;puzzle=null;squad=null;extraGame=null}detailMode='comics';render();window.scrollTo(0,0)}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>e.classList.remove('show'),1900)}
function mark(c){if(!getSeen(c))prefs.seen.push(c.id);if(c.id===daily().id&&!prefs.daily.includes(dayKey()))prefs.daily.push(dayKey());save()}
function fav(c){if(!c)return;if(getFav(c)){prefs.favs=prefs.favs.filter(i=>i!==c.id);toast(L('Eliminado de tu álbum','Removed from your album'))}else{prefs.favs.push(c.id);toast(L('Guardado en tu álbum','Added to your album'))}save();document.querySelectorAll('[data-fav="'+c.id+'"]').forEach(b=>{b.classList.toggle('on',getFav(c));b.setAttribute('aria-pressed',String(getFav(c)));if(b.classList.contains('favorite-btn'))b.innerHTML=(getFav(c)?'♥ ':'♡ ')+(getFav(c)?L('En mi álbum','In my album'):L('Guardar en mi álbum','Add to my album'));else b.textContent=getFav(c)?'♥':'♡'});if(current==='album')render()}
function card(c){const n=C.filter(x=>x.group===c.group).length,rarity=n<=8?L('Colección pequeña','Small collection'):n<=15?L('Colección especial','Special collection'):L('Colección amplia','Large collection');return '<article class="charcard"><button class="fav '+(getFav(c)?'on':'')+'" data-fav="'+c.id+'" aria-label="'+escape(L('Guardar personaje','Save character')+' '+name(c))+'" aria-pressed="'+getFav(c)+'">'+(getFav(c)?'♥':'♡')+'</button><button class="card-open" data-id="'+c.id+'">'+portrait(c)+'<div class="card-body"><h3>'+escape(name(c))+'</h3><p>'+escape(group(c))+'</p>'+roleTag(c)+(current==='album'?'<small class="rarity-label">'+rarity+'</small>':'')+'</div></button></article>'}
function heroPic(n){const c=byName(n);return c?'<button class="hero-pic" data-id="'+c.id+'"><img src="'+escape(c.image)+'" alt="'+escape(name(c))+'" width="480" height="640"><span>'+escape(name(c))+'</span></button>':''}
function homeBase(){
 const hello=prefs.name?L('¡Hola, ','Hello, ')+escape(prefs.name)+'!':L('Explora sin límites','Explore without limits');
 const favorites=[ 'Spider-Man','Iron Man','Captain America','Thor','Hulk','Doctor Doom','Black Panther','Scarlet Witch','Wolverine','Thanos','Rocket Raccoon','Groot' ].map(byName).filter(Boolean);
 return '<section class="hero"><div class="hero-copy"><span class="eyebrow">'+hello+'</span><h1>'+L('Un universo de <em>héroes.</em>','A universe of <em>heroes.</em>')+'</h1><p>'+L('Descubre los poderes, mundos y conexiones de tus personajes favoritos. Tu aventura Marvel comienza aquí.','Discover the powers, worlds and connections of your favorite characters. Your Marvel adventure begins here.')+'</p><div class="hero-actions">'+navBtn(L('Explorar personajes ›','Explore characters ›'),'explore','primary')+navBtn(L('Jugar ahora','Play now'),'games')+'</div></div><div class="hero-art">'+heroPic('Spider-Man')+heroPic('Doctor Doom')+'</div></section>'+
 '<div class="quick"><button class="quick-tile" data-nav="explore"><strong class="accent">'+C.length+'</strong><span>'+L('Personajes','Characters')+'</span></button><button class="quick-tile" data-nav="album"><strong>'+prefs.seen.length+'</strong><span>'+L('Descubiertos','Discovered')+'</span></button><button class="quick-tile" data-nav="games"><strong>'+prefs.points+'</strong><span>'+L('Puntos de juego','Game points')+'</span></button></div>'+
 '<div class="section-head"><div><h2>'+L('Personajes esenciales','Essential characters')+'</h2><p>'+L('Empieza por los más conocidos.','Start with the best-known heroes and villains.')+'</p></div>'+navBtn(L('Ver todos','View all'),'explore','small secondary')+'</div><div class="cardgrid homegrid">'+favorites.map(card).join('')+'</div>'+
 '<div class="section-head"><h2>'+L('Más por descubrir','More to discover')+'</h2></div><div class="feature-row">'+[
 ['◈',L('Universo','Universe'),L('Equipos, lugares y artefactos.','Teams, places and artifacts.'),'universe'],['⇄',L('Comparar','Compare'),L('Compara sus habilidades.','Compare their abilities.'),'compare'],['✦',L('Juegos','Games'),L('Practica lo que sabes.','Practice what you know.'),'games'],['♡',L('Mi álbum','My album'),L('Colecciona tus favoritos.','Collect your favorites.'),'album']].map(x=>'<button class="feature" data-nav="'+x[3]+'"><span class="feature-icon">'+x[0]+'</span><h3>'+x[1]+'</h3><p>'+x[2]+'</p></button>').join('')+'</div>';
}
const options=(obj,sel,empty)=>'<option value="">'+escape(empty)+'</option>'+Object.entries(obj).sort((a,b)=>label(a[1]).localeCompare(label(b[1]),prefs.lang)).map(([k,v])=>'<option value="'+k+'" '+(sel===k?'selected':'')+'>'+escape(label(v))+'</option>').join('');
function explore(){
 return section(L('Atlas de personajes','Character atlas'),L('Descubre sus identidades, habilidades y conexiones.','Discover their identities, abilities and connections.'))+
 '<div class="filters"><div class="search-wrap"><input id="search" class="field" type="search" value="'+escape(filters.q)+'" placeholder="'+escape(L('Buscar personajes o nombres…','Search characters or names…'))+'" aria-label="'+L('Buscar personajes','Search characters')+'"></div><select id="groupFilter" aria-label="'+L('Universo','Universe')+'" class="field">'+options(A.groups,filters.group,L('Todos los universos','All universes'))+'</select><select id="powerFilter" aria-label="'+L('Poder','Power')+'" class="field">'+options(A.powers,filters.power,L('Todos los poderes','All powers'))+'</select><select id="sortFilter" class="field" aria-label="'+L('Orden','Sort')+'"><option value="featured" '+(filters.sort==='featured'?'selected':'')+'>'+L('Destacados','Featured')+'</option><option value="az" '+(filters.sort==='az'?'selected':'')+'>A–Z</option><option value="za" '+(filters.sort==='za'?'selected':'')+'>Z–A</option></select></div><div class="filter-row"><div class="chips" id="roleChips">'+[['',L('Todos','All')],['good',L('Héroes','Heroes')],['bad',L('Villanos','Villains')],['neutral',L('Neutrales','Neutral')]].map(([k,v])=>'<button class="chip '+(filters.role===k?'active':'')+'" data-role-filter="'+k+'">'+v+'</button>').join('')+'</div><span id="resultCount"></span></div><div id="results"></div>';
}
function filtered(){let q=norm(filters.q.trim());let arr=C.filter(c=>(!q||norm([c.en,c.displayEn,c.es,c.real,group(c),pow(c),c.desc.es,c.desc.en].join(' ')).includes(q))&&(!filters.group||c.group===filters.group)&&(!filters.power||c.power===filters.power)&&(!filters.role||role(c)===filters.role));if(filters.sort!=='featured')arr.sort((a,b)=>name(a).localeCompare(name(b),prefs.lang)*(filters.sort==='az'?1:-1));return arr}
function updateResults(){let arr=filtered(), shown=arr.slice(0,filters.limit);$('#resultCount').textContent=arr.length+' '+(arr.length===1?L('personaje','character'):L('personajes','characters'));$('#results').innerHTML=arr.length?'<div class="cardgrid">'+shown.map(card).join('')+'</div>'+(arr.length>shown.length?'<div class="loadmore">'+button(L('Mostrar más','Show more'),'more','secondary')+'</div>':''):'<div class="empty">'+L('No encontré personajes. Prueba otra búsqueda.','No characters found. Try another search.')+'</div>';bindImages()}
function statBars(c){return '<div class="stat-list">'+Object.entries(A.stats).map(([key,v])=>{const s=c.stats[key];return '<div class="stat-row"><span>'+escape(label(v))+'</span><div class="track"><div class="bar" style="width:'+(s??0)+'%"></div></div><b>'+(s??'—')+'</b></div>'}).join('')+'</div><p class="stat-note">'+L('Escala comunitaria (0–100), orientativa y no oficial. No define quién ganaría.','Community scale (0–100), illustrative and unofficial. It does not decide who would win.')+'</p>'}
function detailBase(){
 const c=byId.get(detailId);if(!c)return '<div class="empty">'+L('Personaje no disponible.','Character unavailable.')+'</div>';mark(c);
 const related=C.filter(x=>x.id!==c.id&&x.group===c.group).slice(0,6);
 const facts=[[L('Identidad','Identity'),c.real],[L('Universo temático','Thematic universe'),group(c)],[L('Habilidad principal','Main ability'),pow(c)],[L('Primera aparición (cómics)','First appearance (comics)'),c.first],[L('Estatura','Height'),c.height],[L('Peso','Weight'),c.weight]].filter(x=>x[1]);
 return '<button class="back" data-action="back">‹ '+L('Volver','Back')+'</button><section class="detail"><div class="detail-art">'+portrait(c,'eager')+'</div><div class="detail-info"><div class="title-line"><div class="rowwrap" style="margin-bottom:7px">'+roleTag(c)+'<span class="chip">'+L('Cómics','Comics')+'</span></div><h1>'+escape(name(c))+'</h1>'+(c.real?'<div class="detail-sub">'+escape(c.real)+'</div>':'')+'</div>'+
 '<div class="detail-actions"><button class="btn secondary" data-speak="es" data-person="'+c.id+'">◖ '+L('Escuchar ES','Listen ES')+'</button><button class="btn secondary" data-speak="en" data-person="'+c.id+'">◖ '+L('Escuchar EN','Listen EN')+'</button><button class="btn secondary favorite-btn '+(getFav(c)?'on':'')+'" data-fav="'+c.id+ '" aria-pressed="'+getFav(c)+'">'+(getFav(c)?'♥ '+L('En mi álbum','In my album'):'♡ '+L('Guardar en mi álbum','Add to my album'))+'</button><button class="btn secondary" style="grid-column:1/-1" data-compare="'+c.id+'">⇄ '+L('Comparar personaje','Compare character')+'</button></div>'+
 '<article class="detail-box"><h2>'+L('¿Quién es?','Who is this?')+'</h2><p>'+escape(c.desc[prefs.lang])+'</p></article><article class="detail-box"><h2>'+L('Identidad y habilidades','Identity & abilities')+'</h2><div class="facts">'+facts.map(([k,v])=>'<div class="fact"><span>'+escape(k)+'</span><strong>'+escape(v)+'</strong></div>').join('')+'</div></article><article class="detail-box"><h2>'+L('Nivel de habilidades','Ability levels')+'</h2>'+statBars(c)+'</article></div></section>'+
 (related.length?'<div class="section-head"><div><h2>'+L('Explora su universo','Explore this universe')+'</h2><p>'+escape(group(c))+'</p></div><button class="btn secondary small" data-group="'+escape(c.group)+'">'+L('Ver todos','See all')+'</button></div><div class="cardgrid">'+related.map(card).join('')+'</div>':'');
}
function universeBase(){
 const tabs=Object.entries(A.sections).map(([k,v])=>[k,label(v.title)]).concat([['movies','MCU']]);
 const heading=section(L('El universo Marvel','The Marvel universe'),L('Conecta personajes, lugares, objetos y las grandes aventuras del cine.','Connect characters, places, artifacts and major movie adventures.'));
 let content;
 if(universeTab==='movies')content='<div class="section-head"><div><h2>'+L('Películas del MCU','MCU movies')+'</h2><p>'+L('Selección por estreno y fase (2008–2024), sin spoilers. Los retratos corresponden a fichas de cómics.','Selected release order and phases (2008–2024), spoiler-free. Portraits link to comic profiles.')+'</p></div></div><div class="timeline">'+A.movies.map(([year,es,en,phase,who])=>{let c=byName(who);return '<'+(c?'button':'div')+' class="movie" '+(c?'data-id="'+c.id+'"':'')+'>'+portrait(c)+'<div><h3>'+escape(L(es,en))+'</h3><p>'+L('Fase ','Phase ')+phase+'</p></div><span class="year">'+year+'</span></'+(c?'button':'div')+'>'}).join('')+'</div>';
 else {const s=A.sections[universeTab]; content='<div class="knowledge-grid">'+s.items.map(([es,en,who,g,desEs,desEn])=>{let c=byName(who);return '<button class="knowledge-card" data-group="'+g+'">'+portrait(c)+'<div><h3>'+escape(L(es,en))+'</h3><p>'+escape(L(desEs,desEn))+'</p><small>'+L('Explorar personajes ›','Explore characters ›')+'</small></div></button>'}).join('')+'</div>';}
 return heading+'<div class="knowledge-tabs">'+tabs.map(([k,v])=>'<button class="chip '+(universeTab===k?'active':'')+'" data-universe="'+k+'">'+escape(v)+'</button>').join('')+'</div>'+content;
}
function compare(){
 const a=byId.get(compareIds[0])||C[0],b=byId.get(compareIds[1])||C[1];const opt=(id)=>[...C].sort((x,y)=>name(x).localeCompare(name(y),prefs.lang)).map(c=>'<option value="'+c.id+'" '+(id===c.id?'selected':'')+'>'+escape(name(c))+'</option>').join('');
 return section(L('Comparador','Compare characters'),L('Descubre cómo se diferencian sus habilidades.','Discover how their abilities differ.'))+'<div class="compare-select"><select class="field" id="compareA" aria-label="'+L('Primer personaje','First character')+'">'+opt(a.id)+'</select><select class="field" id="compareB" aria-label="'+L('Segundo personaje','Second character')+'">'+opt(b.id)+'</select></div><div class="compare-header">'+[a,b].map(c=>'<button class="compare-profile" data-id="'+c.id+'">'+portrait(c)+'<div><h3>'+escape(name(c))+'</h3><p>'+escape(pow(c))+'</p>'+roleTag(c)+'</div></button>').join('')+'</div><div class="detail-box compare-stats"><h2>'+L('Habilidades comparadas','Compared abilities')+'</h2>'+Object.entries(A.stats).map(([k,v])=>'<div class="duel"><b>'+(a.stats[k]??'—')+'</b><div class="track"><div class="bar" style="width:'+(a.stats[k]??0)+'%"></div></div><span>'+escape(label(v))+'</span><div class="track"><div class="bar two" style="width:'+(b.stats[k]??0)+'%"></div></div><b>'+(b.stats[k]??'—')+'</b></div>').join('')+'<p class="stat-note">'+L('Valores comunitarios no oficiales. Las versiones, experiencia y circunstancias de cada personaje cambian según la historia.','Unofficial community values. Character versions, experience, and circumstances vary by story.')+'</p></div>';
}
function albumBase(){
 const a=C.filter(c=>albumMode==='favs'?getFav(c):getSeen(c));
 return section(L('Mi álbum','My album'),L('Tus personajes favoritos y los que ya descubriste.','Your favorite characters and ones you have discovered.'))+'<div class="quick"><div class="quick-tile"><strong class="accent">'+prefs.favs.length+'</strong><span>'+L('Favoritos','Favorites')+'</span></div><div class="quick-tile"><strong>'+prefs.seen.length+' / '+C.length+'</strong><span>'+L('Descubiertos','Discovered')+'</span></div><div class="quick-tile"><strong>'+prefs.points+'</strong><span>'+L('Puntos','Points')+'</span></div></div><div class="knowledge-tabs"><button class="chip '+(albumMode==='favs'?'active':'')+'" data-album="favs">♡ '+L('Favoritos','Favorites')+'</button><button class="chip '+(albumMode==='seen'?'active':'')+'" data-album="seen">'+L('Descubiertos','Discovered')+'</button></div>'+(a.length?'<div class="cardgrid">'+a.map(card).join('')+'</div>':'<div class="empty"><h3>'+L('Tu colección comienza aquí','Your collection begins here')+'</h3><p style="margin:10px 0 16px">'+L('Visita fichas y toca el corazón para guardar personajes.','Open profiles and tap the heart to save characters.')+'</p>'+navBtn(L('Explorar personajes','Explore characters'),'explore','primary')+'</div>');
}
const gamesListBase=()=>[
 ['photo','◉',L('¿Quién es?','Who is it?'),L('Reconoce al personaje de la imagen.','Recognize the character in the picture.')],
 ['power','⚡',L('Superpoderes','Superpowers'),L('Identifica su habilidad principal.','Identify their main ability.')],
 ['team','◈',L('Universos','Universes'),L('Identifica su universo temático.','Identify their thematic universe.')],
 ['memory','▦',L('Memorama','Memory match'),L('Encuentra las parejas de personajes.','Find matching character pairs.')]
];
function levelSelect(){return '<div class="chips">'+[['easy',L('Fácil','Easy')],['medium',L('Medio','Medium')],['hard',L('Difícil','Hard')]].map(([k,v])=>'<button class="chip '+(difficulty===k?'active':'')+'" data-level="'+k+'">'+v+'</button>').join('')+'</div>'}
function pool(){const p=difficulty==='easy'?C.slice(0,45):difficulty==='medium'?C.slice(0,120):C;return prefs.kidMode?p.filter(c=>!['Deadpool','Blade','Ghost Rider','Elektra','Carnage','Mephisto'].includes(c.en)):p}
function startGameBase(type){
 gameSerial++;quiz=null;mem=null;
 if(type==='memory'){
  const pairs=difficulty==='easy'?4:difficulty==='medium'?6:8, selected=shuffle(pool()).slice(0,pairs);
  mem={cards:shuffle(selected.flatMap(c=>[{id:c.id},{id:c.id}])),open:[],matched:[],moves:0,lock:false,done:false};
 }else{quiz={type,questions:shuffle(pool()).slice(0,10),i:0,score:0,chosen:null,options:null,done:false};prepareQuestion()}
 render();window.scrollTo(0,0);
}
function prepareQuestionBase(){
 const q=quiz,c=q.questions[q.i],count=difficulty==='easy'?3:difficulty==='medium'?4:5;let correct,choices;
 if(q.type==='photo'){correct=String(c.id);choices=shuffle(pool().filter(x=>x.id!==c.id&&name(x)!==name(c))).slice(0,count-1).map(x=>String(x.id))}
 else if(q.type==='power'){correct=c.power;choices=shuffle(Object.keys(A.powers).filter(k=>k!==correct)).slice(0,count-1)}
 else{correct=c.group;choices=shuffle(Object.keys(A.groups).filter(k=>k!==correct)).slice(0,count-1)}
 q.correct=correct;q.options=shuffle([correct,...choices]);q.chosen=null;
}
function answer(v){
 if(!quiz||quiz.chosen!==null||quiz.done)return;quiz.chosen=v;
 if(v===quiz.correct){quiz.score++;prefs.points+=10;save()}
 render();
}
function nextQuestionBase(){if(!quiz||quiz.chosen===null)return;if(quiz.i===quiz.questions.length-1){quiz.done=true;prefs.wins++;save()}else{quiz.i++;prepareQuestion()}render()}
function flip(index){
 if(!mem||mem.lock||mem.done||mem.matched.includes(index)||mem.open.includes(index))return;
 mem.open.push(index);
 if(mem.open.length===2){
  mem.moves++;const [x,y]=mem.open;
  if(mem.cards[x].id===mem.cards[y].id){mem.matched.push(x,y);mem.open=[];prefs.points+=10;save();if(mem.matched.length===mem.cards.length){mem.done=true;complete('memory')}}
  else{mem.lock=true;const token=gameSerial;setTimeout(()=>{if(mem&&token===gameSerial){mem.open=[];mem.lock=false;render()}},900)}
 }
 render();
}
function gamesBase(){
 if(!quiz&&!mem)return section(L('Sala de juegos','Game room'),L('Aprende jugando. Elige una dificultad y demuestra lo que sabes.','Learn by playing. Choose a difficulty and show what you know.'))+'<div class="section-head"><h2>'+L('Dificultad','Difficulty')+'</h2>'+levelSelect()+'</div><div class="game-grid">'+gamesList().map(([k,i,t,d])=>'<button class="game-tile" data-game="'+k+'"><div><h3>'+t+'</h3><p>'+d+'</p></div><span class="game-symbol">'+i+'</span></button>').join('')+'</div><div class="section-head"><h2>'+L('Tu progreso','Your progress')+'</h2></div><div class="quick"><div class="quick-tile"><strong class="accent">'+prefs.points+'</strong><span>'+L('Puntos','Points')+'</span></div><div class="quick-tile"><strong>'+prefs.wins+'</strong><span>'+L('Partidas terminadas','Games completed')+'</span></div><div class="quick-tile"><strong>'+prefs.seen.length+'</strong><span>'+L('Personajes descubiertos','Characters discovered')+'</span></div></div>';
 const back='<button class="back" data-action="exit-game">‹ '+L('Otros juegos','Other games')+'</button>';
 if(mem){
  return back+'<div class="game-area"><div class="game-top"><div><h2>'+L('Memorama','Memory match')+'</h2><p>'+L('Encuentra todas las parejas.','Find every pair.')+'</p></div><div><strong>'+mem.matched.length/2+' / '+mem.cards.length/2+'</strong><p>'+mem.moves+' '+L('intentos','tries')+'</p></div></div><div class="memory">'+mem.cards.map((m,i)=>{const c=byId.get(m.id),matched=mem.matched.includes(i),show=matched||mem.open.includes(i);return '<button class="memory-card '+(matched?'matched':'')+'" data-flip="'+i+'" aria-label="'+escape(show?name(c):L('Carta ','Card ')+(i+1))+'" '+(matched||mem.lock?'disabled':'')+'>'+(show?portrait(c)+'<span class="name">'+escape(name(c))+'</span>':'<span class="question">✦</span>')+'</button>'}).join('')+'</div>'+(mem.done?'<div class="feedback" style="margin:15px 0">'+L('¡Excelente! Encontraste todas las parejas.','Excellent! You found every pair.')+'</div><div class="loadmore">'+button(L('Jugar de nuevo','Play again'),'replay-memory','primary')+'</div>':'')+'</div>';
 }
 if(quiz.done)return back+'<div class="game-area quiz-card"><div class="game-symbol" style="width:80px">✦</div><h1>'+quiz.score+' / '+quiz.questions.length+'</h1><h2>'+L('¡Misión completada!','Mission complete!')+'</h2><p>'+L('Vuelve a intentar o explora más personajes.','Try again or explore more characters.')+'</p><div class="rowwrap">'+button(L('Jugar de nuevo','Play again'),'replay-quiz','primary')+button(L('Otros juegos','Other games'),'exit-game','secondary')+'</div></div>';
 const q=quiz,c=q.questions[q.i],type=q.type,correct=q.correct;
 const labelOption=v=>type==='photo'?name(byId.get(Number(v))):type==='power'?label(A.powers[v]):label(A.groups[v]);
 const title=type==='photo'?L('¿Quién es este personaje?','Who is this character?'):type==='power'?L('¿Cuál es su habilidad principal?','What is their main ability?'):L('¿A qué universo temático pertenece?','Which thematic universe do they belong to?');
 const feedback=q.chosen===null?'':q.chosen===correct?L('¡Correcto! +10 puntos','Correct! +10 points'):L('La respuesta es: ','The answer is: ')+labelOption(correct);
 return back+'<div class="game-area"><div class="game-top"><div><h2>'+gamesList().find(x=>x[0]===type)[2]+'</h2><p>'+L('Pregunta ','Question ')+(q.i+1)+' / '+q.questions.length+'</p></div><strong>'+q.score+' '+(q.score===1?L('correcta','correct'):L('correctas','correct'))+'</strong></div><div class="quiz-card"><h3>'+title+'</h3>'+portrait(c,'eager'+(type==='photo'&&difficulty==='hard'&&q.chosen===null?' silhouette':''))+(type!=='photo'?'<h3>'+escape(name(c))+'</h3>':'')+'<div class="answers">'+q.options.map(v=>'<button class="answer '+(q.chosen===null?'':v===correct?'correct':q.chosen===v?'wrong':'')+'" data-answer="'+escape(v)+'" '+(q.chosen!==null?'disabled':'')+'>'+escape(labelOption(v))+'</button>').join('')+'</div><div class="feedback '+(q.chosen!==null&&q.chosen!==correct?'bad':'')+'" aria-live="polite">'+escape(feedback)+'</div>'+(q.chosen!==null?button(q.i===q.questions.length-1?L('Ver resultado','See result'):L('Siguiente pregunta ›','Next question ›'),'next-question','primary'):'')+'</div></div>';
}
function settings(){
 return section(L('Configuración','Settings'),L('Personaliza tu experiencia de exploración.','Personalize your exploration experience.'))+'<div class="settings"><article class="detail-box"><h2>'+L('Mi perfil','My profile')+'</h2><div class="setting"><div><strong>'+L('Nombre de explorador','Explorer name')+'</strong><p>'+L('Se guarda solo en este navegador.','Stored only in this browser.')+'</p></div><input class="field" id="nameSetting" value="'+escape(prefs.name)+'" maxlength="30" placeholder="'+L('Tu nombre','Your name')+'"></div><div class="setting"><div><strong>'+L('Idioma','Language')+'</strong></div><select class="field" id="languageSetting"><option value="es" '+(prefs.lang==='es'?'selected':'')+'>Español</option><option value="en" '+(prefs.lang==='en'?'selected':'')+'>English</option></select></div><div class="setting"><div><strong>'+L('Apariencia','Appearance')+'</strong></div><select class="field" id="themeSetting"><option value="dark" '+(prefs.theme==='dark'?'selected':'')+'>'+L('Oscuro','Dark')+'</option><option value="light" '+(prefs.theme==='light'?'selected':'')+'>'+L('Claro','Light')+'</option></select></div></article><article class="detail-box"><h2>'+L('Fuentes y créditos','Sources and credits')+'</h2><p class="source-note">'+L('Proyecto educativo no oficial, sin anuncios ni cuentas. Marvel y sus personajes pertenecen a sus titulares. Los retratos se enlazan a la fuente comunitaria en un formato uniforme de 480 × 640; no se redistribuyen como archivos del proyecto. Los textos educativos son originales y las estadísticas de la comunidad no son oficiales.','Unofficial educational project, with no ads or accounts. Marvel and its characters belong to their owners. Portraits are linked from the community source in a uniform 480 × 640 format; they are not redistributed as project files. Educational text is original and community stats are unofficial.')+'</p><p class="source-note" style="margin-top:12px"><a href="https://akabab.github.io/superhero-api/api/" target="_blank" rel="noopener noreferrer">Superhero API</a> · <a href="https://www.marvel.com/characters" target="_blank" rel="noopener noreferrer">Marvel Characters</a></p><p class="source-note" style="margin-top:12px">'+L('Los botones de pronunciación usan las voces disponibles en el dispositivo, no audios oficiales. Las versiones del MCU pueden diferir de las de cómics.','Pronunciation buttons use voices available on the device, not official audio. MCU versions may differ from comics.')+'</p></article><article class="detail-box"><h2>'+L('Progreso local','Local progress')+'</h2><p class="warning" style="margin-bottom:13px">'+L('El álbum, las fichas vistas y los puntos permanecen en este dispositivo. No se sincronizan con otros.','Your album, viewed profiles and points stay on this device. They do not sync to others.')+'</p>'+button(L('Restablecer progreso','Reset progress'),'reset','ghost')+'</article>'+v3Settings()+'</div>';
}
function speak(id,l){const c=byId.get(id);if(!c)return;if(!('speechSynthesis' in window)){toast(L('La pronunciación no está disponible en este navegador.','Pronunciation is unavailable in this browser.'));return}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(l==='es'?c.es:c.en);u.lang=l==='es'?'es-MX':'en-US';u.rate=.88;const voices=speechSynthesis.getVoices();const v=voices.find(v=>v.lang.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(l));if(v)u.voice=v;u.onerror=()=>toast(L('No se pudo reproducir la pronunciación.','Could not play pronunciation.'));speechSynthesis.speak(u)}catch(e){toast(L('No se pudo reproducir la pronunciación.','Could not play pronunciation.'))}}
function bindImages(){document.querySelectorAll('.portrait img').forEach(img=>{const fail=()=>img.parentElement.classList.add('failed');img.onerror=fail;if(img.complete&&!img.naturalWidth)fail()})}
const V=window.ATLAS_V2;
let variantIndex=0,relationFocus='Spider-Man',relationFilter='',anatomyFocus='Iron Man',anatomyPart=0,gearFocus='',powerFocus='physical',moviePhase=0,movieOrder='release',detailMode='comics',puzzle=null,squad=null;
const dayKey=()=>new Date().toLocaleDateString('sv-SE');
const daily=()=>C[Math.abs([...dayKey()].reduce((s,x)=>Math.imul(s,31)+x.charCodeAt(0)|0,0))%C.length];
const complete=type=>{prefs.completed[type]=(prefs.completed[type]||0)+1;prefs.wins++;save()};
const progress=()=>Math.min(100,Math.round(prefs.seen.length*100/C.length));
const rankThresholds=[0,50,150,350,700,1200], rankTitles=[['Recluta','Recruit'],['Explorador','Explorer'],['Especialista','Specialist'],['Guardián','Guardian'],['Vengador','Avenger'],['Maestro del multiverso','Multiverse master']];
const rankIndex=()=>rankThresholds.reduce((i,t,k)=>prefs.points>=t?k:i,0);
const meter=(n,max)=>'<div class="track v2-track" role="progressbar" aria-valuenow="'+Math.min(n,max)+'" aria-valuemin="0" aria-valuemax="'+max+'"><div class="bar" style="width:'+Math.min(100,n/max*100)+'%"></div></div>';
const titleBlock=(t,s='')=>'<div class="section-head"><div><h2>'+t+'</h2>'+(s?'<p>'+s+'</p>':'')+'</div></div>';
const chip=(v,active,attr)=>'<button class="chip '+(active?'active':'')+'" '+attr+'>'+escape(v)+'</button>';
const fieldSelect=(id,items,value,aria)=>'<select class="field v2-select" id="'+id+'" aria-label="'+escape(aria)+'">'+items.map(([v,l])=>'<option value="'+escape(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+escape(l)+'</option>').join('')+'</select>';
const linkProfile=c=>c?'<button class="btn secondary small" data-id="'+c.id+'">'+L('Ver ficha ›','View profile ›')+'</button>':'';
const universeBtn=(tab,t,extra='')=>'<button class="btn secondary" data-universe="'+tab+'" '+extra+'>'+t+'</button>';
function rankPanel(){
 const i=rankIndex(),next=rankThresholds[i+1];
 return '<div class="v2-rank"><div class="rank-medal">✦</div><div class="rank-copy"><span class="eyebrow">'+L('Academia Marvel','Marvel Academy')+'</span><h2>'+label(rankTitles[i])+'</h2><p>'+prefs.points+' '+L('puntos de experiencia','experience points')+(next?' · '+L('Siguiente: ','Next: ')+label(rankTitles[i+1])+' ('+next+')':'')+'</p>'+meter(next?prefs.points-rankThresholds[i]:1,next?next-rankThresholds[i]:1)+'</div>'+navBtn(L('Mis misiones ›','My missions ›'),'academy','primary')+'</div>';
}
function home(){
 const c=daily(), featured='<div class="v2-home"><article class="daily-card">'+portrait(c,'eager')+'<div><span class="eyebrow">'+L('Personaje del día','Character of the day')+'</span><h2>'+escape(name(c))+'</h2><p>'+escape(c.desc[prefs.lang])+'</p>'+linkProfile(c)+'</div></article>'+rankPanel()+'</div>';
 const shortcuts='<div class="v2-shortcuts">'+[['variants','✧',L('Multiverso','Multiverse')],['relations','◎',L('Conexiones','Connections')],['anatomy','◈',L('Anatomía','Anatomy')],['powers','⚡',L('Poderes','Powers')],['gear','◇',L('Trajes y equipo','Suits & gear')],['movies','▷','MCU']].map(([k,i,t])=>'<button class="feature" data-universe="'+k+'"><span class="feature-icon">'+i+'</span><h3>'+t+'</h3></button>').join('')+'</div>';
 const base=homeBase();return base.replace('<div class="section-head"><div><h2>',featured+labHomeStrip()+'<div class="section-head"><div><h2>')+titleBlock(L('Explora el multiverso','Explore the multiverse'))+shortcuts;
}
function speakStory(c){
 if(!c)return;
 const t=detailMode==='mcu'?label(V.mcu[c.en]):c.desc[prefs.lang];
 if(!('speechSynthesis' in window)){toast(L('La lectura no está disponible.','Read-aloud is unavailable.'));return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(name(c)+'. '+t);u.lang=prefs.lang==='es'?'es-MX':'en-US';u.rate=.85;speechSynthesis.speak(u)}catch(e){toast(L('No se pudo reproducir.','Could not play audio.'))}
}
function detail(){
 const c=byId.get(detailId);if(!c)return detailBase();mark(c);
 const m=V.mcu[c.en],controls='<div class="v2-controls">'+(m?'<div class="chips">'+chip(L('Cómics','Comics'),detailMode==='comics','data-detail-mode="comics"')+chip('MCU',detailMode==='mcu','data-detail-mode="mcu"')+'</div>':'')+button('◖ '+L('Escuchar historia','Listen to biography'),'read-bio','secondary small')+'</div>';
 if(detailMode==='mcu'&&m)return '<button class="back" data-action="back">‹ '+L('Volver','Back')+'</button>'+controls+'<section class="detail"><div class="detail-art">'+portrait(c,'eager')+'<p class="stat-note">'+L('Retrato de referencia de cómics, no del actor.','Comic reference portrait, not the actor.')+'</p></div><div class="detail-info"><span class="eyebrow">MCU</span><h1>'+escape(name(c))+'</h1><article class="detail-box"><h2>'+L('Versión cinematográfica','Screen version')+'</h2><p>'+escape(label(m))+'</p></article>'+universeBtn('movies',L('Explorar películas','Explore films'))+'</div></section>';
 let base=detailBase().replace('</button><section class="detail">','</button>'+controls+'<section class="detail">');
 const links=[];if(V.variantGroups.some(g=>g.items.some(x=>x[4]===c.en)))links.push(universeBtn('variants',L('Variantes y legados','Variants & legacies'),'data-focus="'+escape(c.en)+'"'));
 if(V.relations.some(x=>x[0]===c.en||x[1]===c.en))links.push(universeBtn('relations',L('Mapa de conexiones','Connection map'),'data-focus="'+escape(c.en)+'"'));
 if(V.anatomy.some(x=>x.who===c.en))links.push(universeBtn('anatomy',L('Anatomía y habilidades','Anatomy & abilities'),'data-focus="'+escape(c.en)+'"'));
 if(V.gear.some(x=>x[2]===c.en))links.push(universeBtn('gear',L('Trajes y equipo','Suits & gear'),'data-focus="'+escape(c.en)+'"'));
 links.push('<button class="btn secondary" data-ask="'+escape(L('¿Qué poderes tiene ','What powers does ')+name(c)+'?')+'">'+L('Preguntar por este personaje','Ask about this character')+'</button>');links.push(universeBtn('powers',L('Conocer su poder','Explore their power'),'data-focus="'+escape(c.power)+'"'));
 const extras='<div class="detail-box v2-extras">'+(V.facts[c.en]?'<h2>'+L('¿Sabías que…?','Did you know…?')+'</h2><p>'+escape(label(V.facts[c.en]))+'</p>':'')+'<div class="rowwrap detail-extra-actions">'+links.join('')+'</div></div>';
 return base.replace('</div></section>','</div></section>'+extras);
}
function universe(){
 const tabs=Object.entries(A.sections).map(([k,v])=>[k,label(v.title)]).concat([['variants',L('Multiverso','Multiverse')],['relations',L('Conexiones','Connections')],['powers',L('Poderes','Powers')],['anatomy',L('Anatomía','Anatomy')],['gear',L('Trajes y equipo','Suits & gear')],['movies','MCU']]);
 const h=section(L('El universo Marvel','The Marvel universe'),L('Explora mundos, legados, habilidades y aventuras.','Explore worlds, legacies, abilities and adventures.'))+'<div class="universe-library-action">'+labLink('overview',L('Biblioteca completa ›','Full library ›'),'primary')+'</div><div class="knowledge-tabs">'+tabs.map(([k,v])=>chip(v,universeTab===k,'data-universe="'+k+'"')).join('')+'</div>';
 if(A.sections[universeTab])return h+'<div class="knowledge-grid">'+A.sections[universeTab].items.map(([es,en,who,g,desEs,desEn])=>'<button class="knowledge-card" data-group="'+g+'">'+portrait(byName(who))+'<div><h3>'+escape(L(es,en))+'</h3><p>'+escape(L(desEs,desEn))+'</p><small>'+L('Explorar personajes ›','Explore characters ›')+'</small></div></button>').join('')+'</div>';
 if(universeTab==='variants'){
  const g=V.variantGroups[variantIndex]||V.variantGroups[0];
  return h+fieldSelect('variantSelect',V.variantGroups.map((g,i)=>[i,label(g.title)]),variantIndex,L('Legado','Legacy'))+titleBlock(label(g.title),L('Identidades, legados y versiones de distintas realidades. No todos son la misma persona.','Identities, legacies and versions from different realities. They are not all the same person.'))+'<div class="v2-variant-grid">'+g.items.map(x=>{const c=byName(x[4]);return '<article class="v2-variant">'+(c?portrait(c):'<div class="variant-placeholder" aria-hidden="true">✧</div>')+'<div><small>'+escape(L(x[2],x[3]))+'</small><h3>'+escape(L(x[0],x[1]))+'</h3><p>'+escape(L(x[5],x[6]))+'</p>'+(c?linkProfile(c):'<span class="stat-note">'+L('Sin retrato verificado','No verified portrait')+'</span>')+'</div></article>'}).join('')+'</div>';
 }
 if(universeTab==='relations'){
  const valid=V.relations.filter(x=>byName(x[0])&&byName(x[1])), names=[...new Set(valid.flatMap(x=>x.slice(0,2)))].sort((a,b)=>name(byName(a)).localeCompare(name(byName(b)),prefs.lang));const center=byName(relationFocus)||byName(names[0]);
  const rows=valid.filter(x=>(x[0]===center.en||x[1]===center.en)&&(!relationFilter||x[2]===relationFilter));
  return h+fieldSelect('relationSelect',names.map(n=>[n,name(byName(n))]),center.en,L('Personaje central','Central character'))+'<div class="knowledge-tabs">'+chip(L('Todas','All'),!relationFilter,'data-rel-filter=""')+Object.entries(V.relationLabels).map(([k,v])=>chip(label(v),relationFilter===k,'data-rel-filter="'+k+'"')).join('')+'</div><div class="network"><div class="network-center">'+portrait(center,'eager')+'<h2>'+escape(name(center))+'</h2>'+linkProfile(center)+'</div><div class="network-lines">'+(rows.length?rows.map(x=>{const c=byName(x[0]===center.en?x[1]:x[0]);return '<button class="network-node '+x[2]+'" data-rel-focus="'+escape(c.en)+'">'+portrait(c)+'<div><small>'+escape(label(V.relationLabels[x[2]]))+'</small><h3>'+escape(name(c))+'</h3><p>'+escape(L(x[3],x[4]))+'</p></div><span>›</span></button>'}).join(''):'<div class="empty">'+L('Sin conexiones de ese tipo en esta selección.','No connections of this type in this selection.')+'</div>')+'</div></div><p class="stat-note">'+L('Toca un personaje para seguir sus conexiones. Selección educativa, no exhaustiva; los vínculos cambian según la historia.','Tap a character to follow their connections. Educational, non-exhaustive selection; relationships vary by story.')+'</p>';
 }
 if(universeTab==='powers'){
  const p=powerFocus,cs=C.filter(c=>c.power===p);
  return h+'<div class="power-grid">'+Object.keys(A.powers).map(k=>'<button class="power-tile '+(p===k?'active':'')+'" data-power-focus="'+k+'"><strong>'+escape(label(A.powers[k]))+'</strong><small>'+C.filter(c=>c.power===k).length+' '+L('personajes','characters')+'</small></button>').join('')+'</div><article class="detail-box"><h2>'+escape(label(A.powers[p]))+'</h2><p>'+escape(label(V.powerInfo[p]))+'</p><div class="rowwrap">'+button(L('Ver todos los personajes','See all characters'),'explore-power','primary')+'</div></article><div class="cardgrid">'+cs.slice(0,12).map(card).join('')+'</div>';
 }
 if(universeTab==='anatomy'){
  const a=V.anatomy.find(x=>x.who===anatomyFocus)||V.anatomy[0],c=byName(a.who),part=a.parts[anatomyPart]||a.parts[0];
  return h+fieldSelect('anatomySelect',V.anatomy.map(x=>[x.who,name(byName(x.who))]),a.who,L('Personaje','Character'))+'<div class="anatomy-panel"><div class="anatomy-art">'+portrait(c,'eager')+'<p class="stat-note">'+L('Retrato de referencia, no un corte anatómico.','Reference portrait, not an anatomical cutaway.')+'</p></div><div><h2>'+escape(label(a.title))+'</h2><div class="anatomy-parts">'+a.parts.map((p,i)=>'<button class="part '+(i===anatomyPart?'active':'')+'" data-part="'+i+'"><span>'+escape(L(p[0],p[1]))+'</span><b>›</b></button>').join('')+'</div><article class="part-info"><h3>'+escape(L(part[0],part[1]))+'</h3><p>'+escape(L(part[2],part[3]))+'</p></article>'+linkProfile(c)+'</div></div>';
 }
 if(universeTab==='gear'){
  const owners=[...new Set(V.gear.map(x=>x[2]))].filter(byName);
  return h+fieldSelect('gearSelect',[['',L('Todos los personajes','All characters')],...owners.map(n=>[n,name(byName(n))])],gearFocus,L('Portador','Wearer'))+'<p class="stat-note">'+L('Los retratos identifican al portador; no representan necesariamente el modelo exacto del traje.','Portraits identify the wearer; they do not necessarily depict the exact suit model.')+'</p><div class="v2-variant-grid">'+V.gear.filter(x=>!gearFocus||x[2]===gearFocus).map(x=>{const c=byName(x[2]);return '<article class="v2-variant">'+portrait(c)+'<div><small>'+escape(L(x[3],x[4]))+'</small><h3>'+escape(L(x[0],x[1]))+'</h3><p>'+escape(L(x[5],x[6]))+'</p>'+linkProfile(c)+'</div></article>'}).join('')+'</div>';
 }
 const movies=A.movies.concat(V.moreMovies),order=movieOrder==='story'?[4,20,0,2,1,3,5,7,6,8,9,14,10,11,12,23,17,15,13,16,19,18,21,22,24,25,26,27,28,29,30,31,32,34,35,37,38,33,36]:movies.map((_,i)=>i);
 return h+titleBlock(L('Películas del MCU','MCU movies'),L('Selección de películas sin spoilers. El orden de historia es aproximado; las realidades alternativas se agrupan al final.','Spoiler-light movie selection. Story order is approximate; alternate realities are grouped at the end.'))+'<div class="v2-controls"><div class="chips">'+chip(L('Estreno','Release'),movieOrder==='release','data-movie-order="release"')+chip(L('Historia','Story'),movieOrder==='story','data-movie-order="story"')+'</div>'+fieldSelect('phaseSelect',[[0,L('Todas las fases','All phases')],...[1,2,3,4,5,6].map(n=>[n,L('Fase ','Phase ')+n])],moviePhase,L('Fase','Phase'))+'</div><div class="timeline">'+order.map(i=>movies[i]).filter(m=>m&&(!moviePhase||m[3]===moviePhase)&&(!prefs.kidMode||!/Deadpool/.test(m[2]))).map(([y,es,en,phase,who,url])=>{const c=byName(who);return '<div class="movie v2-movie">'+portrait(c)+'<div><h3>'+escape(L(es,en))+'</h3><p>'+L('Fase ','Phase ')+phase+' · '+y+'</p><div class="rowwrap">'+linkProfile(c)+(url?'<a class="source-link" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+L('Fuente oficial','Official source')+' ↗</a>':'')+'</div></div></div>'}).join('')+'</div><p class="stat-note">'+L('Retratos de cómics. El modo infantil oculta Deadpool & Wolverine. Consulta la clasificación de cada película. Filmografía oficial: ','Comic portraits. Child mode hides Deadpool & Wolverine. Check each film rating. Official filmography: ')+'<a href="https://www.marvel.com/movies" target="_blank" rel="noopener noreferrer">Marvel Movies</a>.</p>';
}
function album(){
 const counts=Object.keys(A.groups).map(k=>[k,C.filter(c=>c.group===k)]).filter(x=>x[1].length);
 const groups=titleBlock(L('Colecciones por universo','Collections by universe'),L('Descubre fichas para completar cada colección. Los niveles son educativos, no rarezas oficiales.','Discover profiles to complete each collection. Levels are educational, not official rarities.'))+'<div class="collection-grid">'+counts.map(([k,cs])=>{const seen=cs.filter(getSeen).length;return '<button class="collection" data-group="'+k+'"><div><strong>'+escape(label(A.groups[k]))+'</strong><span>'+seen+' / '+cs.length+'</span></div>'+meter(seen,cs.length)+'<small>'+L('Nivel ','Level ')+(seen===0?1:seen===cs.length?4:seen/cs.length>=.6?3:2)+'</small></button>'}).join('')+'</div>';
 return albumBase().replace('<div class="knowledge-tabs">','<div class="detail-box"><h2>'+L('Colección general','Overall collection')+' · '+progress()+'%</h2>'+meter(prefs.seen.length,C.length)+'</div><div class="knowledge-tabs">')+groups;
}
function academy(){
 const missions=[
 [L('Primer contacto','First contact'),L('Descubre 5 personajes','Discover 5 characters'),prefs.seen.length,5,'explore'],
 [L('Coleccionista','Collector'),L('Guarda 5 favoritos','Save 5 favorites'),prefs.favs.length,5,'album'],
 [L('Experto en poderes','Power expert'),L('Termina 1 partida de superpoderes','Complete 1 superpower game'),prefs.completed.power||0,1,'power','game'],
 [L('Detective Marvel','Marvel detective'),L('Termina 1 partida de pistas','Complete 1 clues game'),prefs.completed.clues||0,1,'clues','game'],
 [L('Líder de equipo','Team leader'),L('Forma 1 equipo correctamente','Build 1 team correctly'),prefs.completed.squad||0,1,'squad','game'],
 [L('Maestro de piezas','Puzzle master'),L('Resuelve 1 rompecabezas','Solve 1 puzzle'),prefs.completed.puzzle||0,1,'puzzle','game'],
 [L('Visita diaria','Daily visit'),L('Descubre el personaje del día','Discover the character of the day'),prefs.daily.includes(dayKey())?1:0,1,'daily'],
 [L('Explorador del multiverso','Multiverse explorer'),L('Descubre 50 personajes','Discover 50 characters'),prefs.seen.length,50,'explore']
 ];
 return section(L('Academia Marvel','Marvel Academy'),L('Tu entrenamiento, tus misiones y tu progreso.','Your training, missions and progress.'))+labLink('journeys',L('Rutas de aprendizaje ›','Learning journeys ›'),'primary')+rankPanel().replace(navBtn(L('Mis misiones ›','My missions ›'),'academy','primary'),'')+titleBlock(L('Misiones','Missions'))+'<div class="mission-grid">'+missions.map(([t,d,n,max,route,kind])=>'<article class="mission '+(n>=max?'achieved':'')+'"><div class="mission-icon">'+(n>=max?'✓':'✦')+'</div><div><h3>'+t+'</h3><p>'+d+'</p>'+meter(n,max)+'<small>'+Math.min(n,max)+' / '+max+'</small></div>'+(n>=max?'<span class="mission-done">'+L('Logrado','Complete')+'</span>':route==='daily'?linkProfile(daily()):kind==='game'?'<button class="btn primary small" data-game="'+route+'">'+L('Jugar','Play')+'</button>':navBtn(L('Ir ›','Go ›'),route,'secondary small'))+'</article>').join('')+'</div>';
}
const gamesList=()=>gamesListBase().concat([
 ['role','◐',L('Héroe o villano','Hero or villain'),L('Identifica su papel habitual en los cómics.','Identify their usual role in comics.')],
 ['artifact','◇',L('¿De quién es?','Whose gear?'),L('Relaciona un objeto con su personaje más asociado.','Match an object to its associated character.')],
 ['clues','?',L('Pistas secretas','Secret clues'),L('Adivina el personaje con pistas progresivas.','Guess the character using progressive clues.')],
 ['squad','✧',L('Forma el equipo','Build the team'),L('Reúne a miembros del equipo correcto.','Gather members of the correct team.')],
 ['puzzle','▦',L('Rompecabezas','Jigsaw'),L('Reconstruye el retrato intercambiando piezas.','Rebuild the portrait by swapping tiles.')]
]).concat(extraGamesList());
function startGame(type){
 if(extraTypes.has(type))return startExtra(type);extraGame=null;
 if(current!=='games')go('games');gameSerial++;quiz=null;mem=null;puzzle=null;squad=null;
 if(type==='squad'){
  const t=pick(V.teams),member=t.members.map(byName).filter(Boolean),n=difficulty==='easy'?3:4,chosen=shuffle(member).slice(0,n),excluded=new Set(member.map(c=>c.id));
  // Use explicitly curated non-members from other teams, with no cross-team Avengers ambiguities.
  const villains=['Doctor Doom','Green Goblin','Doctor Octopus','Thanos','Red Skull','Mysterio','Dormammu','Sentinel','Apocalypse','Ultron','Kang'].map(byName).filter(c=>c&&!excluded.has(c.id));
  const decoys=shuffle(villains).slice(0,difficulty==='easy'?3:difficulty==='medium'?5:7);
  squad={t,correct:chosen.map(c=>c.id),options:shuffle([...chosen,...decoys]),selected:[],result:null};
 }else if(type==='puzzle'){
  const c=pick(pool()),n=difficulty==='easy'?2:difficulty==='medium'?3:4,correct=Array.from({length:n*n},(_,i)=>i);let tiles=shuffle(correct);if(tiles.every((v,i)=>v===i))[tiles[0],tiles[1]]=[tiles[1],tiles[0]];
  puzzle={c,n,tiles,selected:null,moves:0,done:false};
 }else if(['role','artifact','clues'].includes(type)){
  let questions=type==='artifact'?shuffle(V.artifactQuiz.filter(x=>byName(x[2])&&x[2]!=='Hulk')).slice(0,10):type==='clues'?shuffle(pool().filter(c=>V.clueFacts[c.en]||c.real&&safeNorm(c.real)!==safeNorm(c.en))).slice(0,10):shuffle(pool().filter(c=>['good','bad','neutral'].includes(role(c)))).slice(0,10);
  quiz={type,questions,i:0,score:0,chosen:null,options:null,done:false,hint:1};prepareQuestion();
 }else{return startGameBase(type)}
 render();window.scrollTo(0,0);
}
function prepareQuestion(){
 const q=quiz,c=q.questions[q.i];q.hint=1;
 if(!['role','artifact','clues'].includes(q.type))return prepareQuestionBase();
 const n=difficulty==='easy'?3:difficulty==='medium'?4:5;
 if(q.type==='role'){q.correct=role(c);q.options=shuffle(['good','bad','neutral'])}
 else{const target=q.type==='artifact'?byName(c[2]):c;q.correct=String(target.id);let p=q.type==='artifact'?[...new Set(V.artifactQuiz.map(x=>x[2]))].map(byName).filter(Boolean):pool();q.options=shuffle([q.correct,...shuffle(p.filter(x=>x.id!==target.id&&name(x)!==name(target))).slice(0,n-1).map(x=>String(x.id))])}
 q.chosen=null;
}
function nextQuestion(){if(!quiz||quiz.chosen===null)return;if(quiz.i===quiz.questions.length-1){quiz.done=true;complete(quiz.type)}else{quiz.i++;prepareQuestion()}render()}
function games(){
 if(extraGame)return extraGameView();
 if(squad)return squadGame();
 if(puzzle)return puzzleGame();
 if(quiz&&!quiz.done&&['role','artifact','clues'].includes(quiz.type)){
  const q=quiz,c=q.questions[q.i],type=q.type,isRole=type==='role',isClue=type==='clues',target=type==='artifact'?byName(c[2]):c,answerName=v=>isRole?label(A.roles[v]):name(byId.get(Number(v)));
  const question=isRole?L('¿Héroe, villano o neutral?','Hero, villain or neutral?'):isClue?L('¿Quién se esconde tras las pistas?','Who is behind the clues?'):L('¿Con quién se asocia este objeto?','Who is associated with this item?');
  const body=isRole?portrait(c,'eager')+'<h3>'+escape(name(c))+'</h3>':isClue?'<div class="clue-list">'+cluesFor(c).slice(0,q.hint).map((t,i)=>'<div><span>'+(i+1)+'</span>'+escape(label(t))+'</div>').join('')+'</div>'+(q.hint<3&&q.chosen===null?button(L('Otra pista','Another clue'),'more-clue','secondary'):''):'<div class="artifact-card"><span>◇</span><h2>'+escape(L(c[0],c[1]))+'</h2></div>';
  return '<button class="back" data-action="exit-game">‹ '+L('Otros juegos','Other games')+'</button><div class="game-area"><div class="game-top"><div><h2>'+gamesList().find(x=>x[0]===type)[2]+'</h2><p>'+L('Pregunta ','Question ')+(q.i+1)+' / '+q.questions.length+'</p></div><strong>'+q.score+' '+L('correctas','correct')+'</strong></div><div class="quiz-card"><h3>'+question+'</h3>'+body+'<div class="answers">'+q.options.map(v=>'<button class="answer '+(q.chosen===null?'':v===q.correct?'correct':q.chosen===v?'wrong':'')+'" data-answer="'+escape(v)+'" '+(q.chosen!==null?'disabled':'')+'>'+escape(answerName(v))+'</button>').join('')+'</div>'+(q.chosen!==null?'<div class="feedback '+(q.chosen===q.correct?'':'bad')+'">'+escape(q.chosen===q.correct?L('¡Correcto! +10 puntos','Correct! +10 points'):L('Respuesta: ','Answer: ')+answerName(q.correct))+'</div>'+(!isRole?portrait(target):'')+button(q.i===q.questions.length-1?L('Ver resultado','See result'):L('Siguiente pregunta ›','Next question ›'),'next-question','primary'):'')+'</div></div>';
 }
 const base=gamesBase();return !quiz&&!mem?base.replace('<div class="section-head"><h2>'+L('Dificultad','Difficulty'),rankPanel()+'<div class="section-head"><h2>'+L('Dificultad','Difficulty')):base;
}
function squadGame(){
 const s=squad,done=s.result===true;
 return '<button class="back" data-action="exit-game">‹ '+L('Otros juegos','Other games')+'</button>'+section(L('Forma el equipo','Build the team'),L('Toca a los miembros de ','Tap members of ')+label(s.t.title)+'.')+'<div class="detail-box"><div class="game-top"><h2>'+label(s.t.title)+'</h2><strong>'+s.selected.length+' / '+s.correct.length+'</strong></div><p>'+L('Selecciona exactamente ','Select exactly ')+s.correct.length+L(' miembros de esta selección.',' members from this selection.')+'</p><div class="squad-grid">'+s.options.map(c=>'<button class="squad-tile '+(s.selected.includes(c.id)?'selected':'')+'" data-squad="'+c.id+'" aria-pressed="'+s.selected.includes(c.id)+'" '+(done?'disabled':'')+'>'+portrait(c)+'<strong>'+escape(name(c))+'</strong>'+(s.selected.includes(c.id)?'<span class="selected-tick">✓</span>':'')+'</button>').join('')+'</div>'+(s.result===false?'<p class="feedback bad">'+L('Hay un intruso. Revisa tus elecciones e inténtalo otra vez.','There is an outsider. Review your choices and try again.')+'</p>':'')+(done?'<p class="feedback">'+L('¡Equipo listo! +30 puntos','Team assembled! +30 points')+'</p>'+button(L('Otro equipo','Another team'),'replay-squad','primary'):button(L('Comprobar equipo','Check team'),'check-squad','primary',s.selected.length!==s.correct.length?'disabled':''))+'</div>';
}
function puzzleGame(){
 const p=puzzle,n=p.n;
 return '<button class="back" data-action="exit-game">‹ '+L('Otros juegos','Other games')+'</button>'+section(L('Rompecabezas','Jigsaw'),L('Toca dos piezas para intercambiar sus lugares.','Tap two tiles to swap their positions.'))+'<div class="puzzle-layout"><div class="puzzle-board" style="--tiles:'+n+'">'+p.tiles.map((v,i)=>'<button class="puzzle-tile '+(p.selected===i?'selected':'')+'" style="background-image:url(&quot;'+escape(p.c.image)+'&quot;);background-size:'+(n*100)+'% '+(n*100)+'%;background-position:'+((v%n)*100/(n-1))+'% '+(Math.floor(v/n)*100/(n-1))+'%" data-puzzle="'+i+'" aria-label="'+L('Pieza ','Tile ')+(i+1)+'" '+(p.done?'disabled':'')+'></button>').join('')+'</div><div class="detail-box puzzle-reference"><h2>'+escape(name(p.c))+'</h2>'+portrait(p.c)+'<p>'+p.moves+' '+L('movimientos','moves')+'</p>'+(p.done?'<p class="feedback">'+L('¡Lo lograste! +30 puntos','You did it! +30 points')+'</p>':'')+button(L('Otro rompecabezas','Another puzzle'),'replay-puzzle','secondary')+'</div></div>';
}
function openUniverse(tab,focus){
 universeTab=tab;
 if(focus){if(tab==='variants'){const i=V.variantGroups.findIndex(g=>g.items.some(x=>x[4]===focus));if(i>=0)variantIndex=i}else if(tab==='relations'){relationFocus=focus;relationFilter=''}else if(tab==='anatomy'){anatomyFocus=focus;anatomyPart=0}else if(tab==='gear')gearFocus=focus;else if(tab==='powers')powerFocus=focus}
 if(current==='universe')render();else go('universe');
}

/* V3: discovery library, local catalog answers, OCR, original character studio, more games. */
const W=window.ATLAS_V3;
const safeNorm=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim();
const N=(es,en)=>escape(L(es,en));
let labTab='overview',labFilter='',familyIndex=0,evolutionWho='Spider-Man',journeyId='',journeyStep=0,journeyAnswer=null,journeyOrder=[2,1,3];
let extraGame=null,extraSerial=0,askText='',askResult=null,scanText='',scanResult=[],scanVariantResults=[],scanStatus='',scanURL='',scanSerial=0,scanBusy=false,scanWorker=null,ocrLoad=null;
let studioDraft={name:'',power:'energy',body:'#385bce',accent:'#f6bc51',emblem:'star',cape:true,story:''},offlineStatus='';
if(!Array.isArray(prefs.heroes))prefs.heroes=[];
if(!Array.isArray(prefs.journeys))prefs.journeys=[];
if(typeof prefs.kidMode!=='boolean')prefs.kidMode=true;
const panes=()=>[
 ['artifacts','◇',L('Artefactos','Artifacts'),L('Las gemas y otros objetos legendarios.','Gems and other legendary objects.')],
 ['worlds','◉',L('Atlas de mundos','Atlas of worlds'),L('Ciudades, planetas, reinos y dimensiones.','Cities, planets, realms and dimensions.')],
 ['cosmic','✧',L('Entidades cósmicas','Cosmic entities'),L('Descubre a los seres del cosmos.','Discover the beings of the cosmos.')],
 ['evolutions','⇢',L('Legados y evolución','Legacies & evolution'),L('Identidades y cambios a través de historias.','Identities and changes across stories.')],
 ['families','◎',L('Árboles familiares','Family trees'),L('Visualiza las relaciones familiares.','Visualize family relationships.')],
 ['journeys','▤',L('Rutas de aprendizaje','Learning journeys'),L('Explora una aventura paso a paso.','Explore an adventure step by step.')],
 ['comics','▥',L('Guía de cómics','Comics guide'),L('Ideas de lectura para compartir en familia.','Reading ideas for the family.')],
 ['ask','?',L('Pregunta al Atlas','Ask the Atlas'),L('Respuestas de la enciclopedia, sin IA de paga.','Encyclopedia answers, no paid AI.')],
 ['scan','⌗',L('Escáner de cartas','Card scanner'),L('Busca el personaje leyendo su nombre.','Look up the character by reading its name.')],
 ['studio','✦',L('Crea tu superhéroe','Create your superhero'),L('Inventa un personaje original y su historia.','Invent an original character and backstory.')]
];
const labLink=(tab,title,cls='secondary')=>'<button class="btn '+cls+'" data-lab="'+tab+'">'+title+'</button>';
const personLink=(n,t='')=>{const c=byName(n);return c?'<button class="btn secondary small" data-id="'+c.id+'">'+escape(t||name(c))+' ›</button>':''};
const showLab=(tab)=>{if(!['overview',...panes().map(x=>x[0])].includes(tab))return; if(labTab==='scan'&&tab!=='scan')clearScan();labTab=tab;labFilter='';if(current==='lab')render();else go('lab')};
const relatedPortrait=n=>{const c=byName(n);return c?'<div class="related-portrait">'+portrait(c)+'<small>'+N('Retrato relacionado: ','Related portrait: ')+escape(name(c))+'</small></div>':''};
function labHomeStrip(){
 return '<section class="lab-banner"><div><span class="eyebrow">'+L('Biblioteca interactiva','Interactive library')+'</span><h2>'+L('Explora más allá de los personajes','Explore beyond the characters')+'</h2><p>'+L('Mundos, artefactos, historias y preguntas.','Worlds, artifacts, stories and questions.')+'</p>'+labLink('overview',L('Abrir biblioteca ›','Open library ›'),'primary')+'</div><div class="lab-banner-buttons">'+[['scan','⌗',L('Escanear carta','Scan card')],['ask','?',L('Preguntar','Ask')],['journeys','▤',L('Aprender','Learn')],['studio','✦',L('Crear héroe','Create hero')]].map(([k,i,t])=>'<button data-lab="'+k+'"><span>'+i+'</span><strong>'+t+'</strong></button>').join('')+'</div></section>';
}
function lab(){
 const p=panes().find(x=>x[0]===labTab);
 if(!p)return section(L('Biblioteca Marvel','Marvel library'),L('El conocimiento empieza con una pregunta.','Knowledge begins with a question.'))+'<div class="lab-grid">'+panes().map(([k,i,t,d])=>'<button class="lab-tile" data-lab="'+k+'"><span class="lab-icon">'+i+'</span><div><h3>'+escape(t)+'</h3><p>'+escape(d)+'</p></div><span class="lab-arrow">›</span></button>').join('')+'</div>';
 let body='';
 if(labTab==='artifacts'){
  const type=fieldSelect('labFilter',[['',L('Todos los objetos','All objects')],...Array.from(new Set(W.artifacts.map(x=>x[3]))).map(k=>[k,L(k,W.artifacts.find(x=>x[3]===k)[4])])],labFilter,L('Categoría','Category'));
  body='<div class="lab-toolbar">'+type+'<p>'+L('Los colores de las gemas corresponden al MCU; en cómics pueden variar.','Gem colors refer to the MCU; they can differ in comics.')+'</p></div><div class="lab-encyclopedia">'+W.artifacts.filter(x=>!labFilter||x[3]===labFilter).map(x=>'<article class="lab-entry"><div class="lab-entry-icon artifact-glyph" style="--glyph:'+x[8]+'"><span>'+(x[3]==='Gema del Infinito'?'◆':'◇')+'</span></div><div><small>'+N(x[3],x[4])+'</small><h3>'+N(x[1],x[2])+'</h3><p>'+N(x[5],x[6])+'</p>'+personLink(x[7])+'</div></article>').join('')+'</div>';
 }else if(labTab==='worlds'){
  body='<div class="lab-toolbar">'+fieldSelect('labFilter',[['',L('Todos los lugares','All places')],...Array.from(new Set(W.worlds.map(x=>x[3]))).map(k=>[k,L(k,W.worlds.find(x=>x[3]===k)[4])])],labFilter,L('Tipo de lugar','Location type'))+'<p>'+L('Atlas de lugares ficticios; Nueva York es un lugar real utilizado como escenario.','Atlas of fictional places; New York is a real setting used in stories.')+'</p></div><div class="world-grid">'+W.worlds.filter(x=>!labFilter||x[3]===labFilter).map((x,i)=>'<article class="world-tile"><div class="world-visual" style="--planet-hue:'+((i*43+215)%360)+'"><span class="planet-orb"></span><span class="orbit"></span><span class="world-type">'+N(x[3],x[4])+'</span></div><div class="world-copy"><h3>'+N(x[1],x[2])+'</h3><p>'+N(x[5],x[6])+'</p><div class="rowwrap">'+personLink(x[7])+'<button class="btn secondary small" data-group="'+x[8]+'">'+L('Personajes ›','Characters ›')+'</button></div></div></article>').join('')+'</div><p class="stat-note">'+L('Los símbolos de planetas son ilustraciones conceptuales, no mapas canónicos.','Planet symbols are conceptual illustrations, not canonical maps.')+'</p>';
 }else if(labTab==='cosmic'){
  body='<div class="lab-encyclopedia">'+W.cosmic.map(x=>'<article class="lab-entry cosmic-entry">'+(x[5]&&byName(x[5])?portrait(byName(x[5])):'<div class="lab-entry-icon cosmic-glyph"><span>✧</span><small>'+L('Sin retrato verificado','No verified portrait')+'</small></div>')+'<div><h3>'+N(x[1],x[2])+'</h3><p>'+N(x[3],x[4])+'</p>'+personLink(x[5])+'</div></article>').join('')+'</div>';
 }else if(labTab==='evolutions'){
  const q=W.evolutions.find(x=>x.who===evolutionWho)||W.evolutions[0],c=byName(q.who);
  body=fieldSelect('evolutionSelect',W.evolutions.map(x=>[x.who,name(byName(x.who))]),q.who,L('Personaje','Character'))+'<div class="legacy-panel"><div>'+portrait(c,'eager')+'<p class="stat-note">'+L('Retrato de referencia; no ilustra cada traje.','Reference portrait; it does not depict every costume.')+'</p>'+linkProfile(c)+'</div><div class="legacy-steps">'+q.steps.map((x,i)=>'<article><span class="step-num">'+(i+1)+'</span><div><h3>'+N(x[0],x[1])+'</h3><p>'+N(x[2],x[3])+'</p></div></article>').join('')+(V.variantGroups.some(g=>g.items.some(item=>item[4]===c.en))?universeBtn('variants',L('Variantes y legados ›','Variants & legacies ›'),'data-focus="'+escape(c.en)+'"'):'')+(V.gear.some(x=>x[2]===c.en)?universeBtn('gear',L('Trajes y equipo ›','Suits & gear ›'),'data-focus="'+escape(c.en)+'"'):'')+'</div></div>';
 }else if(labTab==='families'){
  const f=W.families[familyIndex]||W.families[0];
  const valid=f.nodes.filter(x=>byName(x[0])&&byName(x[1])), pair=(n)=>{const c=byName(n);return '<button class="family-person" data-id="'+c.id+'">'+portrait(c)+'<strong>'+escape(name(c))+'</strong></button>'};
  body=fieldSelect('familySelect',W.families.map((x,i)=>[i,label(x.title)]),familyIndex,L('Familia','Family'))+'<div class="detail-box family-panel"><h2>'+escape(label(f.title))+'</h2><div class="family-root">'+pair(f.root)+'</div><div class="family-edges">'+valid.map(x=>'<article class="family-edge">'+pair(x[0])+'<div class="family-bond"><span></span><small>'+N(x[2],x[3])+'</small><span></span></div>'+pair(x[1])+'</article>').join('')+'</div><p class="stat-note">'+L('Selección de vínculos; el parentesco depende de la continuidad.','Selected connections; relationships depend on continuity.')+'</p></div>';
 }else if(labTab==='journeys')body=journeysView();
 else if(labTab==='comics')body='<div class="detail-box"><h2>'+L('Empieza con un adulto','Start with an adult')+'</h2><p>'+L('Busca las ediciones juveniles o aptas para todos. Las historias y clasificaciones cambian según el tomo. Los enlaces son referencias legales; no incluyen cómics completos ni prometen que sean gratis.','Look for younger-reader or all-ages editions. Stories and ratings change by volume. Links are legal references; they do not include full comics or promise they are free.')+'</p></div><div class="lab-encyclopedia">'+W.comics.map(x=>'<article class="lab-entry"><div class="lab-entry-icon comic-glyph">▥</div><div><small>'+N(x[2],x[3])+'</small><h3>'+escape(x[0])+'</h3><p>'+N(x[4],x[5])+'</p><a class="source-link" href="'+escape(x[6])+'" target="_blank" rel="noopener noreferrer">'+L('Consultar referencia','See reference')+' ↗</a></div></article>').join('')+'</div>';
 else if(labTab==='ask')body=askView();
 else if(labTab==='scan')body=scanView();
 else if(labTab==='studio')body=studioView();
 return '<button class="back" data-lab="overview">‹ '+L('Biblioteca','Library')+'</button>'+section(escape(p[2]),escape(p[3]))+body;
}
function journeysView(){
 const j=W.journeys.find(x=>x.id===journeyId);
 if(!j)return '<div class="journey-grid">'+W.journeys.map(x=>'<button class="journey-card" data-journey="'+x.id+'"><div class="journey-images">'+x.members.slice(0,3).map(n=>portrait(byName(n))).join('')+'</div><div><small>'+x.members.length+' '+L('paradas','stops')+(prefs.journeys.includes(x.id)?' · ✓ '+L('Completada','Complete'):'')+'</small><h3>'+escape(label(x.title))+'</h3><p>'+escape(label(x.intro))+'</p></div></button>').join('')+'</div>';
 const cs=j.members.map(byName).filter(Boolean),done=journeyStep>=cs.length,c=cs[journeyStep],q=j.question,order=journeyOrder;
 return '<button class="back" data-journey="list">‹ '+L('Todas las rutas','All journeys')+'</button><div class="detail-box journey-stage"><div class="game-top"><div><h2>'+escape(label(j.title))+'</h2><p>'+L('Parada ','Stop ')+Math.min(journeyStep+1,cs.length+1)+' / '+(cs.length+1)+'</p></div></div>'+meter(journeyStep,cs.length+1)+(done?'<div class="quiz-card"><h3>'+escape(label(q[0]))+'</h3><div class="answers">'+order.map(i=>'<button class="answer '+(journeyAnswer===null?'':i===1?'correct':journeyAnswer===i?'wrong':'')+'" data-journey-answer="'+i+'" '+(journeyAnswer!==null?'disabled':'')+'>'+escape(label(q[i]))+'</button>').join('')+'</div>'+(journeyAnswer!==null?'<p class="feedback">'+(journeyAnswer===1?L('¡Misión completada!','Mission complete!'):L('Respuesta correcta: ','Correct answer: ')+escape(label(q[1])))+'</p>'+button(journeyAnswer===1?L('Volver a las rutas','Back to journeys'):L('Reintentar','Try again'),journeyAnswer===1?'journey-finish':'journey-retry','primary'):'')+'</div>':'<div class="journey-current">'+portrait(c,'eager')+'<div><h2>'+escape(name(c))+'</h2><p>'+escape(c.desc[prefs.lang])+'</p><p class="stat-note">'+escape(pow(c))+'</p>'+linkProfile(c)+'<div class="rowwrap">'+button('◖ '+L('Escuchar','Listen'),'journey-speech','secondary')+button(L('Continuar ›','Continue ›'),'journey-next','primary')+'</div></div></div>')+'</div>';
}
function matchCatalog(query,limit=5,fuzzy=false){
 const input=safeNorm(query),padded=' '+input+' ';
 if(!input)return [];
 const hits=C.map(c=>{
  const aliases=[c.en,c.es,c.displayEn,c.real].filter(Boolean).map(safeNorm).filter(x=>x.length>=3);
  let score=0;
  for(const a of aliases){if(input===a)score=Math.max(score,100+a.length);else if(padded.includes(' '+a+' '))score=Math.max(score,60+a.length);else if(!fuzzy&&input.length>=3&&a.startsWith(input))score=Math.max(score,25+input.length)}
  if(fuzzy&&!score){for(const a of aliases){if(a.length<5)continue;const aw=a.split(' ');if(aw.length>4)continue;const tokens=input.split(' ');for(let i=0;i<=tokens.length-aw.length;i++){const cand=tokens.slice(i,i+aw.length).join(' '),d=editDistance(cand,a);if(d<=Math.min(2,Math.floor(a.length/5)))score=Math.max(score,30+a.length-d*5)}}}
  return {c,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 // Do not mistake a short spelling embedded in a longer matched character name for another hero.
 return hits.slice(0,limit);
}
function editDistance(a,b){if(Math.abs(a.length-b.length)>3)return 99;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next}return prev[b.length]}
function matchVariants(q){
 const t=' '+safeNorm(q)+' ';
 return V.variantGroups.flatMap((g,i)=>g.items.map(x=>({i,x,score:Math.max(0,...[x[0],x[1]].map(safeNorm).filter(a=>a.length>3&&t.includes(' '+a+' ')).map(a=>a.length))}))).filter(v=>v.score>0).sort((a,b)=>b.score-a.score);
}
function catalogAnswer(q){
 const text=safeNorm(q),matches=matchCatalog(q,4),has=(re)=>re.test(text), strong=matches.filter(x=>x.score>=60);
 const ent=[...W.artifacts.map(x=>({aliases:[x[1],x[2]],label:[x[1],x[2]],desc:[x[5],x[6]],who:x[7],tab:'artifacts'})),...W.worlds.map(x=>({aliases:[x[1],x[2]],label:[x[1],x[2]],desc:[x[5],x[6]],who:x[7],tab:'worlds'})),...W.cosmic.map(x=>({aliases:[x[0],x[1],x[2]],label:[x[1],x[2]],desc:[x[3],x[4]],who:x[5],tab:'cosmic'}))].map(x=>({...x,score:Math.max(0,...x.aliases.map(safeNorm).filter(a=>(' '+text+' ').includes(' '+a+' ')).map(a=>a.length))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const variants=matchVariants(q);const variant=variants[0];
 const compareStat=Object.keys(A.stats).find(k=>({strength:/fuerza|fuerte|strength|stronger/,speed:/velocidad|rapido|rapida|speed|faster/,intelligence:/inteligencia|inteligente|intelligence|smarter/,durability:/resisten|durability/,power:/poder|power/,combat:/habilidad de combate|combat/}[k]).test(text));
 if(strong.length>=2&&has(/compar|versus| vs |mas |more|stronger|faster|smarter|quien gana|who wins/)){
  const [a,b]=strong.map(x=>x.c),k=compareStat||'power',v1=a.stats[k],v2=b.stats[k];
  let desc=L('No hay una respuesta definitiva; depende de la historia y la versión.','There is no definitive answer; it depends on the story and version.');
  if(v1!=null&&v2!=null)desc+= ' '+L('En las estadísticas comunitarias de ','In the community ratings for ')+label(A.stats[k])+': '+name(a)+' '+v1+', '+name(b)+' '+v2+'. '+L('No son valores oficiales.','These are not official values.');
  return {title:L('Comparación de fichas','Profile comparison'),desc,ids:[a.id,b.id],compare:[a.id,b.id]};
 }
 if(variant&&(!strong.length||variant.score>Math.max(0,strong[0].score-60))&&!has(/compar|versus| vs |mas |more|stronger|faster|smarter/)){
 const x=variant.x,c=byName(x[4]);return {title:L(x[0],x[1]),desc:L(x[2],x[3])+'. '+L(x[5],x[6]),ids:c?[c.id]:[],variantIndex:variant.i};
 }
 if(ent&&(!strong.length||has(/que es |what is |donde |where |gema|stone|artefact|artifact|reino|realm/)&&ent.score>=Math.max(3,strong[0]?.score-65||0)))return {title:label(ent.label),desc:label(ent.desc),ids:[byName(ent.who)?.id].filter(Boolean),tab:ent.tab};
 if(strong.length){const c=strong[0].c;let desc=c.desc[prefs.lang];
  if(has(/poder|habilidad|power|abilit/))desc=pow(c)+'. '+label(V.powerInfo[c.power])+'. '+desc;
  else if(has(/familia|herman|hijo|padre|family|brother|sister|parent/)){const rel=V.relations.filter(x=>(x[0]===c.en||x[1]===c.en)&&x[2]==='family');desc=rel.length?rel.map(x=>{const n=x[0]===c.en?x[1]:x[0];return n+': '+L(x[3],x[4])}).join('. '):L('No hay un parentesco documentado para esta pregunta en el catálogo.','A family relationship for this question is not documented in the catalog.');}
  else if(has(/pelicula|actor|actriz|mcu|cine|movie|film|played/))desc=V.mcu[c.en]?label(V.mcu[c.en]):L('Aún no hay una ficha de MCU para este personaje.','There is no MCU profile for this character yet.');
  else if(has(/primera|debut|first appearance/))desc=c.first||L('Primera aparición no registrada.','First appearance not listed.');
  else if(has(/equipo|team/))desc=L('Grupo temático: ','Thematic group: ')+group(c)+'. '+L('Los equipos reales dependen de cada historia.','Actual teams depend on the story.');
  else if(has(/nombre real|identidad|real name|identity/))desc=c.real||L('Identidad no disponible.','Identity unavailable.');
  return {title:name(c),desc,ids:[c.id]};
 }
 const team=V.teams.find(x=>x.title.some(t=>(' '+text+' ').includes(' '+safeNorm(t)+' ')));
 if(team)return {title:label(team.title),desc:L('Algunos integrantes de las historias seleccionadas: ','Some members in the selected stories: ')+team.members.map(n=>byName(n)).filter(Boolean).map(name).join(', ')+'.',ids:team.members.map(n=>byName(n)?.id).filter(Boolean).slice(0,6)};
 const movie=A.movies.concat(V.moreMovies).map(x=>({x,score:Math.max(...[x[1],x[2]].map(s=>(' '+text+' ').includes(' '+safeNorm(s)+' ')?safeNorm(s).length:0))})).sort((a,b)=>b.score-a.score)[0];
 if(movie?.score){const x=movie.x;return {title:L(x[1],x[2]),desc:L('Año de estreno: ','Release year: ')+x[0]+'. '+L('Fase ','Phase ')+x[3]+'.',ids:[byName(x[4])?.id].filter(Boolean),universe:'movies'}}
 if(matches.length)return {title:L('Posibles personajes','Possible characters'),desc:L('¿Te refieres a alguno de estos personajes?','Do you mean one of these characters?'),ids:matches.map(x=>x.c.id)};
 return {title:L('Todavía no lo sé','I don’t know yet'),desc:L('No encontré una respuesta en las fichas. Intenta escribir el nombre de un personaje, artefacto, mundo o equipo. No inventaré una respuesta.','I did not find an answer in the profiles. Try a character, artifact, world or team name. I will not invent an answer.'),ids:[]};
}
function askView(){
 const r=askResult;
 return '<div class="detail-box ask-panel"><h2>'+L('¿Qué quieres saber?','What do you want to know?')+'</h2><form id="askForm"><label class="sr-only" for="askInput">'+L('Pregunta','Question')+'</label><input id="askInput" class="field" maxlength="180" value="'+escape(askText)+'" placeholder="'+L('¿Qué poderes tiene Spider-Man?','What powers does Spider-Man have?')+'"><button class="btn primary" type="submit">'+L('Preguntar','Ask')+'</button></form><div class="rowwrap">'+[['¿Qué es el vibranium?','What is vibranium?'],['¿Quién es más rápido, Thor o Hulk?','Who is faster, Thor or Hulk?'],['¿Dónde está Wakanda?','Where is Wakanda?']].map(x=>'<button class="chip" data-ask="'+escape(label(x))+'">'+escape(label(x))+'</button>').join('')+'</div><p class="stat-note">'+L('Consulta local basada en el catálogo. No es un chatbot generativo y no envía preguntas.','Local catalog lookup. Not a generative chatbot; questions are not sent.')+'</p></div>'+(r?'<article class="detail-box ask-answer" aria-live="polite"><h2>'+escape(r.title)+'</h2><p>'+escape(r.desc)+'</p>'+(r.ids.length?'<div class="ask-results">'+r.ids.map(id=>{const c=byId.get(id);return '<button data-id="'+id+'" class="ask-person">'+portrait(c)+'<strong>'+escape(name(c))+'</strong></button>'}).join('')+'</div>':'')+'<div class="rowwrap">'+(r.compare?button(L('Abrir comparador','Open comparison'),'ask-compare','primary'):'')+(r.tab?labLink(r.tab,L('Abrir enciclopedia','Open encyclopedia')):'')+(r.universe?universeBtn(r.universe,'MCU ›'):'')+(r.variantIndex!==undefined?'<button class="btn secondary" data-variant-open="'+r.variantIndex+'">'+L('Ver legado y variantes','View legacy and variants')+'</button>':'')+'</div><p class="stat-note">'+L('Fuente: fichas educativas de MarvelAtlas.','Source: MarvelAtlas educational profiles.')+'</p></article>':'');
}
function scanView(){
 return '<div class="scan-shell"><article class="detail-box scan-panel"><h2>'+L('Lee el nombre de tu carta','Read your card’s name')+'</h2><p>'+L('Centra una carta nítida y con el nombre visible. El reconocimiento lee texto y busca coincidencias; no identifica automáticamente cualquier ilustración.','Center a sharp card with its name visible. Recognition reads text and finds matches; it does not identify every illustration automatically.')+'</p><div class="scan-preview">'+(scanURL?'<img src="'+escape(scanURL)+'" alt="'+L('Foto de la carta','Card photo')+'">':'<div><span>⌗</span><p>'+L('Toma o selecciona una foto','Take or select a photo')+'</p></div>')+'</div><div class="rowwrap"><label class="btn primary scan-file">⌗ '+L('Tomar foto','Take photo')+'<input id="scanCamera" type="file" accept="image/*" capture="environment" '+(scanBusy?'disabled':'')+'></label><label class="btn secondary scan-file">'+L('Elegir foto','Choose photo')+'<input id="scanUpload" type="file" accept="image/*" '+(scanBusy?'disabled':'')+'></label>'+button(L('Limpiar','Clear'),'scan-clear','ghost')+'</div><p id="scanStatus" class="stat-note" role="status">'+escape(scanStatus||L('La foto se procesa en tu dispositivo. La primera lectura necesita Internet para cargar el motor OCR.','Your photo is processed on your device. The first scan needs internet to load the OCR engine.'))+'</p></article><article class="detail-box"><h2>'+L('Coincidencias','Matches')+'</h2><form id="scanForm"><input id="scanInput" class="field" maxlength="150" placeholder="'+L('O escribe el nombre','Or type the name')+'" value="'+escape(scanText)+'"><button class="btn secondary" type="submit">'+L('Buscar','Find')+'</button></form><div class="scan-results">'+(scanResult.length?scanResult.map(x=>'<div class="scan-match">'+portrait(x.c)+'<div><h3>'+escape(name(x.c))+'</h3><p>'+escape(x.c.real||group(x.c))+'</p><div class="rowwrap">'+linkProfile(x.c)+'<button class="btn secondary small '+(getFav(x.c)?'on':'')+'" data-fav="'+x.c.id+'">'+(getFav(x.c)?'♥':'♡')+'</button></div></div></div>').join(''):'<p class="stat-note">'+L('Confirma una coincidencia antes de guardar el personaje en tu álbum.','Confirm a match before saving the character to your album.')+'</p>')+scanVariantResults.map(v=>'<div class="scan-match text-only"><div class="variant-placeholder">✧</div><div><h3>'+N(v.x[0],v.x[1])+'</h3><p>'+L('Sin retrato verificado','No verified portrait')+'</p><button class="btn secondary small" data-variant-open="'+v.i+'">'+L('Ver variante','View variant')+'</button></div></div>').join('')+'</div></article></div>';
}
function clearScan(){scanSerial++;scanBusy=false;if(scanWorker){try{Promise.resolve(scanWorker.terminate()).catch(()=>{})}catch(e){}scanWorker=null}if(scanURL){try{URL.revokeObjectURL(scanURL)}catch(e){}scanURL=''}scanText='';scanResult=[];scanVariantResults=[];scanStatus=''}
function scanSearch(s,fuzzy=false){scanText=String(s||'').replace(/\s+/g,' ').slice(0,150);scanResult=matchCatalog(String(s||'').slice(0,1200),8,fuzzy);scanVariantResults=matchVariants(String(s||'').slice(0,1200)).filter(v=>!byName(v.x[4])).slice(0,3);if(scanVariantResults.length&&!fuzzy){const v=scanVariantResults[0];scanResult=scanResult.filter(x=>x.score>=100||x.score-60>=v.score)}if(!scanResult.length&&!scanVariantResults.length)scanStatus=L('No encontré el nombre. Prueba otra foto o escríbelo.','No matching name. Try another photo or type it.');else scanStatus=L('Revisa las coincidencias. La foto no se guarda.','Review the matches. The photo is not saved.');render()}
function loadOCR(){if(window.Tesseract)return Promise.resolve(window.Tesseract);if(ocrLoad)return ocrLoad;ocrLoad=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.async=true;const to=setTimeout(()=>{s.remove();reject(Error('timeout'))},20000);s.onload=()=>{clearTimeout(to);window.Tesseract?resolve(window.Tesseract):reject(Error('unavailable'))};s.onerror=()=>{clearTimeout(to);reject(Error('load'))};document.head.appendChild(s)}).catch(e=>{ocrLoad=null;throw e});return ocrLoad}
async function scanCard(file){
 if(!file)return;
 if((!file.type.startsWith('image/')&&!/\.(?:png|jpe?g|webp|heic|heif)$/i.test(file.name||''))||file.size>25*1024*1024){scanStatus=L('Elige una imagen de menos de 25 MB.','Choose an image under 25 MB.');render();return}
 clearScan();const token=scanSerial;scanURL=URL.createObjectURL(file);scanBusy=true;scanStatus=L('Preparando lectura local…','Preparing local recognition…');render();
 const currentScan=()=>token===scanSerial&&current==='lab'&&labTab==='scan';
 let worker=null,timer=null;const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>{timer=setTimeout(()=>rej(Error('timeout')),ms)})]).finally(()=>clearTimeout(timer));
 try{
  const T=await loadOCR();if(!currentScan())return;
  const pending=T.createWorker('eng',1,{logger:m=>{if(!currentScan())return;const o=$('#scanStatus');if(o)o.textContent=L('Leyendo texto','Reading text')+'… '+Math.round((m.progress||0)*100)+'%';},workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js'});
  pending.then(w=>{if(!currentScan()||!scanBusy)w.terminate().catch(()=>{})}).catch(()=>{});
  worker=await withTimeout(pending,65000);if(!currentScan()){await worker.terminate();return}scanWorker=worker;
  // Resize only locally for memory use. Keep original file fallback for unsupported canvas decoding.
  let local=file;
  try{const img=new Image();img.src=scanURL;await img.decode();const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);local=canvas}catch(e){}
  const result=await withTimeout(worker.recognize(local,{rotateAuto:true}),65000);if(!currentScan())return;
  scanBusy=false;scanSearch(result.data.text,true);
 }catch(e){if(currentScan()){scanBusy=false;scanStatus=L('No pude leer la carta. Escribe el nombre o intenta una foto más clara; comprueba la conexión.','Could not read the card. Type the name or try a clearer photo; check your connection.');render()}}
 finally{if(worker)try{await worker.terminate()}catch(e){}if(scanWorker===worker)scanWorker=null}
}
function glyph(e){return ({star:'✦',moon:'☾',bolt:'ϟ',leaf:'❋',orbit:'◎',shield:'◇'})[e]||'✦'}
function heroArt(h){
 const color=/^#[0-9a-fA-F]{6}$/.test(h.body)?h.body:'#385bce',accent=/^#[0-9a-fA-F]{6}$/.test(h.accent)?h.accent:'#f6bc51';
 return '<div class="hero-builder-art" style="--hero-body:'+color+';--hero-accent:'+accent+'" aria-label="'+escape(h.name||L('Tu héroe original','Your original hero'))+'"><div class="hero-halo"></div>'+(h.cape?'<div class="hero-cape"></div>':'')+'<div class="hero-leg left"></div><div class="hero-leg right"></div><div class="hero-arm left"></div><div class="hero-arm right"></div><div class="hero-torso"><span>'+glyph(h.emblem)+'</span></div><div class="hero-head"><div class="hero-mask"><i></i><i></i></div></div><div class="hero-platform"></div></div>';
}
function studioView(){
 const h=studioDraft,sel=(id,items,value)=>fieldSelect(id,items,value,id);
 return '<div class="studio-layout"><div class="studio-preview">'+heroArt(h)+'<h2 id="heroPreviewName">'+escape(h.name||L('Tu héroe','Your hero'))+'</h2><p id="heroPreviewPower">'+escape(label(A.powers[h.power]))+'</p></div><article class="detail-box studio-fields"><label>'+L('Nombre original','Original name')+'<input class="field" id="heroName" maxlength="30" value="'+escape(h.name)+'" placeholder="'+L('Ej. Guardián Solar','E.g. Solar Guardian')+'"></label><label>'+L('Habilidad','Ability')+sel('heroPower',Object.entries(A.powers).map(([k,v])=>[k,label(v)]),h.power)+'</label><div class="studio-colors"><label>'+L('Traje','Suit')+' <input type="color" id="heroBody" value="'+escape(h.body)+'"></label><label>'+L('Detalle','Accent')+' <input type="color" id="heroAccent" value="'+escape(h.accent)+'"></label></div><label>'+L('Emblema','Emblem')+sel('heroEmblem',['star','moon','bolt','leaf','orbit','shield'].map(x=>[x,glyph(x)]),h.emblem)+'</label><label class="checkline"><input id="heroCape" type="checkbox" '+(h.cape?'checked':'')+'>'+L('Usar capa','Wear a cape')+'</label><label>'+L('Su historia','Their story')+'<textarea class="field" id="heroStory" maxlength="240" rows="3" placeholder="'+L('¿A quién ayuda? ¿Qué le gusta?','Who do they help? What do they enjoy?')+'">'+escape(h.story)+'</textarea></label><div class="rowwrap">'+button(L('Guardar héroe','Save hero'),'hero-save','primary')+button(L('Diseñar otro','Design another'),'hero-new','secondary')+'</div><p class="stat-note">'+L('Diseño original local, no un personaje oficial de Marvel.','Original local design, not an official Marvel character.')+'</p></article></div>'+titleBlock(L('Mis creaciones','My creations'))+(prefs.heroes.length?'<div class="hero-collection">'+prefs.heroes.map((x,i)=>'<article class="detail-box">'+heroArt(x)+'<h3>'+escape(x.name)+'</h3><p>'+escape(label(A.powers[x.power]))+'</p><p>'+escape(x.story)+'</p><div class="rowwrap"><button class="btn secondary small" data-hero-load="'+i+'">'+L('Editar copia','Edit copy')+'</button><button class="btn ghost small" data-hero-delete="'+i+'">'+L('Eliminar','Delete')+'</button></div></article>').join('')+'</div>':'<div class="empty">'+L('Tus personajes originales aparecerán aquí.','Your original characters will appear here.')+'</div>');
}
function cluesFor(c){return V.clueFacts[c.en]||[['Universo: '+A.groups[c.group][0],'Universe: '+A.groups[c.group][1]],[A.powers[c.power][0],A.powers[c.power][1]],['Identidad: '+c.real,'Identity: '+c.real]]}
const extraGamesList=()=>[
 ['shadow','◑',L('Siluetas y sombras','Silhouettes & shadows'),L('Reconoce personajes con sus retratos oscurecidos.','Recognize characters from darkened portraits.')],
 ['impostor','◎',L('Encuentra al impostor','Find the outsider'),L('Descubre quién no pertenece al equipo indicado.','Find who does not belong to the featured team.')],
 ['stats','⇄',L('Duelo de estadísticas','Stat challenge'),L('Compara los valores del catálogo, no una pelea.','Compare catalog ratings, not a fight.')],
 ['cinema','▷',L('Trivia de cine','Movie trivia'),L('Películas, títulos y años sin spoilers.','Films, titles and years without spoilers.')],
 ['reality','✧',L('Explorador del multiverso','Multiverse explorer'),L('Reconoce la realidad de una variante.','Recognize a variant’s reality.')],
 ['escape','▣',L('Escape del archivo','Archive escape'),L('Resuelve acertijos de conocimiento para restaurar el Atlas.','Solve knowledge puzzles to restore the Atlas.')]
];
const extraTypes=new Set(['shadow','impostor','stats','cinema','reality','escape']);
const eOpt=(key,t,c)=>({key:String(key),t,c});
const charOpt=c=>eOpt(c.id,name(c),c);
const eRound=(title,options,right,desc,extra={})=>({title,options:shuffle(options),right:String(right),desc,...extra});
function extraRounds(type){
 const count=difficulty==='easy'?6:difficulty==='medium'?8:10,choice=difficulty==='easy'?3:difficulty==='medium'?4:5;
 const movies=A.movies.concat(V.moreMovies).filter(m=>!prefs.kidMode||!/Deadpool/.test(m[2]));
 if(type==='shadow')return shuffle(pool()).slice(0,count).map(c=>eRound(L('¿Quién está detrás de la sombra?','Who is behind the shadow?'),[eOpt(c.id,name(c)),...shuffle(pool().filter(x=>x.id!==c.id&&name(x)!==name(c))).slice(0,choice-1).map(x=>eOpt(x.id,name(x)))],c.id,c.desc[prefs.lang],{image:c.id,shadow:true}));
 if(type==='impostor'){
  // Explicitly scoped to a selected roster; decoys are never taken from ambiguous teams.
  const villains=['Doctor Doom','Green Goblin','Doctor Octopus','Red Skull','Mysterio','Klaw','Dormammu','Apocalypse','Annihilus','Juggernaut'].map(byName).filter(Boolean);
  return Array.from({length:count},(_,i)=>{const t=V.teams[i%V.teams.length],members=t.members.map(byName).filter(Boolean),v=pick(villains.filter(c=>!t.members.includes(c.en)));return eRound(L('¿Quién no pertenece a esta selección de ','Who does not belong to this selected roster of ')+label(t.title)+'?',shuffle(members).slice(0,Math.min(choice-1,members.length)).map(charOpt).concat(charOpt(v)),v.id,L('El intruso es ','The outsider is ')+name(v)+'. '+L('La pregunta usa la selección del Atlas, no todas las continuidades.','The question uses the Atlas roster, not all continuities.'),{pictures:true})});
 }
 if(type==='stats'){
  const keys=['strength','speed','intelligence','durability','power'],p=pool();return Array.from({length:count},(_,i)=>{const k=keys[i%keys.length],valid=p.filter(x=>x.stats[k]!=null),first=pick(valid),other=pick(valid.filter(x=>x.id!==first.id&&x.stats[k]!==first.stats[k]));if(!other)return null;const win=first.stats[k]>other.stats[k]?first:other;return eRound(L('¿Quién tiene el valor más alto de ','Who has the higher catalog rating for ')+label(A.stats[k])+'?', [charOpt(first),charOpt(other)],win.id,name(first)+': '+first.stats[k]+' · '+name(other)+': '+other.stats[k]+'. '+L('Estimaciones de la comunidad, no valores oficiales.','Community estimates, not official values.'),{pictures:true})}).filter(Boolean);
 }
 if(type==='cinema')return shuffle(movies).slice(0,count).map((x,i)=>{
  if(i%2===0){const years=[...new Set(movies.map(m=>m[0]))].filter(y=>y!==x[0]);return eRound(L('¿En qué año se estrenó ','What year was ')+L(x[1],x[2])+'?', [eOpt(x[0],String(x[0])),...shuffle(years).slice(0,choice-1).map(y=>eOpt(y,String(y)))],x[0],L(x[1],x[2])+' · '+x[0]+'.')}
  const phase=x[3];return eRound(L('¿A qué fase pertenece ','Which phase includes ')+L(x[1],x[2])+'?', [eOpt(phase,L('Fase ','Phase ')+phase),...shuffle([1,2,3,4,5,6].filter(n=>n!==phase)).slice(0,choice-1).map(n=>eOpt(n,L('Fase ','Phase ')+n))],phase,L('Fase ','Phase ')+phase+'.');
 });
 if(type==='reality')return shuffle(W.universes).map(x=>eRound(L('¿En qué realidad se originó ','Which reality is the origin of ')+x[0]+'?', [eOpt(x[1],x[1]),...shuffle(W.universes.filter(a=>a[1]!==x[1])).slice(0,choice-1).map(a=>eOpt(a[1],a[1]))],x[1],x[1]+' · '+L(x[3],x[4])));
 // Original nonviolent puzzle story: recover the Atlas by answering knowledge questions.
 const steps=[
  [L('La sala de energía pide el nombre del material de Wakanda.','The energy room asks for Wakanda’s material.'),['Vibranium','Adamantium','Mjolnir'],0,L('Wakanda está relacionada con vibranium.','Wakanda is associated with vibranium.')],
  [L('El mapa estelar pregunta dónde vive Thor.','The star map asks where Thor lives.'),['Asgard','Latveria','Atlantis'],0,L('Thor está asociado con Asgard.','Thor is associated with Asgard.')],
  [L('El registro de mutantes busca a quien controla el clima.','The mutant registry asks who controls the weather.'),['Storm','Beast','Colossus'],0,L('Storm puede controlar el clima.','Storm can control the weather.')],
  [L('El laboratorio pregunta por el inventor Tony Stark.','The lab asks for inventor Tony Stark.'),['Iron Man','Ant-Man','Vision'],0,L('Tony Stark es Iron Man.','Tony Stark is Iron Man.')],
  [L('El archivo cósmico busca al viajero de la tabla.','The cosmic archive looks for the traveler with a board.'),['Silver Surfer','Groot','Watcher'],0,L('Es Silver Surfer.','It is Silver Surfer.')],
  [L('La última puerta pregunta cuál es el valor más importante de un equipo.','The final door asks what matters most to a team.'),[L('Cooperar','Cooperate'),L('Presumir','Boast'),L('Ignorar','Ignore')],0,L('Un equipo avanza colaborando.','A team moves forward by cooperating.')]
 ];
 return steps.map(([title,opts,right,desc],i)=>eRound(title,opts.map((t,j)=>eOpt(j,t)),right,desc,{room:i+1}));
}
function startExtra(type){
 if(current!=='games')go('games');quiz=null;mem=null;puzzle=null;squad=null;gameSerial++;extraSerial++;
 extraGame={type,rounds:extraRounds(type),i:0,score:0,selected:null,attempts:0,done:false};
 render();window.scrollTo(0,0);
}
function extraGameView(){
 const s=extraGame,t=extraGamesList().find(x=>x[0]===s.type);
 if(s.done)return '<button class="back" data-action="exit-game">‹ '+L('Otros juegos','Other games')+'</button><div class="game-area quiz-card"><div class="rank-medal">✓</div><h1>'+s.score+' / '+s.rounds.length+'</h1><h2>'+L('¡Misión completada!','Mission complete!')+'</h2><p>'+L('Puedes seguir aprendiendo y superar otra misión.','Keep learning and take on another mission.')+'</p>'+button(L('Jugar de nuevo','Play again'),'extra-replay','primary')+'</div>';
 const r=s.rounds[s.i],chosen=s.selected,escapeMode=s.type==='escape',retry=escapeMode&&chosen!==null&&chosen!==r.right;
 return '<button class="back" data-action="exit-game">‹ '+L('Otros juegos','Other games')+'</button><div class="game-area"><div class="game-top"><div><h2>'+escape(t[2])+'</h2><p>'+L('Reto ','Challenge ')+(s.i+1)+' / '+s.rounds.length+'</p></div><strong>'+s.score+' '+L('aciertos','correct')+'</strong></div>'+meter(s.i,s.rounds.length)+'<div class="quiz-card"><h3>'+escape(r.title)+'</h3>'+ (r.image?portrait(byId.get(r.image),'eager '+(chosen===null?'shadow-portrait':'')):'')+(escapeMode?'<div class="escape-visual"><span>▣</span><div class="escape-path">'+s.rounds.map((x,i)=>'<span class="'+(i<s.i?'open':i===s.i?'current':'')+'">'+(i<s.i?'✓':i+1)+'</span>').join('')+'</div></div>':'')+'<div class="'+(r.pictures?'extra-picture-answers':'answers')+'">'+r.options.map(o=>'<button data-extra-answer="'+escape(o.key)+'" class="answer '+(chosen===null?'':o.key===r.right?'correct':chosen===o.key?'wrong':'')+'" '+(chosen!==null?'disabled':'')+'>'+(r.pictures&&o.c?portrait(o.c):'')+'<strong>'+escape(o.t)+'</strong></button>').join('')+'</div>'+(chosen!==null?'<p class="feedback '+(chosen===r.right?'':'bad')+'">'+(chosen===r.right?L('¡Correcto! ','Correct! '):L('Casi. ','Almost. '))+escape(r.desc)+'</p>'+button(retry?L('Intentar de nuevo','Try again'):s.i===s.rounds.length-1?L('Ver resultado','See result'):L('Siguiente reto ›','Next challenge ›'),retry?'extra-retry':'extra-next','primary'):'')+'</div></div>';
}
function extraAnswer(key){
 if(!extraGame||extraGame.selected!==null||extraGame.done)return;
 const s=extraGame,r=s.rounds[s.i];if(!r.options.some(x=>x.key===key))return;
 s.selected=key;s.attempts++;
 if(key===r.right){s.score++;prefs.points+=10;save()}render();
}
function extraNext(){const s=extraGame;if(!s||s.done||s.selected===null||(s.type==='escape'&&s.selected!==s.rounds[s.i].right))return;if(s.i===s.rounds.length-1){s.done=true;complete(s.type)}else{s.i++;s.selected=null}render()}
function speakLocal(text){if(!('speechSynthesis' in window)){toast(L('Lectura no disponible','Read aloud unavailable'));return}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=prefs.lang==='es'?'es-MX':'en-US';u.rate=.88;speechSynthesis.speak(u)}catch(e){toast(L('Lectura no disponible','Read aloud unavailable'))}}
function v3Settings(){
 const accents=[['ruby','Rubí','Ruby'],['ocean','Azul cósmico','Cosmic blue'],['emerald','Esmeralda','Emerald'],['gold','Armadura dorada','Golden armor'],['violet','Magia violeta','Violet magic'],['ice','Hielo','Ice'],['night','Pantera nocturna','Night panther']];
 return '<article class="detail-box"><h2>'+L('Modo infantil y sin spoilers','Child-friendly & spoiler-free mode')+'</h2><label class="checkline"><input id="kidMode" type="checkbox" '+(prefs.kidMode?'checked':'')+'>'+L('Priorizar contenido para explorar en familia','Prioritize family exploration content')+'</label><p class="stat-note">'+L('Oculta películas de público adulto identificadas y reduce personajes de historias maduras en juegos aleatorios. Las fichas del catálogo siguen disponibles. Revisa la clasificación de cada película o cómic.','Hides identified mature-audience films and reduces characters from mature stories in random games. Catalog profiles remain available. Review each movie or comic rating.')+'</p></article><article class="detail-box"><h2>'+L('Colores del Atlas','Atlas colors')+'</h2><div class="accent-swatches">'+accents.map(([k,es,en])=>'<button class="accent-swatch '+(prefs.accent===k?'active':'')+'" data-accent-choice="'+k+'"><i style="background:'+({ruby:'#ff536a',ocean:'#458df4',emerald:'#2eb989',gold:'#e3aa39',violet:'#ac83e8',ice:'#56c9ec',night:'#8592b8'})[k]+'"></i>'+N(es,en)+'</button>').join('')+'</div></article><article class="detail-box"><h2>'+L('Sin conexión','Offline mode')+'</h2><p>'+L('El sitio y las fichas se guardan tras abrirlos en línea. Se conservan imágenes recientes cuando el navegador lo permite; el escáner puede requerir Internet.','The site and profiles are saved after opening online. Recent images are retained when the browser allows; scanning may require internet.')+'</p><p id="offlineStatus" class="stat-note" role="status">'+escape(offlineStatus||L('Comprueba la disponibilidad local.','Check local availability.'))+'</p>'+button(L('Comprobar modo sin conexión','Check offline availability'),'check-offline','secondary')+'</article><article class="detail-box"><h2>'+L('Referencias adicionales','Additional references')+'</h2><div class="source-list">'+W.sources.map(([t,u])=>'<a href="'+escape(u)+'" target="_blank" rel="noopener noreferrer">'+escape(t)+' ↗</a>').join('')+'<a href="https://github.com/naptha/tesseract.js" target="_blank" rel="noopener noreferrer">Tesseract.js (OCR)</a></div></article>';
}
async function checkOffline(){
 try{if(!('serviceWorker' in navigator)||!('caches' in window))throw Error('unsupported');const reg=await navigator.serviceWorker.getRegistration();if(!reg?.active)throw Error('loading');const keys=await caches.keys(),shell=keys.find(x=>x==='marvelatlas-shell-v3.2'),images=keys.find(x=>x==='marvelatlas-images-v3'),n=images?(await (await caches.open(images)).keys()).length:0;if(!shell)throw Error('no cache');offlineStatus=L('Aplicación guardada. Retratos recientes: ','App saved. Recent portraits: ')+n+'. '+L('El navegador puede liberar el almacenamiento.','The browser may free storage.')}catch(e){offlineStatus=L('El modo sin conexión aún no está listo en este navegador. Abre el Atlas por Internet y vuelve a comprobar.','Offline mode is not ready in this browser. Open the Atlas online and check again.')}if(current==='settings'){const el=$('#offlineStatus');if(el)el.textContent=offlineStatus}
}

function render(){
 renderNav();
 let content=({home,explore,detail,universe,compare,album,games,settings,academy,lab})[current]||home;
 el.innerHTML=content();
 if(current==='explore')updateResults();else bindImages();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.variantOpen!==undefined){variantIndex=Number(d.variantOpen);openUniverse('variants');return}
 if(d.lab){showLab(d.lab);return}
 if(d.ask){askText=d.ask;askResult=catalogAnswer(askText);showLab('ask');return}
 if(d.extraAnswer!==undefined){extraAnswer(d.extraAnswer);return}
 if(d.accentChoice){prefs.accent=d.accentChoice;save();render();return}
 if(d.journey){journeyId=d.journey==='list'?'':d.journey;journeyStep=0;journeyAnswer=null;journeyOrder=shuffle([1,2,3]);render();return}
 if(d.journeyAnswer!==undefined&&journeyAnswer===null){journeyAnswer=Number(d.journeyAnswer);if(journeyAnswer===1&&!prefs.journeys.includes(journeyId)){prefs.journeys.push(journeyId);prefs.points+=25;complete('journey')}render();return}
 if(d.heroLoad!==undefined){const h=prefs.heroes[Number(d.heroLoad)];if(h){studioDraft={...h};render();window.scrollTo(0,0)}return}
 if(d.heroDelete!==undefined){if(confirm(L('¿Eliminar esta creación?','Delete this creation?'))){prefs.heroes.splice(Number(d.heroDelete),1);save();render()}return}

 if(d.nav){if(d.nav==='games'){quiz=null;mem=null;puzzle=null;squad=null;extraGame=null;gameSerial++}go(d.nav);return}
 if(d.id){go('detail',Number(d.id));return}
 if(d.fav){fav(byId.get(Number(d.fav)));return}
 if(d.group){filters={...filters,q:'',group:d.group,power:'',role:'',limit:24};go('explore');return}
 if(d.roleFilter!==undefined){filters.role=d.roleFilter;filters.limit=24;document.querySelectorAll('[data-role-filter]').forEach(x=>x.classList.toggle('active',x.dataset.roleFilter===filters.role));updateResults();return}
 if(d.universe){openUniverse(d.universe,d.focus);return}
 if(d.album){albumMode=d.album;render();return}
 if(d.compare){let a=Number(d.compare);compareIds=[a,compareIds[1]===a?C.find(c=>c.id!==a).id:compareIds[1]];go('compare');return}
 if(d.level){difficulty=d.level;render();return}
 if(d.game){startGame(d.game);return}
 if(d.answer!==undefined){answer(d.answer);return}
 if(d.flip!==undefined){flip(Number(d.flip));return}
 if(d.detailMode){detailMode=d.detailMode;render();return}
 if(d.relFocus){relationFocus=d.relFocus;relationFilter='';render();return}
 if(d.relFilter!==undefined){relationFilter=d.relFilter;render();return}
 if(d.part!==undefined){anatomyPart=Number(d.part);render();return}
 if(d.powerFocus){powerFocus=d.powerFocus;render();return}
 if(d.movieOrder){movieOrder=d.movieOrder;render();return}
 if(d.squad&&squad&&squad.result!==true){const id=Number(d.squad);if(squad.selected.includes(id))squad.selected=squad.selected.filter(x=>x!==id);else if(squad.selected.length<squad.correct.length)squad.selected.push(id);squad.result=null;render();return}
 if(d.puzzle!==undefined&&puzzle&&!puzzle.done){const i=Number(d.puzzle);if(puzzle.selected===null)puzzle.selected=i;else if(puzzle.selected===i)puzzle.selected=null;else{[puzzle.tiles[i],puzzle.tiles[puzzle.selected]]=[puzzle.tiles[puzzle.selected],puzzle.tiles[i]];puzzle.selected=null;puzzle.moves++;if(puzzle.tiles.every((v,j)=>v===j)){puzzle.done=true;prefs.points+=30;complete('puzzle')}}render();return}
 if(d.speak){speak(Number(d.person),d.speak);return}
 switch(d.action){
 case 'extra-replay':if(extraGame)startExtra(extraGame.type);break;
 case 'extra-next':extraNext();break;
 case 'extra-retry':if(extraGame){extraGame.selected=null;render()}break;
 case 'ask-compare':if(askResult?.compare){compareIds=askResult.compare.slice();go('compare')}break;
 case 'scan-clear':clearScan();render();break;
 case 'journey-next':{const j=W.journeys.find(x=>x.id===journeyId),c=byName(j?.members[journeyStep]);if(c)mark(c);if(j)journeyStep=Math.min(journeyStep+1,j.members.length);render();break;}
 case 'journey-retry':journeyAnswer=null;journeyOrder=shuffle([1,2,3]);render();break;
 case 'journey-finish':journeyId='';journeyStep=0;journeyAnswer=null;render();break;
 case 'journey-speech':{const j=W.journeys.find(x=>x.id===journeyId),c=byName(j?.members[journeyStep]);if(c)speakLocal(name(c)+'. '+c.desc[prefs.lang]);break;}
 case 'hero-save':if(!studioDraft.name.trim()){toast(L('Elige un nombre para tu héroe','Choose a hero name'));break}if(prefs.heroes.length>=12){toast(L('Álbum de creaciones lleno (12)','Creation album full (12)'));break}prefs.heroes.push({...studioDraft,name:studioDraft.name.trim()});save();toast(L('¡Héroe guardado!','Hero saved!'));render();break;
 case 'hero-new':studioDraft={name:'',power:'energy',body:'#385bce',accent:'#f6bc51',emblem:'star',cape:true,story:''};render();break;
 case 'check-offline':checkOffline();break;

 case 'read-bio':speakStory(byId.get(detailId));break;
 case 'more-clue':if(quiz&&quiz.hint<3){quiz.hint++;render()}break;
 case 'explore-power':filters={...filters,q:'',group:'',power:powerFocus,role:'',limit:24};go('explore');break;
 case 'check-squad':if(squad&&squad.selected.length===squad.correct.length&&!squad.result){squad.result=squad.selected.every(id=>squad.correct.includes(id));if(squad.result){prefs.points+=30;complete('squad')}render()}break;
 case 'replay-squad':startGame('squad');break;
 case 'replay-puzzle':startGame('puzzle');break;
 case 'back':go(detailBack,null,{restore:true});break;
 case 'more':filters.limit+=24;updateResults();break;
 case 'exit-game':quiz=null;mem=null;puzzle=null;squad=null;extraGame=null;gameSerial++;render();window.scrollTo(0,0);break;
 case 'next-question':nextQuestion();break;
 case 'replay-quiz':startGame(quiz.type);break;
 case 'replay-memory':startGame('memory');break;
 case 'reset':if(confirm(L('¿Borrar favoritos, personajes vistos, rutas, puntos y creaciones de este dispositivo?','Clear favorites, viewed characters, journeys, points and creations on this device?'))){prefs.favs=[];prefs.seen=[];prefs.points=0;prefs.wins=0;prefs.completed={};prefs.daily=[];prefs.journeys=[];prefs.heroes=[];save();render();toast(L('Progreso restablecido','Progress reset'))}break;
 }
});
document.addEventListener('submit',e=>{if(e.target.id==='askForm'){e.preventDefault();askText=$('#askInput').value.trim().slice(0,180);if(askText){askResult=catalogAnswer(askText);render()}}else if(e.target.id==='scanForm'){e.preventDefault();scanSearch($('#scanInput').value)}});
document.addEventListener('input',e=>{const id=e.target.id,v=e.target.value;if(id==='heroName'){studioDraft.name=v.slice(0,30);const n=$('#heroPreviewName');if(n)n.textContent=studioDraft.name||L('Tu héroe','Your hero');return}if(id==='heroStory'){studioDraft.story=v.slice(0,240);return}if(id==='askInput'){askText=v;return}if(id==='scanInput'){scanText=v;return}if(e.target.id==='search'){filters.q=e.target.value;filters.limit=24;updateResults()}else if(e.target.id==='nameSetting'){prefs.name=e.target.value.trim().slice(0,30);save();$('#profileName').textContent=prefs.name||L('Explorador','Explorer')}});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='labFilter'){labFilter=value;render()}
 else if(id==='familySelect'){familyIndex=Number(value);render()}
 else if(id==='evolutionSelect'){evolutionWho=value;render()}
 else if(id==='scanCamera'||id==='scanUpload'){scanCard(e.target.files?.[0])}
 else if(id==='kidMode'){prefs.kidMode=e.target.checked;save();render()}
 else if(id==='heroPower'||id==='heroBody'||id==='heroAccent'||id==='heroEmblem'||id==='heroCape'){studioDraft[id==='heroPower'?'power':id==='heroBody'?'body':id==='heroAccent'?'accent':id==='heroEmblem'?'emblem':'cape']=id==='heroCape'?e.target.checked:value;render()}
 else if(id==='variantSelect'){variantIndex=Number(value);render()}
 else if(id==='relationSelect'){relationFocus=value;relationFilter='';render()}
 else if(id==='anatomySelect'){anatomyFocus=value;anatomyPart=0;render()}
 else if(id==='gearSelect'){gearFocus=value;render()}
 else if(id==='phaseSelect'){moviePhase=Number(value);render()}
 else if(id==='groupFilter' ||id==='powerFilter'||id==='sortFilter'){filters[id==='groupFilter'?'group':id==='powerFilter'?'power':'sort']=value;filters.limit=24;updateResults()}
 else if(id==='compareA'||id==='compareB'){compareIds[id==='compareA'?0:1]=Number(value);render()}
 else if(id==='languageSetting'||id==='themeSetting'||id==='accentSetting'){prefs[id==='languageSetting'?'lang':id==='themeSetting'?'theme':'accent']=value;save();render()}
});
window.addEventListener('popstate',readRoute);
readRoute();
})();
