#!/usr/bin/env python3
# Tạo lời thoại VieNeu-TTS v3 Turbo khớp đúng timeline video BTA F&B (154.5s).
# Cách dùng:
#   pip install vieneu
#   python vieneu_vo.py            # giọng mặc định "Mai Anh"
#   python vieneu_vo.py "Hải Đăng" # chọn giọng khác (xem danh sách preset của VieNeu)
# Kết quả: vo_track_vieneu.wav  -> gửi lại cho Claude để ghép vào video.
import sys, subprocess, os, wave, contextlib
from vieneu import Vieneu

import os
VOICE = os.environ.get("VIENEU_VOICE", (sys.argv[1] if len(sys.argv) > 1 else "Mai Anh"))
T = 154.5  # tổng thời lượng video (giây)
os.makedirs("vo", exist_ok=True)

# (merged_start, window_len, text) — mốc bắt đầu mỗi cảnh trong video gộp
ov_off = 3.0
starts9 = [0,2.9,7.6,11.7,16.4,22.5,26.6,30.0,34.7,38.2,42.8,48.1,54.7,59.4,65.4,71.5,77.6]
ends9 = starts9[1:] + [84.0]
adv_off = 87.0
starts2 = [0,2.8,5.3,8.2,12.4,18.0,23.3,28.3,33.3,38.1,43.9,50.0,54.5,58.6]
ends2 = starts2[1:] + [64.5]
OV = [
 "Tất cả mạng xã hội, trong một phần mềm.",
 "Kết nối Facebook, Instagram và Zalo OA, chọn chi nhánh nhận đơn.",
 "Mọi kênh gom về một hộp thư duy nhất.",
 "Lọc nhanh tin chưa đọc, của tôi, hay đã xong.",
 "Mở hội thoại, hệ thống nhắc cửa sổ hai mươi tư giờ để trả lời.",
 "Trả lời khách ngay trong phần mềm bán hàng.",
 "Tin nhắn gửi thẳng qua Facebook.",
 "Chốt đơn ngay từ trong tin nhắn.",
 "Chọn món và kích cỡ.",
 "Đến lấy hay giao tận nơi, chỉ cần điền số điện thoại.",
 "Bấm tạo đơn, hệ thống tự gửi biên nhận cho khách.",
 "Đơn vào thẳng mục đơn hàng, chờ quán duyệt như đơn website.",
 "Bình luận bài đăng, gộp Facebook và Instagram.",
 "Trả lời công khai hoặc nhắn riêng, số điện thoại của khách tự ẩn.",
 "Mẫu tin dựng sẵn: xác nhận đơn, món đã xong, đặt bàn.",
 "Đăng bài lên nhiều kênh, hẹn giờ, kèm ảnh và video.",
 "Tự động trả lời: tin chào, ngoài giờ, theo từ khóa.",
]
AD = [
 "Giờ đến phần bán hàng ngay trong tin nhắn.",
 "Mở hội thoại với khách.",
 "Khay gửi: thẻ món, mã giảm giá, xin đánh giá.",
 "Chọn món để gửi cho khách.",
 "Thẻ món kèm nút đặt mua ngay, khách xem giá và đặt luôn.",
 "Khách bấm đặt mua ngay, đặt đơn ngay trong tin nhắn.",
 "Bót tự hỏi số lượng và số điện thoại, khách chỉ việc chạm.",
 "Chọn nhận tại quán, đơn được tạo tự động.",
 "Gửi tin xin đánh giá mức độ hài lòng.",
 "Khách chấm sao ngay trong tin nhắn; điểm thấp tự gắn nhãn cần chăm sóc.",
 "Tự động chốt đơn qua bình luận: mở phiên, gán mã món cho bài hoặc live.",
 "Khách bình luận mã, hệ thống tự giữ món.",
 "Nhiều bình luận, nhiều giỏ tự tạo.",
 "Giỏ theo từng khách, một chạm chuyển thành đơn.",
]

def wav_dur(f):
    with contextlib.closing(wave.open(f,'r')) as w:
        return w.getnframes()/float(w.getframerate())

tts = Vieneu()  # mặc định v3 Turbo 48kHz
def synth(text, out):
    audio = tts.infer(text=text, voice=VOICE)
    tts.save(audio, out)
    return wav_dur(out)

clips = []  # (start_sec, file)
def add(i, pfx, start, end, off, text):
    out = f"vo/{pfx}{i}.wav"; d = synth(text, out)
    win = end - start - 0.25; dstart = off + start + 0.15
    if d > win and win > 0.6:
        tempo = min(1.6, d/win); out2 = f"vo/{pfx}{i}_f.wav"
        subprocess.run(["ffmpeg","-v","error","-y","-i",out,"-filter:a",f"atempo={tempo:.3f}","-ar","48000",out2])
        out = out2
    clips.append((dstart, out))

add(0,"ti",0.0,2.9,0.0,"Mạng xã hội, trong nền tảng bán hàng B T A.")
for i,(s,e,t) in enumerate(zip(starts9,ends9,OV)): add(i,"ov",s,e,ov_off,t)
for i,(s,e,t) in enumerate(zip(starts2,ends2,AD)): add(i,"ad",s,e,adv_off,t)
add(99,"end",0.0,3.0,151.5,"Tất cả trong một nền tảng. Gói Business.")

# Ghép tất cả vào 1 track 154.5s (im lặng nền + đặt từng câu đúng mốc)
ins = ["-f","lavfi","-t",str(T),"-i","anullsrc=r=48000:cl=stereo"]
fc = ""; labels = []
for i,(d,f) in enumerate(clips):
    ins += ["-i", f]; ms = int(d*1000)
    fc += f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[c{i}];"; labels.append(f"[c{i}]")
fc += f"[0:a]{''.join(labels)}amix=inputs={len(clips)+1}:normalize=0:dropout_transition=0,alimiter=limit=0.95[vo]"
subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",fc,"-map","[vo]","-t",str(T),"-ar","48000","vo_track_vieneu.wav"])
print("XONG -> vo_track_vieneu.wav  (gửi file này lại cho Claude)")
