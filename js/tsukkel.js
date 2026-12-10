// Animatsioonitsükkel: arvutab igaks kaadriks aja ja joonistab nähtavad ekraanid.

// --- Trip-kuma ja info ---
let lastInfo=0;
function glow(g,c){
  const k=.18+bloom*.5;
  try{
    g.save();g.globalCompositeOperation='lighter';
    g.globalAlpha=Math.min(1,k);g.filter='blur(10px)';g.drawImage(c,0,0);
    if(bloom>.02){g.globalAlpha=Math.min(1,bloom*.6);g.filter='blur(32px) brightness(1.2)';g.drawImage(c,0,0);}
    g.restore();
  }catch(e){g.restore();}
}
const fmt=sec=>{sec=Math.max(0,Math.ceil(sec));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');};
function tinfo(){
  const toMin=(60-tripT%60)/speed,toFive=(300-tripT%300)/speed;
  document.getElementById('tinfo').textContent=`Uus värv ${fmt(toMin)} · Löök ${fmt(toFive)}`;
}

// --- Kaader ---
let drawMs=0,animNow3=null,simT3=0;
const SLOW3=.25;                          // ekraan 3 on aegluubi liugurist veel nii palju aeglasem
let nextAt=0;const vis={c:true,c2:true,c3:true};
function frame(now){
  if(now<nextAt){requestAnimationFrame(frame);return;}
  // ekraanid 2 ja 3 liiguvad aeglaselt: täisekraanil joonistatakse need 30 korda sekundis, mitte 60 (pool tööd)
  {const vv=document.body.dataset.v;if((vv==='ekraan2'||vv==='ekraan3')&&last!==null&&now-last<30){requestAnimationFrame(frame);return;}}
  const t0=performance.now();
  if(last===null)last=now;
  const dtw=Math.min(.1,(now-last)/1000);
  if(!paused)simT+=(now-last)/1000;
  // aegluubis ainult ekraanil 3 (animNow3, simT3); "Lõpp tavakiirusel": tunni lõpp käib tavakiirusel
  if(animNow3===null)animNow3=now;
  const f3=s3state==='impact'&&endFast?1:slowmo*SLOW3;
  animNow3+=(now-last)*f3;if(!paused)simT3+=(now-last)/1000*f3;
  clockMs=simNow(now);tripT=clockMs/1000;
  if(cellAuto){const hp=hourPx(clockMs);if(hp!==cell){cell=hp;setup();ui();}}
  if(shapeAuto){const q=['sq','dot','x','dia'][Math.floor((clockMs%3600000)/900000)];if(q!==shape){shape=q;ui();}}
  last=now;
  om=TAU/period;
  fk=foil?foilK/100:0;
  const frac=(clockMs%1000)/1000;
  pv=(persp?P_V:PULSE_V)/pulseSlow;sf=(persp?P_SF:SIG_FRONT)/pulseSlow;sb=(persp?P_SB:SIG_BACK)/pulseSlow;
  const trav=persp?(ZSH+3*sb)/pv:(MAXD+3*sf+3*sb)/pv;
  pc=[];lead=-3*sb+pv*frac;
  if(pulse)for(let k=0;k<=Math.ceil(trav);k++){const age=frac+k;if(age<trav)pc.push(-3*sb+pv*age);}
  if(trip)tripFrame(now);
  g.imageSmoothingEnabled=false;
  const v=document.body.dataset.v;
  if(v==='ekraan'||!v&&vis.c){persp?drawPersp(now):drawFlat();if(trip)glow(g,c);}
  if(v==='ekraan2'||!v&&vis.c2){drawScreen2();if(trip)glow(g2,c2);}
  if(v==='ekraan3'||!v&&vis.c3){{const sT=simT;simT=simT3;drawScreen3(animNow3,dtw*f3);simT=sT;}if(trip)glow(g3,c3);}
  const cost=performance.now()-t0;
  drawMs=drawMs*.9+cost*.1;
  nextAt=(!v&&cost>20)?now+cost*2:0;   // täisekraanil (#ekraan…) ei jäeta kaadreid vahele
  if(now-lastInfo>250){lastInfo=now;if(trip)tinfo();
    const dd=new Date(clockMs);document.getElementById('simclock').textContent='Kell '+[dd.getHours(),dd.getMinutes(),dd.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':');syncSet(false);}
  requestAnimationFrame(frame);
}
