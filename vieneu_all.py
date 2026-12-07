# Tạo lời thoại VieNeu cho nhiều GIỌNG và nhiều NGÔN NGỮ trong một lần chạy.
#   -> tracks/<slug>-<lang>.m4a   (vd tracks/mai-anh-vi.m4a, tracks/hai-dang-en.m4a)
# Biến môi trường:
#   VIENEU_VOICES = "all" (mặc định) hoặc "Mai Anh,Hải Đăng,..."
#   VIENEU_LANGS  = "vi,en" (mặc định cả hai) hoặc "vi" / "en"
# Clone giọng riêng: đặt file mẫu vào refs/<tên>.wav (kèm refs/<tên>.txt = lời trong mẫu, nếu có).
import sys, os, subprocess, wave, contextlib, traceback, unicodedata, json, glob
def log(*a): print(*a, flush=True)
T=154.5; os.makedirs("vo",exist_ok=True); os.makedirs("tracks",exist_ok=True)
ov_off=3.0
starts9=[0,2.9,7.6,11.7,16.4,22.5,26.6,30.0,34.7,38.2,42.8,48.1,54.7,59.4,65.4,71.5,77.6]; ends9=starts9[1:]+[84.0]
adv_off=87.0
starts2=[0,2.8,5.3,8.2,12.4,18.0,23.3,28.3,33.3,38.1,43.9,50.0,54.5,58.6]; ends2=starts2[1:]+[64.5]
KEYS=["ti"]+[f"ov{i}" for i in range(17)]+[f"ad{i}" for i in range(14)]+["end"]
POS=[("ti",0,2.9,0.0)]
for i,(s,e) in enumerate(zip(starts9,ends9)): POS.append((f"ov{i}",s,e,ov_off))
for i,(s,e) in enumerate(zip(starts2,ends2)): POS.append((f"ad{i}",s,e,adv_off))
POS.append(("end",0,3.0,151.5))
VI={"ti":"Mạng xã hội, trong nền tảng bán hàng B T A.",
"ov0":"Tất cả mạng xã hội, trong một phần mềm.","ov1":"Kết nối Facebook, Instagram và Zalo OA, chọn chi nhánh nhận đơn.","ov2":"Mọi kênh gom về một hộp thư duy nhất.","ov3":"Lọc nhanh tin chưa đọc, của tôi, hay đã xong.","ov4":"Mở hội thoại, hệ thống nhắc cửa sổ hai mươi tư giờ để trả lời.","ov5":"Trả lời khách ngay trong phần mềm bán hàng.","ov6":"Tin nhắn gửi thẳng qua Facebook.","ov7":"Chốt đơn ngay từ trong tin nhắn.","ov8":"Chọn món và kích cỡ.","ov9":"Đến lấy hay giao tận nơi, chỉ cần điền số điện thoại.","ov10":"Bấm tạo đơn, hệ thống tự gửi biên nhận cho khách.","ov11":"Đơn vào thẳng mục đơn hàng, chờ quán duyệt như đơn website.","ov12":"Bình luận bài đăng, gộp Facebook và Instagram.","ov13":"Trả lời công khai hoặc nhắn riêng, số điện thoại của khách tự ẩn.","ov14":"Mẫu tin dựng sẵn: xác nhận đơn, món đã xong, đặt bàn.","ov15":"Đăng bài lên nhiều kênh, hẹn giờ, kèm ảnh và video.","ov16":"Tự động trả lời: tin chào, ngoài giờ, theo từ khóa.",
"ad0":"Giờ đến phần bán hàng ngay trong tin nhắn.","ad1":"Mở hội thoại với khách.","ad2":"Khay gửi: thẻ món, mã giảm giá, xin đánh giá.","ad3":"Chọn món để gửi cho khách.","ad4":"Thẻ món kèm nút đặt mua ngay, khách xem giá và đặt luôn.","ad5":"Khách bấm đặt mua ngay, đặt đơn ngay trong tin nhắn.","ad6":"Bót tự hỏi số lượng và số điện thoại, khách chỉ việc chạm.","ad7":"Chọn nhận tại quán, đơn được tạo tự động.","ad8":"Gửi tin xin đánh giá mức độ hài lòng.","ad9":"Khách chấm sao ngay trong tin nhắn; điểm thấp tự gắn nhãn cần chăm sóc.","ad10":"Tự động chốt đơn qua bình luận: mở phiên, gán mã món cho bài hoặc live.","ad11":"Khách bình luận mã, hệ thống tự giữ món.","ad12":"Nhiều bình luận, nhiều giỏ tự tạo.","ad13":"Giỏ theo từng khách, một chạm chuyển thành đơn.",
"end":"Tất cả trong một nền tảng. Gói Business."}
EN={"ti":"Social selling, built into the B T A platform.",
"ov0":"All your social channels, in one app.","ov1":"Connect Facebook, Instagram and Zalo, pick the branch that takes orders.","ov2":"Every channel in a single inbox.","ov3":"Filter fast: unread, mine, or done.","ov4":"Open a chat; it reminds you of the twenty four hour reply window.","ov5":"Reply to customers right inside the app.","ov6":"Messages go straight out through Facebook.","ov7":"Close the order right from the chat.","ov8":"Pick the item and size.","ov9":"Pickup or delivery, just enter a phone number.","ov10":"Tap create, and a receipt is sent to the customer automatically.","ov11":"The order lands in Orders, pending approval, like a website order.","ov12":"Reply to post comments across Facebook and Instagram.","ov13":"Reply publicly or in private; the customer's phone number stays hidden.","ov14":"Ready made templates: order confirmed, ready for pickup, table booked.","ov15":"Publish to many channels, schedule, with photos and video.","ov16":"Auto replies: greetings, after hours, and keywords.",
"ad0":"Now, selling right inside the chat.","ad1":"Open a conversation.","ad2":"The tray: item cards, discount codes, review requests.","ad3":"Pick items to send.","ad4":"Item cards with a buy button; customers see the price and order on the spot.","ad5":"The customer taps buy and orders inside the chat.","ad6":"The bot asks quantity and phone number; the customer just taps.","ad7":"Choose store pickup, and the order is created automatically.","ad8":"Send a satisfaction review request.","ad9":"Customers rate in the chat; low scores get a needs care label.","ad10":"Auto close orders from comments: open a session, map item codes to a post or live.","ad11":"A customer comments a code, the system holds the item.","ad12":"More comments, more carts, created automatically.","ad13":"A cart per customer; one tap turns it into an order.",
"end":"Everything in one platform. Business plan."}
TEXTS={"vi":VI,"en":EN}
def slug(name):
    s=unicodedata.normalize('NFKD',name.replace('đ','d').replace('Đ','D'))
    s=''.join(c for c in s if not unicodedata.combining(c))
    out=''.join(c if c.isalnum() else '-' for c in s.lower())
    while '--' in out: out=out.replace('--','-')
    return out.strip('-')
def wdur(f):
    with contextlib.closing(wave.open(f,'r')) as w: return w.getnframes()/float(w.getframerate())
from vieneu import Vieneu
tts=Vieneu(); log("Model sẵn sàng.")
langs=[x.strip() for x in os.environ.get("VIENEU_LANGS","vi,en").split(",") if x.strip()]
# giọng dựng sẵn
want=os.environ.get("VIENEU_VOICES","all").strip()
try:
    vj=json.load(open(os.path.join(os.path.dirname(__import__('vieneu').__file__),"assets","voices_v3_turbo.json")))
    ALLV=list((vj.get("presets") or vj).keys())
except Exception:
    ALLV=["Hải Đăng","Mai Anh","Trúc Ly","Ngọc Huyền","Quỳnh Anh","Xuân Vĩnh","Quang Sơn","Ngọc Trân","Thái Sơn","Mỹ Duyên"]
presets = ALLV if want.lower()=="all" else [v.strip() for v in want.split(",") if v.strip()]
# giọng clone từ refs/*.wav  (tên = tên file)
clones=[]
for w in sorted(glob.glob("refs/*.wav")):
    nm=os.path.splitext(os.path.basename(w))[0]; txt=os.path.splitext(w)[0]+".txt"
    clones.append((nm, w, open(txt,encoding="utf-8").read().strip() if os.path.exists(txt) else None))
log("Giọng dựng sẵn:",len(presets),"| giọng clone:",len(clones),"| ngôn ngữ:",langs)
manifest=json.load(open("tracks/manifest.json")) if os.path.exists("tracks/manifest.json") else {}
def gen(label, infer_kw):
    sl=slug(label)
    for lang in langs:
        if lang not in TEXTS: continue
        clips=[]; bad=False
        for key,s,e,off in POS:
            out=f"vo/{key}.wav"
            try:
                a=tts.infer(text=TEXTS[lang][key], **infer_kw); tts.save(a,out); d=wdur(out)
            except Exception:
                log(f"  !! lỗi {label}/{lang}/{key}"); traceback.print_exc(); bad=True; break
            win=e-s-0.25; ds=off+s+0.15
            if d>win and win>0.6:
                tempo=min(1.7,d/win); o2=f"vo/{key}_f.wav"
                subprocess.run(["ffmpeg","-v","error","-y","-i",out,"-filter:a",f"atempo={tempo:.3f}","-ar","48000",o2],check=False); out=o2
            clips.append((ds,out))
        if bad: continue
        ins=["-f","lavfi","-t",str(T),"-i","anullsrc=r=48000:cl=stereo"]; fc=""; lab=[]
        for i,(d,f) in enumerate(clips):
            ins+=["-i",f]; ms=int(d*1000); fc+=f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[c{i}];"; lab.append(f"[c{i}]")
        fc+=f"[0:a]{''.join(lab)}amix=inputs={len(clips)+1}:normalize=0:dropout_transition=0,alimiter=limit=0.95[vo]"
        outm=f"tracks/{sl}-{lang}.m4a"
        subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",fc,"-map","[vo]","-t",str(T),"-c:a","aac","-b:a","128k",outm],check=False)
        if os.path.exists(outm):
            manifest.setdefault(label,{})[lang]=f"{sl}-{lang}.m4a"; log(f"  -> {outm} ({round(os.path.getsize(outm)/1e6,1)}MB)")
    json.dump(manifest, open("tracks/manifest.json","w"), ensure_ascii=False, indent=1)
for vi,v in enumerate(presets,1):
    log(f"=== [preset {vi}/{len(presets)}] {v} ==="); gen(v, {"voice":v})
for ci,(nm,wav,txt) in enumerate(clones,1):
    log(f"=== [clone {ci}/{len(clones)}] {nm} ==="); kw={"ref_audio":wav}
    if txt: kw["ref_text"]=txt
    gen(nm, kw)
log("XONG. tracks/manifest.json có", sum(len(v) for v in manifest.values()), "track.")
