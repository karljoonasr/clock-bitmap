// Salvestatud versioonide menüü (hoitakse selle brauseri localStorage'is).

const burger=document.getElementById('burger'),menu=document.getElementById('menu'),plist=document.getElementById('plist');
const mnote=document.getElementById('mnote'),merr=document.getElementById('merr'),pname=document.getElementById('pname');
let presets=[],pdb=null,localOnly=false,activeId=null,renaming=null,confirmDel=null;
const LKEY='bitmapMeriVersions';
const readLocal=()=>{try{const a=JSON.parse(localStorage.getItem(LKEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
const writeLocal=a=>{try{localStorage.setItem(LKEY,JSON.stringify(a));}catch(e){}};
function openMenu(o){menu.hidden=!o;burger.setAttribute('aria-expanded',String(o));if(o)pname.focus();}
burger.addEventListener('click',()=>openMenu(menu.hidden));
document.getElementById('mclose').addEventListener('click',()=>{openMenu(false);burger.focus();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){openMenu(false);burger.focus();}});
function applyPreset(p){
  applySet(p.s);
  if(typeof p.s.speed==='number'&&[1,10,60,120].includes(p.s.speed)){const t=performance.now();clockBase=simNow(t);wallBase=t;speed=p.s.speed;lastQ=null;}
  if(cellAuto)cell=hourPx(clockMs);
  activeId=p.id;setDark();setAcc();setup();ui();save();renderList();
}
const fmtT=t=>{try{return new Date(t).toLocaleString('et-EE',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}};
function renderList(){
  plist.textContent='';
  if(!presets.length){const li=document.createElement('li');const sp=document.createElement('span');sp.className='empty';sp.textContent='Salvestatud versioone veel ei ole.';li.appendChild(sp);plist.appendChild(li);return;}
  for(const p of presets){
    const li=document.createElement('li');if(p.id===activeId)li.className='on';
    if(renaming===p.id){
      const inp=document.createElement('input');inp.value=p.name;inp.maxLength=60;inp.setAttribute('aria-label','Uus nimi');
      const ok=document.createElement('button');ok.type='button';ok.textContent='Salvesta';
      const no=document.createElement('button');no.type='button';no.textContent='Loobu';
      ok.addEventListener('click',()=>renamePreset(p,inp.value));
      inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();renamePreset(p,inp.value);}});
      no.addEventListener('click',()=>{renaming=null;renderList();});
      li.append(inp,ok,no);plist.appendChild(li);setTimeout(()=>inp.focus(),0);continue;
    }
    const pick=document.createElement('button');pick.type='button';pick.className='pick';
    pick.textContent=String(p.name||'Nimeta versioon');
    const sm=document.createElement('small');sm.textContent=fmtT(p.t);pick.appendChild(sm);
    pick.addEventListener('click',()=>applyPreset(p));
    const ren=document.createElement('button');ren.type='button';ren.textContent='Nimeta';
    ren.addEventListener('click',()=>{renaming=p.id;confirmDel=null;renderList();});
    const del=document.createElement('button');del.type='button';
    del.textContent=confirmDel===p.id?'Kinnita':'Kustuta';
    del.addEventListener('click',()=>{if(confirmDel!==p.id){confirmDel=p.id;renderList();}else deletePreset(p);});
    li.append(pick,ren,del);plist.appendChild(li);
  }
}
const showErr=e=>{merr.textContent=e?'See ei õnnestunud. Proovi uuesti.':'';};
function addPreset(name){
  name=name.trim().slice(0,60)||('Versioon '+fmtT(Date.now()));
  const id='p'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
  const doc={name,s:{...settingsNow(),speed},t:Date.now()};
  showErr('');
  const a=readLocal();a.push({id,...doc});writeLocal(a);presets=a;activeId=id;renderList();pname.value='';
}
function renamePreset(p,name){
  name=name.trim().slice(0,60);if(!name){renaming=null;renderList();return;}
  showErr('');
  const a=readLocal().map(x=>x.id===p.id?{...x,name}:x);writeLocal(a);presets=a;renaming=null;renderList();
}
function deletePreset(p){
  showErr('');confirmDel=null;
  const a=readLocal().filter(x=>x.id!==p.id);writeLocal(a);presets=a;renderList();
}
document.getElementById('saveForm').addEventListener('submit',e=>{e.preventDefault();addPreset(pname.value);});
localOnly=true;presets=readLocal();
mnote.textContent='Versioonid salvestuvad selle seadme brauserisse.';
renderList();
