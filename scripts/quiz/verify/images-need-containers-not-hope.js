// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/images-need-containers-not-hope/*.json.
// Run: node scripts/quiz/verify/images-need-containers-not-hope.js
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (fg, a, bg) => bg.map((c, i) => Math.round(fg[i] * a + c * (1 - a)));
const hx = (rgb) => '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('');
const W = [255, 255, 255];

// set-01: concert card, white and dark title over a glare area and a dark area
console.log('v1a: white on #f1ede4 =', cr(W, hex('#f1ede4')).toFixed(2));
console.log('v1b: #14121a on #f1ede4 =', cr(hex('#14121a'), hex('#f1ede4')).toFixed(2), '; #14121a on #17151d =', cr(hex('#14121a'), hex('#17151d')).toFixed(2));
console.log('v1c: white on #17151d =', cr(W, hex('#17151d')).toFixed(2));

// set-02: listing photo, sky #dfe9f3, scrim rgba(0,0,0,0.6) at the top fading to transparent at 120px
const sky = hex('#dfe9f3');
for (const y of [28, 56, 100]) {
  const a = 0.6 * (1 - y / 120);
  const c = over([0, 0, 0], a, sky);
  console.log(`v2: y=${y}px alpha=${a.toFixed(2)} sky->${hx(c)} white ratio=${cr(W, c).toFixed(2)}`);
}
console.log('v2raw: white on bare sky =', cr(W, sky).toFixed(2));
console.log('v2c: flat 0.6 overlay on sky ->', hx(over([0, 0, 0], 0.6, sky)), cr(W, over([0, 0, 0], 0.6, sky)).toFixed(2));

// set-04: 600px photo in a 1440px hero, on a 2x screen
console.log('v4: 1440 / 600 =', 1440 / 600);
console.log('v4: 2880 / 600 =', 2880 / 600);
console.log('v4: 600px at 600 CSS px on a 2x screen =', 2 * 600 / 600, 'device px per source px');

// set-05: 328px wide column, 4:5 photo, skeleton guess 240px
console.log('v5: 4:5 at 328px wide =', 328 * 5 / 4, 'px tall; skeleton 240px; shift =', 328 * 5 / 4 - 240);

// set-06: Carbon tiles
console.log('v6a: 2:1 tile 4x2 of 80 =', 4 * 80, 'x', 2 * 80);
console.log('v6b: 16:9 upload scaled to 320 wide =', (320 * 9 / 16), 'tall; visible share in 160 tall tile =', (160 / (320 * 9 / 16) * 100).toFixed(1) + '%', '; trimmed top+bottom each', ((320 * 9 / 16 - 160) / 2));
console.log('v6c: 4:3 forced into 2:1 with fill: horizontal stretch =', (2 / (4 / 3)).toFixed(2), 'x');
console.log('v6d: 2:3 portrait in 16:9 tile visible height share =', ((9 / 16) / (3 / 2) * 100).toFixed(1) + '%; 16:9 landscape in 2:3 tile visible width share =', (((2 / 3) / (16 / 9)) * 100).toFixed(1) + '%');

console.log('v6e: 2:3 portrait 480 tall: 2:1 tile 160 shows', (160 / 480 * 100).toFixed(1) + '%; 16:9 tile 180 shows', (180 / 480 * 100).toFixed(1) + '%');

// set-07: dark theme ring
const edge = hex('#14161c'), page = hex('#101216');
const ringW = over(W, 0.15, edge);
console.log('v7a: white .15 over #14161c =', hx(ringW), 'vs page #101216 ratio', cr(ringW, page).toFixed(2), '; edge vs page', cr(edge, page).toFixed(2));
const ringB = over([0, 0, 0], 0.08, edge);
console.log('v7b: black .08 over #14161c =', hx(ringB), 'vs edge ratio', cr(ringB, edge).toFixed(2), 'vs page', cr(ringB, page).toFixed(2));
console.log('v7c: white .15 over #ffffff =', hx(over(W, 0.15, W)), '; black .08 over #ffffff =', hx(over([0, 0, 0], 0.08, W)), 'ratio vs white', cr(over([0, 0, 0], 0.08, W), W).toFixed(2));

console.log('v7d: 1px border baked into a 1200px screenshot shown at 360px =', (360 / 1200).toFixed(2), 'px');

// set-08: profile header
console.log('v8a: 1200x400 cover at 360px wide =', 360 * 400 / 1200, 'px tall; 600x600 =', 360, 'px');
console.log('v8b: 20px outline stroke 2 scaled to 32px =', 2 * 32 / 20, 'px');
console.log('v8c: white on #2b2f3a =', cr(W, hex('#2b2f3a')).toFixed(2), '; white on #e9e4da =', cr(W, hex('#e9e4da')).toFixed(2));
