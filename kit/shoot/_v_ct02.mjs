import { open, rec, close, U, SD, sleep, story, box4 } from './_tlib.mjs';
const C = 'CT-02'; const R = rec(C); const p = await open('d', { login: SD.owner });
await p.goto(U('admin', '/')); await p.waitForSelector('#sh-rev'); await sleep(1500);
for (const k of ['sh-pay', 'sh-walk', 'sh-book', 'sh-rev', 'sh-bk', 'sh-wait', 'sh-ns', 'sh-todo', 'help-btn', 'd-lang', 'd-notif']) await R.bb(p, k, '#' + k);
await R.bb(p, 'title', 'h1'); await R.bb(p, 'cap', p.locator('section', { has: p.getByText('Công suất thợ hôm nay') }));
await R.snap(p, '01_dash', 600);
// sidebar group Tại tiệm
const g1 = []; for (const k of ['dnav-g-1', 'dnav-promo']) { await R.bb(p, k, '#' + k); g1.push(R.box[k]); } R.box.grp1 = box4(...g1);
await p.mouse.move(800, 500); await p.mouse.wheel(0, 650); await sleep(900);
await R.bb(p, 'upc', p.locator('section', { has: p.getByText('Sắp tới', { exact: true }) })); await R.bb(p, 'rev14', p.locator('section', { has: p.getByText('Doanh thu 14 ngày') }));
await R.snap(p, '02_dash_down', 300);
await p.mouse.wheel(0, -2000); await sleep(500);
// cuộn menu trái
await p.mouse.move(140, 500); await p.mouse.wheel(0, 420); await sleep(800);
const gs = []; for (const id of ['dnav-g-2', 'dnav-g-3', 'dnav-g-4', 'dnav-g-5', 'dnav-g-6', 'dnav-g-7', 'dnav-set']) { await R.bb(p, id, '#' + id); if (R.box[id] && R.box[id][1] > 0 && R.box[id][1] < 738) gs.push(R.box[id]); }
R.box.grps = box4(...gs); await R.snap(p, '03_menu_down', 300);
await p.mouse.wheel(0, -2000); await sleep(400);
await p.click('#g-search'); await p.keyboard.type('lương', { delay: 120 }); await sleep(900);
await R.bb(p, 'search', '#g-search'); await R.bb(p, 'sres', p.getByText('Bảng lương').first()); if (R.box.sres) R.box.sres = [R.box.sres[0] - 30, R.box.sres[1] - 10, 440, R.box.sres[3] + 20];
await R.snap(p, '04_search', 300);
R.save(); await close();
story(C, {
  title: 'Tổng quan và menu', sub: 'Số liệu hôm nay · Cần làm ngay · Menu · Tìm nhanh', part: 'Chủ tiệm · CT-02',
  intro: 'Xin chào! Video này giới thiệu trang Tổng quan và menu quản trị của tiệm dịch vụ trên Bi Ti Ây Seo lơ.',
  scenes: [
    { k: 'a1', title: 'Trang Tổng quan', shots: [['01_dash', 0]], hl: [['title', 0], ['sh-pay', 0.45], ['sh-walk', 0.6], ['sh-book', 0.75]], say: 'Đăng nhập xong, bạn vào trang Tổng quan. Góc phải có ba nút làm nhanh: Thu tiền, Thêm khách chờ và Thêm lịch hẹn.' },
    { k: 'a2', title: 'Số liệu hôm nay', shots: [['01_dash', 0]], hl: [['sh-rev', 0.05], ['sh-bk', 0.3], ['sh-wait', 0.5], ['sh-ns', 0.7]], say: 'Bốn ô số liệu cho biết tiền đã thu hôm nay, số lịch hẹn, số khách đang chờ và số khách không đến. Bấm vào ô để mở trang chi tiết.' },
    { k: 'a3', title: 'Cần làm ngay', shots: [['01_dash', 0]], hl: [['sh-todo', 0.05], ['cap', 0.65]], say: 'Khung Cần làm ngay gom các việc đang chờ, như lịch chưa xếp thợ, phiếu làm xong chờ thu tiền, khách chờ xếp thợ. Bên cạnh là công suất của từng thợ trong ca hôm nay.' },
    { k: 'a4', title: 'Sắp tới và doanh thu', shots: [['02_dash_down', 0]], hl: [['upc', 0.1], ['rev14', 0.5]], say: 'Kéo xuống để xem các lịch hẹn sắp tới, và doanh thu mười bốn ngày so với mười bốn ngày trước.' },
    { k: 'a5', title: 'Menu: Tại tiệm', shots: [['01_dash', 0]], hl: [['grp1', 0.05]], say: 'Menu bên trái chia theo nhóm. Nhóm Tại tiệm gồm Lịch hẹn, Điều phối, Lịch cần xử lý, Phiếu dịch vụ, Tin nhắn, Ca làm việc và Khuyến mãi.' },
    { k: 'a6', title: 'Các nhóm menu khác', shots: [['03_menu_down', 0]], hl: [['grps', 0.05]], say: 'Các nhóm tiếp theo là Dịch vụ và sản phẩm, Nhân sự, Khách hàng, Tài chính, Kênh bán và Marketing. Cài đặt nằm ở cuối menu.' },
    { k: 'a7', title: 'Tìm trong menu', shots: [['04_search', 0]], hl: [['search', 0.05], ['sres', 0.5]], say: 'Không nhớ trang nằm ở đâu, bạn gõ tên vào ô Tìm trong menu, ví dụ chữ lương, rồi chọn trang cần mở.' },
    { k: 'a8', title: 'Thanh trên cùng', shots: [['01_dash', 0]], hl: [['d-lang', 0.05], ['d-notif', 0.35], ['help-btn', 0.65]], say: 'Thanh trên cùng có nút đổi ngôn ngữ và chuông thông báo. Nút dấu hỏi cạnh tiêu đề mở bài hướng dẫn của đúng trang đang xem.' },
  ],
  end: 'Vậy là bạn đã nắm được trang Tổng quan và menu của tiệm. Xem thêm hướng dẫn tại Bi Ti Ây Seo lơ chấm com. Cảm ơn bạn đã theo dõi!',
  subText: { a4: 'Kéo xuống để xem các lịch hẹn sắp tới, và doanh thu 14 ngày so với 14 ngày trước.' },
});
process.exit(0);
