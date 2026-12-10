// Ekraan 3 · tunnid: tilk kukub terve tunni, veerandtunniti tuul, lõpus põrge.

// --- Kukkumine ---
const c3=document.getElementById('c3'),g3=c3.getContext('2d',{alpha:false});   // läbipaistmatu lõuend on kiirem
const off3=document.createElement('canvas'),og3=off3.getContext('2d');
let img3=null,vb3=null,mk3=null,i3c=0,i3r=0;
const LOOP=30,TIMP=26,Y0=330,RD=56,YC=Y0+RD,FALL=900,SLOW=110;
const fallV=t=>t<23.2?FALL:t<25.6?FALL+(SLOW-FALL)*(u=>u*u*(3-2*u))((t-23.2)/2.4):t<TIMP?SLOW:0;
const CUM=new Float32Array(LOOP*1000+1);                 // distance fallen, px, per ms
for(let i=1;i<CUM.length;i++)CUM[i]=CUM[i-1]+fallV(i/1000)/1000;
const fallen=t=>CUM[Math.min(CUM.length-1,Math.max(0,Math.round(t*1000)))];
const rnd=(a=>()=>(a=(a*1664525+1013904223)>>>0)/4294967296)(7);
const streaks=Array.from({length:140},()=>({x:rnd()*W,len:50+rnd()*240,f:.55+rnd()*.9,b:.45+rnd()*.55,y0:rnd()*(H+300)}));
// ---- SCREEN 3 "Tunni tilgad": as many extra drops as the hour (0:xx = 24) fall with the big one,
// at other distances and heights. Far ones are small and dim. In the slow last seconds they all sink
// to the water line and touch it together with the big drop, each with its own small splash.
let set3=null;
function dropSet3(hid){
  if(set3&&set3.hid===hid)return set3;
  // the drops show the day of the month; the big drop counts as one (the 9th = big one + 8)
  const n=new Date(hid*3600000+1000).getDate()-1,list=[];
  for(let i=0;i<n;i++){
    const r=k=>hash(hid*173+i,300+k);
    const near=r(1),R=14+16*near**1.4;                      // radius: far 14 px .. near 30 px (the big one is 56); more far ones
    let x=W*(.04+.92*((i+.5)/n+(r(2)-.5)*.7/n));
    if(Math.abs(x-W/2)<RD+R+24)x=W/2+Math.sign(x-W/2||1)*(RD+R+24);   // keep clear of the big drop
    list.push({x,R,near,y:40+(YC-R*1.05-40-40)*r(3),kk:1+Math.floor(r(4)*3),ph:r(5)*TAU,
      w1:3.6+r(6)*1.6,w2:6+r(7)*2,sw:r(8)*TAU});
  }
  list.sort((a,b)=>a.near-b.near);                          // far ones first
  return set3={hid,list};
}
let impDay=1,impMon=1,impX=W/2;                          // date numbers for "Kuupäev (ekraan 3)"; impX: where the drop hits
function surfDisp(x,tau){                                 // water surface height change at x (px, + = down)
  const ax=Math.abs(x-impX);
  let d=dm3==='impact'?0:2.5*Math.sin(x/37+simT*2.1)+1.5*Math.sin(x/19-simT*3.3);   // small calm waves (none when rows are counted)
  if(tau>=0){
    // a shallow, soft dip that opens and closes again
    if(tau<1.6)d+=34*Math.sin(Math.PI*ease(tau/1.6))*Math.exp(-(ax*ax)/(2*(46+26*tau)**2));
    if(dm3==='impact'){
      // "Kuupäev põrkes": as many bumps as the month, shared between both sides by the room there,
      // so they always fit on screen. They glide out, then stay.
      const nL=Math.round(impDay*impX/W),right=x>=impX,n=right?impDay-nL:nL;
      const room=(right?W-impX:impX)-16,lam=Math.min(70,room/(n+.5));
      const A=Math.max(18,cell*2.2),sg=lam*.2,go=ease(tau/1.6);
      for(let k=0;k<n;k++){
        const xk=lam*(k+.75)*(.3+.7*go),u=ax-xk;
        if(Math.abs(u)<4*sg)d-=A*Math.exp(-(u*u)/(2*sg*sg))*(1+.08*Math.sin(simT*3+k));
      }
      return d;
    }
    // two or three wide, low rings gliding outward
    const fr=120*tau;
    if(ax<fr+30)d+=9*Math.exp(-tau/1.6)*ease(tau/.4)*Math.sin(TAU*(ax-fr)/70)*Math.exp(-Math.max(0,fr-ax)/120);
    if(hd3&&set3hit)for(const e of set3hit.list){          // small dips and rings of the hour drops
      const k=e.R/RD,bx=Math.abs(x-e.x);
      if(tau<1.4)d+=30*k*Math.sin(Math.PI*ease(tau/1.4))*Math.exp(-(bx*bx)/(2*(30*k+14+20*tau*k)**2));
      const f2=110*k*tau+4;
      if(bx<f2+20)d+=8*k*Math.exp(-tau/1.5)*ease(tau/.4)*Math.sin(TAU*(bx-f2)/(50*k+16))*Math.exp(-Math.max(0,f2-bx)/(90*k+20));
    }
  }
  return d;
}
// write a value into a square; with soft edges the edge squares get only their covered share
const put3=(i,v,cov)=>{if(cov>0)mk3[i]=0;if(cov>=1)vb3[i]=v;else if(cov>0)vb3[i]+= (v-vb3[i])*cov;};
const cover=dpx=>soft?Math.min(1,Math.max(0,.5-dpx/cell)):(dpx<=0?1:0);   // dpx: px outside the shape
function disk(cx,cy,r,v,cols,rows){                       // filled circle into the value buffer
  const x0=Math.max(0,Math.floor((cx-r)/cell)-1),x1=Math.min(cols-1,Math.floor((cx+r)/cell)+1);
  const y0=Math.max(0,Math.floor((cy-r)/cell)-1),y1=Math.min(rows-1,Math.floor((cy+r)/cell)+1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const dx=(x+.5)*cell-cx,dy=(y+.5)*cell-cy,c=cover(Math.hypot(dx,dy)-r);
    if(c>0){const i=y*cols+x;vb3[i]=Math.max(vb3[i],v*c);}
  }
}
function wall(xb,yb,xt,yt,w,v,cols,rows){                 // thin line from base to top, tapering
  const steps=Math.ceil(Math.hypot(xt-xb,yt-yb)/(cell*.5))+1;
  for(let k=0;k<=steps;k++){const q=k/steps;disk(xb+(xt-xb)*q,yb+(yt-yb)*q,w*(1-.6*q),v,cols,rows);}
}
// one drop on screen 3: wobble, lean in the wind, light from the top-left; lum dims far drops
function paintDrop(cx,cy,RR,sq,f1,f2,lum,wdl,cols,rows){
  const wb=1+1.4*wdl,a2=.11*wb*Math.sin(TAU*f1*simT),a3=.05*wb*Math.sin(TAU*f2*simT+1);
  const R=RR*1.45;
  for(let y=Math.max(0,Math.floor((cy-R*1.1*sq-4)/cell)-1);y<=Math.min(rows-1,Math.floor((cy+R*1.1)/cell)+1);y++)
    for(let x=Math.max(0,Math.floor((cx-R)/cell)-1);x<=Math.min(cols-1,Math.floor((cx+R)/cell)+1);x++){
      const dy=((y+.5)*cell-cy)/(1.05*sq),dx=((x+.5)*cell-cx+gustDir*wdl*.22*dy)/(1+.16*wdl);
      const r=Math.hypot(dx,dy),th=Math.atan2(dy,dx);
      const Rb=RR*(1+a2*Math.cos(2*th)+a3*Math.cos(3*th+.5));
      const i0=y*cols+x;
      if(r>Rb&&r-Rb<cell*1.3){vb3[i0]*=Math.min(1,(r-Rb)/(cell*1.3))**2;}   // a thin dark gap keeps streaks off the drop's outline
      const c=cover(r-Rb);if(c<=0)continue;
      const dd=Math.min(1,r/Rb),nx=dx/Rb,ny=dy/Rb;
      let v=.34+.5*dd**4;
      v+=.85*Math.exp(-((nx+.38)**2+(ny+.42)**2)/.025);           // highlight
      v+=.5*Math.exp(-((nx-.12)**2+(ny-.6)**2)/.04);              // light through the drop
      if(dd>.86)v=Math.max(v,.85);
      put3(y*cols+x,Math.min(1,v)*lum,c);
    }
}
// state of screen 3: the fall lasts the whole hour; the last 2.8 s (approach) and the splash play
// in real seconds at any speed, so the hit always lands on the hour change
let s3d0=null,s3hit=null,s3state='fall',s3start=0,s3hour=null,s3fadeIn=-1e9,streakDist=0,windShift=0,set3hit=null;
let gustStart=-1e9,gustDir=1,gustCount=0,lastQ=null;
const APP=TIMP-23.2,GUST=2.6;
const windLines=Array.from({length:34},()=>({y:rnd()*H,len:80+rnd()*260,sp:.7+rnd()*.7,b:.35+rnd()*.6,off:rnd()*1400}));
function drawScreen3(now,dtw){
  const cols=Math.ceil(W/cell),rows=Math.ceil(H/cell);
  if(!img3||i3c!==cols||i3r!==rows){i3c=cols;i3r=rows;img3=og3.createImageData(cols,rows);off3.width=cols;off3.height=rows;vb3=new Float32Array(cols*rows);mk3=new Uint8Array(cols*rows);}
  const tH=(clockMs%3600000)/1000,hourId=Math.floor(clockMs/3600000);
  if(s3state==='fall'&&3600-tH<=APP*Math.max(1,speed)&&s3hour!==hourId){s3state='impact';s3start=performance.now();s3hit=null;s3hour=hourId;set3hit=dropSet3(hourId);}
  let t=10;                                            // any time before the slow-down: full fall
  const FADE=dm3==='impact'?7:3.2;                     // with the date shown, the water stays longer to count
  // the BUMPS count the month (impDay holds the month); the DROPLETS and the water rows count the day (impMon)
  const dn3=new Date(clockMs);impDay=dn3.getMonth()+1;impMon=dn3.getDate();
  impX=W/2;                                            // the drop always hits the middle
  if(s3state==='impact'){
    // the water rushes up from below in real seconds (fast); from the hit on, the splash plays in slow motion
    const ta=23.2+(performance.now()-s3start)/1000;
    if(ta<TIMP)t=ta;else{if(s3hit===null)s3hit=now;t=TIMP+(now-s3hit)/1000;}
    if(t>=TIMP+FADE+.8){s3state='fall';s3fadeIn=now;t=10;}
  }
  // when the water starts to come up, no new air lines come in: the last ones fly up and out of the screen
  const tau=t-TIMP,appr=s3state==='impact'&&tau<0,spd=appr?FALL*.6:fallV(t);
  const pr=performance.now(),rdt=Math.min(.1,(pr-(drawScreen3.lr||pr))/1000);drawScreen3.lr=pr;
  if(appr&&s3d0===null)s3d0=streakDist;if(!appr)s3d0=null;
  if(!paused)streakDist+=spd*(appr?rdt:dtw);
  const dist=streakDist;
  // wind: one gust every quarter hour (not on the hour itself), the side changes every time
  const q=Math.floor(tH/900);
  if(lastQ===null)lastQ=q;
  if(q!==lastQ){lastQ=q;if(q!==0&&s3state==='fall'){gustStart=now;gustDir=(gustCount++%2)?-1:1;}}
  const gs=(now-gustStart)/1000;
  const wv=gs>=0&&gs<GUST?Math.sin(Math.PI*gs/GUST)**2:0;               // wind strength 0..1
  const wd=gs>=.3&&gs<GUST+.5?Math.sin(Math.PI*(gs-.3)/(GUST+.2))**2:0;  // the drop answers a bit late
  if(!paused)windShift+=gustDir*wv*520*dtw;
  const DCX=W/2+gustDir*75*wd;
  vb3.fill(0);mk3.fill(0);                                  // dark air; mk3 marks the date squares (date colour)
  // streaks rushing up; they fade when the fall slows down.
  // Soft edges: a line between two columns lights both, each by its share; line ends are partial.
  const k=appr?1:Math.pow(spd/FALL,.7);
  if(airLines&&k>.01)for(const st of streaks){
    const span=H+st.len;let top=(((st.y0-(appr?s3d0:dist)*st.f)%span)+span)%span-st.len;
    if(appr)top-=(dist-s3d0)*st.f;                    // no wrap-around: the line leaves at the top
    const bot=top+st.len;if(bot<0)continue;
    const sx=((st.x+windShift*st.f)%W+W)%W,slope=-gustDir*wv*.9;   // lines lean while the wind blows
    for(let y=Math.max(0,Math.floor(top/cell));y<=Math.min(rows-1,Math.floor(bot/cell));y++){
      const yy=(y+.5)*cell,xp=(((sx+slope*(yy-bot))%W)+W)%W;
      const u=(yy-top)/st.len,val=st.b*k*(.5+.5*Math.max(0,1-u));   // bright head on top, solid tail
      if(!soft){const i=y*cols+Math.floor(xp/cell);vb3[i]=Math.max(vb3[i],val);continue;}
      const cy0=Math.max(top,y*cell),cy1=Math.min(bot,(y+1)*cell),cv=Math.max(0,cy1-cy0)/cell;
      const fx=xp/cell-.5,c0=Math.floor(fx),f=fx-c0;
      for(const [c,wgt] of [[c0,1-f],[c0+1,f]]){
        if(c<0||c>=cols)continue;const i=y*cols+c;vb3[i]=Math.max(vb3[i],val*wgt*cv);
      }
    }
  }
  // "Kuupäeva pulgad": as many upright sticks as the month rush up every second, each one exactly
  // as many squares long as the day of the month; each stick takes `dateDur` seconds to cross
  if(dm3==='sticks'&&k>.01){
    const dn=new Date(clockMs),day=dn.getDate(),mon=dn.getMonth()+1,sec=Math.floor(clockMs/1000),fr=(clockMs%1000)/1000;
    for(let a=0;a<=dateDur;a++)for(let j=0;j<mon;j++){
      const s0=sec-a;
      const cx=Math.floor((.04+.92*(j+.15+.7*hash(s0,j*7+1))/mon)*cols);   // each stick in its own slot
      const lag=.25*hash(s0,j*7+2),u=(fr+a-lag)/dateDur;          // the sticks of a set start a little apart
      if(u<0||u>1)continue;
      const r0=Math.round((H-(H+day*cell)*u)/cell);               // snapped to whole squares
      for(let r=r0;r<r0+day;r++)if(r>=0&&r<rows){vb3[r*cols+cx]=k;mk3[r*cols+cx]=1;}
    }
  }
  // fast horizontal wind lines during a gust
  if(wv>.01)for(const wl of windLines){
    const span=W+wl.len,head=((wl.off+gs*1500*wl.sp)%span)-wl.len;
    const x0=gustDir>0?head:W-head-wl.len,x1=x0+wl.len;
    const fy=wl.y/cell-.5,r0=Math.floor(fy),f=soft?fy-r0:0;
    for(let x=Math.max(0,Math.floor(x0/cell));x<=Math.min(cols-1,Math.floor(x1/cell));x++){
      const u=((x+.5)*cell-x0)/wl.len,tail=gustDir>0?u:1-u;
      const cv=soft?Math.max(0,Math.min(x1,(x+1)*cell)-Math.max(x0,x*cell))/cell:1;
      const val=wl.b*wv*(.35+.65*Math.max(0,Math.min(1,tail)))*cv;
      for(const [r,wgt] of [[r0,1-f],[r0+1,f]]){
        if(r<0||r>=rows||wgt<=0)continue;const i=r*cols+x;vb3[i]=Math.max(vb3[i],val*wgt);
      }
    }
  }
  // water: comes up from below just before the hit. The same thin-edged water in every mode;
  // with "Põrkes" only its bright edge takes the date colour, so the bumps (the month) stand out.
  const YW=YC,off=0;
  // the water comes up from below only at the end of the hour, also when the drops fall through the hour
  const ys=t<TIMP?YW+(fallen(TIMP)-fallen(t)):YW;          // depends only on the fall phase, not on the streaks
  if(ys<H+40)for(let x=0;x<cols;x++){
    const px=(x+.5)*cell,top=ys+surfDisp(px,tau);
    for(let y=Math.max(0,Math.floor(top/cell)-1);y<rows;y++){
      const dep=(y+.5)*cell-top,c=cover(-dep);              // share of this square under the surface
      if(c<=0)continue;
      put3(y*cols+x,dep<cell*1.2?.9:.04+.32*Math.exp(-dep/38)+.03*Math.sin(px/23+dep/9-simT*2),c);
      if(dm3==='impact'&&tau>=0&&dep<cell*1.2)mk3[y*cols+x]=1;     // the date-coloured water edge
    }
  }
  // the hour drops (behind and around the big one)
  if(hd3){
    const set=s3state==='impact'?set3hit:dropSet3(hourId),p=tH/3600;
    if(set)for(const e of set.list){
      const k=e.R/RD,sqe=tau<0?1:Math.max(0,1-ease(tau/.35));
      if(sqe<=.02)continue;
      // tiny, slow lead or lag (zero at both ends of the hour), a soft bob, then the glide to the water
      let base=e.y;
      if(fall3){const st=-e.R+(e.y-40)*.4,yc0=YC+off-e.R*1.05;base=st+(yc0-st)*p;}   // from the top at :00 down to the water at :60
      let yy=base+10*Math.sin(Math.PI*p)*Math.sin(TAU*e.kk*p+e.ph)+2*Math.sin(simT*1.2+e.sw);
      const yc=YC+off-e.R*1.05;
      if(s3state==='impact')yy=yy+(yc-yy)*ease((t-23.2)/APP);
      if(tau>=0)yy=YC+off-e.R*sqe*1.05;
      const xx=e.x+gustDir*75*wd*(.4+.6*e.near)+3*k*Math.sin(simT*.8+e.sw);
      paintDrop(xx,yy,e.R,sqe,e.w1,e.w2,.8+.2*e.near,wd*(.4+.6*e.near),cols,rows);
    }
  }
  // the drop: wobbles fast, lit from the top-left; at the hit it sinks softly into the water
  const sq=tau<0?1:Math.max(0,1-ease(tau/.35));
  let dY=YC+off-RD*sq*1.05;
  if(fall3&&tau<0){                                   // the big drop falls from the top edge to the water through the hour
    const bot=YC+off-RD*1.05,top=-RD*.6;let y=top+(bot-top)*Math.min(1,tH/3600);
    if(s3state==='impact')y+=(bot-y)*ease((t-23.2)/APP);dY=y;}
  if(sq>.02)paintDrop(DCX,dY,RD,sq,4.3,7.1,1,wd,cols,rows);
  // the splash, slow and simple: one low thin crown that rises and settles
  if(tau>.05&&tau<1.4){
    const u=(tau-.05)/1.35,rc=40+90*ease(Math.min(1,u*1.6)),hc=52*Math.sin(Math.PI*ease(u));
    for(const sd of [-1,1])wall(impX+sd*rc,YC+off+3,impX+sd*(rc+.35*hc),YC+off-hc,Math.max(cell*.6,6*(1-u)),.9,cols,rows);
    if(hd3&&set3hit)for(const e of set3hit.list){
      const k=e.R/RD,rc2=(40+90*ease(Math.min(1,u*1.6)))*k+4,hc2=52*k*Math.sin(Math.PI*ease(u));
      if(hc2>cell*.5)for(const sd of [-1,1])wall(e.x+sd*rc2,YC+off+3,e.x+sd*(rc2+.35*hc2),YC+off-hc2,Math.max(cell*.5,4*k*(1-u)),.6+.3*e.near,cols,rows);
    }
  }
  // the day again, to count: as many droplets fly up from the hit as the day of the month;
  // the fan leans toward the middle of the screen so none fly off the edge
  if(dm3==='impact'&&tau>.05){
    const tt=tau-.05,gr=520,lean=(W/2-impX)*.45;
    for(let j=0;j<impMon;j++){
      const vx=(j-(impMon-1)/2)*Math.min(48,560/impMon)+lean,vy=-430-30*Math.sin(j*2.3);
      const px=impX+vx*tt,py=YW-6+vy*tt+.5*gr*tt*tt;
      if(py>YW||px<0||px>=W||py<0)continue;
      if(cell>=6){const i=Math.floor(py/cell)*cols+Math.floor(px/cell);vb3[i]=1;mk3[i]=1;}
      else disk(px,py,5,1,cols,rows);
    }
  }
  // fade in at the start, fade out after the splash
  const fa=s3state==='fall'?ease((now-s3fadeIn)/600):tau>FADE?1-ease((tau-FADE)/.8):1;
  const d=img3.data;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const i=y*cols+x;
    let v=vb3[i]*fa+(trip?vBoost:0);
    const th=dither==='bayer'?B8[(y&7)*8+(x&7)]:noise[i%noise.length];
    const col=mk3[i]&&v>th?ACC32:shade(v>th,(x+.5)*cell,(y+.5)*cell+dist*.2);
    const o=i*4;d[o]=col&255;d[o+1]=(col>>>8)&255;d[o+2]=(col>>>16)&255;d[o+3]=255;
  }
  og3.putImageData(img3,0,0);                // abilõuendi suurus seatakse ainult siis, kui ruudu suurus muutub
  g3.imageSmoothingEnabled=false;
  g3.drawImage(off3,0,0,cols*cell,rows*cell);
  applyShape(g3);
}
