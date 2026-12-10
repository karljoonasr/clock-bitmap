// Juhtpaneeli nupud ja liugurid.

// --- Elemendid ---
const shAutoBtn=document.getElementById('shauto'),lockBtn=document.getElementById('swlock'),psIn=document.getElementById('pslow'),psOut=document.getElementById('psout');
const shBtns=document.querySelectorAll('[data-shape]'),dmBtns=document.querySelectorAll('[data-dm]'),dcolIn=document.getElementById('dcol'),dspdIn=document.getElementById('dspd'),dsOut=document.getElementById('dsout'),airBtn=document.getElementById('airl');
const cellBtns=document.querySelectorAll('[data-cell]'),dBtns=document.querySelectorAll('[data-dither]');
const puBtn=document.getElementById('pulse'),foBtn=document.getElementById('foil'),fkIn=document.getElementById('fk'),fout=document.getElementById('fout');
const peBtn=document.getElementById('persp');
const spBtns=document.querySelectorAll('[data-sp]'),softBtn=document.getElementById('soft'),hdBtn=document.getElementById('hdrops');
const tripBtn=document.getElementById('trip'),tmBtns=document.querySelectorAll('[data-tm]'),boomBtn=document.getElementById('boom');
const swBtns=document.querySelectorAll('[data-col]'),pick=document.getElementById('colpick'),skyBtns=document.querySelectorAll('[data-sky]');
const spd=document.getElementById('spd'),sout=document.getElementById('sout'),pBtn=document.getElementById('pause');

// --- Nuppude oleku uuendamine ---
const ui=()=>{
  cellBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cell==='auto'?cellAuto:!cellAuto&&+b.dataset.cell===cell)));
  dBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dither===dither)));
  shBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shape===shape)));
  spd.value=period;sout.textContent=period+' s';
  puBtn.setAttribute('aria-pressed',String(pulse));
  peBtn.setAttribute('aria-pressed',String(persp));
  swBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.col===dark)));pick.value=dark;
  skyBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sky===sky)));
  tripBtn.setAttribute('aria-pressed',String(trip));
  spBtns.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sp===speed)));
  softBtn.setAttribute('aria-pressed',String(soft));
  document.getElementById('hd3').setAttribute('aria-pressed',String(hd3));
  document.getElementById('fall3').setAttribute('aria-pressed',String(fall3));
  document.getElementById('endFast').setAttribute('aria-pressed',String(endFast));
  {const si=document.getElementById('slo');si.value=slowmo;document.getElementById('slout').textContent=slowmo===1?'väljas':slowmo+'×';}
  dmBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dm===dm3)));dcolIn.value=dateCol;dcolIn.disabled=dm3==='off';
  airBtn.setAttribute('aria-pressed',String(airLines));
  lockBtn.setAttribute('aria-pressed',String(swLock));shAutoBtn.setAttribute('aria-pressed',String(shapeAuto));
  psIn.value=pulseSlow;psOut.textContent=pulseSlow+'×';psIn.disabled=!pulse;
  dspdIn.value=dateDur;dsOut.textContent=dateDur+' s';dspdIn.disabled=dm3!=='sticks';
  hdBtn.setAttribute('aria-pressed',String(hourDrops));hdBtn.disabled=!persp;
  document.querySelectorAll('[data-date]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.date===dateMode));b.disabled=!persp;});
  document.getElementById('splashnow').disabled=!persp;
  tmBtns.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.tm===tripMode));b.disabled=!trip;});
  boomBtn.disabled=!trip;
  if(!trip)document.getElementById('tinfo').textContent='';
  foBtn.setAttribute('aria-pressed',String(foil));fkIn.value=foilK;fout.textContent=foilK+'%';fkIn.disabled=!foil;
  pBtn.setAttribute('aria-pressed',String(paused));pBtn.textContent=paused?'Jätka':'Paus';
};

// --- Seadete nupud ---
cellBtns.forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.cell==='auto'){cellAuto=true;cell=hourPx(clockMs);}else{cellAuto=false;cell=+b.dataset.cell;}
  setup();ui();save();
}));
dBtns.forEach(b=>b.addEventListener('click',()=>{dither=b.dataset.dither;ui();save();}));
shBtns.forEach(b=>b.addEventListener('click',()=>{shape=b.dataset.shape;shapeAuto=false;ui();save();}));
shAutoBtn.addEventListener('click',()=>{shapeAuto=!shapeAuto;ui();save();});
dmBtns.forEach(b=>b.addEventListener('click',()=>{dm3=b.dataset.dm;ui();save();}));
dcolIn.addEventListener('input',()=>{dateCol=dcolIn.value.toLowerCase();setAcc();save();});
dspdIn.addEventListener('input',()=>{dateDur=+dspdIn.value;ui();save();});
airBtn.addEventListener('click',()=>{airLines=!airLines;ui();save();});
psIn.addEventListener('input',()=>{pulseSlow=+psIn.value;ui();save();});
lockBtn.addEventListener('click',()=>{swLock=!swLock;ui();save();});
spd.addEventListener('input',()=>{
  const np=+spd.value;simT=simT*np/period;period=np;ui();save();
});
pBtn.addEventListener('click',()=>{const p=performance.now();if(!paused){clockBase=simNow(p);paused=true;}else{wallBase=p;paused=false;}ui();});
puBtn.addEventListener('click',()=>{pulse=!pulse;ui();save();});
peBtn.addEventListener('click',()=>{persp=!persp;setup();ui();save();});
swBtns.forEach(b=>b.addEventListener('click',()=>{dark=b.dataset.col;setDark();ui();save();}));
pick.addEventListener('input',()=>{dark=pick.value.toLowerCase();setDark();ui();save();});
skyBtns.forEach(b=>b.addEventListener('click',()=>{sky=b.dataset.sky;setDark();ui();save();}));
tripBtn.addEventListener('click',()=>{trip=!trip;lastFive=null;ui();save();});
spBtns.forEach(b=>b.addEventListener('click',()=>{
  const p=performance.now();clockBase=simNow(p);wallBase=p;speed=+b.dataset.sp;
  lastQ=null;ui();
}));
softBtn.addEventListener('click',()=>{soft=!soft;ui();save();});
const hd3Btn=document.getElementById('hd3');
hd3Btn.addEventListener('click',()=>{hd3=!hd3;ui();save();});
document.getElementById('fall3').addEventListener('click',()=>{fall3=!fall3;ui();save();});
document.getElementById('endFast').addEventListener('click',()=>{endFast=!endFast;ui();save();});
document.getElementById('slo').addEventListener('input',e=>{slowmo=+e.target.value;ui();save();});
hdBtn.addEventListener('click',()=>{hourDrops=!hourDrops;ui();save();});
const dateBtns=document.querySelectorAll('[data-date]');
dateBtns.forEach(b=>b.addEventListener('click',()=>{dateMode=b.dataset.date;ui();save();}));
document.getElementById('splashnow').addEventListener('click',()=>triggerHourSplash(performance.now(),Math.floor(clockMs/3600000)));

// --- Aja juhtimine ---
document.getElementById('realtime').addEventListener('click',()=>{
  clockBase=Date.now();wallBase=performance.now();speed=1;lastQ=null;ui();
});
document.getElementById('toQ').addEventListener('click',()=>{
  const nq=(Math.floor(clockMs/900000)+1)*900000;
  clockBase=nq-3000*Math.max(1,speed);wallBase=performance.now();clockMs=clockBase;
  syncSet(true);
});
const setBtn=document.getElementById('setT'),tset=document.getElementById('tset'),tpick=document.getElementById('tpick'),hourSl=document.getElementById('hsl'),hout=document.getElementById('hout');
let setOn=false,dateOn=false;
const setDBtn=document.getElementById('setD'),dpick=document.getElementById('dpick');
const p2=n=>String(n).padStart(2,'0');
function syncSet(force){
  const d=new Date(clockMs);
  if(dateOn&&(force||document.activeElement!==dpick))dpick.value=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
  if(!setOn)return;
  if(force||document.activeElement!==tpick)tpick.value=p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds());
  if(force||document.activeElement!==hourSl)hourSl.value=d.getHours();
  hout.textContent=p2(d.getHours());
}
function setClock(h,m,s){
  const d=new Date(clockMs);d.setHours(h,m,s,0);
  clockBase=d.getTime();wallBase=performance.now();clockMs=clockBase;
  lastQ=null;s1hour=null;lastFive=null;
}
setBtn.addEventListener('click',()=>{
  setOn=!setOn;tset.hidden=!setOn;setBtn.setAttribute('aria-pressed',String(setOn));
  if(!setOn){clockBase=Date.now();wallBase=performance.now();lastQ=null;s1hour=null;ui();}
  syncSet(true);
});
document.getElementById('toHour').addEventListener('click',()=>{
  const nh=(Math.floor(clockMs/3600000)+1)*3600000;
  clockBase=nh-(APP+2)*1000*Math.max(1,speed);wallBase=performance.now();clockMs=clockBase;
  lastQ=null;
  syncSet(true);
});
setDBtn.addEventListener('click',()=>{
  dateOn=!dateOn;dpick.hidden=!dateOn;setDBtn.setAttribute('aria-pressed',String(dateOn));
  if(!dateOn){clockBase=Date.now();wallBase=performance.now();lastQ=null;s1hour=null;ui();}
  syncSet(true);
});
dpick.addEventListener('input',()=>{
  const [y,m,dd]=dpick.value.split('-').map(Number);if(!y||!m||!dd)return;
  const d=new Date(clockMs);d.setFullYear(y,m-1,dd);
  clockBase=d.getTime();wallBase=performance.now();clockMs=clockBase;
  lastQ=null;s1hour=null;lastFive=null;
});
tpick.addEventListener('input',()=>{
  const [h,m,s]=tpick.value.split(':').map(Number);
  if(!isNaN(h)&&!isNaN(m))setClock(h,m,s||0);
});
hourSl.addEventListener('input',()=>{const d=new Date(clockMs);setClock(+hourSl.value,d.getMinutes(),d.getSeconds());syncSet(false);});

// --- Trip ja foolium ---
tmBtns.forEach(b=>b.addEventListener('click',()=>{tripMode=b.dataset.tm;ui();save();}));
boomBtn.addEventListener('click',()=>{bloomStart=performance.now();});
foBtn.addEventListener('click',()=>{foil=!foil;ui();save();});
fkIn.addEventListener('input',()=>{foilK=+fkIn.value;ui();save();});
