{
const $=i=>document.getElementById(i), root=document.documentElement, up=document.body.dataset.up;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ud=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';').replace(/ﷺ/g,'<span class="saw">ﷺ</span>');
document.body.style.setProperty('--stars',`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none" stroke="#fff" stroke-width="1.500"><path d="M40 0 51.700 11.700H68.300V28.300L80 40 68.300 51.700V68.300H51.700L40 80 28.300 68.300H11.700V51.700L0 40 11.700 28.300V11.700H28.300z"/><path d="M40 20 45.900 25.900H54.100V34.100L60 40 54.100 45.900V54.100H45.900L40 60 34.100 54.100H25.900V45.900L20 40 25.900 34.100V25.900H34.100z"/></svg>')}")`);

/* light and dark: follows the device until the reader picks one */
const dark=matchMedia('(prefers-color-scheme:dark)');
const paint=t=>{root.dataset.theme=t;document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=t=='dark'?'#071a15':'#ffffff')};
let picked=null;try{picked=localStorage.getItem('ur-theme')}catch{}
if(picked)paint(picked);
dark.addEventListener('change',e=>{if(!picked)paint(e.matches?'dark':'light')});
$('theme').onclick=()=>{picked=root.dataset.theme=='dark'?'light':'dark';paint(picked);try{localStorage.setItem('ur-theme',picked)}catch{}};

/* text size and face */
let size=load('ur-size',18), face=load('ur-face','nastaliq');
function look(){size=Math.min(30,Math.max(14,size));root.style.setProperty('--size',size+'px');root.dataset.face=face;document.querySelectorAll('#set [data-face]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face==face))}
const gear=o=>{$('set').hidden=!o;$('gear').setAttribute('aria-expanded',o)};
$('gear').onclick=()=>gear($('set').hidden);
$('less').onclick=()=>{size-=2;look();save('ur-size',size)};$('more').onclick=()=>{size+=2;look();save('ur-size',size)};
document.querySelectorAll('#set [data-face]').forEach(b=>b.onclick=()=>{face=b.dataset.face;look();save('ur-face',face)});
look();

/* sidebar */
const side=$('side'), menu=o=>{side.classList.toggle('open',o);$('menu').setAttribute('aria-expanded',o);if(o)see()};
$('menu').onclick=()=>menu(!side.classList.contains('open'));
let toc;
$('toc').onclick=async e=>{const b=e.target.closest('button');if(!b){if(e.target.closest('a'))menu(false);return}
 const r=b.parentNode,on=b.getAttribute('aria-expanded')=='true',n=r.nextElementSibling,s=b.dataset.s;b.setAttribute('aria-expanded',!on);
 if(n?.tagName=='UL'){n.hidden=on;return}
 try{toc??=await(await fetch(up+'toc.json')).json();if(r.nextElementSibling?.tagName!='UL')r.insertAdjacentHTML('afterend','<ul>'+toc[s].map(([i,t])=>`<li><a href="${up}${s}/#${i}"><span>${esc(t)}</span></a></li>`).join('')+'</ul>')}catch{b.setAttribute('aria-expanded',false)}};
function see(){const a=side.querySelector('li [aria-current]')||side.querySelector('[aria-current]');if(!a)return;const t=a.getBoundingClientRect(),v=side.getBoundingClientRect();if(v.height&&(t.top<v.top+20||t.bottom>v.bottom-40))side.scrollTop+=t.top-v.top-v.height/3}
see();
document.addEventListener('click',e=>{if(!e.target.closest('#side,#menu'))menu(false);if(!e.target.closest('#set,#gear'))gear(false)});
addEventListener('keydown',e=>{if(e.key=='Escape'){menu(false);if(!$('set').hidden){gear(false);$('gear').focus()}}});

/* reading: progress, the section in view, and where the reader stopped */
const text=$('text');
if(text){
 const heads=[...text.querySelectorAll('h1,h2')], slug=location.pathname.split('/').filter(Boolean).pop();
 let tick=0,was;
 const progress=()=>{tick=0;const h=root.scrollHeight-innerHeight;$('bar').style.width=(h>0?Math.min(100,scrollY/h*100):100)+'%';
  let g=heads[0];for(const x of heads){if(x.getBoundingClientRect().top>160)break;g=x}
  if(g==was)return;was=g;save('ur-place',{u:slug,id:g.id,t:g.textContent.trim().replace(/[:：]$/,'')});
  side.querySelector('li [aria-current]')?.removeAttribute('aria-current');side.querySelector(`li a[href="#${g.id}"]`)?.setAttribute('aria-current','true');see()};
 addEventListener('scroll',()=>{tick||=requestAnimationFrame(progress)},{passive:true});progress();
 try{const j=sessionStorage.getItem('ur-lit');sessionStorage.removeItem('ur-lit');const [u,b]=(j||'').split('|');
  if(u==slug){const el=text.querySelector(`[data-b="${+b}"]`);if(el){el.classList.add('lit');const go=()=>scrollTo(0,el.getBoundingClientRect().top+scrollY-90);go();document.fonts?.ready.then(go)}}}catch{}
}

/* home: carry on reading, and links from the first version of the site (#p166-2) */
const start=$('start');
if(start){
 const l=load('ur-place');if(l?.u&&/^[a-z0-9-]+$/.test(l.u)&&/^p\d+-\d+$/.test(l.id)){start.href=l.u+'/#'+l.id;start.textContent='جہاں چھوڑا تھا وہاں سے پڑھیں'}
 const m=/^#p(\d+)(?:-(\d+))?$/.exec(location.hash);
 if(m)fetch('toc.json').then(r=>r.json()).then(t=>{let best,top=0,key=(+m[1])*100+(+m[2]||0);for(const u in t)for(const [i,s] of t[u]){const [,a,b]=/^p(\d+)-(\d+)$/.exec(i);const n=a*100+ +b;if(n<=key&&n>top){top=n;best=u=='_'?s+'/':u+'/#'+i}}if(best)location.replace(best)}).catch(()=>{});
}

/* search ignores vowel signs and Arabic/Urdu letter variants */
const q=$('q');
if(q){
const M={'ي':'ی','ى':'ی','ئ':'ی','ك':'ک','ه':'ہ','ۀ':'ہ','ۂ':'ہ','ة':'ہ','ۃ':'ہ','أ':'ا','إ':'ا','ٱ':'ا','آ':'ا','ؤ':'و','ۓ':'ے'};
const fold=s=>s.normalize('NFC').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f]/g,'').replace(/[يىئكهۀۂةۃأإٱآؤۓ]/g,c=>M[c]).replace(/[0-9٠-٩]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d.charCodeAt()&15]).toLowerCase();
const mark=(s,k)=>{const cs=[...s.normalize('NFC')],at=[];let f='';cs.forEach((c,i)=>{const x=fold(c);f+=x;for(const _ of x)at.push(i)});const n=f.indexOf(k);
 if(n<0)return esc(cs.slice(0,160).join(''));const a=at[n],z=at[n+k.length]??cs.length;let from=Math.max(0,a-70),to=Math.min(cs.length,z+90);
 while(from&&cs[from-1]!=' ')from--;while(to<cs.length&&cs[to]!=' ')to++;
 return (from?'… ':'')+esc(cs.slice(from,a).join(''))+'<mark>'+esc(cs.slice(a,z).join(''))+'</mark>'+esc(cs.slice(z,to).join(''))+(to<cs.length?' …':'')};
let book,all,timer;
const run=()=>{
 const k=fold(q.value.trim().replace(/\s+/g,' '));
 if(k.length<2){$('hits').innerHTML='';$('count').textContent='زیر زبر کے بغیر بھی لکھ سکتے ہیں۔';return}
 if(!all)return;
 const f=all.filter(x=>x.f.includes(k)),hit=[...f.filter(x=>x.id),...f.filter(x=>!x.id)].slice(0,80);
 $('count').textContent=f.length?ud(f.length)+' جگہ ملا'+(f.length>80?'، پہلے ۸۰ نتائج دکھائے گئے ہیں۔':'۔'):'کچھ نہیں ملا۔ کوئی مختصر لفظ لکھ کر دیکھیں۔';
 $('hits').innerHTML=hit.map(x=>{const p=book[x.i],s=x.id?null:p.b.slice(0,x.j).findLast(b=>b[0]=='2');
  return `<a class="hit" data-l="${p.u}|${x.j}" href="../${p.u}/${x.id||s?'#'+(x.id||s[1]):''}"><b>${esc(p.n)}</b>${s?`<small>، ${esc(s[2].replace(/[:：]\s*$/,''))}</small>`:''}<br>${mark(x.t.replace(/\n/g,' '),k)}</a>`}).join('')};
q.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{run();history.replaceState(null,'',q.value?'?q='+encodeURIComponent(q.value):location.pathname)},200)};
$('find').onsubmit=e=>{e.preventDefault();run()};
$('hits').onclick=e=>{const a=e.target.closest('a');if(a)try{sessionStorage.setItem('ur-lit',a.dataset.l)}catch{}};
q.value=new URLSearchParams(location.search).get('q')||'';q.focus({preventScroll:true});
fetch('../search.json').then(r=>r.json()).then(b=>{book=b;all=b.flatMap((p,i)=>p.b.map((x,j)=>({i,j,id:x[1],t:x[2],f:fold(x[2])})));run()}).catch(()=>{$('count').textContent='تلاش نہیں کھل سکی۔ صفحہ دوبارہ کھول کر دیکھیں۔'});
}
}
