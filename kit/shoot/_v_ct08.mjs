import { open, rec, close, U, SD, sleep, story, see, T } from './_tlib.mjs';
const C = 'CT-08'; const R = rec(C); const p = await open('d', { login: SD.owner }); const bb = (n, s) => R.bb(p, n, s);
await p.goto(U('admin', '/set')); await sleep(1500); await T(p, 'Nhân viên & phân quyền').click(); await p.waitForSelector('#st-list'); await sleep(1000);
for (const k of ['st-list', 'st-add', 'st-addrole', 'st-tab-staff', 'st-tab-roles']) await bb(k, '#' + k);
await R.snap(p, '01_staff', 300);
await p.click('#st-add'); await p.waitForSelector('#sf-name'); await sleep(800);
await p.type('#sf-name', 'Phương Thảo', { delay: 40 }); await p.fill('#sf-title', 'Lễ tân'); await p.fill('#sf-phone', '0901112277'); await p.fill('#sf-email', 'thao@lotusnail.vn');
await p.fill('#sf-pass', 'Thao@2027a'); await p.click('#sf-pin-gen'); await sleep(400);
for (const k of ['sf-info', 'sf-name', 'sf-title', 'sf-phone', 'sf-sec', 'sf-admin', 'sf-pass', 'sf-pin', 'sf-pin-gen']) await bb(k, '#' + k);
await R.snap(p, '02_form', 300);
await see(p, '#sf-role'); await p.selectOption('#sf-role', { index: 2 }); await sleep(500);
for (const k of ['sf-acc', 'sf-role', 'sf-save']) await bb(k + '_2', '#' + k);
await R.snap(p, '03_role', 300);
if (!process.env.NOSAVE) { await p.click('#sf-save'); await sleep(2200); }
await p.goto(U('admin', '/set')); await sleep(1500); await T(p, 'Nhân viên & phân quyền').click(); await p.waitForSelector('#st-list'); await sleep(900);
await p.click('#st-tab-roles'); await p.waitForSelector('#rl-list'); await sleep(800); await bb('rl-list', '#rl-list'); await R.snap(p, '04_roles', 300);
await p.locator('#rl-list button', { hasText: 'Sửa' }).nth(1).click(); await p.waitForSelector('#rl-name'); await sleep(900);
for (const k of ['rl-name', 'rl-desc', 'rl-scope', 'rl-copy', 'rl-q', 'rl-count', 'rl-all']) await bb(k, '#' + k);
await R.snap(p, '05_role_edit', 300);
await p.fill('#rl-q', 'SĐT'); await sleep(900); await see(p, '#rl-q', 'start'); await p.mouse.move(800,400); await p.mouse.wheel(0, -90); await sleep(500);
await bb('rl-q2', '#rl-q'); await bb('m1', '#rl-matrix'); await R.snap(p, '06_perm_phone', 300);
await p.fill('#rl-q', 'giảm giá'); await sleep(900); await see(p, '#rl-q', 'start'); await p.mouse.move(800,400); await p.mouse.wheel(0, -90); await sleep(500); await bb('m2', '#rl-matrix'); await R.snap(p, '07_perm_disc', 300);
await p.fill('#rl-q', 'Trước'); await sleep(900); await see(p, '#rl-q', 'start'); await p.mouse.move(800,400); await p.mouse.wheel(0, -90); await sleep(500); await bb('m3', '#rl-matrix'); await R.snap(p, '08_perm_photo', 300);
R.save(); await close();
for (const k of ['m1', 'm2', 'm3']) if (R.box[k]) R.box[k] = [R.box[k][0], R.box[k][1], R.box[k][2], Math.min(R.box[k][3], 650 - R.box[k][1])];
R.save();
story(C, {
  title: 'Nhân viên và phân quyền', sub: 'Lễ tân · Quản lý · Vai trò · Ma trận quyền', part: 'Chủ tiệm · CT-08',
  intro: 'Xin chào! Video này hướng dẫn thêm lễ tân, quản lý và phân quyền nhân viên cho tiệm trên Bi Ti Ây Seo lơ.',
  scenes: [
    { k: 'a1', title: 'Nhân viên & phân quyền', shots: [['01_staff', 0]], hl: [['st-list', 0.05], ['st-tab-roles', 0.55], ['st-add', 0.8]], click: 'st-add', say: 'Vào Cài đặt, Nhân viên và phân quyền. Tab Nhân viên liệt kê mọi tài khoản cùng vai trò và chi nhánh. Bấm Thêm nhân viên.' },
    { k: 'a2', title: 'Thông tin và đăng nhập', shots: [['02_form', 0]], hl: [['sf-name', 0.05], ['sf-title', 0.2], ['sf-phone', 0.35], ['sf-admin', 0.55], ['sf-pass', 0.65], ['sf-pin', 0.8]], say: 'Nhập họ tên, chức danh in trên hoá đơn và số điện thoại đăng nhập. Bên phải bật cho đăng nhập trang quản trị, đặt mật khẩu, và mã PIN dùng trên máy POS. Bấm Tạo ngẫu nhiên để có PIN ngay.' },
    { k: 'a3', title: 'Vai trò và chi nhánh', shots: [['03_role', 0]], hl: [['sf-acc_2', 0.05], ['sf-role_2', 0.3], ['sf-save_2', 0.8]], click: 'sf-save_2', say: 'Chọn vai trò, ví dụ Thu ngân cho lễ tân, hoặc Quản lý chi nhánh, rồi chọn chi nhánh nhân viên được vào. Bấm Tạo tài khoản.' },
    { k: 'a4', title: 'Vai trò', shots: [['04_roles', 0]], hl: [['rl-list', 0.05]], say: 'Tab Vai trò có sẵn Chủ cửa hàng, Quản lý chi nhánh, Thu ngân và Thợ, kèm số quyền đang bật. Bấm Sửa để xem quyền của từng vai trò.' },
    { k: 'a5', title: 'Sửa vai trò', shots: [['05_role_edit', 0]], hl: [['rl-name', 0.05], ['rl-scope', 0.3], ['rl-copy', 0.5], ['rl-q', 0.7], ['rl-count', 0.85]], say: 'Mỗi vai trò có tên, mô tả và phạm vi dữ liệu: chỉ chi nhánh được giao hay tất cả chi nhánh. Có thể sao chép quyền từ vai trò khác, hoặc gõ vào ô tìm để tìm nhanh một quyền.' },
    { k: 'a6', title: 'Quyền cần lưu ý', shots: [['06_perm_phone', 0], ['07_perm_disc', 0.35], ['08_perm_photo', 0.7]], hl0: [['m1', 0.05]], hl: [['m3', 0.72]], say: 'Vài quyền nên xem kỹ: xem số điện thoại đầy đủ của khách, giảm giá, và chụp hoặc xoá ảnh Trước Sau. Tắt quyền nào thì nhân viên không thấy nút đó, và máy chủ cũng chặn thao tác đó.' },
    { k: 'a7', title: 'Tạo vai trò riêng', shots: [['01_staff', 0]], hl: [['st-addrole', 0.1]], click: 'st-addrole', say: 'Tiệm cần vai trò khác, ví dụ điều phối viên không được thu tiền, thì bấm Tạo vai trò và chỉ bật những quyền cần dùng.' },
  ],
  end: 'Vậy là bạn đã biết thêm nhân viên và phân quyền cho tiệm. Xem thêm hướng dẫn tại Bi Ti Ây Seo lơ chấm com. Cảm ơn bạn đã theo dõi!',
});
process.exit(0);
