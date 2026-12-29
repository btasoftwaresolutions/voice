import { open, rec, close, U, SD, sleep, story, see, T } from './_tlib.mjs';
const C = 'CT-09'; const R = rec(C); const p = await open('d', { login: SD.owner }); const bb = (n, s) => R.bb(p, n, s);
await p.goto(U('admin', '/tech')); await sleep(1800); await T(p, 'Linh Trần').click(); await p.waitForSelector('#tc'); await sleep(1000);
await p.click('#tc-pay'); await sleep(900);
for (const k of ['tc-pay', 'tc-ty', 'tc-pc', 'tc-pp', 'tc-save']) await bb(k, '#' + k);
const opts = await p.locator('#tc-ty option').allTextContents(); console.log('opts', opts);
await R.snap(p, '01_techpay', 300);
await p.goto(U('admin', '/set')); await sleep(1500); await T(p, 'Tip & lương').click(); await p.waitForSelector('#sp-save'); await sleep(1200);
await see(p, '#sp-split', 'center'); await p.mouse.move(800,400); await p.mouse.wheel(0,-300); await sleep(600); const ids = await p.evaluate(() => [...document.querySelectorAll('[id^=sp-]')].map((e) => e.id)); console.log(ids.join(' '));
for (const k of ['sp-ask', 'sp-split', 'sp-to', 'sp-sug']) await bb(k, '#' + k);
await bb('tipsec', p.locator('section', { has: p.getByText('Hỏi tip ở quầy thu ngân') }));
await bb('cycle', p.locator('section', { has: p.getByText('Kỳ lương', { exact: true }) }));
await R.snap(p, '02_tip', 300);
await see(p, '#sp-base'); for (const k of ['sp-base', 'sp-sup', 'sp-rd', 'sp-rm', 'sp-sal', 'sp-wd', 'sp-wdn', 'sp-ot']) await bb(k + '_2', '#' + k);
await R.snap(p, '03_comm', 300);
await p.goto(U('admin', '/payroll')); await sleep(2200);
await bb('prow', p.locator('tr', { hasText: 'Linh Trần' })); await bb('pcards', p.getByText('Phải trả', { exact: true }).first()); if (R.box.pcards) R.box.pcards = [313, R.box.pcards[1] - 14, 1178, 78];
await R.snap(p, '04_payroll', 300);
R.save(); await close();
story(C, {
  title: 'Lương và hoa hồng thợ', sub: 'Cách trả · Hoa hồng · Tip · Lương cứng · Kỳ lương', part: 'Chủ tiệm · CT-09',
  intro: 'Xin chào! Video này hướng dẫn cài cách trả lương, hoa hồng và tip cho thợ trên Bi Ti Ây Seo lơ.',
  scenes: [
    { k: 'a1', title: 'Cách trả lương của thợ', shots: [['01_techpay', 0]], hl: [['tc-pay', 0.05], ['tc-ty', 0.25], ['tc-pc', 0.55], ['tc-pp', 0.75]], say: 'Mở hồ sơ thợ, chọn tab Cách trả lương. Có thể trả theo hoa hồng, theo giờ, lương giờ cộng hoa hồng, hoặc lương cứng. Ví dụ thợ này hưởng sáu mươi phần trăm dịch vụ và mười phần trăm sản phẩm bán kèm.' },
    { k: 'a2', title: 'Mức mới áp dụng khi nào', shots: [['01_techpay', 0]], hl: [['tc-pc', 0.05], ['tc-save', 0.6]], click: 'tc-save', say: 'Đổi mức rồi bấm Lưu. Mức mới tính từ các phiếu thu sau đó, phiếu đã thu giữ nguyên. Mức hoa hồng sản phẩm ở đây là mức chung, từng sản phẩm có thể đặt mức riêng.' },
    { k: 'a3', title: 'Tip', shots: [['02_tip', 0]], hl: [['tipsec', 0.05], ['sp-split', 0.35], ['sp-to', 0.55], ['sp-sug', 0.75]], say: 'Vào Cài đặt, Tip và lương. Chọn cách hỏi tip ở quầy, cách chia tip khi nhiều thợ cùng làm, trả tip vào bảng lương hay trả tiền mặt từ két, và các mức tip gợi ý trên màn hình khách.' },
    { k: 'a4', title: 'Hoa hồng và làm lại', shots: [['03_comm', 0]], hl: [['sp-base_2', 0.05], ['sp-sup_2', 0.3], ['sp-rd_2', 0.55], ['sp-rm_2', 0.75]], say: 'Hoa hồng tính trên giá sau giảm, chưa gồm thuế và tip, có thể trừ vật tư trước khi chia. Khách quay lại làm lại miễn phí trong số ngày đặt ở đây, hoa hồng xử lý theo lựa chọn bên cạnh.' },
    { k: 'a5', title: 'Lương cứng và ngày công', shots: [['03_comm', 0]], hl: [['sp-sal_2', 0.05], ['sp-wd_2', 0.35], ['sp-wdn_2', 0.6], ['sp-ot_2', 0.8]], say: 'Với lương cứng, chọn trả đủ và trừ ngày nghỉ không lương, hay tính theo ngày công thực tế. Ngày công chuẩn là số cố định mỗi kỳ, hoặc theo lịch làm của từng thợ. Bật trả công khi làm vượt nếu tiệm trả thêm.' },
    { k: 'a6', title: 'Kết quả trên bảng lương', shots: [['04_payroll', 0]], hl: [['pcards', 0.05], ['prow', 0.45]], say: 'Bảng lương tự tính theo các cài đặt này. Ví dụ thợ làm phiếu bốn trăm nghìn với hoa hồng sáu mươi phần trăm được hai trăm bốn mươi nghìn tiền công, cộng hai trăm nghìn tiền tip, phải trả bốn trăm bốn mươi nghìn.' },
  ],
  end: 'Vậy là bạn đã cài xong cách trả lương và hoa hồng cho thợ. Xem thêm hướng dẫn tại Bi Ti Ây Seo lơ chấm com. Cảm ơn bạn đã theo dõi!',
  subText: {
    a1: 'Mở hồ sơ thợ, chọn tab Cách trả lương. Có thể trả theo hoa hồng, theo giờ, lương giờ + hoa hồng, hoặc lương cứng. Ví dụ thợ này hưởng 60% dịch vụ và 10% sản phẩm bán kèm.',
    a6: 'Bảng lương tự tính theo các cài đặt này. Ví dụ: phiếu 400.000 ₫, hoa hồng 60% = 240.000 ₫ tiền công, cộng 200.000 ₫ tip, phải trả 440.000 ₫.',
  },
});
process.exit(0);
