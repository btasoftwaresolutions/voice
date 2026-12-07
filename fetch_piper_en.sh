#!/usr/bin/env bash
# Tải giọng Anh Piper (bản xứ) từ GitHub (không cần HuggingFace). Chạy ở sandbox hay VPS đều được.
set -e; mkdir -p voices_en && cd voices_en
NAME="${1:-vits-piper-en_US-amy-medium}"   # vd: vits-piper-en_US-ryan-high
pip install --break-system-packages piper-tts >/dev/null 2>&1 || pip install piper-tts >/dev/null 2>&1 || true
curl -sL -o "$NAME.tar.bz2" "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/$NAME.tar.bz2"
tar xjf "$NAME.tar.bz2"; ls "$NAME"/*.onnx
echo "MODEL=$PWD/$NAME/$(basename $NAME | sed 's/vits-piper-//').onnx"
