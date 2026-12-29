import { open, rec, scan, close, U, SD } from './_tlib.mjs'; import fs from 'node:fs';
const R = rec('explore'); const p = await open('d', { login: SD.owner });
const out = {};
for (const u of process.argv.slice(2)) { await p.goto(U('admin', u)); const n = u.replace(/[^a-z0-9]+/gi, '_') || 'root'; await R.snap(p, n, 2200); out[u] = await scan(p, 150); }
fs.writeFileSync('/home/claude/tut/explore/scan.json', JSON.stringify(out, null, 1)); await close(); process.exit(0);
