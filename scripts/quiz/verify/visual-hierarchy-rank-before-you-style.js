// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/visual-hierarchy-rank-before-you-style/*.json.
// Run: node scripts/quiz/verify/visual-hierarchy-rank-before-you-style.js
const lin=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const L=a=>0.2126*lin(a[0])+0.7152*lin(a[1])+0.0722*lin(a[2]);
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)).toFixed(2)};
const C=(a,b)=>cr(rgb(a),rgb(b));
console.log('v7a: preview 6b7280 on white',C('#6b7280','#ffffff'));
const bg=rgb('#d9e2ec');const w=bg.map(c=>Math.round(.55*255+.45*c));
console.log('v8b: white 55% over d9e2ec',cr(w,bg),'; 1e293b on d9e2ec',cr(rgb('#1e293b'),bg));
console.log('v8: sub-line 475569 on white',C('#475569','#ffffff'),'; 6b7280 on white',C('#6b7280','#ffffff'));
