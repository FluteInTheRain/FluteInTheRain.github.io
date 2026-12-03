// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/spacing-is-a-system/*.json.
// Run: node scripts/quiz/verify/spacing-is-a-system.js
const near=(x,s)=>s.reduce((b,v)=>Math.abs(v-x)<Math.abs(b-x)||(Math.abs(v-x)===Math.abs(b-x)&&v>b)?v:b);
const sc=[4,8,12,16,24,32,48,64];
console.log('v2:',[14,18,22,26].map(x=>near(x,sc)).join(','));
const w=[4,8,12,14,16,18,20,24,32];
console.log('v3:',w.slice(1).map((b,i)=>w[i]+'->'+b+' +'+((b/w[i]-1)*100).toFixed(1)+'%').join(' '));
const f=(p,l,pad)=>{const lh=p*l;return lh+2*pad*p};
console.log('v4a: btn desktop',16*1.25+2*0.75*16,'phone',14*1.25+2*0.75*14);
console.log('v4b: 18px body price',4*18,'pad',2*18,'badge phone',0.75*14,'desktop',0.75*16);
console.log('v5:',1392-2*24-120-44);
console.log('v6a:',[768,1280,1920].map(x=>x+'->'+x*0.25).join(' '));
console.log('v6b:',232/0.25,'v6c: 1599*0.25=',1599*0.25,'1600*2/12=',(1600*2/12).toFixed(1));
const t=[8,12,16,20,24,32,40,48,64,80];
console.log('v7:',t.slice(1).map((b,i)=>t[i]+'->'+b+' +'+((b/t[i]-1)*100).toFixed(1)+'%').join(' '));
console.log('v7b: 14/12',((14/12-1)*100).toFixed(1),'16/14',((16/14-1)*100).toFixed(1));
console.log('v8:',840/3,(1199/3).toFixed(1));
console.log('v4c: price desktop',4*16,'phone',4*14,'badge',0.75*16,'->',0.75*14);
console.log('v6d: drop at 1600 =',(1599*0.25-1600*2/12).toFixed(1));
console.log('v6e: label vs sidebar at 1920 =',(480/232).toFixed(2));
