// Seaded, nende salvestamine ja simuleeritud kell. Laetakse esimesena.

// --- Põhikonstandid ---
const W=1024,H=600,TAU=Math.PI*2,R2=Math.SQRT2;

// --- Kasutaja seaded (salvestuvad localStorage'i) ---
// vaikimisi seaded: teie valitud versioon (9.12.2026)
let shapeAuto=true,swLock=false,pulseSlow=1,airLines=true,dateDur=4,dateCol='#ffffff',dm3='impact',shape='sq',cellAuto=false,cell=4,dither='bayer',period=6,paused=false,pulse=true,foil=false,foilK=5,persp=true,dark='#000000',sky='same',trip=false,tripMode='two',speed=1,soft=false,hourDrops=true,dateMode='off',hd3=true,slowmo=.5,fall3=true,endFast=true;
function applySet(s){
  if(!s||typeof s!=='object')return;
  const B=(k,f)=>{if(typeof s[k]==='boolean')f(s[k]);};
  const N=(k,a,b,f)=>{if(typeof s[k]==='number'&&isFinite(s[k])&&s[k]>=a&&s[k]<=b)f(s[k]);};
  const O=(k,l,f)=>{if(l.includes(s[k]))f(s[k]);};
  const C=(k,f)=>{if(typeof s[k]==='string'&&/^#[0-9a-f]{6}$/i.test(s[k]))f(s[k].toLowerCase());};
  N('cell',1,32,v=>cell=Math.round(v));B('cellAuto',v=>cellAuto=v);O('shape',['sq','dot','x','dia'],v=>shape=v);
  O('dm3',['impact','sticks','off'],v=>dm3=v);C('dateCol',v=>dateCol=v);N('dateDur',1,10,v=>dateDur=v);
  B('airLines',v=>airLines=v);N('slowmo',.1,1,v=>slowmo=v);B('fall3',v=>fall3=v);B('endFast',v=>endFast=v);N('pulseSlow',1,5,v=>pulseSlow=v);B('swLock',v=>swLock=v);B('shapeAuto',v=>shapeAuto=v);
  O('dither',['bayer','noise'],v=>dither=v);N('period',3,14,v=>period=v);B('pulse',v=>pulse=v);B('foil',v=>foil=v);
  N('foilK',2,40,v=>foilK=v);B('persp',v=>persp=v);C('dark',v=>dark=v);O('sky',['black','same'],v=>sky=v);
  B('trip',v=>trip=v);O('tripMode',['two','rainbow'],v=>tripMode=v);B('soft',v=>soft=v);B('hourDrops',v=>hourDrops=v);
  O('dateMode',['off','kiri','rongad','pritsmed'],v=>dateMode=v);B('hd3',v=>hd3=v);
}
const settingsNow=()=>({cell,cellAuto,shape,dm3,dateCol,dateDur,airLines,pulseSlow,swLock,shapeAuto,dither,period,pulse,foil,foilK,persp,dark,sky,trip,tripMode,soft,hourDrops,dateMode,hd3,slowmo,fall3,endFast});
try{applySet(JSON.parse(localStorage.getItem('bitmapMeri_v3')||'null'));}catch(e){}
const save=()=>{try{localStorage.setItem('bitmapMeri_v3',JSON.stringify(settingsNow()))}catch(e){}};

// --- Kell: ruudu suurus = tund ---
const hourPx=ms=>{const h=new Date(ms).getHours();return h===0?24:h;};
if(cellAuto)cell=hourPx(Date.now());

// --- Simuleeritud aeg ja jooksev olek ---
let clockBase=Date.now(),wallBase=performance.now();
const simNow=p=>paused?clockBase:clockBase+(p-wallBase)*speed;
let simT=0,last=null,clockMs=Date.now(),om=0,pc=[],sf=0,sb=0,lead=0,pv=1,fk=0;
