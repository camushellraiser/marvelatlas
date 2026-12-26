import json, pathlib
root=pathlib.Path(__file__).parent
src=json.loads((root/'source.json').read_text())
by={x['name']:x for x in src}
by['Nova']=next(x for x in src if x['id']==496)
# Disambiguate known duplicate name explicitly.
by['Captain Marvel']=next(x for x in src if x['id']==157)
skip={'Karnak','America Chavez','Uatu','Toxin','Venom II','Spider-Woman III','Demogoblin','Doppelganger','Black Mamba','Cottonmouth','Scorpia','Fallen One II','Abraxas','Arachne','Agent Zero','Purple Man','Punisher','Morlun','Air-Walker','Marvel Girl','Sebastian Shaw','Moon Knight','Lizard'}
# Keep audience-appropriate selection; avoid known identity mismatches.
status={}
if (root/'qa-results.json').exists(): status={name:s for name,_,s in json.loads((root/'qa-results.json').read_text())}
records=[]
for line in (root/'curated.tsv').read_text().splitlines():
 name,es,group,power,des_es,des_en=line.split('|')
 if name in skip or name not in by or status.get(name,'ok')!='ok':continue
 x=by[name]; b=x['biography']; a=x['appearance']; id=x['id']
 if name=='Diamondback':
  es='Diamondback (Willis Stryker)';des_es='Willis Stryker es un rival de Luke Cage en los cómics.';des_en='Willis Stryker is a rival of Luke Cage in comics.'
 if name=='Darkstar':
  des_es='Laynia Petrovna puede manipular energía conocida como Fuerza Oscura.';des_en='Laynia Petrovna can manipulate energy known as Darkforce.'
 if name=='Watcher':
  es='Uatu, el Vigilante';des_es='Uatu observa los acontecimientos de la Tierra sin intervenir en muchas historias.';des_en='Uatu observes events on Earth without intervening in many stories.'
 if name=='Spider-Girl':des_es='Mayday Parker es una heroína con poderes arácnidos de un futuro alternativo.';des_en='Mayday Parker is a spider-powered heroine from an alternate future.'
 if name=='Scarlet Spider':des_es='Ben Reilly comparte poderes parecidos a los de Peter Parker.';des_en='Ben Reilly shares powers similar to Peter Parker’s.'
 if name=='Snowbird':group='mutants'
 if name=='Ghost Rider': es='Ghost Rider'
 # Community data may be null or 0 for unknown. Never invent values.
 stats={k:v if isinstance(v,int) and 0<v<=100 else None for k,v in x['powerstats'].items()}
 bio=b.get('fullName') or ''
 def clean(v):
  return v if isinstance(v,str) and v.strip(' -') and v.lower() not in ['unknown','null'] else ''
 records.append(dict(id=id,en=name,es=es,real=clean(bio),group=group,power=power,role=b.get('alignment') if b.get('alignment') in ['good','bad','neutral'] else 'unknown',desc={'es':des_es,'en':des_en},image=x['images']['lg'],stats=stats,first=clean(b.get('firstAppearance')),race=clean(a.get('race')),height=clean(a.get('height',['',''])[-1]),weight=clean(a.get('weight',['',''])[-1])))
# Preserve popular curated order and exactly one profile per source ID.
assert len({x['id'] for x in records})==len(records)
assert all(x['image'].startswith('https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/images/lg/') for x in records)
(root/'characters.js').write_text('window.CHARACTERS='+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\n')
print(f'{len(records)} curated profiles; {sum(1 for x in records if all(v is not None for v in x["stats"].values()))} all six stats present')
