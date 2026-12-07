# Lồng tiếng video BTA F&B (VN + Global) — hướng dẫn cho session làm video

Repo này chứa pipeline tạo lời thoại (voiceover) khớp timeline cho video demo BTA F&B.
- **Tiếng Việt (VI):** VieNeu-TTS v3 Turbo — 25 giọng dựng sẵn (Bắc/Trung/Nam). Chạy trên **VPS** (nơi vào được HuggingFace để tải model).
- **Tiếng Anh (EN):** Piper neural (giọng bản xứ US, vd amy/ryan). Tải model từ **GitHub**, chạy **ở đâu cũng được** (kể cả sandbox) — không cần VPS.

> QUAN TRỌNG: lời thoại phải khớp **đúng timeline của từng video**. Track trong `tracks/` là của video demo cũ (154.5s) — KHÔNG dùng cho video khác. Mỗi video mới phải tạo `script.json` riêng rồi chạy `vo_gen.py`.

## Quy trình cho một video mới
1. Dựng video (im lặng) như bình thường. Khi quay, ghi lại **mốc thời gian mỗi cảnh** (giây) trong bản ĐÃ GỘP cuối cùng (gồm cả title card nếu có).
2. Viết `script.json`:
   ```json
   { "total": 154.5,
     "lines": [
       {"key":"s1","start":3.0,"end":7.6,"vi":"Câu tiếng Việt.","en":"English line."},
       {"key":"s2","start":7.6,"end":11.7,"vi":"...","en":"..."}
     ] }
   ```
   - `start` = lúc cảnh xuất hiện; `end` = lúc cảnh kế tiếp. Câu đặt tại `start+0.15`, tự co (atempo) để vừa.
   - Viết số kiểu đọc được ("hai mươi tư giờ"), tránh "F&B" → "nền tảng B T A"; VieNeu đọc tốt tiếng Việt, Piper đọc tiếng Anh.
3. Tạo track:
   - **VI (trên VPS):**
     ```bash
     ENGINE=vieneu VOICE="Mai Anh" LANG=vi python3 vo_gen.py script.json vo_vi.m4a
     ```
     (25 giọng: Hải Đăng, Mai Anh, Trúc Ly, Ngọc Huyền, Ngọc Linh, Quỳnh Anh, Đoan Trang, Thiện Minh, Minh Đức, Phạm Tuyên, Xuân Vĩnh, Thanh Bình, Thiền Tâm Đức, Quốc Tuấn, Adam bựa [Bắc]; Ngọc Trân, Quang Sơn [Trung]; Thùy Dung, Thục Đoan, Mỹ Duyên, Kim Thanh, Thái Sơn, Minh Triết, Đức Trí, Adam [Nam].)
   - **EN (ở đâu cũng được):**
     ```bash
     bash fetch_piper_en.sh vits-piper-en_US-amy-medium   # in ra dòng MODEL=...
     ENGINE=piper MODEL=/abs/.../en_US-amy-medium.onnx LANG=en python3 vo_gen.py script.json vo_en.m4a
     ```
     (giọng khác: vits-piper-en_US-ryan-high, en_GB-*, ...)
4. Ghép vào video + (tùy chọn) nhạc nền nhẹ:
   ```bash
   # chỉ lời:
   ffmpeg -y -i video.mp4 -i vo_vi.m4a -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out_vi.mp4
   # lời + nhạc nền (music.wav ~ -26dB):
   ffmpeg -y -i video.mp4 -i vo_vi.m4a -i music.wav -filter_complex \
     "[1:a][2:a]amix=inputs=2:normalize=0:dropout_transition=0,alimiter=limit=0.95[a]" \
     -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest out_vi.mp4
   ```


## Đổi giọng cho video CŨ (154.5s) — hoặc video dùng lại bộ câu — KHÔNG cần VPS
Kho câu đã cắt sẵn 25 giọng VN ở `lines/<slug-giọng>/<key>.m4a` (text chuẩn: `lines/lines_text.json`).
Chỉ cần ghép lại tại chỗ (ffmpeg, không VieNeu):
```bash
ENGINE=bank VOICE="Quỳnh Anh" LANG=vi python3 vo_gen.py script.json vo_vi.m4a
```
`script.json` tham chiếu `key` của câu (ti, ov0..ov16, ad0..ad13, end). Câu nào KHÔNG có trong kho (lời mới) → vo_gen.py in ra danh sách "THIẾU"; chỉ những câu đó mới cần ENGINE=vieneu (VPS) rồi bổ sung vào `lines/`.
`script_demo.json` = timeline video demo 154.5s (mẫu để copy).

## Tạo giọng VN (một lần, nếu cần) / clone giọng riêng
- Tạo sẵn cả 25 giọng cho một timeline: xem `gen_all_voices.sh` + `vieneu_all.py`.
- Clone giọng riêng (vd giọng Anh bản xứ cụ thể, hoặc giọng người thật có quyền dùng): đặt `refs/<tên>.wav` (+ `<tên>.txt` lời mẫu), dùng `ENGINE=vieneu REF=refs/<tên>.wav ... vo_gen.py` hoặc `vieneu_all.py` (tự quét `refs/`).

## Cài đặt VPS (một lần)
`bash install_and_generate.sh` lo ffmpeg + venv + vieneu (xử lý PEP 668 Ubuntu). Model VieNeu tự tải từ HuggingFace ở lần chạy đầu.

## Bản Global
Giống hệt — chỉ khác nội dung/lời thoại trong `script.json` (bỏ Zalo nếu bản Global không có). Cùng 25 giọng VI + giọng EN Piper.
