#!/usr/bin/env bash
# Tạo SẴN tất cả giọng (chạy 1 lần trên VPS). Sau đó Claude đổi giọng không cần VPS nữa.
set -e
command -v ffmpeg >/dev/null 2>&1 || { sudo apt-get update -y && sudo apt-get install -y ffmpeg; }
python3 -c 'import venv' 2>/dev/null || sudo apt-get install -y python3-venv python3-full 2>/dev/null || true
if python3 -m venv .venv 2>/dev/null && [ -x .venv/bin/python ]; then PY=.venv/bin/python; else PY=python3; F="--break-system-packages"; fi
$PY -m pip install --upgrade $F pip >/dev/null; $PY -m pip install $F vieneu
VIENEU_VOICES="${1:-all}" VIENEU_LANGS="${2:-vi,en}" $PY -u vieneu_all.py 2>&1 | tee gen_all.log
echo "XONG. Chạy: git add tracks && git commit -m 'all voices' && git push"
