#!/usr/bin/env bash
# Chạy định kỳ trên VPS (cron). Tự tổng hợp tiếng Việt cho các job mới trong jobs/ rồi push.
# Mỗi job: jobs/<ten>/script.json  +  jobs/<ten>/req.json = {"voice":"Mai Anh","lang":"vi"}
# Kết quả: jobs/<ten>/vo_vi.m4a  (đẩy lên repo để session làm video kéo về ghép).
cd "$HOME/voice" || exit 0
git pull -q --rebase 2>/dev/null || exit 0
PY=.venv/bin/python; [ -x "$PY" ] || PY=python3
shopt -s nullglob
changed=0
for req in jobs/*/req.json; do
  dir=$(dirname "$req")
  voice=$("$PY" -c "import json,sys;print(json.load(open('$req'))['voice'])" 2>/dev/null) || continue
  lang=$("$PY"  -c "import json;print(json.load(open('$req')).get('lang','vi'))" 2>/dev/null)
  out="$dir/vo_${lang}.m4a"
  [ -f "$out" ] && continue
  [ -f "$dir/script.json" ] || continue
  echo "$(date '+%F %T') gen $dir voice=$voice lang=$lang"
  ENGINE=vieneu VOICE="$voice" LANG="$lang" "$PY" vo_gen.py "$dir/script.json" "$out" && { git add "$out"; changed=1; }
done
if [ "$changed" = 1 ]; then git commit -q -m "auto VO (VieNeu)"; git push -q; fi
