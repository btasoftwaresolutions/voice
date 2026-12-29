import json
S=json.load(open('scenes.json')); BX=json.load(open('shots/box.json'))
META=dict(title=S['title'],sub=S['sub'],parts={})
SUB=S.get('sub_text',{}); REP=[]
def bx(v,f=0):
    if isinstance(v,str):
        b=BX.get(v)
        if not b: raise SystemExit('missing box '+v)
        return [b[0],b[1],b[2],b[3],f]
    return list(v[:4])+[v[4] if len(v)>4 else f]
spec={'intro':dict(card='intro'),'end':dict(card='end')}
for k,s in S['scenes'].items():
    d=dict(part=S['part'],title=s['title'],shots=[tuple(x) for x in s['shots']])
    if s.get('hl0'): d['hl0']=[bx(x[0],x[1]) if isinstance(x[0],str) else bx(x) for x in s['hl0']]
    if s.get('hl'): d['hl']=[bx(x[0],x[1]) if isinstance(x[0],str) else bx(x) for x in s['hl']]
    if s.get('click'):
        c=s['click']; b=BX[c] if isinstance(c,str) else c; d['click']=[b[0]+b[2]//2,b[1]+b[3]//2] if len(b)==4 else b
    spec[k]=d
