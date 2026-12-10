// Ühised abifunktsioonid: dither, juhuarvud, värvid, ruudu kuju, ruudustik.

// --- Bayer-maatriks ja räsi ---
const B8=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v=>(v+.5)/64);
const hash=(a,b)=>{let h=(Math.imul(a,374761393)+Math.imul(b,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};

// --- Sujuv üleminek ---
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);

// --- Värvid ---
const LILAC=[188,150,255],GREEN=[140,255,185];
let DR=0,DG=0,DB=0,D32=0xFF000000,SKY32=0xFF000000;
function setDark(){
  DR=parseInt(dark.slice(1,3),16);DG=parseInt(dark.slice(3,5),16);DB=parseInt(dark.slice(5,7),16);
  D32=(0xFF000000|(DB<<16)|(DG<<8)|DR)>>>0;SKY32=sky==='same'?D32:0xFF000000;
}
let ACC32=0xFF47B3FF;
function setAcc(){ACC32=pack(parseInt(dateCol.slice(1,3),16),parseInt(dateCol.slice(3,5),16),parseInt(dateCol.slice(5,7),16));}
const pack=(r,g,b)=>(0xFF000000|((b&255)<<16)|((g&255)<<8)|(r&255))>>>0;
function hsl(h,s,l){
  h=((h%360)+360)%360/60;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h%2-1)),m=l-c/2;
  const [r,g,b]=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];
  return [(r+m)*255,(g+m)*255,(b+m)*255];
}
const mixW=(c,k)=>c.map(v=>v+(255-v)*k);
const hueOf=m=>(m*137.508+290)%360;

// --- Ruudu kuju (ruut, ring, X, romb) ---
const inShape=(u,v)=>shape==='dia'?Math.abs(u)+Math.abs(v)<=1:shape==='dot'?u*u+v*v<=.8:Math.abs(u)<=.86&&Math.abs(v)<=.86&&(Math.abs(u-v)<.45||Math.abs(u+v)<.45);
// Ruutude vahele joonistatakse tume värv: mustriruut on väljaspool kuju tumedat värvi ja kuju sees läbipaistev.
// Muster tehakse ainult siis, kui kuju, ruudu suurus või tume värv muutub (töötab ka läbipaistmatul lõuendil).
let shapeTile=null,shapeKey='';const shapePat=new Map();
function applyShape(ctx){
  if(shape==='sq'||cell<3)return;
  const bg=trip?TD32:D32,key=shape+cell+'/'+bg;
  if(shapeKey!==key){
    shapeKey=key;shapePat.clear();shapeTile=document.createElement('canvas');shapeTile.width=shapeTile.height=cell;
    const tg=shapeTile.getContext('2d'),id=tg.createImageData(cell,cell),d=id.data;
    for(let y=0;y<cell;y++)for(let x=0;x<cell;x++)if(!inShape((x+.5)/cell*2-1,(y+.5)/cell*2-1)){
      const o=(y*cell+x)*4;d[o]=bg&255;d[o+1]=(bg>>>8)&255;d[o+2]=(bg>>>16)&255;d[o+3]=255;}
    tg.putImageData(id,0,0);
  }
  let pat=shapePat.get(ctx);if(!pat){pat=ctx.createPattern(shapeTile,'repeat');shapePat.set(ctx,pat);}
  ctx.fillStyle=pat;ctx.fillRect(0,0,W,H);
}

// --- Ruudustik ---
let cols,rows,img,noise;
const nearSize=()=>{if(cellAuto)return cell;let n=2;while(n<cell*2)n*=2;return n;};
function setup(){
  cols=Math.ceil(W/cell);rows=Math.ceil(H/cell);
  img=og.createImageData(cols,rows);
  noise=new Float32Array(cols*rows);for(let i=0;i<noise.length;i++)noise[i]=Math.random();
  document.getElementById('dims').textContent=(cellAuto?`Kell: ruut ${cell} px · `:'')+(persp?`Vaade merelt randa · ruudud ${nearSize()} px lähedal, peened ranna juures`:`${cols} × ${rows} ruutu (${cell} px)`);
}
