#!/usr/bin/env bash
# BTA F&B — cài VieNeu-TTS v3 Turbo và tạo lời thoại khớp video (chạy trên VPS).
# Dùng:  bash install_and_generate.sh ["Tên giọng"]
#   vd:  bash install_and_generate.sh "Mai Anh"
# Giọng dựng sẵn (25): Hải Đăng, Mai Anh, Trúc Ly, Ngọc Huyền, Quỳnh Anh, Ngọc Linh,
#   Xuân Vĩnh, Minh Đức, Quốc Tuấn (Bắc) · Quang Sơn, Ngọc Trân (Trung) ·
#   Thùy Dung, Thái Sơn, Minh Triết, Mỹ Duyên, Kim Thanh (Nam) ... (xem voices_v3_turbo.json)
# Kết quả: vo_track_vieneu.wav  — commit + push để Claude ghép vào video.
set -e
VOICE="${1:-Mai Anh}"
echo "==> Giọng: $VOICE"

# 1) ffmpeg
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "==> Cài ffmpeg"
  if   command -v apt-get >/dev/null 2>&1; then sudo apt-get update -y && sudo apt-get install -y ffmpeg
  elif command -v dnf     >/dev/null 2>&1; then sudo dnf install -y ffmpeg
  elif command -v yum     >/dev/null 2>&1; then sudo yum install -y ffmpeg
  else echo "!! Cài ffmpeg thủ công rồi chạy lại."; exit 1; fi
fi

# 2) Python venv (tránh lỗi externally-managed / PEP 668 trên Ubuntu/Debian)
python3 -c 'import venv' 2>/dev/null || sudo apt-get install -y python3-venv python3-full 2>/dev/null || true
PIPFLAGS=""
if python3 -m venv .venv 2>/dev/null && [ -x .venv/bin/python ]; then
  PY=.venv/bin/python; echo "==> Dùng venv .venv"
else
  PY=python3; PIPFLAGS="--break-system-packages"; echo "==> Không tạo được venv -> --break-system-packages"
fi
echo "==> Cài vieneu (VieNeu-TTS v3 Turbo)"
$PY -m pip install --upgrade $PIPFLAGS pip >/dev/null
$PY -m pip install $PIPFLAGS vieneu

echo "==> Tạo voice (lần đầu tải model VieNeu từ HuggingFace, hơi lâu)"
VIENEU_VOICE="$VOICE" $PY -u vieneu_vo.py 2>&1 | tee run.log

echo ""
echo "============================================================"
echo " XONG. File: $(pwd)/vo_track_vieneu.wav"
echo " Chạy tiếp:  git add vo_track_vieneu.wav && git commit -m voice && git push"
echo "============================================================"
