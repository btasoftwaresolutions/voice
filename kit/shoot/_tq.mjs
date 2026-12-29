import { q1 } from './test/rt.mjs';
console.log(JSON.stringify(await q1(process.argv[2]))); process.exit(0);
