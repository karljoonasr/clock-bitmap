// Käivitus: aadressi #ekraan… järgi vaate valik ja esimene kaader.

const route=()=>{const h=location.hash.slice(1);if(h==='ekraan'||h==='ekraan2'||h==='ekraan3')document.body.dataset.v=h;else delete document.body.dataset.v;};
route();addEventListener('hashchange',route);
try{const io=new IntersectionObserver(es=>es.forEach(e=>{vis[e.target.id]=e.isIntersecting;}));[c,c2,c3].forEach(el=>io.observe(el));}catch(e){}
setDark();setAcc();setup();ui();requestAnimationFrame(frame);
