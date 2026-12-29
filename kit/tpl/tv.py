import json
T=json.load(open('timeline.json')); t=0; out=[]
for it in T['items']:
    n=round(it['dur']*30); d=dict(it); d['start']=round(t,4); out.append(d); t+=n/30
json.dump(dict(total=round(t,3),items=out),open('timeline_v.json','w'),ensure_ascii=False)
print(t)
