# Bật tự-động hoá VPS (một lần) — session làm video khỏi nhờ anh gõ lệnh

Trên VPS, trong ~/voice (đã cài vieneu + venv từ install_and_generate.sh), bật cron chạy mỗi phút:

```bash
chmod +x vps_watch.sh
( crontab -l 2>/dev/null; echo "* * * * * flock -n /tmp/vo.lock $HOME/voice/vps_watch.sh >> $HOME/voice/watch.log 2>&1" ) | crontab -
```
Git phải push được không cần nhập tay: dùng SSH key đã nạp, hoặc lưu token:
```bash
git config --global credential.helper store   # rồi 'git pull' nhập token 1 lần
```

Từ đó: session làm video chỉ cần push `jobs/<ten>/script.json` + `jobs/<ten>/req.json` ({"voice":"...","lang":"vi"}) lên repo → trong ~1 phút VPS tự sinh `jobs/<ten>/vo_vi.m4a` và push lại → session kéo về ghép. Không cần anh làm gì.

Tắt: `crontab -e` xoá dòng đó. Xem log: `tail -f ~/voice/watch.log`.
