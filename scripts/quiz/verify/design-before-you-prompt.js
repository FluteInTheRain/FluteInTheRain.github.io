// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/design-before-you-prompt/*.json.
// Run: node scripts/quiz/verify/design-before-you-prompt.js
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*r+0.7152*g+0.0722*b};
const fills={approve:'#2e7d32',reject:'#c62828',details:'#1565c0'};
const L=Object.fromEntries(Object.entries(fills).map(([k,v])=>[k,lum(hex(v))]));
console.log('v2a: relative luminance approve/reject/details =',Object.values(L).map(x=>x.toFixed(3)).join('/'),'; spread =',(Math.max(...Object.values(L))-Math.min(...Object.values(L))).toFixed(3));
console.log('v2b: contrast of a white label on each fill =',Object.values(L).map(x=>(1.05/(x+0.05)).toFixed(2)).join('/'));
const sc=[12,14,16,18,20,24,30,36,48];
console.log('v3: scale range',sc[0]+'-'+sc[sc.length-1],'ratio',sc[sc.length-1]/sc[0],'; sizes off scale in [12,14,16,22,30,32]:',[12,14,16,22,30,32].filter(x=>!sc.includes(x)).join(','));
