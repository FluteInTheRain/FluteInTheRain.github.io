// Recomputes the numbers quoted in the verifiedBy fields of src/data/quiz/color-is-a-palette-not-a-picker/*.json.
// Run: node scripts/quiz/verify/color-is-a-palette-not-a-picker.js
function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l);const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)].map(x=>Math.round(x*255));}
function hex2rgb(x){x=x.replace('#','');return[0,2,4].map(i=>parseInt(x.slice(i,i+2),16));}
function hex(rgb){return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();}
function lum(rgb){const c=rgb.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function cr(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
const F=(v,d=2)=>v.toFixed(d);
const chroma=(s,l)=>(1-Math.abs(2*l/100-1))*s/100;
const W=[255,255,255];
const blend=(fg,bg,a)=>fg.map((v,i)=>Math.round(v*a+bg[i]*(1-a)));
// v1: five series, all hsl(h,65%,58%)
const ser=[['Walking',55],['Running',130],['Cycling',190],['Swimming',240],['Yoga',300]];
console.log('v1:',ser.map(([n,h])=>{const r=hsl2rgb(h,65,58);return `${n} hsl(${h},65%,58%)=${hex(r)} lum ${F(lum(r),3)}`}).join(' | '));
// v2: blue ladder chip and link
const L={100:[214,90,94],400:[214,90,66],500:[217,91,56],700:[220,80,38],800:[222,80,28],900:[224,75,18]};
const c=(k)=>hsl2rgb(...L[k]);
console.log('v2:',Object.keys(L).map(k=>`${k} ${hex(c(k))}`).join(' '));
console.log('v2b: on 100 ->',[400,500,700,800,900].map(k=>`${k}: ${F(cr(c(k),c(100)))}:1`).join(' '));
console.log('v2c: link on white: #2F6FD0',F(cr(hex2rgb('#2F6FD0'),W))+':1','blue-500 #2977F5',F(cr(hex2rgb('#2977F5'),W))+':1','blue-600 #1B5CD6',F(cr(hex2rgb('#1B5CD6'),W))+':1');
// v4: teal naive ladder
const T=[[100,172,70,92],[500,172,70,40],[900,172,70,14]];
console.log('v4a:',T.map(([k,h,s,l])=>`${k} hsl(${h},${s}%,${l}%)=${hex(hsl2rgb(h,s,l))} chroma ${F(chroma(s,l),3)}`).join(' | '));
console.log('v4c: hue distance 172->120 52  172->180 8  172->240 68');
console.log('v4d: chroma ratio 900/500',F(chroma(70,14)/chroma(70,40)),'; 100/500',F(chroma(70,92)/chroma(70,40)),'; 900/100',F(chroma(70,14)/chroma(70,92)));
// v5: tooltip on a dark blue panel
const P=hsl2rgb(222,40,16);
console.log('v5a: panel',hex(P),'white',F(cr(W,P))+':1','white@45%',hex(blend(W,P,0.45)),F(cr(blend(W,P,0.45),P))+':1');
for(const [h,s,l] of [[222,70,85],[197,70,85]]) console.log(`v5b: hsl(${h},${s}%,${l}%)=${hex(hsl2rgb(h,s,l))} on panel ${F(cr(hsl2rgb(h,s,l),P))}:1`);
const lp=hsl2rgb(222,40,96);
console.log('v5c: hsl(197,70%,85%) on light panel hsl(222,40%,96%)='+hex(lp),F(cr(hsl2rgb(197,70,85),lp))+':1','; dark end hsl(222,50%,22%)',F(cr(hsl2rgb(222,50,22),lp))+':1');
// v6: violet chips in dark mode
const pg=hex2rgb('#12141A');
const t8=hex2rgb('#401F7A'),f1=hex2rgb('#EFE7FD'),f5=hex2rgb('#7A40DD'),f9=hex2rgb('#2C1A4D'),t2=hex2rgb('#D3BBFB');
console.log('v6a: A light chip text/fill',F(cr(t8,f1))+':1','fill vs page',F(cr(f1,pg))+':1');
console.log('v6b: B white on #7A40DD',F(cr(W,f5))+':1','fill vs page',F(cr(f5,pg))+':1');
console.log('v6c: C #D3BBFB on #2C1A4D',F(cr(t2,f9))+':1','fill vs page',F(cr(f9,pg))+':1');
console.log('v6d: D #7A40DD text on page #12141A',F(cr(f5,pg))+':1');
// v8: seats
const S={Free:[140,60,28],Taken:[0,72,44],Yours:[215,80,44]};
const sr=Object.fromEntries(Object.entries(S).map(([k,v])=>[k,hsl2rgb(...v)]));
console.log('v8a:',Object.entries(S).map(([k,v])=>`${k} hsl(${v})=${hex(sr[k])} lum ${F(lum(sr[k]),3)}`).join(' | '));
console.log('v8b: Free vs Taken contrast',F(cr(sr.Free,sr.Taken)),'Free vs Yours',F(cr(sr.Free,sr.Yours)),'Taken vs Yours',F(cr(sr.Taken,sr.Yours)));
// v1b: the print edit of Cycling, written in HSL
console.log('v1b: hsl(190,65%,58%)='+hex(hsl2rgb(190,65,58)),'hsl(190,65%,44%)='+hex(hsl2rgb(190,65,44)));
