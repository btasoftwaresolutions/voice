# Làm video cho BTA F&B / BTA Seller: hiểu tính năng, quay màn hình thật, lồng tiếng

Tài liệu dùng chung cho mọi phiên làm video: demo, hướng dẫn, quảng cáo, reel, VN hoặc Global.
Phần riêng của video hướng dẫn tiệm dịch vụ xem trong `kit/README.md`.

## 1. Đọc đúng tính năng trước khi viết lời

Không viết lời từ trí nhớ. Mọi câu nói về tính năng phải đối chiếu được với một trong ba nguồn sau.

- **Claude Project "SP"**: dùng tool `Projects`.
  - `project_search` theo tên tính năng.
  - `project_read` các tài liệu `claude/bta-seller-ban-<mã>.md`. Mỗi bản phát hành của BTA Seller có một file, gồm đặc tả, quyết định đã chốt, ảnh chụp.
  - Ngoài ra có `claude/bta-fnb-*.md` và kịch bản video cũ, ví dụ `claude/bta-seller-video-tiem-nail-kich-ban.md`.
- **Repo** (chỉ đọc, KHÔNG sửa / commit / push):
  - BTA Seller `btasoftwaresolutions/btaseller`:
    - `CLAUDE.md` có danh sách các bản và tính năng.
    - `docs/HANDOFF.md`, `docs/DECISIONS.md`.
    - Bài hướng dẫn `landing/wiki/*.md` (VI) và `landing/wiki/en/*.md`.
    - Giao diện ở `proto/src`, API ở `btaseller/apps/api/src`.
  - BTA F&B `btasoftwaresolutions/btafnb`, có cấu trúc tương tự. Bản Global là global.btafnb.com.
- **Màn hình thật**: chạy bản thử của code mới nhất (mục 2), mở trang và đọc chữ trên giao diện. Tên nút, tên menu trong lời phải đúng chữ trên màn hình.

Nói rõ phần nào chưa kiểm chứng. Không hứa tính năng mà code không có.

## 2. Quay màn hình thật

- **Cách nên dùng:** cụm chạy thử trong máy cloud của phiên.
  - Dựng theo HANDOFF mục 9 của từng repo: Postgres + Redis, `scripts/startapi.sh`, `scripts/edge.sh` cổng 8080, `scripts/pack-web.sh`.
  - Có máy chủ giả cho bên thứ ba, nên không tạo dữ liệu thật và không gửi email, tin nhắn thật.
  - Chỉ quay trên **bản sao** của repo, không sửa repo gốc.
- **Công cụ quay:** Playwright headless chụp JPEG từng bước, rồi khoanh khung và zoom bằng khung hình HTML. Mẫu đầy đủ ở `kit/shoot/_tlib.mjs` (mở trình duyệt, đăng nhập, chụp ảnh, lấy toạ độ phần tử, viết kịch bản) và `kit/tpl/` (render + dựng). `_texp.mjs` chụp và liệt kê phần tử (id + toạ độ) của bất kỳ trang nào.
- **Dữ liệu demo:** tạo bằng API trong script seed, ví dụ `kit/shoot/_tseed.mjs` cho tiệm nail. Tên người dùng tên Việt cho bản VN. Email, SĐT đều là số giả.
- **Làm mờ** PIN, mã OTP và mật khẩu hiện chữ (`kit/blurbox.py`). Không quay khoá, token hay mật khẩu thật.
- **Quay hệ thống thật** (production, trình duyệt của anh) chỉ khi anh yêu cầu rõ. Khi đó không nhập mật khẩu và không lưu thay đổi hộ anh.

## 3. Lồng tiếng

**Anh duyệt lời trước rồi mới tạo giọng.** Gửi lời từng cảnh cho anh, hoặc ghi vào Sheet anh dùng, rồi chờ anh nói duyệt.

### Tiếng Việt: VieNeu-TTS chạy trên VPS của anh, trao đổi qua repo `btasoftwaresolutions/voice`

1. Viết `script.json` theo mốc thời gian của video, xem `HANDOFF.md` của repo voice:
   ```json
   {"total": 60, "lines": [{"key": "00_intro", "start": 0.5, "end": 7.2, "vi": "..."}]}
   ```
   Cách nhanh: viết `lines.txt` (`key|câu`) rồi chạy `kit/tpl/job.sh <tên-job>`. Lệnh này tự tính `start` / `end` theo độ dài câu, tạo `jobs/<tên>/script.json` và `req.json`, rồi push.
2. `req.json` dạng `{"voice":"Hải Đăng","lang":"vi"}`. Giọng mặc định anh chọn là **Hải Đăng**. Danh sách 25 giọng có trong `HANDOFF.md`.
3. Push lên repo voice. Cron `vps_watch.sh` trên VPS sinh `jobs/<tên>/vo_vi.m4a` và push lại sau vài phút.
4. `git pull` để lấy file về (`kit/tpl/build.sh` tự chờ). Sau đó cắt từng câu bằng `kit/tpl/clip.py` để đặt đúng cảnh. Video tự giãn theo độ dài câu thật.

### Tiếng Anh: Kokoro chạy ngay trong phiên, không cần VPS

- Chạy `kit/tts_en.py script.json vo_en.wav am_michael <thư mục model>`.
- Giọng lời dẫn là `am_michael`. Câu khách hàng / giọng nữ dùng `af_bella`.

### Quy tắc đọc (anh đã chốt)

- "BTA Seller" viết là **"Bi Ti Ây Seo lơ"**, "btaseller.com" viết là **"Bi Ti Ây Seo lơ chấm com"**.
- "BTA FnB" viết là **"Bi Ti Ây Ép and Bi"**, không viết "Bê Tê A".
- Viết nguyên chữ **"Website"**, không viết "oép sai".
- Số viết bằng chữ ("mười bốn ngày", "sáu mươi phần trăm").
- Ký hiệu đọc thành chữ: "P D F", "Q R", "M và M".
- Tốc độ đọc đều giữa các câu. Câu ngắn, mỗi câu là một ý.
- **Phụ đề** hiện chữ thật: BTA Seller, 14 ngày, 60%, QR. `kit/tpl/mk.py` có bảng `REP` tự thay. Câu có số thì viết phụ đề riêng trong `SUB` / `subText`.

### Ghép tiếng

- Lời + nhạc nền nhẹ (~ -26 dB) + hiệu ứng (whoosh, click), chuẩn hoá `loudnorm I=-16`. Xem `kit/tpl/audio.py` và `fin.sh`.
- Ghép bằng `ffmpeg -c:v copy`, không encode hình lại.

## 4. Dựng hình (theo skill video-making)

- Chạy `render.py` rồi `rall.sh` để render từng cảnh thành một file mp4. `fin.sh` nối các cảnh bằng concat `-c copy` rồi thêm tiếng.
- Xuất 1920×1080, 30 fps. Reel / Shorts dùng 1080×1920.
- Trước khi render cả video, xem vài khung tĩnh (`render.py still i:t`) ở các khoảnh khắc nhiều chi tiết nhất.
- Mẫu khung hình hướng dẫn gồm: thẻ mở đầu, chip vai trò, tiêu đề cảnh, nhãn shop demo, khung cam + zoom + con trỏ, phụ đề, thẻ kết "Dùng thử miễn phí".
- CTA chỉ ghi "Dùng thử miễn phí". Dùng logo nền tảng thật.

## 5. Bàn giao và đăng

- Gửi anh file mp4, cập nhật trạng thái trong Sheet kế hoạch nếu có.
- Chỉ đăng YouTube / Facebook / Instagram / TikTok khi anh bảo. Kênh: YouTube "BTA Sellers" (@BTASeller), Page FB/IG BTA Sellers / btaseller, TikTok. Lưu link vào file ghi chép.
- Trả lời anh bằng tiếng Việt, ngắn gọn.
