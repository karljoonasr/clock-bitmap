// Värvimine: tavaline foolium ja Trip-režiim.

// --- Trip-režiimi olek ---
let tripT=0,TH=0,bloom=0,bloomStart=-1e9,lastFive=null,TL32=0,TD32=0,TS32=0,vBoost=0;
function tripFrame(now){
  const m=Math.floor(tripT/60),u=tripT/60-m;
  const f=u<.75?0:(t=>t*t*(3-2*t))((u-.75)/.25);
  let a=hueOf(m),b=hueOf(m+1),dh=((b-a+540)%360)-180;
  TH=a+dh*f+10*Math.sin(tripT/7);
  const five=Math.floor(tripT/300);
  if(lastFive===null)lastFive=five;
  if(five!==lastFive){lastFive=five;bloomStart=now;}
  const age=(now-bloomStart)/1000;
  bloom=age<0?0:age<.1?age/.1:age<3.5?Math.exp(-(age-.1)/.6)*(1+.3*Math.sin(age*31)*Math.exp(-age*2)):0;
  vBoost=bloom*.35;
  TL32=pack(...mixW(hsl(TH,1,.62),bloom*.45));
  TD32=pack(...mixW(hsl(TH+165,.85,.16),bloom*.35));
  TS32=pack(...mixW(hsl(TH+205,.8,.09),bloom*.4));
}

// --- Ruudu värv ---
function shade(on,X,Z){
  if(trip){
    if(tripMode==='two')return on?TL32:TD32;
    const hue=TH+150*(.5+.5*Math.sin(TAU*Z/650-simT*.6))+45*Math.sin(X/280+simT*.35);
    return on?pack(...mixW(hsl(hue,1,.62),bloom*.45)):pack(...mixW(hsl(hue+180,.9,.17),bloom*.35));
  }
  if(!on)return D32;
  if(!fk)return 0xFFFFFFFF;
  const m=.5+.5*Math.cos(TAU*((Z-lead)/pv+.12*Math.sin(X/260+simT*.15)));
  return pack(255+fk*((LILAC[0]*m+GREEN[0]*(1-m))-255),255+fk*((LILAC[1]*m+GREEN[1]*(1-m))-255),255+fk*((LILAC[2]*m+GREEN[2]*(1-m))-255));
}
function skyCol(x,y){
  if(!trip)return SKY32;
  if(tripMode==='two')return TS32;
  return pack(...mixW(hsl(TH+200+x/W*140+30*Math.sin(simT*.2),.85,.06+.1*y/HOR),bloom*.4));
}
