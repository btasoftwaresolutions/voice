# BTA F&B — Lồng tiếng VieNeu-TTS v3 Turbo

Chạy trên VPS (nơi vào được HuggingFace để tải model):

```bash
bash install_and_generate.sh "Mai Anh"     # hoặc tên giọng khác
git add vo_track_vieneu.wav && git commit -m "voice" && git push
```

Sinh ra `vo_track_vieneu.wav` (48kHz, đã căn đúng mốc 154.5s của video).
Sau khi push, Claude kéo file này về và ghép vào video (giữ hình + phụ đề + nhạc).

- `install_and_generate.sh`: tự cài ffmpeg + vieneu, rồi tạo voice (một lệnh).
- `vieneu_vo.py`: script tạo voice (install script tự sinh bản riêng; file này để tham khảo/sửa lời).

Đổi lời thoại: sửa mảng `OV` / `AD` trong `vieneu_vo.py` (hoặc trong heredoc của install script).
