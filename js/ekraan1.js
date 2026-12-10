// Ekraan 1 · sekundid: meri, rand ja mäed, tunni tilgad ja kuupäev.

// --- Lõuend ---
const c=document.getElementById('c'),g=c.getContext('2d',{alpha:false});   // läbipaistmatu lõuend on kiirem
const off=document.createElement('canvas'),og=off.getContext('2d');

// --- Lained ---
const swells=[
  {a:0,   L:300,amp:1.00,s:1.00},
  {a:5,   L:190,amp:.45, s:1.25},
  {a:-7,  L:130,amp:.28, s:1.55},
  {a:10,  L:80, amp:.12, s:2.10}
].map(w=>{const r=w.a*Math.PI/180;return {...w,dx:Math.sin(r),dz:Math.cos(r),k:TAU/w.L};});
const ampSum=swells.reduce((s,w)=>s+w.amp,0);

// --- Sekundi pulss ja perspektiiv ---
const PULSE_TRAVEL=3.2,PULSE_AMP=.45,SIG_FRONT=40,SIG_BACK=95;
const MAXD=(W+H)/R2,PULSE_V=(MAXD+3*SIG_FRONT+3*SIG_BACK)/PULSE_TRAVEL;

const HOR=120;
const EMAX=H-HOR;
const F=900,HC=EMAX;
const Z0=HC*F/EMAX;
const PS=F/EMAX;
const YSH=172,YBT=150,SKYTOP=24;
const ZSH=HC*F/(YSH-HOR)-Z0;
const P_V=300*PS,P_SF=SIG_FRONT*PS,P_SB=SIG_BACK*PS,P_TRAVEL=(ZSH+3*P_SB)/P_V;

// --- Mäed ---
const hash1=i=>{let h=Math.imul(i^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x85ebca6b);return((h^(h>>>13))>>>0)/4294967296;};
const vnoise=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash1(i)*(1-u)+hash1(i+1)*u;};
const fbm=x=>(vnoise(x)*.55+vnoise(x*2.1+7)*.28+vnoise(x*4.3+13)*.17);
const RIDGE=[[62,58,180,3,.11],[36,36,120,11,.06],[12,20,75,23,.025]].map(([b,a,sc,o,v])=>{
  const y=new Float32Array(W+1);for(let x=0;x<=W;x++)y[x]=YBT-(b+a*fbm(x/sc+o));return {y,v};});
const HAZE=.3;

// --- Merepinna kõrgus ---
const MEAN=.375*1.15-.15;
const lodOf=per=>per<=4?0:per>=16?1:(t=>t*t*(3-2*t))((per-4)/12);
function sea(X,Z,jx,jz){
  let h=0;
  for(let j=0;j<swells.length;j++){
    const w=swells[j],lk=swLock&&j===0;
    const lod=lodOf(lk?pv/jz:w.L/Math.hypot(w.dx*jx,w.dz*jz));
    if(lod===0){h+=w.amp*MEAN;continue;}
    const s=lk?.5+.5*Math.cos(TAU*(Z-lead)/pv):.5+.5*Math.sin(w.k*(X*w.dx+Z*w.dz)-om*w.s*simT);
    h+=w.amp*(MEAN+lod*((s*s*1.15-.15)-MEAN));
  }
  let v=h/ampSum;
  for(let j=0;j<pc.length;j++){
    const u=Z-pc[j],sg=u>0?sf:sb;
    if(u<-4*sg||u>4*sg)continue;
    const pl=Math.min(1,Math.max(0,(sg/jz-2)/8));
    if(pl>0)v+=pl*PULSE_AMP*Math.exp(-(u*u)/(2*sg*sg));
  }
  return Math.min(1,Math.max(0,v*1.05+(trip?vBoost:0)));
}
function put(d,o,v,th,X,Z){
  const c=shade(v>th,X,Z);
  d[o]=c&255;d[o+1]=(c>>>8)&255;d[o+2]=(c>>>16)&255;d[o+3]=255;
}

// --- Lame vaade ---
function drawFlat(){
  const d=img.data;
  for(let y=0;y<rows;y++){
    const py=(y+.5)*cell;
    for(let x=0;x<cols;x++){
      const px=(x+.5)*cell,X=(px-py)/R2,Z=((W-px)+(H-py))/R2;
      const i=y*cols+x;
      put(d,i*4,sea(X,Z,1,1),dither==='bayer'?B8[(y&7)*8+(x&7)]:noise[i],X,Z);
    }
  }
  off.width=cols;off.height=rows;og.putImageData(img,0,0);
  g.drawImage(off,0,0,cols*cell,rows*cell);
  applyShape(g);
}

// --- Perspektiivvaade ---
const imgF=og.createImageData(W,H),buf=new Uint32Array(imgF.data.buffer);
function square(x,y,w,hh,NEAR){
  const sz=Math.max(w,hh);
  const cx=Math.min(x+w/2,W),cy=Math.min(y+hh/2,H);
  const e=cy-HOR;
  const want=cy<YSH+2?3:NEAR*Math.pow(e/EMAX,1.3);
  const allSky=y+hh<=SKYTOP;
  if(!allSky&&sz>2&&sz>want*1.2){
    const w1=w>>1,w2=w-w1,h1=hh>>1,h2=hh-h1;
    square(x,y,w1,h1,NEAR);
    if(x+w1<W)square(x+w1,y,w2,h1,NEAR);
    if(y+h1<H){square(x,y+h1,w1,h2,NEAR);if(x+w1<W)square(x+w1,y+h1,w2,h2,NEAR);}
    return;
  }
  let col;
  const qx=(x/w)|0,qy=(y/hh)|0,th=dither==='bayer'?B8[(qy&7)*8+(qx&7)]:hash(qx+w*4096,qy);
  const ix=Math.min(W,Math.max(0,cx|0));
  const shoreY=YSH+2*Math.sin(cx/40+simT*.8)-3*foamK;
  if(allSky)col=skyCol(cx,cy);
  else if(cy<YBT+1){
    let v=-1;
    for(let r=2;r>=0;r--){const R=RIDGE[r];if(cy>=R.y[ix]){
      const d=cy-R.y[ix],sl=R.y[Math.min(W,ix+4)]-R.y[Math.max(0,ix-4)];
      v=R.v+(d<2.5?.38:0)+Math.max(-.02,Math.min(.04,-sl*.006))+.03*Math.min(1,d/45);
      break;}}
    col=v<0?skyCol(cx,cy):shade(v>th,cx,cy*40);
  }
  else if(cy<shoreY){
    const v=.04+.08*((cy-YBT)/(YSH-YBT))**2+.03*(vnoise(cx/9)-.5);
    col=shade(v>th,cx,cy*40);
  }
  else if(cy<shoreY+5){
    col=shade(.5+.45*foamK>th,cx,ZSH);
  }
  else{
    const Zr=HC*F/e-Z0,X=HC*(cx-W/2)/e;
    const jx=HC/e,jz=HC*F/(e*e);
    const haze=e<6?0:e>70?1:((e-6)/64)**2*(3-2*(e-6)/64);
    let v=sea(X,Zr,jx,jz);v=HAZE+(v-HAZE)*haze;
    const dw=dateOnWater(X,Zr);if(dw>0)v+=(1-v)*dw*.95;
    col=shade(v>th,X,Zr);
  }
  const x2=Math.min(x+w,W),y2=Math.min(y+hh,H);
  const offC=shape==='sq'||w<3||hh<3||allSky?col:shade(false,cx,cy);
  if(offC===col){for(let yy=y;yy<y2;yy++)buf.fill(col,yy*W+x,yy*W+x2);return;}
  for(let yy=y;yy<y2;yy++){const v=(yy-y+.5)/hh*2-1;
    for(let xx=x;xx<x2;xx++)buf[yy*W+xx]=inShape((xx-x+.5)/w*2-1,v)?col:offC;}
}

// --- Tunni tilgad ---
let s1hour=null,s1splash=-1e9,splashSet=null,dropCache=null;
const DROP_X=W*.2,DROP_Y0=14,DROP_YL=430;
function blk(x,y,col){x=Math.round(x)&~1;y=Math.round(y)&~1;
  if(x<0||y<0||x>W-2||y>H-2)return;const i=y*W+x;buf[i]=buf[i+1]=buf[i+W]=buf[i+W+1]=col;}
function pix(x,y,col){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;buf[y*W+x]=col;}
function dropSet(hid){
  if(dropCache&&dropCache.hid===hid)return dropCache;
  const hr=new Date(hid*3600000+1000).getHours(),n=hr===0?24:hr,list=[];
  for(let i=0;i<n;i++){
    const r=k=>hash(hid*131+i,k);
    const yl=205+350*r(1);
    const sc=.55+1.05*(yl-HOR)/EMAX;
    list.push({yl,sc,x:W*(.05+.9*((i+.5)/n+(r(2)-.5)*.8/n)),y0:6+60*r(3),
      kk:1+Math.floor(r(4)*3),ph:r(5)*TAU,sw:r(6)*TAU,wf:4.4+r(7)*1.8});
  }
  for(let i=list.length-1;i>0;i--){const j=Math.floor(hash(hid,900+i)*(i+1));[list[i].x,list[j].x]=[list[j].x,list[i].x];}
  list.sort((a,b)=>a.yl-b.yl);
  return dropCache={hid,list};
}
function drawDrop(xx,yy,sc,wf,LIGHT,DARKC){
  const w=Math.sin(TAU*wf*simT),rx=3.2*sc*(1+.25*w),ry=3.6*sc*(1-.2*w);
  if(sc<.55){
    const m=Math.max(.7,ry),n=Math.max(.7,rx);
    for(let y=Math.floor(yy-m-2);y<=yy+m+2;y++)for(let x=Math.floor(xx-n-2);x<=xx+n+2;x++){
      const dx=(x+.5-xx)/n,dy=(y+.5-yy)/m,d=dx*dx+dy*dy;
      if(d<=1.2)pix(x,y,LIGHT);else if(d<=4.5)pix(x,y,DARKC);}
    return;
  }
  for(let by=Math.floor(yy-ry-3);by<=yy+ry+3;by+=2)for(let bx=Math.floor(xx-rx-3);bx<=xx+rx+3;bx+=2){
    const dx=(bx+1-xx)/rx,dy=(by+1-yy)/ry,d=dx*dx+dy*dy;
    if(d<=1)blk(bx,by,LIGHT);else if(d<=2.6)blk(bx,by,DARKC);
  }
}

// --- Kuupäev ---
const FONT={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],
 '3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],
 '6':['111','100','111','101','111'],'7':['111','001','001','001','001'],'8':['111','101','111','101','111'],
 '9':['111','101','111','001','111'],'.':['0','0','0','0','1']};
function glyphs(str){
  const dots=[];let c=0;
  for(const ch of str){const g=FONT[ch];for(let r=0;r<5;r++)for(let k=0;k<g[r].length;k++)if(g[r][k]==='1')dots.push([c+k,r]);c+=g[0].length+1;}
  const cols=c-1,mask=new Uint8Array(cols*5);for(const [cc,r] of dots)mask[r*cols+cc]=1;
  return {cols,dots,mask};
}
let dateEv=null;
function makeDateEvent(now,srcs){
  const d=new Date(clockMs),day=d.getDate(),mon=d.getMonth()+1;
  const str=String(day).padStart(2,'0')+'.'+String(mon).padStart(2,'0');
  const gl=glyphs(str),ev={t0:now,day,mon,gl,dots:[]};
  const S=srcs.slice().sort((a,b)=>a.x-b.x),T=gl.dots.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const PX=10,x0=W/2-gl.cols*PX/2,y0=72;
  T.forEach(([c,r],i)=>{const sr=S[Math.min(S.length-1,Math.floor(i*S.length/T.length))];
    ev.dots.push({sx:sr.x,sy:sr.y,tx:x0+c*PX,ty:y0+r*PX,dl:hash(i,77)*.35,arc:40+hash(i,78)*60});});
  dateEv=ev;
}
const DATE_X0=-680,DATE_COLW=78,DATE_ZTOP=1820,DATE_ROWH=250;
function dateOnWater(X,Zr){
  if(dateMode!=='kiri'||!dateEv)return 0;
  const ds=(performance.now()-dateEv.t0)/1000;
  if(ds<.2||ds>6)return 0;
  const env=ease((ds-.2)/1)*(1-ease((ds-3.8)/2));
  const wob=(55*(1-ease(ds/1.4))+14)*Math.sin(Zr/90+simT*2.2);
  const gl=dateEv.gl,w=gl.cols*DATE_COLW;
  const c=Math.floor((X+wob-(-w/2))/DATE_COLW),r=Math.floor((DATE_ZTOP-Zr)/DATE_ROWH);
  if(c<0||c>=gl.cols||r<0||r>4||!gl.mask[r*gl.cols+c])return 0;
  return env*(hash(Math.floor(X/30),Math.floor(Zr/30))<env*1.15?1:.35);
}

// --- Sulps ---
function drawSplash(sx,sy,sc,ss,LIGHT,DARKC){
  const P=sc<.55?pix:blk,st=sc<.55?1:2;
  if(ss<.35){const h=14*sc*Math.sin(Math.PI*ss/.35);for(let k=0;k<h;k+=st){P(sx,sy-k,LIGHT);if(sc>=.55)P(sx+2,sy-k,DARKC);}}
  const ring=(r,a)=>{
    for(let t=0;t<TAU;t+=Math.max(.05,st*.8/Math.max(1,r))){
      if(hash((t*1000)|0,(ss*20)|0)>a)continue;
      P(sx+r*Math.cos(t),sy+r*.22*Math.sin(t),LIGHT);
      if(sc>=.55)P(sx+(r-3)*Math.cos(t),sy+(r-3)*.22*Math.sin(t),DARKC);
    }};
  if(dateMode==='rongad'&&dateEv){
    const n=dateEv.day,gap=Math.min(.16,3.4/n);
    for(let j=0;j<n;j++){const q=ss-j*gap;if(q>0&&q<3)ring((5+34*q)*sc,1-q/3);}
    const m=dateEv.mon;
    if(ss<1.1)for(let j=0;j<m;j++){
      const an=(m===1?0:(j/(m-1)-.5))*1.9,q=ss,vv=95;
      const yy=sy-(Math.cos(an)*vv*q-.5*170*q*q)*sc;
      if(yy<=sy)P(sx+Math.sin(an)*vv*.6*q*sc,yy,LIGHT);
    }
    return;
  }
  if(ss<.8)for(const sd of [-1,1])P(sx+sd*(8+26*ss)*sc,sy-(60*ss-75*ss*ss)*sc,LIGHT);
  if(ss<3)ring((6+40*ss)*sc,1-ss/3);
}
function drawDateDrops(now,LIGHT,DARKC){
  if(dateMode!=='pritsmed'||!dateEv)return;
  const ds=(now-dateEv.t0)/1000;
  if(ds<0||ds>6.2)return;
  const pts=[];
  for(const d of dateEv.dots){
    const u=ds-.15-d.dl;if(u<0)continue;
    let x,y,big;
    if(u<1.3){const k=ease(u/1.3);x=d.sx+(d.tx-d.sx)*k;y=d.sy+(d.ty-d.sy)*k-d.arc*Math.sin(Math.PI*k);big=k>.85;}
    else if(u<4){x=d.tx;y=d.ty+.8*Math.sin(simT*3+d.dl*20);big=true;}
    else if(u<5.4){const k=(u-4)/1.4;x=d.tx+(d.sx-d.tx)*k;y=d.ty+(d.sy-d.ty)*k*k;big=k<.15;}
    else continue;
    pts.push([x,y,big]);
  }
  for(const [x,y,big] of pts){const R=big?4:3;for(let a=-R-2;a<=R;a+=2)for(let b=-R-2;b<=R;b+=2)blk(x+a,y+b,DARKC);}
  for(const [x,y,big] of pts){const R=big?2:1;for(let a=-R-1;a<=R-1;a+=2)for(let b=-R-1;b<=R-1;b+=2)blk(x+a,y+b,LIGHT);}
}
function triggerHourSplash(now,hid){
  splashSet=hourDrops?dropSet(hid):null;s1splash=now;
  const srcs=splashSet?splashSet.list.map(d=>({x:d.x,y:d.yl})):[{x:DROP_X,y:DROP_YL}];
  makeDateEvent(now,srcs);
}
function hourDrop(now){
  const hid=Math.floor(clockMs/3600000),tH=(clockMs%3600000)/1000,p=tH/3600;
  if(s1hour===null)s1hour=hid;
  if(hid!==s1hour){triggerHourSplash(now,s1hour);s1hour=hid;}
  const LIGHT=shade(true,0,0),DARKC=shade(false,0,0);
  const ss=(now-s1splash)/1000,SPL=dateMode==='rongad'?4:3;
  if(!hourDrops){
    const yy=DROP_Y0+(DROP_YL-DROP_Y0)*p+2*Math.sin(simT*1.3);
    const xx=DROP_X+6*Math.sin(simT*.7)+3*Math.sin(simT*1.9+1);
    drawDrop(xx,yy,1,5.2,LIGHT,DARKC);
    if(ss>=0&&ss<SPL&&!splashSet)drawSplash(DROP_X,DROP_YL,1,ss,LIGHT,DARKC);
  }else{
    for(const d of dropSet(hid).list){
      const q=p+.012*Math.sin(Math.PI*p)*Math.sin(TAU*d.kk*p+d.ph);
      const yy=d.y0+(d.yl-d.y0)*q+1.5*d.sc*Math.sin(simT*1.3+d.sw);
      const xx=d.x+5*d.sc*Math.sin(simT*.7+d.sw)+2*d.sc*Math.sin(simT*1.9+d.ph);
      drawDrop(xx,yy,d.sc,d.wf,LIGHT,DARKC);
    }
  }
  if(splashSet&&ss>=0&&ss<SPL)for(const d of splashSet.list)drawSplash(d.x,d.yl,d.sc,ss,LIGHT,DARKC);
  drawDateDrops(now,LIGHT,DARKC);
}

// --- Kaader ---
let foamK=0;
// --- Kiire joonistamine ---
// Ruutude asetus ei muutu kaadrist kaadrisse, seega arvutatakse see üks kord (ja uuesti, kui
// ruudu suurus või dither muutub). Iga kaader ainult värvib ruudud uuesti. Pilt on sama mis square()-ga.
let tiles=null,tilesKey='';
// väikseim ruut on 4 px (enne 2 px): umbes 4× vähem ruute horisondi, ranna ja mägede juures
function buildTiles(NEAR){
  const L=[];
  function split(x,y,w,hh){
    const sz=Math.max(w,hh),cx=Math.min(x+w/2,W),cy=Math.min(y+hh/2,H),e=cy-HOR;
    const want=cy<YSH+2?3:NEAR*Math.pow(e/EMAX,1.3),allSky=y+hh<=SKYTOP;
    if(!allSky&&sz>4&&sz>want*1.2){
      const w1=w>>1,w2=w-w1,h1=hh>>1,h2=hh-h1;
      split(x,y,w1,h1);if(x+w1<W)split(x+w1,y,w2,h1);
      if(y+h1<H){split(x,y+h1,w1,h2);if(x+w1<W)split(x+w1,y+h1,w2,h2);}
      return;
    }
    const qx=(x/w)|0,qy=(y/hh)|0,th=dither==='bayer'?B8[(qy&7)*8+(qx&7)]:hash(qx+w*4096,qy);
    const t={last:-1,x,y,w,h:hh,x2:Math.min(x+w,W),y2:Math.min(y+hh,H),cx,cy,th,kind:0,on:false,act:null};
    if(allSky)t.kind=0;                                  // taevas
    else if(cy<YBT+1){                                   // mäed: ei muutu, sees/väljas on teada
      const ix=Math.min(W,Math.max(0,cx|0));let v=-1;
      for(let r=2;r>=0;r--){const R=RIDGE[r];if(cy>=R.y[ix]){
        const d=cy-R.y[ix],sl=R.y[Math.min(W,ix+4)]-R.y[Math.max(0,ix-4)];
        v=R.v+(d<2.5?.38:0)+Math.max(-.02,Math.min(.04,-sl*.006))+.03*Math.min(1,d/45);
        break;}}
      if(v<0)t.kind=0;else{t.kind=1;t.on=v>th;}
    }
    else if(cy<YSH+7){                                   // rand ja vahujoon: piir liigub, arvutatakse iga kaader
      t.kind=2;t.vb=.04+.08*((cy-YBT)/(YSH-YBT))**2+.03*(vnoise(cx/9)-.5);
      t.Zr=HC*F/e-Z0;t.X=HC*(cx-W/2)/e;t.jx=HC/e;t.jz=HC*F/(e*e);
      t.haze=e<6?0:e>70?1:((e-6)/64)**2*(3-2*(e-6)/64);
    }
    else{                                                // meri: lainete osa, mis ei muutu, arvutatakse ette
      t.kind=3;
      const Zr=HC*F/e-Z0,X=HC*(cx-W/2)/e,jx=HC/e,jz=HC*F/(e*e);
      t.Zr=Zr;t.X=X;t.jx=jx;t.jz=jz;
      t.haze=e<6?0:e>70?1:((e-6)/64)**2*(3-2*(e-6)/64);
      t.act=[];
      for(let j=0;j<swells.length;j++){const w=swells[j];
        const lod=lodOf(w.L/Math.hypot(w.dx*jx,w.dz*jz));
        if(lod>0)t.act.push(j,w.amp*lod,w.k*(X*w.dx+Zr*w.dz));}
    }
    L.push(t);
  }
  for(let y=0;y<H;y+=NEAR)for(let x=0;x<W;x+=NEAR)split(x,y,NEAR,NEAR);
  staticRows=H;for(const t of L)if(t.kind>=2&&t.y<staticRows)staticRows=t.y;   // read 0..staticRows on ainult taevas ja mäed
  paintKey='';
  return L;
}
const HMEAN=ampSum*MEAN,ph=new Float64Array(swells.length);
let staticRows=0,paintKey='';
// mere puhver: ruut joonistatakse sinna ainult siis, kui tema värv muutus. Iga kaader kopeeritakse see
// pildile ja tilgad joonistatakse peale (nii ei jää tilkade jälgi merele).
const sbuf=new Uint32Array(W*H);
// siinus tabelist (4096 punkti, vahepealsed joonega): kiirem kui Math.sin, vahe on alla miljondiku
const SN=4096,SINT=new Float64Array(SN+1);for(let i=0;i<=SN;i++)SINT[i]=Math.sin(i/SN*TAU);
const fsin=x=>{let f=x/TAU;f-=Math.floor(f);const q=f*SN,n=q|0;return SINT[n]+(SINT[n+1]-SINT[n])*(q-n);};
function paintTile(t,col,sqShape){
  const x=t.x,y=t.y,x2=t.x2,y2=t.y2;
  if(t.w===2&&t.h===2&&x2-x===2&&y2-y===2){const i=y*W+x;sbuf[i]=sbuf[i+1]=sbuf[i+W]=sbuf[i+W+1]=col;return;}
  const offC=sqShape||t.w<3||t.h<3||(t.kind===0&&y+t.h<=SKYTOP)?col:shade(false,t.cx,t.cy);
  if(offC===col){for(let yy=y;yy<y2;yy++)sbuf.fill(col,yy*W+x,yy*W+x2);return;}
  const m=shapeMask(t.w,t.h);let k=0;
  for(let yy=y;yy<y2;yy++){k=(yy-y)*t.w;
    for(let xx=x;xx<x2;xx++,k++)sbuf[yy*W+xx]=m[k]?col:offC;}
}
const masks={sq:[],dot:[],x:[],dia:[]};
function shapeMask(w,h){                                  // kuju mask ühe ruudu jaoks, tehakse korra
  const key=w*64+h,ms=masks[shape];let m=ms[key];if(m)return m;
  m=ms[key]=new Uint8Array(w*h);
  for(let yy=0;yy<h;yy++){const v=(yy+.5)/h*2-1;for(let xx=0;xx<w;xx++)m[yy*w+xx]=inShape((xx+.5)/w*2-1,v)?1:0;}
  return m;
}
function seaFast(t){
  let h=HMEAN;const a=t.act;
  for(let k=0;k<a.length;k+=3){const s=.5+.5*fsin(a[k+2]-ph[a[k]]);h+=a[k+1]*((s*s*1.15-.15)-MEAN);}
  let v=h/ampSum;const Z=t.Zr,jz=t.jz;
  for(let j=0;j<pc.length;j++){
    const u=Z-pc[j],sg=u>0?sf:sb;
    if(u<-4*sg||u>4*sg)continue;
    const pl=Math.min(1,Math.max(0,(sg/jz-2)/8));
    if(pl>0)v+=pl*PULSE_AMP*Math.exp(-(u*u)/(2*sg*sg));
  }
  return Math.min(1,Math.max(0,v*1.05+(trip?vBoost:0)));
}
function drawPersp(now){
  foamK=0;for(const c0 of pc){const u=ZSH-c0;foamK+=Math.exp(-(u*u)/(2*sb*sb));}foamK=Math.min(1,foamK);
  const NEAR=nearSize(),key=NEAR+dither;
  if(key!==tilesKey){tilesKey=key;tiles=buildTiles(NEAR);}
  for(let j=0;j<swells.length;j++)ph[j]=om*swells[j].s*simT;
  const sqShape=shape==='sq';
  // kui kuju, tume värv, taevas või Trip muutub, joonistatakse kõik ruudud uuesti
  const pk=tilesKey+shape+D32+'/'+SKY32+trip;
  if(pk!==paintKey){paintKey=pk;for(const t of tiles)t.last=-1;}
  for(let n=0;n<tiles.length;n++){
    const t=tiles[n];
    let col;const cx=t.cx,cy=t.cy;
    if(t.kind<2&&!trip&&t.last!==-1&&!(t.on&&fk))continue;   // taevas ja mäed ei muutu
    if(t.kind===0)col=skyCol(cx,cy);
    else if(t.kind===1)col=t.on?shade(true,cx,cy*40):(trip?shade(false,cx,cy*40):D32);
    else if(t.kind===2){
      const shoreY=YSH+2*Math.sin(cx/40+simT*.8)-3*foamK;
      if(cy<shoreY)col=shade(t.vb>t.th,cx,cy*40);
      else if(cy<shoreY+5)col=shade(.5+.45*foamK>t.th,cx,ZSH);
      else{let v=sea(t.X,t.Zr,t.jx,t.jz);v=HAZE+(v-HAZE)*t.haze;
        if(dateMode==='kiri'){const dw=dateOnWater(t.X,t.Zr);if(dw>0)v+=(1-v)*dw*.95;}
        col=shade(v>t.th,t.X,t.Zr);}
    }
    else{
      let v=swLock?sea(t.X,t.Zr,t.jx,t.jz):seaFast(t);v=HAZE+(v-HAZE)*t.haze;
      if(dateMode==='kiri'){const dw=dateOnWater(t.X,t.Zr);if(dw>0)v+=(1-v)*dw*.95;}
      col=shade(v>t.th,t.X,t.Zr);
    }
    if(col!==t.last){t.last=col;paintTile(t,col,sqShape);}   // sama värv: ruut on puhvris juba olemas
  }
  buf.set(sbuf);
  hourDrop(now);
  g.putImageData(imgF,0,0);
}
