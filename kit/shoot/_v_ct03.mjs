import { open, rec, close, U, SD, sleep, story } from './_tlib.mjs';
const C = 'CT-03'; const R = rec(C); const p = await open('d', { login: SD.owner });
await p.goto(U('admin', '/set')); await sleep(2000);
await R.bb(p, 'c_info', p.locator('button, a, div[role=button]', { hasText: 'Thông tin cửa hàng' }).first());
await R.bb(p, 'c_branch', p.locator('button, a, div[role=button]', { hasText: /^Chi nhánh/ }).first());
await R.snap(p, '01_set', 300);
await p.getByText('Thông tin cửa hàng').first().click(); await p.waitForSelector('#sti-name'); await sleep(1200);
await p.fill('#sti-about', ''); await p.click('#sti-about'); await p.keyboard.type('Tiệm nail chuẩn salon: sơn gel, đắp bột, chăm sóc da tay chân. Mở cửa 8:30 – 20:30 mỗi ngày.', { delay: 8 });
for (const k of ['sti-name', 'sti-about', 'sti-province', 'sti-ward', 'sti-street']) await R.bb(p, k, '#' + k);
await R.bb(p, 'logo', p.getByText('Logo cửa hàng').first()); if (R.box.logo) R.box.logo = [R.box.logo[0] - 70, R.box.logo[1] - 10, 360, 80];
await p.selectOption('#sti-province', { label: 'TP. Hồ Chí Minh' }).catch(() => {}); await sleep(700);
const wards = await p.locator('#sti-ward option').allTextContents(); if (wards.length > 2) await p.selectOption('#sti-ward', { index: 2 });
await p.fill('#sti-street', '125 Nguyễn Trãi'); await sleep(300);
await R.snap(p, '02_info', 300);
await p.mouse.move(700, 400); await p.mouse.wheel(0, 500); await sleep(800);
for (const k of ['sti-tax', 'sti-phone', 'sti-email', 'sti-region', 'sti-currency', 'sti-cur-locked', 'sti-tz', 'sti-datefmt', 'sti-timefmt', 'sti-save']) await R.bb(p, k, '#' + k);
await p.fill('#sti-phone', '0901234567'); await p.fill('#sti-email', 'lienhe@lotusnail.vn');
await p.selectOption('#sti-tz', 'Asia/Ho_Chi_Minh'); await sleep(500);
await R.snap(p, '03_info2', 300);
await p.click('#sti-save'); await sleep(1500); await R.snap(p, '04_saved', 200);
await p.goto(U('admin', '/set')); await sleep(1500); await p.getByText('Chi nhánh', { exact: true }).first().click(); await p.waitForSelector('#br-list'); await sleep(1000);
await R.bb(p, 'br-add', '#br-add'); await R.bb(p, 'br-list', '#br-list'); await R.bb(p, 'br-edit', p.locator('#br-list button', { hasText: 'Sửa' }));
await R.snap(p, '05_branches', 300);
await p.locator('#br-list button', { hasText: 'Sửa' }).first().click(); await p.waitForSelector('#bf-name'); await sleep(1200);
await p.fill('#bf-name', 'Lotus Nguyễn Trãi'); await p.fill('#bf-phone', '0901234567');
for (const k of ['bf-name', 'bf-code', 'bf-phone', 'bf-manager', 'bf-status', 'bf-online', 'bf-country', 'bf-province', 'bf-street', 'bf-tz', 'bf-now']) await R.bb(p, k, '#' + k);
R.box.bf_online_row = R.box['bf-online'] && [R.box['bf-online'][0], R.box['bf-online'][1] - 8, 541, 40];
await p.selectOption('#bf-province', { label: 'TP. Hồ Chí Minh' }).catch(() => {}); await sleep(700);
const w2 = await p.locator('#bf-ward option').allTextContents(); if (w2.length > 2) await p.selectOption('#bf-ward', { index: 2 });
await p.fill('#bf-street', '125 Nguyễn Trãi'); await p.selectOption('#bf-tz', 'Asia/Ho_Chi_Minh'); await sleep(600); await R.bb(p, 'bf-now', '#bf-now');
await R.snap(p, '06_branch', 300);
await p.mouse.move(700, 400); await p.mouse.wheel(0, 1400); await sleep(900);
await p.fill('#bf-h0-from', '09:00'); await p.fill('#bf-h0-to', '20:00'); await sleep(300);
for (const k of ['bf-h0-from', 'bf-h0-to', 'bf-h-copy', 'bf-hours', 'bf-save', 'bf-h6-open']) await R.bb(p, k, '#' + k);
R.box.h0row = R.box['bf-h0-from'] && [334, R.box['bf-h0-from'][1], 1136, 47];
await R.snap(p, '07_hours', 300);
await p.click('#bf-h-copy'); await sleep(500); await p.locator('#bf-h6-open').click({ force: true }).catch(() => {}); await sleep(500);
R.box.h6row = R.box['bf-h6-open'] && [334, R.box['bf-h6-open'][1] - 12, 1136, 47];
await R.snap(p, '08_hours2', 300);
await p.click('#bf-save'); await sleep(1800); await R.bb(p, 'br-list2', '#br-list'); await R.snap(p, '09_saved', 300);
R.save(); await close();
story(C, {
  title: 'Thông tin tiệm và chi nhánh', sub: 'Tên tiệm · Liên hệ · Múi giờ · Chi nhánh · Giờ mở cửa', part: 'Chủ tiệm · CT-03',
  intro: 'Xin chào! Video này hướng dẫn cài thông tin tiệm, chi nhánh và giờ mở cửa trên Bi Ti Ây Seo lơ.',
  scenes: [
    { k: 'a1', title: 'Cài đặt', shots: [['01_set', 0]], hl: [['c_info', 0.1], ['c_branch', 0.55]], say: 'Vào menu Cài đặt. Hai mục cần làm đầu tiên là Thông tin cửa hàng và Chi nhánh.' },
    { k: 'a2', title: 'Thông tin cửa hàng', shots: [['02_info', 0]], hl: [['logo', 0.05], ['sti-name', 0.25], ['sti-about', 0.45], ['sti-street', 0.75]], say: 'Ở Thông tin cửa hàng, tải logo, kiểm tra tên tiệm và viết vài câu giới thiệu để hiện trên website. Bên phải là địa chỉ trụ sở.' },
    { k: 'a3', title: 'Liên hệ và khu vực', shots: [['03_info2', 0]], hl: [['sti-tax', 0.05], ['sti-phone', 0.2], ['sti-email', 0.3], ['sti-region', 0.5], ['sti-tz', 0.75]], say: 'Kéo xuống, nhập mã số thuế, số điện thoại và email liên hệ. Ở Khu vực cửa hàng, kiểm tra quốc gia, tiền tệ và chọn đúng múi giờ của tiệm.' },
    { k: 'a4', title: 'Tiền tệ và định dạng', shots: [['03_info2', 0]], hl: [['sti-cur-locked', 0.05], ['sti-datefmt', 0.45], ['sti-timefmt', 0.6], ['sti-save', 0.85]], click: 'sti-save', say: 'Tiền tệ chỉ đổi được khi tiệm chưa có phiếu hay đơn nào. Chọn định dạng ngày giờ rồi bấm Lưu.' },
    { k: 'a5', title: 'Chi nhánh', shots: [['05_branches', 0]], hl: [['br-list', 0.05], ['br-add', 0.45], ['br-edit', 0.8]], click: 'br-edit', say: 'Vào Cài đặt, Chi nhánh. Tiệm mới có sẵn một chi nhánh chính. Tiệm có nhiều địa điểm thì bấm Thêm chi nhánh. Ở đây ta bấm Sửa chi nhánh chính.' },
    { k: 'a6', title: 'Sửa chi nhánh', shots: [['06_branch', 0]], hl: [['bf-name', 0.05], ['bf-phone', 0.2], ['bf-manager', 0.35], ['bf-status', 0.5], ['bf_online_row', 0.65]], say: 'Đặt tên, số điện thoại và người quản lý chi nhánh. Trạng thái Tạm đóng sẽ ngưng bán và ngưng nhận đặt lịch. Công tắc Nhận đơn online cho khách đặt lịch trên website.' },
    { k: 'a7', title: 'Địa chỉ và múi giờ', shots: [['06_branch', 0]], hl: [['bf-province', 0.05], ['bf-street', 0.25], ['bf-tz', 0.5], ['bf-now', 0.7]], say: 'Nhập địa chỉ chi nhánh để hiện trên website và hoá đơn. Múi giờ chi nhánh quyết định giờ mở cửa, ca làm và giờ trống để khách đặt lịch.' },
    { k: 'a8', title: 'Giờ mở cửa', shots: [['07_hours', 0], ['08_hours2', 0.6]], hl0: [['h0row', 0.1], ['bf-h-copy', 0.4]], hl: [['bf-hours', 0.6], ['h6row', 0.75]], say: 'Ở Giờ mở cửa, đặt giờ cho thứ Hai rồi bấm Áp dụng giờ thứ Hai cho tất cả. Tắt ngày tiệm nghỉ, ví dụ Chủ nhật. Khách chỉ đặt được lịch trong giờ mở cửa.' },
    { k: 'a9', title: 'Lưu chi nhánh', shots: [['08_hours2', 0], ['09_saved', 0.45]], hl0: [['bf-save', 0.1]], hl: [['br-list2', 0.5]], say: 'Bấm Lưu chi nhánh. Danh sách hiện địa chỉ, trạng thái và múi giờ mới của chi nhánh.' },
  ],
  end: 'Vậy là tiệm đã có đủ thông tin, chi nhánh và giờ mở cửa. Xem thêm hướng dẫn tại Bi Ti Ây Seo lơ chấm com. Cảm ơn bạn đã theo dõi!',
});
process.exit(0);
