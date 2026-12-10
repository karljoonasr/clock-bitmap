// Käivitus: aadressi #ekraan… järgi vaate valik ja esimene kaader.

const route=()=>{const h=location.hash.slice(1);if(h==='ekraan'||h==='ekraan2'||h==='ekraan3')document.body.dataset.v=h;else delete document.body.dataset.v;};
route();addEventListener('hashchange',route);
try{const io=new IntersectionObserver(es=>es.forEach(e=>{vis[e.target.id]=e.isIntersecting;}));[c,c2,c3].forEach(el=>io.observe(el));}catch(e){}
setDark();setAcc();setup();ui();requestAnimationFrame(frame);

// Kiiruse mõõtja: lisa aadressile ?fps (nt …/clock-bitmap/?fps#ekraan2). Üleval vasakul näitab
// kaadreid sekundis ja kui kaua üks kaader joonistamiseks aega võtab.
if(new URLSearchParams(location.search).has('fps')){
  const el=document.createElement('div');
  el.style.cssText='position:fixed;left:8px;top:8px;z-index:99;background:#000;color:#0f0;font:16px monospace;padding:6px 10px;pointer-events:none';
  document.body.appendChild(el);let n=0,t0=performance.now();
  (function tick(now){n++;if(now-t0>=1000){el.textContent=`${Math.round(n*1000/(now-t0))} kaadrit/s · joonistus ${drawMs.toFixed(1)} ms · ${innerWidth}×${innerHeight} · dpr ${devicePixelRatio}`;n=0;t0=now;}requestAnimationFrame(tick);})(t0);
}
