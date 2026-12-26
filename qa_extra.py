import json, pathlib, urllib.request, concurrent.futures
from PIL import Image,ImageDraw
from io import BytesIO
root=pathlib.Path(__file__).parent
by={c['id']:c for c in json.loads((root/'source.json').read_text())}
rows=[l.split('|') for l in (root/'extra.tsv').read_text().splitlines()]
def check(row):
 id=int(row[0]);x=by[id]
 try:
  resp=urllib.request.urlopen(x['images']['lg'],timeout=25); im=Image.open(BytesIO(resp.read())); im.load(); size=list(im.size)
  if size!=[480,640]:return [id,size,'nonstandard']
  im.thumbnail((120,160));im.convert('RGB').save(root/'qa-images'/f'{id}.jpg',quality=85)
  return [id,size,'ok']
 except Exception as e:return [id,None,str(e)[:120]]
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as e:res=list(e.map(check,rows))
(root/'extra-qa.json').write_text(json.dumps(res,ensure_ascii=False))
valid=[r for r in rows if next(x for x in res if x[0]==int(r[0]))[2]=='ok']
canvas=Image.new('RGB',(1000,((len(valid)+9)//10)*143),'#171b28');d=ImageDraw.Draw(canvas)
for j,row in enumerate(valid):
 id=int(row[0]);x=j%10*100;y=j//10*143;im=Image.open(root/'qa-images'/f'{id}.jpg');im.thumbnail((92,118));canvas.paste(im,(x+(100-im.width)//2,y))
 d.text((x+2,y+119),str(id)+' '+row[1][:13],fill='white')
canvas.save(root/'qa-images'/'extra-sheet.jpg')
print(len(valid),'valid 480x640',len(rows),'candidates')
