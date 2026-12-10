// Ekraan 2 · minutid: kivi kukub keskele, lainering levib minuti jooksul.

const c2=document.getElementById('c2'),g2=c2.getContext('2d',{alpha:false});   // läbipaistmatu lõuend on kiirem
const off2=document.createElement('canvas'),og2=off2.getContext('2d');
let img2=null,i2c=0,i2r=0;
const RC=11;
function rings(px,py,t){
  const dx=px-W/2,dy=py-H/2,r=Math.hypot(dx,dy);
  let h=0;
  for(const tt of [t,t+60]){
    const front=6+RC*tt,L=20+.85*tt,sg=18+2.6*tt;
    const u=r-front,uc=u+sg*.7;
    const env=Math.exp(-(uc*uc)/(2*sg*sg));
    if(env<.002)continue;
    const amp=Math.exp(-tt/55)/Math.sqrt(1+r/250);
    h+=amp*env*Math.sin(TAU*u/L);
  }
  h+=.09*Math.sin(px/41+simT*.8)*Math.sin(py/57-simT*.6)+.05*Math.sin((px+py)/23-simT*1.3)+.04*Math.sin((px-py*.6)/17+simT*1.7);
  if(t<1.5){const sr=12+40*t;h+=1.2*Math.exp(-t/.35)*Math.exp(-(r*r)/(2*sr*sr));}
  return h;
}
// --- Kiire joonistamine ---
// Sama arvutus mis rings(), aga kõik, mis ei muutu (kaugus keskelt), arvutatakse ette ja väikesed
// virvendused tulevad rea- ja veerutabelitest. Nii on iga ruudu kohta palju vähem siinuseid.
let g2key='',G2=null;
const RT_S=8,RT_N=Math.ceil(Math.hypot(W/2+20,H/2+20)*RT_S)+2,RT=new Float64Array(RT_N+2);
function grid2(cols2,rows2){
  const key=cols2+'x'+rows2+'@'+cell;if(key===g2key)return G2;g2key=key;
  const n=cols2*rows2,dl=cell*.75,R=[new Float32Array(n),new Float32Array(n)],A=[new Float32Array(n),new Float32Array(n)];
  for(let y=0;y<rows2;y++)for(let x=0;x<cols2;x++){const i=y*cols2+x;
    for(let s=0;s<2;s++){const px=(x+.5)*cell-s*dl,py=(y+.5)*cell-s*dl,r=Math.hypot(px-W/2,py-H/2);R[s][i]=r;A[s][i]=1/Math.sqrt(1+r/250);}}
  const mk=k=>new Float64Array(k);
  return G2={R,A,cx:[[mk(cols2),mk(cols2),mk(cols2),mk(cols2),mk(cols2)],[mk(cols2),mk(cols2),mk(cols2),mk(cols2),mk(cols2)]],
    ry:[[mk(rows2),mk(rows2),mk(rows2),mk(rows2),mk(rows2)],[mk(rows2),mk(rows2),mk(rows2),mk(rows2),mk(rows2)]]};
}
function drawScreen2(){
  const cols2=Math.ceil(W/cell),rows2=Math.ceil(H/cell);
  if(!img2||i2c!==cols2||i2r!==rows2){i2c=cols2;i2r=rows2;img2=og2.createImageData(cols2,rows2);off2.width=cols2;off2.height=rows2;}
  const t=(clockMs%60000)/1000,d32=new Uint32Array(img2.data.buffer),dl=cell*.75,G=grid2(cols2,rows2);
  // virvenduste tabelid: sin(a+b)=sin a·cos b+cos a·sin b
  for(let s=0;s<2;s++){const C=G.cx[s],Rw=G.ry[s];
    for(let x=0;x<cols2;x++){const px=(x+.5)*cell-s*dl;C[0][x]=Math.sin(px/41+simT*.8);C[1][x]=Math.sin(px/23);C[2][x]=Math.cos(px/23);C[3][x]=Math.sin(px/17);C[4][x]=Math.cos(px/17);}
    for(let y=0;y<rows2;y++){const py=(y+.5)*cell-s*dl;Rw[0][y]=Math.sin(py/57-simT*.6);
      const b=py/23-simT*1.3,c=-py*.6/17+simT*1.7;Rw[1][y]=Math.cos(b);Rw[2][y]=Math.sin(b);Rw[3][y]=Math.cos(c);Rw[4][y]=Math.sin(c);}}
  // kaks lainerongi: selle minuti kivi ja eelmise oma
  const tr=[];
  for(const tt of [t,t+60]){const sg=18+2.6*tt;tr.push(6+RC*tt,TAU/(20+.85*tt),sg,.7*sg,3.53*sg,1/(2*sg*sg),Math.exp(-tt/55));}
  const spl=t<1.5,sk=spl?1.2*Math.exp(-t/.35):0,sr=12+40*t,sinv=1/(2*sr*sr);
  // lainerongid ja kivi plärts sõltuvad ainult kaugusest keskelt: arvutatakse kord kaadris tabelisse
  // (iga 1/8 px tagant) ja iga ruut loeb sealt, selle asemel et iga ruudu jaoks exp ja sin arvutada
  for(let n=0;n<=RT_N;n++){const r=n/RT_S;let h=0;
    for(let k=0;k<14;k+=7){const u=r-tr[k],uc=u+tr[k+3];if(uc>tr[k+4]||uc<-tr[k+4])continue;
      const env=Math.exp(-(uc*uc)*tr[k+5]);if(env<.002)continue;
      h+=tr[k+6]*env*Math.sin(tr[k+1]*u);}
    h/=Math.sqrt(1+r/250);
    if(spl)h+=sk*Math.exp(-(r*r)*sinv);
    RT[n]=h;}
  const hAt=(s,i,x,y)=>{
    const C=G.cx[s],Rw=G.ry[s],q=G.R[s][i]*RT_S,n=q|0;
    let h=RT[n]+(RT[n+1]-RT[n])*(q-n);
    h+=.09*C[0][x]*Rw[0][y]+.05*(C[1][x]*Rw[1][y]+C[2][x]*Rw[2][y])+.04*(C[3][x]*Rw[3][y]+C[4][x]*Rw[4][y]);
    return h;
  };
  const k12=1.6*12/cell,vb=trip?vBoost:0,bay=dither==='bayer';
  for(let y=0;y<rows2;y++){
    for(let x=0;x<cols2;x++){
      const i=y*cols2+x;
      const h=hAt(0,i,x,y),hl=hAt(1,i,x,y);
      let v=.16+.3*h+(hl-h)*k12;
      v=Math.min(1,Math.max(0,v+vb));
      const th=bay?B8[(y&7)*8+(x&7)]:noise[i%noise.length];
      const col=shade(v>th,(x+.5)*cell-(y+.5)*cell,(G.R[0][i]-6-RC*t)+lead);
      d32[i]=col;
    }
  }
  og2.putImageData(img2,0,0);
  g2.imageSmoothingEnabled=false;
  g2.drawImage(off2,0,0,cols2*cell,rows2*cell);
  applyShape(g2);
}
