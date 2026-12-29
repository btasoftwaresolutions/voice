import { open, rec, close, U, SD, sleep, story, see, T } from './_tlib.mjs';
const C = 'CT-04'; const R = rec(C); const p = await open('d', { login: SD.owner }); const bb = (n, s) => R.bb(p, n, s);
await p.goto(U('admin', '/svc')); await p.waitForSelector('#sv-tbl'); await sleep(1200);
for (const k of ['sv-c', 'sv-tbl', 'sv-cat-ed', 'sv-new', 'sv-packs']) await bb(k, '#' + k);
R.box.cols = [880, 249, 330, 400]; await R.snap(p, '01_list', 300);
await p.click('#sv-cat-ed'); await p.waitForSelector('#sv-cats-list'); await sleep(800);
await p.click('#sv-cats-add'); await sleep(500); const ins = p.locator('#sv-cats-list input'); const n = await ins.count(); await ins.nth(n - 1).fill('Chăm sóc da tay'); await sleep(300);
await bb('cats-list', '#sv-cats-list'); await bb('cats-add', '#sv-cats-add'); await bb('cats-go', '#sv-cats-go'); await bb('cat-more', '#sv-cat-more-0'); await bb('cat-arrows', p.locator('#sv-catr-1 button').nth(1));
if (R.box['cat-arrows']) R.box['cat-arrows'] = [R.box['cat-arrows'][0] - 4, R.box['cat-arrows'][1] - 4, 84, 44];
await R.snap(p, '02_groups', 300);
await p.click('#sv-cats-go'); await sleep(1200);
await p.click('#sv-new'); await p.waitForSelector('#sf-n'); await sleep(800);
await p.type('#sf-n', 'Sơn gel chân', { delay: 40 }); await p.selectOption('#sf-c', { label: 'Móng chân' }); await p.fill('#sf-d', '45'); await p.fill('#sf-b', '10'); await p.fill('#sf-ds', 'Sơn gel bền màu 3 tuần, gồm cắt da và dũa form.');
for (const k of ['sf-n', 'sf-c', 'sf-col', 'sf-d', 'sf-b', 'sf-ds', 'sf-t', 'sf-web', 'sf-add', 'sf-dp', 'sf-save']) await bb(k, '#' + k);
await R.snap(p, '03_form', 300);
await see(p, '#sf-pS'); await p.click('#sf-pS'); await p.keyboard.type('250000', { delay: 50 }); await p.click('#sf-pM'); await p.keyboard.type('300000', { delay: 50 }); await p.click('#sf-n').catch(() => {}); await see(p, '#sf-pS');
for (const k of ['sf-pJ', 'sf-pS', 'sf-pM', 'sf-s', 'sf-r', 'sf-rq']) await bb(k + '_2', '#' + k);
R.box.prices = R.box['sf-pJ_2'] && [R.box['sf-pJ_2'][0] - 8, R.box['sf-pJ_2'][1] - 34, 556, 88];
await R.snap(p, '04_price', 300);
await p.click('#sf-save'); await sleep(1800); await p.goto(U('admin', '/svc')); await p.waitForSelector('#sv-tbl'); await sleep(1000);
await bb('newrow', p.locator('#sv-tbl tr', { hasText: 'Sơn gel chân' })); await R.snap(p, '05_list2', 300);
await T(p, 'Dip powder').click(); await p.waitForSelector('#sf-n'); await sleep(900); await bb('stop', p.getByRole('button', { name: 'Ngừng nhận' }));
await R.snap(p, '06_stop', 300);
R.save(); await close();
story(C, {
  title: 'Thêm dịch vụ', sub: 'Nhóm dịch vụ · Thời lượng · Giá theo cấp thợ · Đặt online', part: 'Chủ tiệm · CT-04',
  intro: 'Xin chào! Video này hướng dẫn thêm dịch vụ và đặt giá theo từng cấp thợ trên Bi Ti Ây Seo lơ.',
  scenes: [
    { k: 'a1', title: 'Danh sách dịch vụ', shots: [['01_list', 0]], hl: [['sv-c', 0.05], ['cols', 0.35], ['sv-cat-ed', 0.7], ['sv-new', 0.85]], say: 'Vào menu Dịch vụ. Dịch vụ chia theo nhóm, mỗi dịch vụ có giá riêng cho từng cấp thợ Junior, Senior và Master.' },
    { k: 'a2', title: 'Nhóm dịch vụ', shots: [['02_groups', 0]], hl: [['cats-list', 0.05], ['cat-arrows', 0.35], ['cats-add', 0.6], ['cats-go', 0.85]], click: 'cats-go', say: 'Bấm Nhóm dịch vụ để thêm, đổi tên hoặc xếp lại thứ tự nhóm. Thứ tự ở đây là thứ tự khách thấy khi đặt lịch. Bấm Lưu.' },
    { k: 'a3', title: 'Thông tin dịch vụ', shots: [['03_form', 0]], hl: [['sf-n', 0.05], ['sf-c', 0.2], ['sf-d', 0.35], ['sf-b', 0.5], ['sf-ds', 0.75]], say: 'Bấm Thêm dịch vụ. Nhập tên, chọn nhóm, thời lượng làm, và thời gian đệm sau khi làm để dọn bàn. Khách không đặt được vào khoảng đệm này.' },
    { k: 'a4', title: 'Giá theo cấp thợ', shots: [['04_price', 0]], hl: [['prices', 0.05], ['sf-pS_2', 0.3], ['sf-pJ_2', 0.55], ['sf-s_2', 0.8]], say: 'Ở Giá theo cấp thợ, nhập giá Senior. Cấp nào để trống sẽ lấy bằng giá Senior. Ô bên dưới là phần trừ vật tư trước khi chia hoa hồng, nếu tiệm có trừ.' },
    { k: 'a5', title: 'Thợ và đặt online', shots: [['03_form', 0]], hl: [['sf-t', 0.05], ['sf-web', 0.4], ['sf-add', 0.65]], say: 'Chọn những thợ làm được dịch vụ này. Bật Cho khách tự đặt để dịch vụ hiện trên website. Dịch vụ phụ như vẽ móng hay tháo gel thì bật Là dịch vụ làm thêm.' },
    { k: 'a6', title: 'Đặt cọc và lưu', shots: [['03_form', 0], ['05_list2', 0.55]], hl0: [['sf-dp', 0.05], ['sf-save', 0.35]], hl: [['newrow', 0.6]], say: 'Ô Đặt cọc chọn theo mức chung, không cần cọc, hoặc mức riêng cho dịch vụ này. Bấm Lưu, dịch vụ mới hiện trong danh sách.' },
    { k: 'a7', title: 'Ngừng nhận dịch vụ', shots: [['06_stop', 0]], hl: [['stop', 0.2]], click: 'stop', say: 'Khi không làm dịch vụ nào nữa, mở dịch vụ đó và bấm Ngừng nhận. Dịch vụ không hiện để đặt nữa, nhưng lịch sử cũ vẫn giữ nguyên.' },
  ],
  end: 'Vậy là bạn đã biết cách thêm dịch vụ và đặt giá theo cấp thợ. Xem thêm hướng dẫn tại Bi Ti Ây Seo lơ chấm com. Cảm ơn bạn đã theo dõi!',
});
process.exit(0);
