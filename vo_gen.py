# vo_gen.py — Tạo MỘT track lời thoại khớp timeline của một video bất kỳ.
#   Dùng engine VieNeu (tiếng Việt, chạy trên VPS) hoặc Piper (tiếng Anh, chạy ở đâu cũng được).
#
# Lệnh:
#   ENGINE=vieneu VOICE="Mai Anh"             LANG=vi python3 vo_gen.py script.json out.m4a
#   ENGINE=piper  MODEL=/abs/en_US-amy-medium.onnx LANG=en python3 vo_gen.py script.json out.m4a
#   (clone VieNeu: ENGINE=vieneu REF=/abs/ref.wav [REFTXT=/abs/ref.txt] LANG=vi python3 vo_gen.py ...)
#
# script.json:
# { "total": 154.5,
#   "lines": [ {"key":"s1","start":3.0,"end":7.6,"vi":"...","en":"..."}, ... ] }
#   - start/end: thời điểm cảnh xuất hiện / cảnh kế tiếp (giây, theo video đã dựng).
#   - mỗi câu được đặt tại start+0.15 và co (atempo) để vừa trong (end-start-0.25).
import sys, os, json, subprocess, wave, contextlib, traceback
script, out = sys.argv[1], sys.argv[2]
ENGINE=os.environ.get("ENGINE","vieneu"); LANG=os.environ.get("LANG","vi")
VOICE=os.environ.get("VOICE","Mai Anh"); MODEL=os.environ.get("MODEL",""); REF=os.environ.get("REF",""); REFTXT=os.environ.get("REFTXT","")
d=json.load(open(script,encoding="utf-8")); T=float(d.get("total") or 0); lines=d["lines"]
if not T: T=max(l["end"] for l in lines)+3
os.makedirs("vo_tmp",exist_ok=True)
def wdur(f):
    with contextlib.closing(wave.open(f,'r')) as w: return w.getnframes()/float(w.getframerate())
# ---- engine ----
if ENGINE=="vieneu":
    from vieneu import Vieneu; tts=Vieneu()
    kw={}
    if REF: kw["ref_audio"]=REF; kw["ref_text"]=open(REFTXT,encoding="utf-8").read().strip() if REFTXT and os.path.exists(REFTXT) else None
    else: kw["voice"]=VOICE
    def synth(text,o): a=tts.infer(text=text, **{k:v for k,v in kw.items() if v is not None}); tts.save(a,o); return wdur(o)
elif ENGINE=="piper":
    assert MODEL, "ENGINE=piper cần MODEL=/path/voice.onnx"
    def synth(text,o): subprocess.run(["piper","--model",MODEL,"--output_file",o],input=text.encode(),capture_output=True); return wdur(o)
else:
    sys.exit("ENGINE phải là vieneu hoặc piper")
# ---- tạo từng câu + co cho vừa ----
clips=[]
for i,l in enumerate(lines):
    text=l.get(LANG) or l.get("vi") or l.get("en")
    if not text: continue
    o=f"vo_tmp/{l['key']}.wav"
    try: dur=synth(text,o)
    except Exception: print("LỖI câu",l["key"]); traceback.print_exc(); sys.exit(3)
    win=l["end"]-l["start"]-0.25; ds=l["start"]+0.15
    if dur>win and win>0.6:
        tempo=min(1.7,dur/win); o2=f"vo_tmp/{l['key']}_f.wav"
        subprocess.run(["ffmpeg","-v","error","-y","-i",o,"-filter:a",f"atempo={tempo:.3f}","-ar","48000",o2],check=False); o=o2
    clips.append((ds,o)); print(f"[{i+1}/{len(lines)}] {l['key']} {dur:.2f}s")
# ---- ghép thành track dài T ----
ins=["-f","lavfi","-t",str(T),"-i","anullsrc=r=48000:cl=stereo"]; fc=""; lab=[]
for i,(ds,f) in enumerate(clips):
    ins+=["-i",f]; ms=int(ds*1000); fc+=f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[c{i}];"; lab.append(f"[c{i}]")
fc+=f"[0:a]{''.join(lab)}amix=inputs={len(clips)+1}:normalize=0:dropout_transition=0,alimiter=limit=0.95[vo]"
ext=os.path.splitext(out)[1].lower()
enc=["-c:a","aac","-b:a","128k"] if ext==".m4a" else (["-c:a","libopus","-b:a","96k"] if ext==".opus" else ["-ar","48000"])
subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",fc,"-map","[vo]","-t",str(T)]+enc+[out],check=False)
print("XONG ->", out, round(os.path.getsize(out)/1e6,2),"MB")
