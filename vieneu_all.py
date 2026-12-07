# Tạo lời thoại cho NHIỀU giọng VieNeu trong một lần chạy -> tracks/<slug>.m4a
# Dùng: VIENEU_VOICES="all" python3 vieneu_all.py     (mặc định: tất cả giọng dựng sẵn)
#       VIENEU_VOICES="Mai Anh,Hải Đăng" python3 vieneu_all.py   (chỉ vài giọng)
import sys, os, subprocess, wave, contextlib, traceback, unicodedata, json
def log(*a): print(*a, flush=True)
T=154.5; os.makedirs("vo",exist_ok=True); os.makedirs("tracks",exist_ok=True)
ov_off=3.0
starts9=[0,2.9,7.6,11.7,16.4,22.5,26.6,30.0,34.7,38.2,42.8,48.1,54.7,59.4,65.4,71.5,77.6]; ends9=starts9[1:]+[84.0]
adv_off=87.0
starts2=[0,2.8,5.3,8.2,12.4,18.0,23.3,28.3,33.3,38.1,43.9,50.0,54.5,58.6]; ends2=starts2[1:]+[64.5]
OV=["Tất cả mạng xã hội, trong một phần mềm.","Kết nối Facebook, Instagram và Zalo OA, chọn chi nhánh nhận đơn.","Mọi kênh gom về một hộp thư duy nhất.","Lọc nhanh tin chưa đọc, của tôi, hay đã xong.","Mở hội thoại, hệ thống nhắc cửa sổ hai mươi tư giờ để trả lời.","Trả lời khách ngay trong phần mềm bán hàng.","Tin nhắn gửi thẳng qua Facebook.","Chốt đơn ngay từ trong tin nhắn.","Chọn món và kích cỡ.","Đến lấy hay giao tận nơi, chỉ cần điền số điện thoại.","Bấm tạo đơn, hệ thống tự gửi biên nhận cho khách.","Đơn vào thẳng mục đơn hàng, chờ quán duyệt như đơn website.","Bình luận bài đăng, gộp Facebook và Instagram.","Trả lời công khai hoặc nhắn riêng, số điện thoại của khách tự ẩn.","Mẫu tin dựng sẵn: xác nhận đơn, món đã xong, đặt bàn.","Đăng bài lên nhiều kênh, hẹn giờ, kèm ảnh và video.","Tự động trả lời: tin chào, ngoài giờ, theo từ khóa."]
AD=["Giờ đến phần bán hàng ngay trong tin nhắn.","Mở hội thoại với khách.","Khay gửi: thẻ món, mã giảm giá, xin đánh giá.","Chọn món để gửi cho khách.","Thẻ món kèm nút đặt mua ngay, khách xem giá và đặt luôn.","Khách bấm đặt mua ngay, đặt đơn ngay trong tin nhắn.","Bót tự hỏi số lượng và số điện thoại, khách chỉ việc chạm.","Chọn nhận tại quán, đơn được tạo tự động.","Gửi tin xin đánh giá mức độ hài lòng.","Khách chấm sao ngay trong tin nhắn; điểm thấp tự gắn nhãn cần chăm sóc.","Tự động chốt đơn qua bình luận: mở phiên, gán mã món cho bài hoặc live.","Khách bình luận mã, hệ thống tự giữ món.","Nhiều bình luận, nhiều giỏ tự tạo.","Giỏ theo từng khách, một chạm chuyển thành đơn."]
LINES=[("ti",0,2.9,0.0,"Mạng xã hội, trong nền tảng bán hàng B T A.")]
for i,(s,e,t) in enumerate(zip(starts9,ends9,OV)): LINES.append((f"ov{i}",s,e,ov_off,t))
for i,(s,e,t) in enumerate(zip(starts2,ends2,AD)): LINES.append((f"ad{i}",s,e,adv_off,t))
LINES.append(("end",0,3.0,151.5,"Tất cả trong một nền tảng. Gói Business."))
def slug(name):
    s=unicodedata.normalize('NFKD',name.replace('đ','d').replace('Đ','D'))
    s=''.join(c for c in s if not unicodedata.combining(c))
    return ''.join(c if c.isalnum() else '-' for c in s.lower()).strip('-').replace('--','-')
def wdur(f):
    with contextlib.closing(wave.open(f,'r')) as w: return w.getnframes()/float(w.getframerate())
from vieneu import Vieneu
tts=Vieneu(); log("Model sẵn sàng.")
# danh sách giọng
want=os.environ.get("VIENEU_VOICES","all").strip()
try:
    vj=json.load(open(os.path.join(os.path.dirname(__import__('vieneu').__file__),"assets","voices_v3_turbo.json")))
    ALLV=list((vj.get("presets") or vj).keys())
except Exception:
    ALLV=["Hải Đăng","Mai Anh","Trúc Ly","Ngọc Huyền","Quỳnh Anh","Ngọc Linh","Xuân Vĩnh","Minh Đức","Quốc Tuấn","Quang Sơn","Ngọc Trân","Thùy Dung","Thái Sơn","Minh Triết","Mỹ Duyên","Kim Thanh"]
voices = ALLV if want.lower()=="all" else [v.strip() for v in want.split(",") if v.strip()]
log("Sẽ tạo", len(voices), "giọng:", ", ".join(voices))
manifest={}
for vi,voice in enumerate(voices,1):
    log(f"=== [{vi}/{len(voices)}] {voice} ===")
    clips=[]; okc=0
    for key,s,e,off,text in LINES:
        out=f"vo/{key}.wav"
        try:
            a=tts.infer(text=text, voice=voice); tts.save(a,out); d=wdur(out)
        except Exception:
            log(f"  !! lỗi câu {key} giọng {voice}"); traceback.print_exc(); break
        win=e-s-0.25; ds=off+s+0.15
        if d>win and win>0.6:
            tempo=min(1.6,d/win); o2=f"vo/{key}_f.wav"
            subprocess.run(["ffmpeg","-v","error","-y","-i",out,"-filter:a",f"atempo={tempo:.3f}","-ar","48000",o2],check=False); out=o2
        clips.append((ds,out)); okc+=1
    if okc<len(LINES):
        log(f"  bỏ qua {voice} (đọc thiếu câu)"); continue
    ins=["-f","lavfi","-t",str(T),"-i","anullsrc=r=48000:cl=stereo"]; fc=""; lab=[]
    for i,(d,f) in enumerate(clips):
        ins+=["-i",f]; ms=int(d*1000); fc+=f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[c{i}];"; lab.append(f"[c{i}]")
    fc+=f"[0:a]{''.join(lab)}amix=inputs={len(clips)+1}:normalize=0:dropout_transition=0,alimiter=limit=0.95[vo]"
    sl=slug(voice); outm=f"tracks/{sl}.m4a"
    subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",fc,"-map","[vo]","-t",str(T),"-c:a","aac","-b:a","128k",outm],check=False)
    if os.path.exists(outm):
        manifest[voice]=sl; log(f"  -> {outm} ({round(os.path.getsize(outm)/1e6,1)}MB)")
json.dump(manifest, open("tracks/manifest.json","w"), ensure_ascii=False, indent=1)
log("XONG. Tổng giọng:", len(manifest), "-> thư mục tracks/")
