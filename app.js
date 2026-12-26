(() => {
'use strict';
const C=window.CHARACTERS||[], A=window.ATLAS, $=s=>document.querySelector(s), STORE='marvelatlas.v1';
let prefs={lang:'es',theme:'dark',accent:'ruby',name:'',favs:[],seen:[],points:0,wins:0};
try{const old=JSON.parse(localStorage.getItem(STORE)||'{}');prefs={...prefs,...old};if(!Array.isArray(prefs.favs))prefs.favs=[];if(!Array.isArray(prefs.seen))prefs.seen=[]}catch(e){}
const byId=new Map(C.map(x=>[x.id,x])), byName=n=>C.find(x=>x.en===n);
const roleOverrides={'Deadpool':'neutral','Venom':'neutral','Loki':'neutral','Magneto':'neutral','Galactus':'neutral','Black Cat':'neutral','Nebula':'neutral','Emma Frost':'neutral','Mystique':'neutral','Doctor Doom':'bad','Thanos':'bad','Scarlet Witch':'neutral','Shadow King':'bad','Fin Fang Foom':'bad','Ymir':'bad','Siryn':'good','Mach-IV':'good','Frenzy':'neutral','Feral':'neutral','Ares':'neutral','Beyonder':'neutral','Namor':'neutral','Anti-Venom':'neutral','Ego':'neutral','Destroyer':'neutral','Sentry':'neutral','Mimic':'neutral','Phoenix':'neutral','Hydro-Man':'bad'};
const role=c=>roleOverrides[c.en]||c.role;
const L=(es,en)=>prefs.lang==='en'?en:es, label=a=>a?.[prefs.lang==='en'?1:0]||'', name=c=>prefs.lang==='en'?c.en:c.es, group=c=>label(A.groups[c.group]), pow=c=>label(A.powers[c.power]);
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(prefs))}catch(e){}};
const getFav=c=>prefs.favs.includes(c.id), getSeen=c=>prefs.seen.includes(c.id);
const el=$('#main');let current='home',detailId=null,detailBack='explore',scrollMemory=0,filters={q:'',group:'',power:'',role:'',sort:'featured',limit:24},universeTab='teams',albumMode='favs',compareIds=[C[1]?.id,C.find(x=>x.en==='Doctor Doom')?.id],difficulty='easy',quiz=null,mem=null,gameSerial=0,toastId=null;
const shuffle=arr=>{let a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const portrait=(c,extra='')=>c?'<div class="portrait '+extra+'"><img '+(extra.includes('eager')?'fetchpriority="high"':'loading="lazy"')+' src="'+escape(c.image)+'" alt="'+escape(name(c))+'" width="480" height="640"><span class="missing" aria-hidden="true">'+escape(name(c).slice(0,2).toUpperCase())+'</span></div>':'<div class="portrait failed"><span class="missing" style="display:block">MA</span></div>';
const button=(txt,action,cls='secondary',extra='')=>'<button class="btn '+cls+'" data-action="'+action+'" '+extra+'>'+txt+'</button>';
const navBtn=(txt,route,cls='secondary')=>'<button class="btn '+cls+'" data-nav="'+route+'">'+txt+'</button>';
const section=(title,sub='')=>'<div class="page-title"><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
const roleTag=c=>'<span class="role '+role(c)+'">'+escape(label(A.roles[role(c)]))+'</span>';
const navs=()=>[['home','⌂',L('Inicio','Home')],['explore','▤',L('Personajes','Characters')],['universe','◈',L('Universo','Universe')],['games','✦',L('Juegos','Games')],['compare','⇄',L('Comparar','Compare')],['album','♡',L('Álbum','Album')]];
function renderNav(){
 $('#desktopNav').innerHTML=navs().map(([r,i,t])=>'<button class="navbtn '+(current===r||current==='detail'&&r==='explore'?'active':'')+'" data-nav="'+r+'">'+escape(t)+'</button>').join('');
 $('#bottomNav').innerHTML=navs().filter(([r])=>r!=='compare').map(([r,i,t])=>'<button class="navbtn '+(current===r||current==='detail'&&r==='explore'?'active':'')+'" data-nav="'+r+'"><span aria-hidden="true" class="navicon">'+i+'</span><span>'+escape(t)+'</span></button>').join('');
 $('#profileName').textContent=prefs.name||L('Explorador','Explorer');
 $('#profileButton').setAttribute('aria-label',L('Configuración','Settings'));
 document.documentElement.lang=prefs.lang; $('#desktopNav').setAttribute('aria-label',L('Menú principal','Main menu')); $('#bottomNav').setAttribute('aria-label',L('Navegación','Navigation')); $('.skip').textContent=L('Saltar al contenido','Skip to content');
 document.documentElement.dataset.theme=prefs.theme==='light'?'light':'dark';
 document.documentElement.dataset.accent=prefs.accent;
 document.querySelector('meta[name="theme-color"]').content=prefs.theme==='light'?'#f4f4f9':'#141623';
}
function go(route,id=null,{replace=false,restore=false}={}){
 if(current==='detail'&&route!=='detail')detailId=null;
 if(route==='detail'&&current!=='detail'){detailBack=current==='detail'?'explore':current;scrollMemory=window.scrollY;}
 current=route;detailId=id;if(route!=='games'){gameSerial++;quiz=null;mem=null}
 const hash=route==='detail'?'#character/'+id:'#'+route;
 if(location.hash!==hash){history[replace?'replaceState':'pushState'](null,'',hash)}
 render();if(restore) requestAnimationFrame(()=>window.scrollTo({top:scrollMemory,behavior:'instant'}));else window.scrollTo({top:0,behavior:'instant'});
}
function readRoute(){const hash=location.hash.slice(1);const m=hash.match(/^character\/(\d+)$/);if(m&&byId.has(Number(m[1]))){current='detail';detailId=Number(m[1])}else{current=['home','explore','universe','games','compare','album','settings'].includes(hash)?hash:'home';detailId=null}if(current!=='games'){gameSerial++;quiz=null;mem=null}render();window.scrollTo(0,0)}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>e.classList.remove('show'),1900)}
function mark(c){if(!getSeen(c)){prefs.seen.push(c.id);save()}}
function fav(c){if(!c)return;if(getFav(c)){prefs.favs=prefs.favs.filter(i=>i!==c.id);toast(L('Eliminado de tu álbum','Removed from your album'))}else{prefs.favs.push(c.id);toast(L('Guardado en tu álbum','Added to your album'))}save();document.querySelectorAll('[data-fav="'+c.id+'"]').forEach(b=>{b.classList.toggle('on',getFav(c));b.setAttribute('aria-pressed',String(getFav(c)));if(b.classList.contains('favorite-btn'))b.innerHTML=(getFav(c)?'♥ ':'♡ ')+(getFav(c)?L('En mi álbum','In my album'):L('Guardar en mi álbum','Add to my album'));else b.textContent=getFav(c)?'♥':'♡'});if(current==='album')render()}
function card(c){return '<article class="charcard"><button class="fav '+(getFav(c)?'on':'')+'" data-fav="'+c.id+'" aria-label="'+escape(L('Guardar personaje','Save character')+' '+name(c))+'" aria-pressed="'+getFav(c)+'">'+(getFav(c)?'♥':'♡')+'</button><button class="card-open" data-id="'+c.id+'">'+portrait(c)+'<div class="card-body"><h3>'+escape(name(c))+'</h3><p>'+escape(group(c))+'</p>'+roleTag(c)+'</div></button></article>'}
function heroPic(n){const c=byName(n);return c?'<button class="hero-pic" data-id="'+c.id+'"><img src="'+escape(c.image)+'" alt="'+escape(name(c))+'" width="480" height="640"><span>'+escape(name(c))+'</span></button>':''}
function home(){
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
function filtered(){let q=norm(filters.q.trim());let arr=C.filter(c=>(!q||norm([c.en,c.es,c.real,group(c),pow(c),c.desc.es,c.desc.en].join(' ')).includes(q))&&(!filters.group||c.group===filters.group)&&(!filters.power||c.power===filters.power)&&(!filters.role||role(c)===filters.role));if(filters.sort!=='featured')arr.sort((a,b)=>name(a).localeCompare(name(b),prefs.lang)*(filters.sort==='az'?1:-1));return arr}
function updateResults(){let arr=filtered(), shown=arr.slice(0,filters.limit);$('#resultCount').textContent=arr.length+' '+(arr.length===1?L('personaje','character'):L('personajes','characters'));$('#results').innerHTML=arr.length?'<div class="cardgrid">'+shown.map(card).join('')+'</div>'+(arr.length>shown.length?'<div class="loadmore">'+button(L('Mostrar más','Show more'),'more','secondary')+'</div>':''):'<div class="empty">'+L('No encontré personajes. Prueba otra búsqueda.','No characters found. Try another search.')+'</div>';bindImages()}
function statBars(c){return '<div class="stat-list">'+Object.entries(A.stats).map(([key,v])=>{const s=c.stats[key];return '<div class="stat-row"><span>'+escape(label(v))+'</span><div class="track"><div class="bar" style="width:'+(s??0)+'%"></div></div><b>'+(s??'—')+'</b></div>'}).join('')+'</div><p class="stat-note">'+L('Escala comunitaria (0–100), orientativa y no oficial. No define quién ganaría.','Community scale (0–100), illustrative and unofficial. It does not decide who would win.')+'</p>'}
function detail(){
 const c=byId.get(detailId);if(!c)return '<div class="empty">'+L('Personaje no disponible.','Character unavailable.')+'</div>';mark(c);
 const related=C.filter(x=>x.id!==c.id&&x.group===c.group).slice(0,6);
 const facts=[[L('Identidad','Identity'),c.real],[L('Universo temático','Thematic universe'),group(c)],[L('Habilidad principal','Main ability'),pow(c)],[L('Primera aparición (cómics)','First appearance (comics)'),c.first],[L('Estatura','Height'),c.height],[L('Peso','Weight'),c.weight]].filter(x=>x[1]);
 return '<button class="back" data-action="back">‹ '+L('Volver','Back')+'</button><section class="detail"><div class="detail-art">'+portrait(c,'eager')+'</div><div class="detail-info"><div class="title-line"><div class="rowwrap" style="margin-bottom:7px">'+roleTag(c)+'<span class="chip">'+L('Cómics','Comics')+'</span></div><h1>'+escape(name(c))+'</h1>'+(c.real?'<div class="detail-sub">'+escape(c.real)+'</div>':'')+'</div>'+
 '<div class="detail-actions"><button class="btn secondary" data-speak="es" data-person="'+c.id+'">◖ '+L('Escuchar ES','Listen ES')+'</button><button class="btn secondary" data-speak="en" data-person="'+c.id+'">◖ '+L('Escuchar EN','Listen EN')+'</button><button class="btn secondary favorite-btn '+(getFav(c)?'on':'')+'" data-fav="'+c.id+ '" aria-pressed="'+getFav(c)+'">'+(getFav(c)?'♥ '+L('En mi álbum','In my album'):'♡ '+L('Guardar en mi álbum','Add to my album'))+'</button><button class="btn secondary" style="grid-column:1/-1" data-compare="'+c.id+'">⇄ '+L('Comparar personaje','Compare character')+'</button></div>'+
 '<article class="detail-box"><h2>'+L('¿Quién es?','Who is this?')+'</h2><p>'+escape(c.desc[prefs.lang])+'</p></article><article class="detail-box"><h2>'+L('Identidad y habilidades','Identity & abilities')+'</h2><div class="facts">'+facts.map(([k,v])=>'<div class="fact"><span>'+escape(k)+'</span><strong>'+escape(v)+'</strong></div>').join('')+'</div></article><article class="detail-box"><h2>'+L('Nivel de habilidades','Ability levels')+'</h2>'+statBars(c)+'</article></div></section>'+
 (related.length?'<div class="section-head"><div><h2>'+L('Explora su universo','Explore this universe')+'</h2><p>'+escape(group(c))+'</p></div><button class="btn secondary small" data-group="'+escape(c.group)+'">'+L('Ver todos','See all')+'</button></div><div class="cardgrid">'+related.map(card).join('')+'</div>':'');
}
function universe(){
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
function album(){
 const a=C.filter(c=>albumMode==='favs'?getFav(c):getSeen(c));
 return section(L('Mi álbum','My album'),L('Tus personajes favoritos y los que ya descubriste.','Your favorite characters and ones you have discovered.'))+'<div class="quick"><div class="quick-tile"><strong class="accent">'+prefs.favs.length+'</strong><span>'+L('Favoritos','Favorites')+'</span></div><div class="quick-tile"><strong>'+prefs.seen.length+' / '+C.length+'</strong><span>'+L('Descubiertos','Discovered')+'</span></div><div class="quick-tile"><strong>'+prefs.points+'</strong><span>'+L('Puntos','Points')+'</span></div></div><div class="knowledge-tabs"><button class="chip '+(albumMode==='favs'?'active':'')+'" data-album="favs">♡ '+L('Favoritos','Favorites')+'</button><button class="chip '+(albumMode==='seen'?'active':'')+'" data-album="seen">'+L('Descubiertos','Discovered')+'</button></div>'+(a.length?'<div class="cardgrid">'+a.map(card).join('')+'</div>':'<div class="empty"><h3>'+L('Tu colección comienza aquí','Your collection begins here')+'</h3><p style="margin:10px 0 16px">'+L('Visita fichas y toca el corazón para guardar personajes.','Open profiles and tap the heart to save characters.')+'</p>'+navBtn(L('Explorar personajes','Explore characters'),'explore','primary')+'</div>');
}
const gamesList=()=>[
 ['photo','◉',L('¿Quién es?','Who is it?'),L('Reconoce al personaje de la imagen.','Recognize the character in the picture.')],
 ['power','⚡',L('Superpoderes','Superpowers'),L('Identifica su habilidad principal.','Identify their main ability.')],
 ['team','◈',L('Universos','Universes'),L('Identifica su universo temático.','Identify their thematic universe.')],
 ['memory','▦',L('Memorama','Memory match'),L('Encuentra las parejas de personajes.','Find matching character pairs.')]
];
function levelSelect(){return '<div class="chips">'+[['easy',L('Fácil','Easy')],['medium',L('Medio','Medium')],['hard',L('Difícil','Hard')]].map(([k,v])=>'<button class="chip '+(difficulty===k?'active':'')+'" data-level="'+k+'">'+v+'</button>').join('')+'</div>'}
function pool(){return difficulty==='easy'?C.slice(0,45):difficulty==='medium'?C.slice(0,120):C}
function startGame(type){
 gameSerial++;quiz=null;mem=null;
 if(type==='memory'){
  const pairs=difficulty==='easy'?4:difficulty==='medium'?6:8, selected=shuffle(pool()).slice(0,pairs);
  mem={cards:shuffle(selected.flatMap(c=>[{id:c.id},{id:c.id}])),open:[],matched:[],moves:0,lock:false,done:false};
 }else{quiz={type,questions:shuffle(pool()).slice(0,10),i:0,score:0,chosen:null,options:null,done:false};prepareQuestion()}
 render();window.scrollTo(0,0);
}
function prepareQuestion(){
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
function nextQuestion(){if(!quiz||quiz.chosen===null)return;if(quiz.i===quiz.questions.length-1){quiz.done=true;prefs.wins++;save()}else{quiz.i++;prepareQuestion()}render()}
function flip(index){
 if(!mem||mem.lock||mem.done||mem.matched.includes(index)||mem.open.includes(index))return;
 mem.open.push(index);
 if(mem.open.length===2){
  mem.moves++;const [x,y]=mem.open;
  if(mem.cards[x].id===mem.cards[y].id){mem.matched.push(x,y);mem.open=[];prefs.points+=10;save();if(mem.matched.length===mem.cards.length){mem.done=true;prefs.wins++;save()}}
  else{mem.lock=true;const token=gameSerial;setTimeout(()=>{if(mem&&token===gameSerial){mem.open=[];mem.lock=false;render()}},900)}
 }
 render();
}
function games(){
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
 return back+'<div class="game-area"><div class="game-top"><div><h2>'+gamesList().find(x=>x[0]===type)[2]+'</h2><p>'+L('Pregunta ','Question ')+(q.i+1)+' / '+q.questions.length+'</p></div><strong>'+q.score+' '+(q.score===1?L('correcta','correct'):L('correctas','correct'))+'</strong></div><div class="quiz-card"><h3>'+title+'</h3>'+portrait(c,'eager')+(type!=='photo'?'<h3>'+escape(name(c))+'</h3>':'')+'<div class="answers">'+q.options.map(v=>'<button class="answer '+(q.chosen===null?'':v===correct?'correct':q.chosen===v?'wrong':'')+'" data-answer="'+escape(v)+'" '+(q.chosen!==null?'disabled':'')+'>'+escape(labelOption(v))+'</button>').join('')+'</div><div class="feedback '+(q.chosen!==null&&q.chosen!==correct?'bad':'')+'" aria-live="polite">'+escape(feedback)+'</div>'+(q.chosen!==null?button(q.i===q.questions.length-1?L('Ver resultado','See result'):L('Siguiente pregunta ›','Next question ›'),'next-question','primary'):'')+'</div></div>';
}
function settings(){
 return section(L('Configuración','Settings'),L('Personaliza tu experiencia de exploración.','Personalize your exploration experience.'))+'<div class="settings"><article class="detail-box"><h2>'+L('Mi perfil','My profile')+'</h2><div class="setting"><div><strong>'+L('Nombre de explorador','Explorer name')+'</strong><p>'+L('Se guarda solo en este navegador.','Stored only in this browser.')+'</p></div><input class="field" id="nameSetting" value="'+escape(prefs.name)+'" maxlength="30" placeholder="'+L('Tu nombre','Your name')+'"></div><div class="setting"><div><strong>'+L('Idioma','Language')+'</strong></div><select class="field" id="languageSetting"><option value="es" '+(prefs.lang==='es'?'selected':'')+'>Español</option><option value="en" '+(prefs.lang==='en'?'selected':'')+'>English</option></select></div><div class="setting"><div><strong>'+L('Apariencia','Appearance')+'</strong></div><select class="field" id="themeSetting"><option value="dark" '+(prefs.theme==='dark'?'selected':'')+'>'+L('Oscuro','Dark')+'</option><option value="light" '+(prefs.theme==='light'?'selected':'')+'>'+L('Claro','Light')+'</option></select></div><div class="setting"><div><strong>'+L('Color de acento','Accent color')+'</strong></div><select class="field" id="accentSetting"><option value="ruby" '+(prefs.accent==='ruby'?'selected':'')+'>'+L('Rubí','Ruby')+'</option><option value="ocean" '+(prefs.accent==='ocean'?'selected':'')+'>'+L('Azul cósmico','Cosmic blue')+'</option><option value="emerald" '+(prefs.accent==='emerald'?'selected':'')+'>'+L('Esmeralda','Emerald')+'</option></select></div></article><article class="detail-box"><h2>'+L('Fuentes y créditos','Sources and credits')+'</h2><p class="source-note">'+L('Proyecto educativo no oficial, sin anuncios ni cuentas. Marvel y sus personajes pertenecen a sus titulares. Los retratos se enlazan a la fuente comunitaria en un formato uniforme de 480 × 640; no se redistribuyen como archivos del proyecto. Los textos educativos son originales y las estadísticas de la comunidad no son oficiales.','Unofficial educational project, with no ads or accounts. Marvel and its characters belong to their owners. Portraits are linked from the community source in a uniform 480 × 640 format; they are not redistributed as project files. Educational text is original and community stats are unofficial.')+'</p><p class="source-note" style="margin-top:12px"><a href="https://akabab.github.io/superhero-api/api/" target="_blank" rel="noopener noreferrer">Superhero API</a> · <a href="https://www.marvel.com/characters" target="_blank" rel="noopener noreferrer">Marvel Characters</a></p><p class="source-note" style="margin-top:12px">'+L('Los botones de pronunciación usan las voces disponibles en el dispositivo, no audios oficiales. Las versiones del MCU pueden diferir de las de cómics.','Pronunciation buttons use voices available on the device, not official audio. MCU versions may differ from comics.')+'</p></article><article class="detail-box"><h2>'+L('Progreso local','Local progress')+'</h2><p class="warning" style="margin-bottom:13px">'+L('El álbum, las fichas vistas y los puntos permanecen en este dispositivo. No se sincronizan con otros.','Your album, viewed profiles and points stay on this device. They do not sync to others.')+'</p>'+button(L('Restablecer progreso','Reset progress'),'reset','ghost')+'</article></div>';
}
function speak(id,l){const c=byId.get(id);if(!c)return;if(!('speechSynthesis' in window)){toast(L('La pronunciación no está disponible en este navegador.','Pronunciation is unavailable in this browser.'));return}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(l==='es'?c.es:c.en);u.lang=l==='es'?'es-MX':'en-US';u.rate=.88;const voices=speechSynthesis.getVoices();const v=voices.find(v=>v.lang.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(l));if(v)u.voice=v;u.onerror=()=>toast(L('No se pudo reproducir la pronunciación.','Could not play pronunciation.'));speechSynthesis.speak(u)}catch(e){toast(L('No se pudo reproducir la pronunciación.','Could not play pronunciation.'))}}
function bindImages(){document.querySelectorAll('.portrait img').forEach(img=>{const fail=()=>img.parentElement.classList.add('failed');img.onerror=fail;if(img.complete&&!img.naturalWidth)fail()})}
function render(){
 renderNav();
 let content=({home,explore,detail,universe,compare,album,games,settings})[current]||home;
 el.innerHTML=content();
 if(current==='explore')updateResults();else bindImages();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.nav){if(d.nav==='games'){quiz=null;mem=null;gameSerial++}go(d.nav);return}
 if(d.id){go('detail',Number(d.id));return}
 if(d.fav){fav(byId.get(Number(d.fav)));return}
 if(d.group){filters={...filters,q:'',group:d.group,power:'',role:'',limit:24};go('explore');return}
 if(d.roleFilter!==undefined){filters.role=d.roleFilter;filters.limit=24;document.querySelectorAll('[data-role-filter]').forEach(x=>x.classList.toggle('active',x.dataset.roleFilter===filters.role));updateResults();return}
 if(d.universe){universeTab=d.universe;render();return}
 if(d.album){albumMode=d.album;render();return}
 if(d.compare){let a=Number(d.compare);compareIds=[a,compareIds[1]===a?C.find(c=>c.id!==a).id:compareIds[1]];go('compare');return}
 if(d.level){difficulty=d.level;render();return}
 if(d.game){startGame(d.game);return}
 if(d.answer!==undefined){answer(d.answer);return}
 if(d.flip!==undefined){flip(Number(d.flip));return}
 if(d.speak){speak(Number(d.person),d.speak);return}
 switch(d.action){
 case 'back':go(detailBack,null,{restore:true});break;
 case 'more':filters.limit+=24;updateResults();break;
 case 'exit-game':quiz=null;mem=null;gameSerial++;render();window.scrollTo(0,0);break;
 case 'next-question':nextQuestion();break;
 case 'replay-quiz':startGame(quiz.type);break;
 case 'replay-memory':startGame('memory');break;
 case 'reset':if(confirm(L('¿Borrar favoritos, personajes vistos y puntos de este dispositivo?','Clear favorites, viewed characters and points on this device?'))){prefs.favs=[];prefs.seen=[];prefs.points=0;prefs.wins=0;save();render();toast(L('Progreso restablecido','Progress reset'))}break;
 }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){filters.q=e.target.value;filters.limit=24;updateResults()}else if(e.target.id==='nameSetting'){prefs.name=e.target.value.trim().slice(0,30);save();$('#profileName').textContent=prefs.name||L('Explorador','Explorer')}});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='groupFilter'||id==='powerFilter'||id==='sortFilter'){filters[id==='groupFilter'?'group':id==='powerFilter'?'power':'sort']=value;filters.limit=24;updateResults()}
 else if(id==='compareA'||id==='compareB'){compareIds[id==='compareA'?0:1]=Number(value);render()}
 else if(id==='languageSetting'||id==='themeSetting'||id==='accentSetting'){prefs[id==='languageSetting'?'lang':id==='themeSetting'?'theme':'accent']=value;save();render()}
});
window.addEventListener('popstate',readRoute);
readRoute();
})();
