import json, os, urllib.request, concurrent.futures
from PIL import Image
from io import BytesIO
rows=[x.split('|') for x in open('curated.tsv').read().splitlines()]
r=json.load(open('source.json'))
by={x['name']:x for x in r}; by['Nova']=next(x for x in r if x['id']==496)
os.makedirs('qa-images',exist_ok=True)
def check(row):
 x=by.get(row[0])
 if not x:return (row[0],None,'missing')
 url=x['images']['lg']
 try:
  resp=urllib.request.urlopen(url,timeout=25)
  im=Image.open(BytesIO(resp.read())); im.load()
  size=list(im.size)
  if size!=[480,640]: return (row[0],size,'nonstandard')
  im.thumbnail((120,160));im.convert('RGB').save('qa-images/'+str(x['id'])+'.jpg',quality=85)
  return (row[0],size,'ok')
 except Exception as e:return (row[0],None,str(e)[:140])
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as e:
 out=list(e.map(check,rows))
json.dump(out,open('qa-results.json','w'),ensure_ascii=False)
from collections import Counter
print(Counter(t[2] for t in out));print([t for t in out if t[2]!='ok'])
