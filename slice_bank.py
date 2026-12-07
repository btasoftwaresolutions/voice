import os, json, subprocess, glob
ov_off=3.0
starts9=[0,2.9,7.6,11.7,16.4,22.5,26.6,30.0,34.7,38.2,42.8,48.1,54.7,59.4,65.4,71.5,77.6]; ends9=starts9[1:]+[84.0]
adv_off=87.0
starts2=[0,2.8,5.3,8.2,12.4,18.0,23.3,28.3,33.3,38.1,43.9,50.0,54.5,58.6]; ends2=starts2[1:]+[64.5]
POS=[("ti",0,2.9,0.0)]
for i,(s,e) in enumerate(zip(starts9,ends9)): POS.append((f"ov{i}",s,e,ov_off))
for i,(s,e) in enumerate(zip(starts2,ends2)): POS.append((f"ad{i}",s,e,adv_off))
POS.append(("end",0,3.0,151.5))
TRIM=("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0:detection=peak,"
      "areverse,"
      "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0:detection=peak,"
      "areverse")
tracks=sorted(glob.glob("tracks/*-vi.m4a")); os.makedirs("lines",exist_ok=True); made=0
for tr in tracks:
    slug=os.path.basename(tr)[:-len("-vi.m4a")]; outdir=f"lines/{slug}"; os.makedirs(outdir,exist_ok=True)
    for key,s,e,off in POS:
        a=off+s; dur=(e-s)+0.20; outw=f"{outdir}/{key}.m4a"
        subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{a}","-t",f"{dur}","-i",tr,"-af",TRIM,"-c:a","aac","-b:a","128k",outw],check=False)
        if os.path.exists(outw) and os.path.getsize(outw)>1200: made+=1
    print("bank:",slug)
json.dump({"keys":[k for k,_,_,_ in POS],"voices":[os.path.basename(t)[:-len('-vi.m4a')] for t in tracks]}, open("lines/manifest.json","w"), ensure_ascii=False, indent=1)
print("XONG clip:",made,"giọng:",len(tracks))
