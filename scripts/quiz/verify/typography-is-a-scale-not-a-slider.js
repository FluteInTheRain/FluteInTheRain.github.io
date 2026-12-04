// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/typography-is-a-scale-not-a-slider/*.json.
// Run: node scripts/quiz/verify/typography-is-a-scale-not-a-slider.js
const r2 = (x) => (Math.round(x * 100) / 100).toFixed(2);
// set-01
const m = [1, 2, 3, 4].map((n) => 14 * Math.pow(1.25, n));
console.log('v1a: 14px x 1.25 steps:', m.map((x) => r2(x) + 'px').join(', '), '; whole pixels:', m.filter((x) => Number.isInteger(x)).length);
console.log('v1b: 16 x 1.125 x 1.25 =', 16 * 1.125 * 1.25 + 'px');
// set-02
console.log('v2a: 60ch at 9px =', 60 * 9 + 'px;', 1040 - 540 + 'px left of 1040px');
console.log('v2b: 60ch = 540px; 540px / 12px per ch =', 540 / 12, 'characters');
console.log('v2c: 360 - 2 x 16 =', 360 - 32 + 'px; 328 / 9 =', (328 / 9).toFixed(1), 'characters');
// set-03
console.log('v3a: 2 lines at 48px x 1.5 =', 2 * 48 * 1.5 + 'px; default 2 x 48 =', 2 * 48 + 'px; extra gap per line', 48 * 0.5 + 'px');
console.log('v3b: 24 / 30 =', 24 / 30, '; default 36 / 30 =', 36 / 30);
console.log('v3c: 1.65 x 16 =', (1.65 * 16).toFixed(1) + 'px');
// set-04
const w4 = (s) => [...s].reduce((n, c) => n + (c === ':' ? 4 : c === '1' ? 6 : 10), 0);
console.log('v4a: 5:11 =', w4('5:11') + 'px, 4:58 =', w4('4:58') + 'px, colons', w4('4:58') - w4('5:11') + 'px apart');
// set-05
console.log('v5a: 0.32 / 12 =', (0.32 / 12).toFixed(4) + 'em');
console.log('v5b: 0.64 / 14 =', (0.64 / 14).toFixed(4) + 'em; 0.64 / 60 =', (0.64 / 60).toFixed(4) + 'em; ratio', ((0.64 / 14) / (0.64 / 60)).toFixed(1) + 'x');
console.log('v5c: caps tracking 0.08em to 0.1em at 12px =', (0.08 * 12).toFixed(2), 'to', (0.1 * 12).toFixed(2) + 'px');
// set-06
const w6 = (s) => [...s].reduce((n, c) => n + (c === ':' ? 10 : c === '.' ? 8 : c === '1' ? 14 : 22), 0);
console.log('v6a: 09:41 =', w6('09:41') + 'px, 09:40 =', w6('09:40') + 'px, +' + (w6('09:40') - w6('09:41')) + 'px, left edge moves', (w6('09:40') - w6('09:41')) / 2 + 'px');
console.log('v6b: .11 =', w6('11'), 'px, .50 =', w6('50'), 'px, points', w6('50') - w6('11') + 'px apart');
console.log('v6c: colon at', (98 - w6('09:41')) / 2 + w6('09'), 'px in 09:41 vs', (98 - w6('09:40')) / 2 + w6('09'), 'px in 09:40; widest = 4 x 22 + 10 =', 4 * 22 + 10 + 'px');
// set-07
console.log('v7a: gap at 1.7: title', (28 * 0.7).toFixed(1) + 'px, intro', (16 * 0.7).toFixed(1) + 'px');
console.log('v7b: M', (2 * 28 * 1.7).toFixed(1) + 'px, N', (2 * 28 * 1.2).toFixed(1) + 'px, difference', (2 * 28 * 1.7 - 2 * 28 * 1.2).toFixed(1) + 'px; one line', (28 * 0.5).toFixed(1) + 'px');
console.log('v7c: 0.1 x 16 =', (0.1 * 16).toFixed(2) + 'px');
console.log('v7d: 0.1 x 20 =', (0.1 * 20).toFixed(2) + 'px; 2 / 13 =', (2 / 13).toFixed(3) + 'em');
// set-08
console.log('v8a: 960 / 7.5 =', 960 / 7.5, 'characters');
console.log('v8b: 0.1 x 36 =', (0.1 * 36).toFixed(1) + 'px');
console.log('v8c: 1.5 x 15 =', 1.5 * 15 + 'px');
console.log('v8d: 65 x 7.5 =', 65 * 7.5 + 'px');
