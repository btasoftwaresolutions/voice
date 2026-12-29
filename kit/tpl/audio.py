import json,numpy as np,soundfile as sf,wave
SR=44100; T=json.load(open('timeline_v.json')); N=int(T['total']*SR)+SR
vo=np.zeros(N); sfx=np.zeros(N); mus=np.zeros(N); rng=np.random.default_rng(3)
def add(b,s,t,g=1.):
    i=int(t*SR)
    if i>=N: return
    j=min(N,i+len(s)); b[i:j]+=s[:j-i]*g
env=lambda n,k: np.exp(-np.arange(n)/SR*k)
for it in T['items']:
    v,_=sf.read(it['voice']); add(vo,v,it['start'])
    if it.get('click'): n=int(.05*SR); add(sfx,rng.normal(0,1,n)*env(n,120)*.35,it['start']+it['dur']*0.62)
    if it.get('card'):
        n=int(.5*SR); x=rng.normal(0,1,n); y=np.convolve(x,np.ones(20)/20,'same'); add(sfx,y*np.sin(np.linspace(0,np.pi,n))**2*.5,max(0,it['start']-0.2))
# soft music 88 bpm: pads + gentle pluck + light kick
bpm=88; beat=60/bpm; ch=[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]]
tone=lambda m:440*2**((m-69)/12)
bar=beat*4; nb=int(T['total']/bar)+1
for i in range(nb):
    c=ch[i%4]; i0=int(i*bar*SR); n=min(N-i0,int(bar*SR))
    if n<=0: break
    tt=np.arange(n)/SR; e=np.minimum(1,tt/.4)*np.minimum(1,(bar-tt)/.4)
    for m in c: mus[i0:i0+n]+=(np.sin(2*np.pi*tone(m)*tt)+.3*np.sin(2*np.pi*tone(m)*2*tt))*e*.018
    for q in range(8):
        m=c[q%4]+12; t0=i*bar+q*beat/2; k=int(.35*SR); tp=np.arange(k)/SR
        add(mus,np.sin(2*np.pi*tone(m)*tp)*env(k,9)*.02,t0)
    for q in range(4):
        k=int(.2*SR); tk=np.arange(k)/SR; add(mus,np.sin(2*np.pi*(50+70*np.exp(-tk*30))*tk)*env(k,14)*.12,i*bar+q*beat)
f=np.ones(N); f[:SR]=np.linspace(0,1,SR); f[-3*SR:]=np.linspace(1,0,3*SR)
d=np.convolve(np.abs(vo)>0.02,np.ones(int(.3*SR))/int(.3*SR),'same')
mix=vo+sfx+mus*(1-.55*d)*f
mix=np.tanh(mix*1.1)/1.1
st=(np.stack([mix,mix],1)*32767*.95).clip(-32767,32767).astype(np.int16)
with wave.open('mix_raw.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
