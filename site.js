{
const $=i=>document.getElementById(i), root=document.documentElement, up=document.body.dataset.up;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ud=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';').replace(/ﷺ/g,'صلی اللہ علیہ وسلم');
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
/* the smaller headings of a chapter open under it, in the sidebar and on the home page */
let toc;
[$('toc'),$('chapters')].forEach(x=>x&&(x.onclick=async e=>{const b=e.target.closest('button');if(!b){if(e.target.closest('a'))menu(false);return}
 const r=b.parentNode,on=b.getAttribute('aria-expanded')=='true',n=r.nextElementSibling,s=b.dataset.s;b.setAttribute('aria-expanded',!on);
 if(n?.tagName=='UL'){n.hidden=on;return}
 try{toc??=await(await fetch(up+'toc.json')).json();if(r.nextElementSibling?.tagName!='UL')r.insertAdjacentHTML('afterend','<ul>'+toc[s].map(([i,t])=>`<li><a href="${up}${s}/#${i}"><span>${esc(t)}</span></a></li>`).join('')+'</ul>')}catch{b.setAttribute('aria-expanded',false)}}));
function see(){const a=side.querySelector('li [aria-current]')||side.querySelector('[aria-current]');if(!a)return;const t=a.getBoundingClientRect(),v=side.getBoundingClientRect();if(v.height&&(t.top<v.top+20||t.bottom>v.bottom-40))side.scrollTop+=t.top-v.top-v.height/3}
see();
document.addEventListener('click',e=>{if(!e.target.closest('#side,#menu'))menu(false);if(!e.target.closest('#set,#gear'))gear(false)});
addEventListener('keydown',e=>{if(e.key=='Escape'){menu(false);if(!$('set').hidden){gear(false);$('gear').focus()}}});

/* reading: progress, the section in view, and where the reader stopped */
const text=$('text');
if(text){
 const heads=[...text.querySelectorAll('h1,h2')], slug=location.pathname.split('/').filter(Boolean).pop();
 /* the names are read before the save and share buttons go into the headings */
 const names=heads.map(h=>{const c=h.cloneNode(true);c.querySelectorAll('sup').forEach(x=>x.remove());c.querySelector('.sub')?.before(' ');return c.textContent.replace(/\s+/g,' ').trim().replace(/\s*[:：]$/,'')});
 let tick=0,was;
 const progress=()=>{tick=0;const h=root.scrollHeight-innerHeight;$('bar').style.width=(h>0?Math.min(100,scrollY/h*100):100)+'%';
  let g=heads[0];for(const x of heads){if(x.getBoundingClientRect().top>160)break;g=x}
  if(g==was)return;was=g;save('ur-place',{u:slug,id:g.id,t:names[heads.indexOf(g)]});
  side.querySelector('li [aria-current]')?.removeAttribute('aria-current');side.querySelector(`li a[href="#${g.id}"]`)?.setAttribute('aria-current','true');see()};
 addEventListener('scroll',()=>{tick||=requestAnimationFrame(progress)},{passive:true});progress();
 try{const j=sessionStorage.getItem('ur-lit');sessionStorage.removeItem('ur-lit');const [u,b]=(j||'').split('|');
  if(u==slug){const el=text.querySelector(`[data-b="${+b}"]`);if(el){el.classList.add('lit');const go=()=>scrollTo(0,el.getBoundingClientRect().top+scrollY-90);go();document.fonts?.ready.then(go)}}}catch{}
}

/* save and share a topic or a dua */
const SITE='https://mbilalpk.github.io/uswa-e-rasool/', BOOK='اُسوۂ رسولِ اکرم صلی اللہ علیہ وسلم';
const pic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const KEEP=pic('M12 20.300C7.600 17 3.500 13.600 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 4.300-4.100 7.700-8.500 11z'), SEND=pic('M8.700 10.700l6.600-3.800M8.700 13.300l6.600 3.800M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 5.500a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 18.500a3 3 0 1 1-6 0 3 3 0 0 1 6 0z');
const SEND_IOS=pic('M12 15V3.500M8.500 7L12 3.500 15.500 7M7.500 10.500H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8.500a1 1 0 0 0-1-1h-1.500');
const kept=()=>{const k=load('ur-kept',[]);return Array.isArray(k)?k.filter(x=>x&&/^[a-z0-9-]+$/.test(x.u)&&/^[pds]\d+-\d+$/.test(x.id)):[]};
const same=(a,b)=>a.u==b.u&&a.id==b.id;
const tidy=s=>s.replace(/[ \t]+/g,' ').replace(/ ?\n ?/g,'\n').trim();
let hush;
const say=h=>{let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.append(t)}t.innerHTML=h;t.className='on';clearTimeout(hush);hush=setTimeout(()=>t.className='',3500)};
const words=x=>[x.a?`*${x.t}*\n\n${x.a}`:`*${x.t}*`+(x.n&&x.n!=x.t?`\n${x.n}`:''),BOOK,SITE+x.u+'/#'+x.id].join('\n\n');
const copy=async s=>{try{await navigator.clipboard.writeText(s)}catch{const t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;opacity:0';($('share')||document.body).append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw 0}};
const box=()=>{let d=$('share');
 if(!d){d=document.createElement('dialog');d.id='share';d.setAttribute('aria-labelledby','share-t');document.body.append(d);d.onclick=e=>{if(e.target==d)d.close()}}
 return d};
const share=x=>{
 const d=box(), s=words(x), more=window.UswaApp?.share?()=>UswaApp.share(s):navigator.share?()=>navigator.share({text:s}).catch(()=>{}):null;
 d.innerHTML=`<h2 id="share-t">${esc(x.t)}</h2><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(s)}">واٹس ایپ پر بھیجیں</a><button class="btn" data-do="copy">متن اور لنک کاپی کریں</button>${more?'<button class="btn" data-do="more">دوسری ایپ سے بھیجیں</button>':''}<button class="shut" data-do="shut">بند کریں</button>`;
 d.querySelector('a').onclick=()=>setTimeout(()=>d.close());
 d.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const w=b.dataset.do;if(w=='copy'){try{await copy(s);say('کاپی ہو گیا')}catch{say('کاپی نہیں ہو سکا')}}if(w=='more')more();d.close()});
 d.showModal()};
const toggle=x=>{const k=kept(),on=k.some(y=>same(x,y));save('ur-kept',on?k.filter(y=>!same(x,y)):[x,...k]);
 if(!on&&!kept().some(y=>same(x,y))){say('محفوظ نہیں ہو سکا');return false}
 say(on?'فہرست سے ہٹا دیا گیا':`محفوظ ہو گیا <a href="${up}saved/">فہرست دیکھیں</a>`);return !on};
const pair=(x,long)=>{const s=document.createElement('span');s.className='mk'+(long?' full':'');
 s.innerHTML=`<button class="keep">${KEEP}${long?'<span></span>':''}</button><button class="send" aria-label="شیئر کریں" title="شیئر کریں">${SEND}${long?'<span>شیئر کریں</span>':''}</button>`;
 const [k,t]=s.children, paint=on=>{k.setAttribute('aria-pressed',on);k.title=on?'محفوظ ہے':'محفوظ کریں';k.setAttribute('aria-label',k.title);if(long)k.lastChild.textContent=k.title};
 paint(kept().some(y=>same(x,y)));k.onclick=()=>paint(toggle(x));t.onclick=()=>share(x);return s};
if(text){
 const u=location.pathname.split('/').filter(Boolean).pop(), n=document.body.dataset.name, clean=e=>{const c=e.cloneNode(true);c.querySelectorAll('sup').forEach(x=>x.remove());return tidy(c.textContent)};
 let topic=n;
 text.querySelectorAll('h1,h2,.arab[id]').forEach(e=>{const dua=e.matches('.arab'),s=clean(e).replace(/\s*[:：]$/,'');if(!dua)topic=s.replace(/\n/g,' ');
  e.append(pair(dua?{u,id:e.id,t:topic,n,a:s}:{u,id:e.id,t:topic,n},e.matches('h1')))});
 /* the fonts arrive late and move the page, so go to the shared place once more */
 const at=/^#[pds]\d+-\d+$/.test(location.hash)&&$(location.hash.slice(1));
 if(at){let moved=0;const no=()=>moved=1;['wheel','touchstart','keydown','mousedown'].forEach(x=>addEventListener(x,no,{once:true,passive:true}));at.scrollIntoView();document.fonts?.ready.then(()=>moved||at.scrollIntoView())}
}

/* home: one sunnah or dua a day, by the reader's own date; daily.json is part of the site and the app, so it needs no server */
const now=$('today');
if(now)fetch('daily.json').then(r=>r.json()).then(all=>{
 let was;
 const draw=()=>{const d=new Date(),day=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);if(day==was)return;was=day;
  const x=all[day%all.length],dua=x.k=='dua';let date='';try{date=ud(new Intl.DateTimeFormat('ur-PK-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long'}).format(d))}catch{}
  now.innerHTML=`<div class="day"><div class="top"><h2 id="h-today">${dua?'آج کی دعا':'آج کی سنت'}</h2><time>${esc(date)}</time></div><div class="txt">${x.h}</div><div class="end"><a href="${x.u}/#${x.id}"><b>${esc(x.t)}</b>${x.n!=x.t?`<small>${esc(x.n)}</small>`:''}</a></div></div>`;
  now.querySelector('a').onclick=()=>{try{sessionStorage.setItem('ur-lit',x.u+'|'+x.i)}catch{}};
  now.querySelector('.end').append(pair({u:x.u,id:x.id,t:x.t,n:x.n,a:x.a}));now.hidden=false};
 draw();document.addEventListener('visibilitychange',()=>document.hidden||draw());addEventListener('pageshow',draw)}).catch(()=>{});
/* home and the end of the menu: put the site's icon on the phone's home screen. Chrome can ask by itself; elsewhere, and on every iPhone, show the steps */
const pins=[$('pin'),$('pin-menu')].filter(Boolean);
if(pins.length&&!window.UswaApp&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches){
 let ask;const show=on=>pins.forEach(x=>x.hidden=!on);show(true);
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
 addEventListener('appinstalled',()=>{show(false);say('ہوم اسکرین پر شامل ہو گیا')});
 const put=async()=>{
  if(ask){const a=ask;ask=0;a.prompt();return}
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1, droid=/Android/.test(navigator.userAgent), en=s=>`<b lang="en" dir="ltr">${s}</b>`;
  const apple=`<li>یہ صفحہ سفاری (${en('Safari')}) میں کھولیں۔</li><li>شیئر ${SEND_IOS} کا نشان دبائیں۔ نظر نہ آئے تو پہلے تین نقطے ${en('•••')} دبائیں، پھر ${en('Share')}۔</li><li>${en('Add to Home Screen')} چنیں۔</li><li>${en('Add')} دبائیں۔</li>`,
   other=`<li>یہ صفحہ کروم (${en('Chrome')}) میں کھولیں۔</li><li>اوپر کونے میں تین نقطے ${en('⋮')} دبائیں۔</li><li>${en('Add to home screen')} یا ${en('Install app')} چنیں۔</li><li>${en('Install')} یا ${en('Add')} دبائیں۔</li>`;
  const d=box();d.innerHTML=`<h2 id="share-t">ہوم اسکرین پر شامل کریں</h2>${ios?'':`<h3>${droid?'':'اینڈرائیڈ فون'}</h3><ol>${other}</ol>`}${droid?'':`<h3>${ios?'':'آئی فون'}</h3><ol>${apple}</ol>`}<button class="shut">بند کریں</button>`;
  d.querySelector('button').onclick=()=>d.close();d.showModal()};
 pins.forEach(x=>(x.matches('button')?x:x.querySelector('button')).onclick=put)}
/* the duas page */
document.querySelectorAll('.duas .day').forEach(e=>{const {u,id,i,n,a}=e.dataset;
 e.querySelector('.end a').onclick=()=>{try{sessionStorage.setItem('ur-lit',u+'|'+i)}catch{}};
 e.querySelector('.end').append(pair({u,id,t:e.querySelector('h3').textContent,n,a}))});
const list=$('kept');
if(list){
 const draw=()=>{const k=kept();list.innerHTML=k.length?'':'<p>ابھی کچھ محفوظ نہیں۔ کسی عنوان یا دعا کے ساتھ بنے نشان '+KEEP+' کو دبائیں تو وہ یہاں آ جائے گی۔</p>';
  k.forEach(x=>{const d=document.createElement('div');d.className='item';d.innerHTML=`<a href="../${x.u}/#${x.id}"><b>${esc(x.t)}</b>${x.n&&x.n!=x.t?`<small>${esc(x.n)}</small>`:''}${x.a&&x.id[0]=='s'?`<span class="ur">${esc(x.a).replace(/\n/g,'<br>')}</span>`:x.a?`<span class="ar" lang="ar">${esc(x.a).replace(/\([^()]*\)|[^\s()]*[ٹڈڑںےہگچپژکیھۂۓۃ۰-۹][^\s()]*| ?\u06da/g,m=>(m.match(/[\u064b-\u0652\u0670]/g)||[]).length>1?m:`<span class="ref">${m}</span>`).replace(/\n/g,'<br>')}</span>`:''}</a>`;const m=pair(x);m.firstChild.addEventListener('click',draw);d.append(m);list.append(d)})};
 draw();addEventListener('pageshow',e=>e.persisted&&draw());
}

/* home: carry on reading, and links from the first version of the site (#p166-2) */
const start=$('start');
if(start){
 const l=load('ur-place');if(l?.u&&/^[a-z0-9-]+$/.test(l.u)&&/^p\d+-\d+$/.test(l.id)){start.href=l.u+'/#'+l.id;start.textContent='دوبارہ پڑھیں: '+(String(l.t||'').replace(/\s*(محفوظ کریں|محفوظ ہے)\s*شیئر کریں$/,'')||'جہاں چھوڑا تھا')}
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
 const k=fold(q.value.replace(/ﷺ/g,'صلی اللہ علیہ وسلم').trim().replace(/\s+/g,' '));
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
