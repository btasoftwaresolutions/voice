import { seed } from './test/svcseed.mjs'; import { q1 } from './test/rt.mjs'; import fs from 'node:fs';
const names = { 'Linh Tran': 'Linh Trần', 'Mai Nguyen': 'Mai Nguyễn', 'Tina Pham': 'Thu Phạm', 'Hoa Le': 'Hoa Lê', 'Jenny Cao': 'Ngọc Cao' };
const SD = await seed({ vn: true, slug: 'lotusnailstudio', owner: 'chutiem@lotusnail.vn', tz: 'America/Chicago', names, theme: 'fernhill' });
await q1("UPDATE stores SET name='Lotus Nail Studio' WHERE id=$1", [SD.sid]);
const CN = { 'Emily Carter': 'Chị Thanh Hằng', 'Sophia Ngo': 'Ngô Bảo Anh', 'Olivia Brown': 'Trần Minh Thư', 'Grace Kim': 'Kim Ngân', 'Chloe Evans': 'Lê Diễm My', 'Ava Miller': 'Phạm Thu Trang', 'Isabella Tran': 'Trần Ngọc Hân', 'Mia Davis': 'Đỗ Mai Anh', 'Harper Lee': 'Lý Hải Yến', 'Ella Hall': 'Hà Phương Thảo', 'Rachel Adams': 'Võ Thị Lan', 'Jenny Hoang': 'Hoàng Kim Oanh', 'Kim Do': 'Đỗ Khánh Linh', 'Tracy Vo': 'Võ Thu Hà' };
const tabs = (await q1("SELECT string_agg(table_name||'.'||column_name, ',') t FROM information_schema.columns WHERE table_schema='public' AND column_name IN ('name','cust_name') AND table_name LIKE ANY(ARRAY['customers','svc_%'])")).t;
console.log(tabs);
for (const tc of (tabs || '').split(',').filter(Boolean)) { const [t, c] = tc.split('.'); for (const [a, b] of Object.entries(CN)) await q1(`UPDATE ${t} SET ${c}=$1 WHERE ${c}=$2`, [b, a]).catch(() => {}); }
fs.writeFileSync('/home/claude/tut/sd.json', JSON.stringify({ owner: SD.owner, pass: SD.pass, slug: SD.slug, ph: Object.fromEntries(['10','11','12','13','14','15','16'].map((n) => [n, SD.phone(n)])), ids: SD.ids }, null, 1));
console.log('ok'); process.exit(0);
