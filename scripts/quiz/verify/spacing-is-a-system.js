// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/spacing-is-a-system/*.json.
// Run: node scripts/quiz/verify/spacing-is-a-system.js
const near=(x,s)=>s.reduce((b,v)=>Math.abs(v-x)<Math.abs(b-x)||(Math.abs(v-x)===Math.abs(b-x)&&v>b)?v:b);
const sc=[4,8,12,16,24,32,48,64];
console.log('v2:',[11,14,22,26].map(x=>near(x,sc)).join(','));
const w=[4,8,12,14,16,18,20,24,32];
console.log('v3:',w.slice(1).map((b,i)=>w[i]+'->'+b+' +'+((b/w[i]-1)*100).toFixed(1)+'%').join(' '));
const f=(p,l,pad)=>{const lh=p*l;return lh+2*pad*p};
console.log('v4a: btn desktop',16*1.25+2*0.75*16,'phone',14*1.25+2*0.75*14);
console.log('v4b: 18px body price',4*18,'pad',2*18,'badge phone',0.75*14,'desktop',0.75*16);
console.log('v5:',1392-2*24-120-44);
const t=[8,12,16,20,24,32,40,48,64,80];
console.log('v7:',t.slice(1).map((b,i)=>t[i]+'->'+b+' +'+((b/t[i]-1)*100).toFixed(1)+'%').join(' '));
console.log('v7b: 14/12',((14/12-1)*100).toFixed(1),'16/14',((16/14-1)*100).toFixed(1));
console.log('v8:',840/3,(1199/3).toFixed(1));
console.log('v4c: price desktop',4*16,'phone',4*14,'badge',0.75*16,'->',0.75*14);
const W=(win)=>win-64;
console.log('v2b: 56->60',((60/56-1)*100).toFixed(1)+'%','60->64',((64/60-1)*100).toFixed(1)+'%','48->52',((52/48-1)*100).toFixed(1)+'%');
console.log('v6a: table width 768/1280/1920 =',[768,1280,1920].map(W).join('/'),'; 12% of those =',[768,1280,1920].map(x=>(0.12*W(x)).toFixed(2)).join('/'));
console.log('v6b: 130/0.12 =',(130/0.12).toFixed(1),'(table width), 1920 col / 130 =',(0.12*W(1920)/130).toFixed(2));
console.log('v6c: with min-width 130px, 12% column at 768/1280/1920 =',[768,1280,1920].map(x=>Math.max(130,0.12*W(x)).toFixed(1)).join('/'));
