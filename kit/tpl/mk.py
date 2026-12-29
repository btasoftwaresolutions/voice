import json,importlib.util,sys
spec_mod=importlib.util.spec_from_file_location('d','def.py'); d=importlib.util.module_from_spec(spec_mod); spec_mod.loader.exec_module(d)
S=json.load(open('script.json'))['lines']; CM=json.load(open('clips_main.json'))
REP=[('admin chấm Bi Ti Ây Seo lơ chấm com','admin.btaseller.com'),('Bi Ti Ây Seo lơ chấm com','btaseller.com'),('Bi Ti Ây Seo lơ','BTA Seller'),('M và M','M&M'),('Q R','QR'),('P D F','PDF'),('Control K','Ctrl + K')]+getattr(d,'REP',[])
def fix(t):
    for a,b in REP: t=t.replace(a,b)
    return t
items=[]; t=0.6
for l in S:
    key=l['key']; k=key.split('_',1)[1]; fn,dur=CM[key][0],CM[key][1]
    sp=dict(d.spec[k]); card=sp.get('card'); pre=0.9 if card and card.startswith('p') else 0.0
    t+=pre; tail=0.55+(0.6 if card else 0)
    items.append(dict(key=key,k=k,start=round(t,3),voice=fn,vdur=round(dur,3),dur=round(dur+tail,3),text=fix(d.SUB.get(k,l['vi'])),**sp)); t+=dur+tail
items[-1]['dur']=round(items[-1]['dur']+1.5,3)
json.dump(dict(total=round(t+1.5,2),meta=d.META,items=items),open('timeline.json','w'),ensure_ascii=False,indent=1)
print('total',round(t,1),'items',len(items))
