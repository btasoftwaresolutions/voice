#!/usr/bin/env bash
# BTA F&B — cài VieNeu-TTS v3 Turbo và tạo lời thoại khớp video (chạy trên VPS).
# Dùng:  bash install_and_generate.sh ["Tên giọng"]
#   vd:  bash install_and_generate.sh "Mai Anh"
# Kết quả: vo_track_vieneu.wav  — gửi file này lại cho Claude để ghép vào video.
set -e
VOICE="${1:-Mai Anh}"
echo "==> Giọng: $VOICE"

# 1) ffmpeg
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "==> Cài ffmpeg"
  if command -v apt-get >/dev/null 2>&1; then sudo apt-get update -y && sudo apt-get install -y ffmpeg
  elif command -v dnf >/dev/null 2>&1; then sudo dnf install -y ffmpeg
  elif command -v yum >/dev/null 2>&1; then sudo yum install -y ffmpeg
  else echo "!! Không tự cài được ffmpeg, cài thủ công rồi chạy lại."; exit 1; fi
fi

# 2) python + vieneu
python3 -m pip --version >/dev/null 2>&1 || { sudo apt-get install -y python3-pip || true; }
echo "==> Cài vieneu (VieNeu-TTS v3 Turbo)"
python3 -m pip install --upgrade pip >/dev/null
python3 -m pip install vieneu

# 3) sinh script tạo voice (khớp đúng timeline 154.5s)
cat > vieneu_vo.py <<'PY'
import sys, subprocess, os, wave, contextlib
from vieneu import Vieneu
VOICE = os.environ.get("VIENEU_VOICE","Mai Anh")
T = 154.5
os.makedirs("vo", exist_ok=True)
ov_off=3.0
starts9=[0,2.9,7.6,11.7,16.4,22.5,26.6,30.0,34.7,38.2,42.8,48.1,54.7,59.4,65.4,71.5,77.6]; ends9=starts9[1:]+[84.0]
adv_off=87.0
starts2=[0,2.8,5.3,8.2,12.4,18.0,23.3,28.3,33.3,38.1,43.9,50.0,54.5,58.6]; ends2=starts2[1:]+[64.5]
OV=["Tất cả mạng xã hội, trong một phần mềm.","Kết nối Facebook, Instagram và Zalo OA, chọn chi nhánh nhận đơn.","Mọi kênh gom về một hộp thư duy nhất.","Lọc nhanh tin chưa đọc, của tôi, hay đã xong.","Mở hội thoại, hệ thống nhắc cửa sổ hai mươi tư giờ để trả lời.","Trả lời khách ngay trong phần mềm bán hàng.","Tin nhắn gửi thẳng qua Facebook.","Chốt đơn ngay từ trong tin nhắn.","Chọn món và kích cỡ.","Đến lấy hay giao tận nơi, chỉ cần điền số điện thoại.","Bấm tạo đơn, hệ thống tự gửi biên nhận cho khách.","Đơn vào thẳng mục đơn hàng, chờ quán duyệt như đơn website.","Bình luận bài đăng, gộp Facebook và Instagram.","Trả lời công khai hoặc nhắn riêng, số điện thoại của khách tự ẩn.","Mẫu tin dựng sẵn: xác nhận đơn, món đã xong, đặt bàn.","Đăng bài lên nhiều kênh, hẹn giờ, kèm ảnh và video.","Tự động trả lời: tin chào, ngoài giờ, theo từ khóa."]
AD=["Giờ đến phần bán hàng ngay trong tin nhắn.","Mở hội thoại với khách.","Khay gửi: thẻ món, mã giảm giá, xin đánh giá.","Chọn món để gửi cho khách.","Thẻ món kèm nút đặt mua ngay, khách xem giá và đặt luôn.","Khách bấm đặt mua ngay, đặt đơn ngay trong tin nhắn.","Bót tự hỏi số lượng và số điện thoại, khách chỉ việc chạm.","Chọn nhận tại quán, đơn được tạo tự động.","Gửi tin xin đánh giá mức độ hài lòng.","Khách chấm sao ngay trong tin nhắn; điểm thấp tự gắn nhãn cần chăm sóc.","Tự động chốt đơn qua bình luận: mở phiên, gán mã món cho bài hoặc live.","Khách bình luận mã, hệ thống tự giữ món.","Nhiều bình luận, nhiều giỏ tự tạo.","Giỏ theo từng khách, một chạm chuyển thành đơn."]
def wdur(f):
    with contextlib.closing(wave.open(f,'r')) as w: return w.getnframes()/float(w.getframerate())
tts=Vieneu()
def synth(t,o):
    a=tts.infer(text=t, voice=VOICE); tts.save(a,o); return wdur(o)
clips=[]
def add(i,p,s,e,off,t):
    o=f"vo/{p}{i}.wav"; d=synth(t,o); win=e-s-0.25; ds=off+s+0.15
    if d>win and win>0.6:
        tempo=min(1.6,d/win); o2=f"vo/{p}{i}_f.wav"
        subprocess.run(["ffmpeg","-v","error","-y","-i",o,"-filter:a",f"atempo={tempo:.3f}","-ar","48000",o2]); o=o2
    clips.append((ds,o))
add(0,"ti",0,2.9,0.0,"Mạng xã hội, trong nền tảng bán hàng B T A.")
for i,(s,e,t) in enumerate(zip(starts9,ends9,OV)): add(i,"ov",s,e,ov_off,t)
for i,(s,e,t) in enumerate(zip(starts2,ends2,AD)): add(i,"ad",s,e,adv_off,t)
add(99,"end",0,3.0,151.5,"Tất cả trong một nền tảng. Gói Business.")
ins=["-f","lavfi","-t",str(T),"-i","anullsrc=r=48000:cl=stereo"]; fc=""; lab=[]
for i,(d,f) in enumerate(clips):
    ins+=["-i",f]; ms=int(d*1000); fc+=f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[c{i}];"; lab.append(f"[c{i}]")
fc+=f"[0:a]{''.join(lab)}amix=inputs={len(clips)+1}:normalize=0:dropout_transition=0,alimiter=limit=0.95[vo]"
subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",fc,"-map","[vo]","-t",str(T),"-ar","48000","vo_track_vieneu.wav"])
print("XONG -> vo_track_vieneu.wav")
PY

echo "==> Tạo voice (lần đầu sẽ tải model VieNeu, hơi lâu)"
VIENEU_VOICE="$VOICE" python3 vieneu_vo.py
echo ""
echo "============================================================"
echo " XONG. File: $(pwd)/vo_track_vieneu.wav"
echo " -> Gửi file vo_track_vieneu.wav lại cho Claude để ghép video."
echo "============================================================"
