#!/usr/bin/env bash
# Chạy định kỳ trên VPS (cron). Tự tổng hợp tiếng Việt cho các job mới trong jobs/ rồi push.
# Mỗi job: jobs/<ten>/script.json  +  jobs/<ten>/req.json = {"voice":"Mai Anh","lang":"vi"}
#   clone giọng: thêm "ref":"refs/<tên>.wav" vào req.json (voice khi đó chỉ để ghi nhãn)
# Kết quả: jobs/<ten>/vo_vi.m4a  (đẩy lên repo để session làm video kéo về ghép).
cd "$HOME/voice" || exit 0
LOG="$HOME/voice/watch.log"
exec >>"$LOG" 2>&1
echo "=== $(date '+%F %T') watch bắt đầu ==="

# Kéo job mới về; pull lỗi thì vẫn chạy tiếp với job đang có ở local (không thoát âm thầm).
git pull --rebase 2>&1 | tail -2 || echo "!! git pull lỗi, vẫn xử lý job local"

# Chọn python THỰC SỰ có vieneu (bỏ .venv rỗng, ưu tiên user-site python3).
PY=""
for c in python3 "$HOME/.local/bin/python3" .venv/bin/python; do
  command -v "$c" >/dev/null 2>&1 || [ -x "$c" ] || continue
  if "$c" -c "import vieneu" 2>/dev/null; then PY="$c"; break; fi
done
if [ -z "$PY" ]; then echo "!! KHÔNG tìm thấy python nào có vieneu — dừng"; exit 0; fi
echo "python dùng: $PY"

shopt -s nullglob
changed=0
for req in jobs/*/req.json; do
  dir=$(dirname "$req")
  voice=$("$PY" -c "import json;print(json.load(open('$req'))['voice'])" 2>/dev/null) || continue
  lang=$("$PY"  -c "import json;print(json.load(open('$req')).get('lang','vi'))" 2>/dev/null)
  # tuỳ chọn clone: "ref":"refs/<tên>.wav" (+ refs/<tên>.txt nếu có) — đường dẫn tính từ gốc repo
  ref=$("$PY"  -c "import json;print(json.load(open('$req')).get('ref',''))" 2>/dev/null)
  reftxt=""; [ -n "$ref" ] && [ -f "${ref%.*}.txt" ] && reftxt="$PWD/${ref%.*}.txt"
  [ -n "$ref" ] && ref="$PWD/$ref"
  if [ -n "$ref" ] && [ ! -f "$ref" ]; then echo "!! thiếu file mẫu $ref ở $dir"; continue; fi
  out="$dir/vo_${lang}.m4a"
  [ -f "$out" ] && [ ! -s "$out" ] && rm -f "$out"   # dọn file 0-byte của lần hỏng trước
  [ -s "$out" ] && continue                          # đã có file hợp lệ (khác rỗng) -> bỏ qua
  [ -f "$dir/script.json" ] || continue
  echo "$(date '+%F %T') gen $dir voice=$voice lang=$lang ref=${ref:-none}"
  if ENGINE=vieneu VOICE="$voice" REF="$ref" REFTXT="$reftxt" LANG="$lang" "$PY" vo_gen.py "$dir/script.json" "$out"; then
    git add "$out"; changed=1
  else
    echo "!! gen lỗi ở $dir"
  fi
done

if [ "$changed" = 1 ]; then
  git commit -q -m "auto VO (VieNeu)" && { git push 2>&1 | tail -3 || echo "!! git push lỗi — kiểm tra token/credential"; }
else
  echo "không có job mới"
fi
echo "=== $(date '+%F %T') watch xong ==="
