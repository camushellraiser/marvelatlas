import json,pathlib
r=pathlib.Path(__file__).parent
old=json.loads((r/'characters.js').read_text().split('=',1)[1].strip().rstrip(';'))
src={x['id']:x for x in json.loads((r/'source.json').read_text())}
ok={i for i,size,s in json.loads((r/'extra-qa.json').read_text()) if size==[480,640] and s=='ok'}
# Exclude placeholders, unclear/mismatched or unsuitable portraits for a child.
skip={11,286,369,429,433,475,688,689,690}
known={x['id'] for x in old}
names={x['en'] for x in old}
def clean(v):return v if isinstance(v,str) and v.strip(' -') and v.lower() not in ['unknown','null'] else ''
for line in (r/'extra.tsv').read_text().splitlines():
 i,es,g,p,des_es,des_en=line.split('|');i=int(i)
 if i in skip or i not in ok or i in known:continue
 x=src[i];b=x['biography'];a=x['appearance'];n=x['name']
 if i==497:n='Nova (Frankie Raye)'
 if n in names:continue
 display={300:'Green Goblin (Harry Osborn)',578:'Scarlet Spider (Kaine)',625:'Spider-Woman (Mattie Franklin)',671:'Toxin (Patrick Mulligan)',727:'Yellowjacket (Rita DeMara)',477:'Ms. Marvel (Sharon Ventura)'}.get(i,n)
 old.append(dict(id=i,en=n,displayEn=display,es=es,real=clean(b.get('fullName')),group=g,power=p,role=b['alignment'] if b['alignment'] in ['good','bad','neutral'] else 'unknown',desc={'es':des_es,'en':des_en},image=x['images']['lg'],stats={k:v if isinstance(v,int) and 0<v<=100 else None for k,v in x['powerstats'].items()},first=clean(b.get('firstAppearance')),race=clean(a.get('race')),height=clean(a['height'][-1]),weight=clean(a['weight'][-1])))
 known.add(i);names.add(n)
(r/'characters.js').write_text('window.CHARACTERS='+json.dumps(old,ensure_ascii=False,separators=(',',':'))+';\n')
print('Profiles:',len(old))
