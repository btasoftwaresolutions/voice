import { open, rec, close, U, SD, sleep, story, see, T } from './_tlib.mjs';
const C = 'CT-07'; const R = rec(C); const p = await open('d', { login: SD.owner }); const bb = (n, s) => R.bb(p, n, s);
await p.goto(U('admin', '/tech')); await sleep(2000);
await bb('list', p.locator('main').locator('button, a, div', { hasText: 'Linh Trần' }).last()); await bb('add', p.getByRole('button', { name: 'Thêm thợ' }));
R.box.listall = [313, 160, 1178, 300]; await R.snap(p, '01_list', 300);
await p.getByRole('button', { name: 'Thêm thợ' }).click(); await p.waitForSelector('#tn-n'); await sleep(800);
await p.type('#tn-n', 'Quỳnh Như', { delay: 50 }); await p.fill('#tn-p', '0901112299'); await p.selectOption('#tn-l', 'Junior').catch(async () => p.selectOption('#tn-l', { label: 'Junior' }));
await p.fill('#tn-pc', '45'); await p.fill('#tn-pp', '10');
for (const k of ['tn-w', 'tn-n', 'tn-p', 'tn-l', 'tn-l-add', 'tn-ty', 'tn-pc', 'tn-pp', 'tn-s', 'tn-save']) await bb(k, '#' + k);
await R.snap(p, '02_form', 300);
await see(p, '#tn-pw'); await p.fill('#tn-pw', 'Nhu@2027a'); await p.fill('#tn-pin', '246810'); await p.click('#tn-mob').catch(() => {}); await sleep(300);
for (const k of ['tn-login', 'tn-pw', 'tn-mob', 'tn-pin', 'tn-save']) await bb(k + '_2', '#' + k);
await R.snap(p, '03_login', 300);
await p.click('#tn-save'); await sleep(2200); await p.goto(U('admin', '/tech')); await sleep(1800);
await bb('newrow', p.locator('main').locator('button, a, div', { hasText: 'Quỳnh Như' }).last()); await R.snap(p, '04_list2', 300);
await T(p, 'Linh Trần').click(); await p.waitForSelector('#tc'); await sleep(1200);
for (const k of ['tc', 'tc-acc', 'tc-off', 'tc-save']) await bb(k, '#' + k);
await bb('stats', p.getByText('Doanh thu kỳ này').first()); if (R.box.stats) R.box.stats = [313, R.box.stats[1] - 14, 1178, 74];
await R.snap(p, '05_profile', 300);
R.save(); await close();
story(C, {
  title: 'Thêm thợ', sub: 'Cấp thợ · Dịch vụ làm được · Cách trả lương · App và PIN', part: 'Chủ tiệm · CT-07',
  intro: 'Xin chào! Video này hướng dẫn thêm thợ cho tiệm, chọn cấp thợ, dịch vụ làm được, tài khoản app và mã PIN trên Bi Ti Ây Seo lơ.',
  scenes: [
    { k: 'a1', title: 'Danh sách thợ', shots: [['01_list', 0]], hl: [['listall', 0.05], ['add', 0.7]], click: 'add', say: 'Vào Nhân sự, Danh sách thợ. Mỗi dòng cho biết cấp thợ, số dịch vụ làm được, cách trả lương và thợ đang trong ca hay không. Bấm Thêm thợ.' },
    { k: 'a2', title: 'Thông tin thợ', shots: [['02_form', 0]], hl: [['tn-w', 0.05], ['tn-n', 0.3], ['tn-p', 0.45], ['tn-l', 0.65], ['tn-l-add', 0.85]], say: 'Ô Người này chọn Người mới, hoặc chọn một nhân viên có sẵn, kể cả chủ tiệm cũng làm thợ được. Nhập tên, số điện thoại và chọn cấp thợ. Cấp thợ quyết định giá dịch vụ.' },
    { k: 'a3', title: 'Lương và dịch vụ', shots: [['02_form', 0]], hl: [['tn-ty', 0.05], ['tn-pc', 0.3], ['tn-pp', 0.45], ['tn-s', 0.7]], say: 'Bên phải chọn cách trả lương, ví dụ hoa hồng phần trăm trên dịch vụ và trên sản phẩm bán kèm. Bên dưới tích những dịch vụ thợ làm được.' },
    { k: 'a4', title: 'App và mã PIN', shots: [['03_login', 0]], hl: [['tn-login_2', 0.05], ['tn-pw_2', 0.3], ['tn-mob_2', 0.5], ['tn-pin_2', 0.7]], say: 'Bật Cho xem lịch và tiền trên điện thoại để thợ đăng nhập app Bi Ti Ây Seo lơ bằng số điện thoại và mật khẩu. Vào ca bằng điện thoại thì thợ quét mã QR ở quầy. Mã PIN sáu số dùng để vào ca và ra ca tại máy POS.' },
    { k: 'a5', title: 'Lưu thợ', shots: [['03_login', 0], ['04_list2', 0.4]], hl0: [['tn-save_2', 0.05]], hl: [['newrow', 0.5]], say: 'Bấm Lưu. Thợ mới hiện trong danh sách. Gói của tiệm giới hạn số thợ. Lễ tân và quản lý không tính vào số thợ.' },
    { k: 'a6', title: 'Hồ sơ thợ', shots: [['05_profile', 0]], hl: [['stats', 0.05], ['tc', 0.4], ['tc-acc', 0.65], ['tc-off', 0.82]], say: 'Bấm vào tên thợ để mở hồ sơ: doanh thu, tip và tiền tạm tính kỳ này, các tab Tay nghề, Cách trả lương, Lịch làm mặc định. Nút Tài khoản, PIN để đổi mật khẩu, còn Thôi làm thợ khi thợ nghỉ việc.' },
  ],
  end: 'Vậy là bạn đã thêm thợ cho tiệm. Xem thêm hướng dẫn tại Bi Ti Ây Seo lơ chấm com. Cảm ơn bạn đã theo dõi!',
});
process.exit(0);
