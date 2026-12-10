# vo_gen.py — Tạo MỘT track lời thoại khớp timeline của video bất kỳ.
#   ENGINE=bank   VOICE="Mai Anh"            LANG=vi python3 vo_gen.py script.json out.m4a   # ghép từ kho câu (KHÔNG cần VPS)
#   ENGINE=vieneu VOICE="Mai Anh"            LANG=vi python3 vo_gen.py script.json out.m4a   # đọc mới bằng VieNeu (trên VPS)
#   ENGINE=piper  MODEL=/abs/en_US-amy-medium.onnx LANG=en python3 vo_gen.py script.json out.m4a
#   (clone VieNeu: ENGINE=vieneu REF=/abs/ref.wav [REFTXT=/abs/ref.txt] ...)
#
# script.json: { "total":154.5, "lines":[ {"key":"ov1","start":3.0,"end":7.6,"vi":"...","en":"..."}, ... ] }
#   - ENGINE=bank dùng "key" để lấy clip sẵn ở lines/<slug-giọng>/<key>.m4a (chỉ tiếng Việt).
#     Câu nào không có trong kho -> in ra danh sách "cần VieNeu" rồi dừng (chạy ENGINE=vieneu cho các câu đó, hoặc gen bổ sung vào kho).
import sys, os, json, subprocess, wave, contextlib, traceback, unicodedata
script, out = sys.argv[1], sys.argv[2]
ENGINE=os.environ.get("ENGINE","bank"); LANG=os.environ.get("LANG","vi")
VOICE=os.environ.get("VOICE","Mai Anh"); MODEL=os.environ.get("MODEL",""); REF=os.environ.get("REF",""); REFTXT=os.environ.get("REFTXT","")
BANK=os.environ.get("BANK","lines")
d=json.load(open(script,encoding="utf-8")); lines=d["lines"]; T=float(d.get("total") or (max(l["end"] for l in lines)+3))
os.makedirs("vo_tmp",exist_ok=True)
def slug(name):
    s=unicodedata.normalize('NFKD',name.replace('đ','d').replace('Đ','D'))
    s=''.join(c for c in s if not unicodedata.combining(c)); o=''.join(c if c.isalnum() else '-' for c in s.lower())
    while '--' in o: o=o.replace('--','-')
    return o.strip('-')
def dur_any(f):
    try: return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nk=1:nw=1",f],capture_output=True,text=True).stdout.strip())
    except: return 0.0
# nguồn audio cho mỗi câu -> trả về đường dẫn file + duration
if ENGINE=="bank":
    sl=slug(VOICE); miss=[l["key"] for l in lines if not os.path.exists(f"{BANK}/{sl}/{l['key']}.m4a")]
    if miss:
        print("THIẾU trong kho câu (giọng %s): %s"%(VOICE,", ".join(miss)))
        print("-> chạy ENGINE=vieneu cho các câu này (trên VPS), hoặc bổ sung vào lines/."); sys.exit(5)
    def src(l): f=f"{BANK}/{sl}/{l['key']}.m4a"; return f, dur_any(f)
elif ENGINE=="vieneu":
    from vieneu import Vieneu; tts=Vieneu()
    kw={"ref_audio":REF,"ref_text":(open(REFTXT,encoding='utf-8').read().strip() if REFTXT and os.path.exists(REFTXT) else None)} if REF else {"voice":VOICE}
    def src(l):
        o=f"vo_tmp/{l['key']}.wav"; a=tts.infer(text=(l.get(LANG) or l.get('vi')), **{k:v for k,v in kw.items() if v is not None}); tts.save(a,o)
        with contextlib.closing(wave.open(o,'r')) as w: return o, w.getnframes()/float(w.getframerate())
elif ENGINE=="piper":
    assert MODEL,"ENGINE=piper cần MODEL"
    def src(l):
        o=f"vo_tmp/{l['key']}.wav"; subprocess.run(["piper","--model",MODEL,"--output_file",o],input=(l.get(LANG) or l.get('en')).encode(),capture_output=True)
        with contextlib.closing(wave.open(o,'r')) as w: return o, w.getnframes()/float(w.getframerate())
else: sys.exit("ENGINE phải là bank | vieneu | piper")
clips=[]
for i,l in enumerate(lines):
    try: f,dur=src(l)
    except Exception: print("LỖI câu",l.get("key")); traceback.print_exc(); sys.exit(3)
    win=l["end"]-l["start"]-0.25; ds=l["start"]+0.15
    if dur>win and win>0.6:
        tempo=min(1.7,dur/win); o2=f"vo_tmp/{l['key']}_fit.m4a"
        subprocess.run(["ffmpeg","-v","error","-y","-i",f,"-filter:a",f"atempo={tempo:.3f}","-c:a","aac","-b:a","128k",o2],check=False); f=o2
    clips.append((ds,f)); print(f"[{i+1}/{len(lines)}] {l['key']} {dur:.2f}s")
ins=["-f","lavfi","-t",str(T),"-i","anullsrc=r=48000:cl=stereo"]; fc=""; lab=[]
for i,(ds,f) in enumerate(clips):
    ins+=["-i",f]; ms=int(ds*1000); fc+=f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[c{i}];"; lab.append(f"[c{i}]")
fc+=f"[0:a]{''.join(lab)}amix=inputs={len(clips)+1}:normalize=0:dropout_transition=0,alimiter=limit=0.95[vo]"
ext=os.path.splitext(out)[1].lower(); enc=["-c:a","aac","-b:a","128k"] if ext==".m4a" else ["-ar","48000"]
tmpout=out+".part"+ext
r=subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",fc,"-map","[vo]","-t",str(T)]+enc+[tmpout])
ok = r.returncode==0 and os.path.exists(tmpout) and os.path.getsize(tmpout)>0
if not ok:
    for p in (tmpout, out):
        try:
            if os.path.exists(p) and os.path.getsize(p)==0: os.remove(p)
        except OSError: pass
    try: os.path.exists(tmpout) and os.remove(tmpout)
    except OSError: pass
    print("LỖI ffmpeg: không tạo được track (rc=%s)"%r.returncode); sys.exit(4)
os.replace(tmpout,out)
print("XONG ->",out,round(os.path.getsize(out)/1e6,2),"MB")
