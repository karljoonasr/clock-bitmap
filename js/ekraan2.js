// Ekraan 2 · minutid: kivi kukub keskele, lainering levib minuti jooksul.

const c2=document.getElementById('c2'),g2=c2.getContext('2d');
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
function drawScreen2(){
  const cols2=Math.ceil(W/cell),rows2=Math.ceil(H/cell);
  if(!img2||i2c!==cols2||i2r!==rows2){i2c=cols2;i2r=rows2;img2=og2.createImageData(cols2,rows2);}
  const t=(clockMs%60000)/1000,d=img2.data,dl=cell*.75;
  for(let y=0;y<rows2;y++){
    const py=(y+.5)*cell;
    for(let x=0;x<cols2;x++){
      const px=(x+.5)*cell;
      const h=rings(px,py,t),hl=rings(px-dl,py-dl,t);
      let v=.16+.3*h+1.6*(hl-h)*(12/cell);
      v=Math.min(1,Math.max(0,v+(trip?vBoost:0)));
      const i=y*cols2+x;
      const th=dither==='bayer'?B8[(y&7)*8+(x&7)]:noise[i%noise.length];
      const r=Math.hypot(px-W/2,py-H/2);
      const col=shade(v>th,px-py,(r-6-RC*t)+lead);
      const o=i*4;d[o]=col&255;d[o+1]=(col>>>8)&255;d[o+2]=(col>>>16)&255;d[o+3]=255;
    }
  }
  off2.width=cols2;off2.height=rows2;og2.putImageData(img2,0,0);
  g2.imageSmoothingEnabled=false;
  g2.drawImage(off2,0,0,cols2*cell,rows2*cell);
  applyShape(g2);
}
