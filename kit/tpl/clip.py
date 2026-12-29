import json,sys,numpy as np,soundfile as sf
SR=44100
def cut(wav,script,prefix):
    v,_=sf.read(wav); L=json.load(open(script))['lines']; env=np.convolve(np.abs(v),np.ones(441)/441,'same')
    out={}
    for i,l in enumerate(L):
        a=int((l['start']-0.2)*SR); b=int(((L[i+1]['start'] if i+1<len(L) else l['end']+3)-0.05)*SR); b=min(b,len(v))
        idx=np.where(env[a:b]>0.01)[0]
        p0=a+idx[0]-int(.04*SR); p1=a+idx[-1]+int(.12*SR)
        seg=v[max(0,p0):p1]; k=l['key'].split('_',1)[1]; fn=f'clips/{prefix}{i:02d}_{k}.wav'; sf.write(fn,seg,SR)
        out[l['key']]=[fn,len(seg)/SR,(l['end']-l['start'])]
    return out
o=cut(sys.argv[1],sys.argv[2],sys.argv[3]); json.dump(o,open(sys.argv[4],'w'),indent=0)
for k,(f,d,w) in o.items(): print(f'{k:12s} {d:5.2f}s win {w:5.2f}' + ('  !!' if d>w+0.3 else ''))
