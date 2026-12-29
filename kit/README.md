# Bộ dựng video hướng dẫn tiệm dịch vụ BTA Seller

Bộ này dùng để làm video hướng dẫn tiệm dịch vụ (tiệm nail) theo vai trò. Bảng kế hoạch là Claude Sheet "Kế hoạch quay video hướng dẫn tiệm dịch vụ": https://claude.ai/artifact/XJfuHLDq3pgxggbfF6mR2f

- Tab **Bảng quay**: 74 video. Mỗi video có kịch bản từng bước và cột Trạng thái.
- Tab **Lời thoại**: lời đọc của từng cảnh, kèm trạng thái Chờ duyệt / Đã duyệt.
- Mẫu đã duyệt: CT-01 "Mở tiệm dịch vụ trong 5 phút", 63 giây.

## Quy tắc bắt buộc

- Trả lời anh bằng tiếng Việt, ngắn gọn.
- Repo `btasoftwaresolutions/btaseller` **chỉ đọc**: tuyệt đối không sửa, commit hay push.
- Quay trên **cụm chạy thử ở máy cloud của phiên**: code main mới nhất, máy chủ giả. Không quay trên hệ thống thật và không tạo shop trên btaseller.com.
- **Lời thoại phải được anh duyệt trước khi tạo giọng.** Ghi lời vào tab Lời thoại, trạng thái "Chờ duyệt", rồi chờ anh nói duyệt.
- Giọng mặc định là **Hải Đăng** (VieNeu, chạy trên VPS qua repo voice).
- Cách viết để giọng đọc đúng:
  - "BTA Seller" viết là "Bi Ti Ây Seo lơ".
  - "btaseller.com" viết là "Bi Ti Ây Seo lơ chấm com".
  - Viết nguyên chữ "Website".
  - Số viết bằng chữ ("mười bốn ngày").
- Phụ đề hiển thị đúng chữ thật ("BTA Seller", "14 ngày", "60%"). Đặt phần này trong `subText`, hoặc để `mk.py` tự thay.
- Không đọc sai tính năng. Đối chiếu bài wiki `landing/wiki/*.md` và mã `proto/src/svc*` trước khi viết lời.
- Làm mờ PIN, mã OTP và mật khẩu hiện chữ bằng `blurbox.py`. Mọi email, SĐT trong dữ liệu mẫu đều là số giả.
- Đánh số video, cảnh và trạng thái đúng như trong bảng. Mỗi phiên chỉ sửa **dòng của video mình làm**.

## Dựng môi trường (một lần mỗi phiên)

```bash
cd /home/claude
git clone https://github.com/btasoftwaresolutions/btaseller.git        # chỉ đọc
git clone https://github.com/btasoftwaresolutions/voice.git
cp -r btaseller bts-shot && rm -rf bts-shot/.git                       # bản sao để quay, được sửa tự do
# Postgres 16 + Redis: xem btaseller/docs/HANDOFF.md mục 9 (cụm API thử, .env.test tự tạo)
cd bts-shot && bash scripts/devdb.sh && (cd proto && npm i) && (cd btaseller/apps/api && npm i)
(cd btaseller/apps/api && set -a && . ./.env.test && set +a && npx tsx src/db/migrate.ts)
bash scripts/pack-web.sh && bash scripts/startapi.sh && bash scripts/edge.sh   # edge = cổng 8080
cp /home/claude/voice/kit/shoot/* proto/
mkdir -p /home/claude/tut && cp -r /home/claude/voice/kit/tpl /home/claude/tut/tpl && cp /home/claude/voice/kit/blurbox.py /home/claude/tut/
cd proto && (set -a; . ../btaseller/apps/api/.env.test; set +a; node _tseed.mjs && node _trename.mjs)
```

- `_tseed.mjs` tạo tiệm demo **Lotus Nail Studio**:
  - Chủ tiệm Lan Anh, đăng nhập `chutiem@lotusnail.vn`.
  - 4 thợ, 1 thu ngân, 1 quản lý.
  - 10 dịch vụ, lịch hẹn, khách chờ, phiếu đã thu.
  - Tiền VND, múi giờ `America/Chicago` để dữ liệu "hôm nay" rơi vào ban ngày.
- `_trename.mjs` đổi tên khách tiếng Anh sang tên Việt, và đặt giờ mở cửa 08:30–20:30.
- `_tz.sh <tz>` đổi tạm múi giờ tiệm. Video có màn cài đặt múi giờ thì dùng `Asia/Ho_Chi_Minh`, quay xong trả lại `America/Chicago`.
- Máy cloud khởi động lại thì chạy lại `devdb.sh`, `startapi.sh` và `edge.sh`. Dữ liệu DB vẫn giữ.

## Quy trình một video (ví dụ CT-04)

1. **Tìm hiểu màn hình.** `node _texp.mjs /svc /set ...` chụp ảnh từng trang và in danh sách phần tử kèm id và toạ độ vào `/home/claude/tut/explore/`. Xem ảnh xong mới viết kịch bản.
2. **Viết script quay** `proto/_v_<mã>.mjs`. Mẫu xem trong `kit/shoot/_v_ct0*.mjs`.
   - `open('d'|'p'|'t', {login})` mở trình duyệt: máy tính 1536×738, điện thoại 390×844, máy tính bảng 1180×820.
   - `R.snap(p, '01_ten')` chụp ảnh JPEG.
   - `R.bb(p, 'ten', selector)` lưu khung cần khoanh.
   - `see()` cuộn tới phần tử.
   - `story(code, {...})` ghi `scenes.json` và `lines.txt`. Mỗi cảnh gồm:
     - `shots: [[ảnh, thời điểm 0–1]]`: đổi ảnh trong cảnh.
     - `hl0`: khung khoanh trên ảnh đầu.
     - `hl: [[tên khung, thời điểm]]`: khung khoanh trên ảnh cuối, máy tự zoom vào.
     - `click`: con trỏ bấm vào khung.
     - `say`: lời đọc.
3. **Chạy script** `node _v_ct04.mjs` rồi xem ảnh ghép: dữ liệu đúng chưa, khung có trúng chỗ không, toast có che không. Script nào bấm Lưu thật thì chạy lại sẽ tạo dữ liệu trùng. Khi đó chụp lại riêng từng khung, không bấm Lưu (xem `_v_ct04b` trong lịch sử).
4. **Làm mờ** PIN và mã: `python3 /home/claude/tut/blurbox.py CT-07 03_login tn-pin_2`.
5. **Chuẩn bị thư mục video:** `cp /home/claude/tut/tpl/*.py /home/claude/tut/tpl/*.sh /home/claude/tut/tpl/v.html CT-04/` và `cp /home/claude/tut/tpl/shots/* CT-04/shots/`. Kiểm tra bằng `python3 -c "exec(open('def.py').read())"`.
6. **Duyệt lời:** ghi `lines.txt` vào tab Lời thoại (connector Claude Docs, engine workbook, `applyEdits` + `writeCells`), báo anh và chờ.
7. **Tạo giọng:** trong thư mục video chạy `bash job.sh ct04-<slug>`. Lệnh này push `jobs/<tên>/script.json` + `req.json` (Hải Đăng) lên repo voice. VPS tự sinh `vo_vi.m4a` trong vài phút.
8. **Dựng:**
   - `bash build.sh <tên job>`: chờ giọng, cắt câu, tạo `timeline.json`.
   - Xem thử vài khung: `python3 render.py still 1:3 4:5`.
   - `bash rall.sh`: render từng cảnh.
   - `bash fin.sh BTA-Seller-CT04-...`: nhạc nền nhẹ + hiệu ứng, ra file `out/*.mp4` 1920×1080.
9. **Gửi anh** file mp4 và đổi trạng thái trong Bảng quay thành "Đã dựng". **Chỉ đăng** YouTube, Facebook, Instagram, TikTok **khi anh bảo**.

## Ghi chú

- `v.html` vẽ khung hình gồm: thẻ mở đầu "HƯỚNG DẪN SỬ DỤNG", chip vai trò · mã video, tiêu đề cảnh, nhãn "Lotus Nail Studio · BTA Seller", ảnh màn hình có khung cam + zoom + con trỏ, phụ đề, thẻ kết "Dùng thử miễn phí · btaseller.com".
- Logo tiệm demo `lotus-logo.png` là logo tạm tự vẽ.
- Video quay dọc cho điện thoại (app thợ, website khách) cần sửa `v.html` thành khung 1080×1920, hoặc đặt ảnh điện thoại vào khung giữa nền 16:9. Chọn cách nào thì hỏi anh trước.
- Lỗi đã biết, cần sửa trước khi quay LT-10 / KH-06: màn lấy số của shop USD hiện "từ 2.300 đ". Tiệm demo dùng VND nên không gặp lỗi này.
