import*as X from'./lib.js';import{oeil,photo,joue,calme}from'./anim.js';
const{el,norm,host,isWeb}=X,$=i=>document.getElementById(i),L=chrome.storage.local,NONE='sans tag',CLIP='avec vidéo';
await X.seedOnce();
let F=[],B=[],M={},C={},cur='all',flt=new Set(),sel=new Set(),anchor=null,shown=[],drag=null,job='',limit=0,first=true,mini=false,vueAvant='',choix=false;
const body=document.body,li=$('liste'),grille=$('cartes'),haut=$('haut'),efface=()=>!!(flt.size||$('q').value),eye=oeil($('oeil'),()=>!$('q').value&&!(flt.size&&$('oeil').matches(':hover'))),COUL=['dossiers','liste','medium','type','style'];
const teinte=u=>{let h=0;for(const c of host(u))h=(h*31+c.charCodeAt())>>>0;return`var(--${COUL[h%COUL.length]})`};
const tg=b=>M['m:'+norm(b.u)]?.g||[],mt=b=>M['m:'+norm(b.u)]||{g:[]};
// icône du site : Chrome la fournit ; dans Firefox, notre copie, ou l'initiale en attendant
const initiale=u=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M0 0h16v16H0z"/><text x="8" y="12.3" text-anchor="middle" font-family="Helvetica Neue,Helvetica,Arial" font-weight="700" font-size="12" fill="#f2f7f3">${(host(u).match(/[\p{L}\p{N}]/u)?.[0]||'·').toUpperCase()}</text></svg>`);
const fav=b=>X.FF?mt(b).ico||initiale(b.u):chrome.runtime.getURL('/_favicon/?size=32&pageUrl='+encodeURIComponent(b.u));
const btn=(t,f,c)=>{const e=el('button',c,t);e.type='button';e.onclick=f;return e};
let tt;function toast(m,undo){const t=$('toast');t.replaceChildren(el('span','',m));if(undo)t.append(btn('Annuler',async()=>{t.hidden=true;await undo()}));t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,undo?8000:3500)}
const tryIt=f=>async(...a)=>{try{return await f(...a)}catch(e){console.warn(e);toast('Ça n\'a pas marché : '+e.message)}};

async function load(){const[t,all]=await Promise.all([X.readTree(),L.get(null)]);F=t.F;B=t.B;M=all;C={tags:[],combos:[],view:'grid',img:'auto',...all};if(cur!=='all'&&!F.some(f=>f.id===cur))cur='all';render()}
let lt;const later=()=>{clearTimeout(lt);lt=setTimeout(async()=>{if((await chrome.storage.session.get('busy')).busy)return later();load()},180)};
for(const e of['onCreated','onRemoved','onChanged','onMoved','onChildrenReordered','onImportEnded'])chrome.bookmarks[e]?.addListener(later);
chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&Object.keys(c).some(k=>k!=='ids'))later()});

const under=id=>{const s=new Set([id]);F.forEach(f=>{if(s.has(f.p))s.add(f.id)});return s};
const hit=(b,s)=>[...s].every(t=>t===CLIP?!!mt(b).vids?.length:t===NONE?!tg(b).length:tg(b).includes(t));
const pick=b=>{const m={...mt(b)};m.vid=m.vids?.at(-1)?.poster;return(C.img==='auto'?m[m.pref]:m[C.img])||m.og||m.cap||m.vid};
const words=()=>$('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
function go(id){cur=id;flt.clear();sel.clear();$('q').value='';li.scrollTop=0;render()}

const lazy=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;lazy.unobserve(e.target);const s=await X.imgSrc(e.target.dataset.ref);if(s)e.target.src=s;else e.target.dispatchEvent(new Event('error'))}),{rootMargin:'600px'});
function picture(b){const a=el(isWeb(b.u)?'a':'div','im');if(isWeb(b.u)){a.href=b.u;a.target='_blank';a.rel='noopener noreferrer'}a.draggable=false;
  const ph=()=>{const p=el('div','ph'),i=el('img');i.src=fav(b);i.alt='';const h=host(b.u);p.style.setProperty('--n',Math.max(6,h.length));p.append(i,el('span','',h));a.replaceChildren(p)},r=pick(b);
  a.setAttribute('aria-label','Visiter '+(b.t||b.u));if(!r)ph();else{const i=el('img','v');i.alt='';i.draggable=false;i.dataset.ref=r;i.onerror=ph;a.append(i);lazy.observe(i)}const v=mt(b).vids;if(v?.length)a.append(el('span','bv','▶ '+(v.length>1?v.length+' vidéos':Math.round(v[0].dur)+' s')));return a}
// la dernière vidéo se joue au survol
function preview(e,b){const v=mt(b).vids?.at(-1);if(!v)return;let x=null,on=0;const im=e.querySelector('.im');e.addEventListener('pointerenter',async()=>{on=1;const s=await X.imgSrc(v.ref);if(!on||x||!s)return;x=el('video');x.muted=x.loop=x.playsInline=true;x.src=s;im.querySelector('.bv').before(x);x.play().catch(()=>{})});e.addEventListener('pointerleave',()=>{on=0;x?.remove();x=null})}
function item(b){const grid=C.view==='grid',e=el('article',(grid?'c':'l')+(sel.has(b.id)?' sel':''));e.dataset.id=b.id;e.draggable=true;e.style.setProperty('--c',teinte(b.u));e.title=(b.t||b.u)+'\n'+b.u+'\n'+b.path.slice(1).join(' / ');
  const ck=el('input','ck');ck.type='checkbox';ck.checked=sel.has(b.id);ck.setAttribute('aria-label','Sélectionner '+(b.t||b.u));const coche=v=>{if(v.shiftKey&&anchor&&shown.includes(anchor)){const x=shown.indexOf(anchor),y=shown.indexOf(b.id);shown.slice(Math.min(x,y),Math.max(x,y)+1).forEach(i=>sel.add(i))}else sel.has(b.id)?sel.delete(b.id):sel.add(b.id);anchor=b.id;paint()};ck.onclick=coche;
  // en mode sélection, toute la carte se coche (sauf ses boutons)
  e.addEventListener('click',v=>{if(!choix||v.target.closest('button,.ck'))return;v.preventDefault();coche(v)});
  const ti=el(grid||!isWeb(b.u)?'div':'a','ti');if(!grid&&isWeb(b.u)){ti.href=b.u;ti.target='_blank';ti.rel='noopener noreferrer';ti.draggable=false}const ic=el('img');ic.src=fav(b);ic.alt='';ic.loading='lazy';ti.append(ic,el('span','',b.t||b.u));
  const d=el('div','do',host(b.u)+' · '+(grid?b.path.at(-1):b.path.slice(1).join(' / '))),g=el('div','tg');tg(b).forEach(t=>{const x=btn(t,()=>{flt.add(t);sel.clear();li.scrollTop=0;render()},'chip');x.title='Filtrer par '+t;g.append(x)});
  const ac=el('div','ac');if(isWeb(b.u))ac.append(btn('Visiter',()=>open(b.u,'_blank','noopener,noreferrer')));const x=btn('Supprimer',tryIt(()=>remove([b])),'danger');x.setAttribute('aria-label','Supprimer '+(b.t||b.u));ac.append(btn('Modifier',()=>edit(b)),x);
  if(grid){const w=el('div','tx'),bs=el('div','bs');ti.append(ac,ck);bs.append(d,g);w.append(ti,bs);e.append(picture(b),w)}else e.append(ck,picture(b),ti,d,g,ac);preview(e,b);
  e.ondragstart=v=>{drag=sel.has(b.id)?[...sel]:[b.id];v.dataTransfer.setData('text/plain',b.u)};e.ondragend=()=>drag=null;return e}

// une carte n'est refaite que si son contenu change : les autres gardent leur image et peuvent glisser
const cache=new Map();
function carte(b){const k=JSON.stringify([b.t,b.u,b.p,b.path,mt(b),C.view,C.img,C.tags]),o=cache.get(b.id);if(o?.k===k)return o.e;o?.e.querySelectorAll('img.v').forEach(i=>lazy.unobserve(i));const e=item(b);cache.set(b.id,{k,e});return e}
function render(){
  const memeVue=!vueAvant||vueAvant===C.view,avant=memeVue?photo(grille):new Map(),nav=$('nav'),st=nav.scrollTop,foc=document.activeElement?.dataset?.t,cnt={};B.forEach(b=>{let i=b.p,f;while(f=F.find(f=>f.id===i)){cnt[i]=(cnt[i]||0)+1;i=f.p}});
  const row=(id,t,c,d)=>{const e=btn('',()=>go(id),'f'+(cur===id?' on':''));e.style.paddingLeft=7+d*14+'px';e.append(el('span','',t),el('i','',c));if(cur===id)e.setAttribute('aria-current','page');return e};
  nav.replaceChildren(row('all','Tous',B.length,0));
  F.filter(f=>!f.root||cnt[f.id]).forEach(f=>{const e=row(f.id,f.n||'(sans nom)',cnt[f.id]||0,f.depth);
    e.ondragover=v=>{if(drag){v.preventDefault();e.classList.add('over')}};e.ondragleave=()=>e.classList.remove('over');e.ondrop=tryIt(async v=>{v.preventDefault();e.classList.remove('over');const d=drag;drag=null;if(d)await move(d,f.id)});nav.append(e)});
  if(C.combos.length){nav.append(el('h2','','Filtres enregistrés'));C.combos.forEach((c,i)=>{const e=row('',c.n,'',0);e.onclick=()=>{cur=F.find(f=>f.path.join('\n')===c.f)?.id||'all';flt=new Set(c.t);$('q').value=c.q||'';sel.clear();li.scrollTop=0;render()};const x=el('i','','✕');x.title='Oublier ce filtre';x.onclick=v=>{v.stopPropagation();L.set({combos:C.combos.filter((_,j)=>j!==i)})};e.append(x);nav.append(e)})}
  nav.scrollTop=st;
  const w=words(),s=cur==='all'?null:under(cur),base=B.filter(b=>(!s||s.has(b.p))&&w.every(x=>(b.t+' '+b.u+' '+b.path.slice(1).join(' ')+' '+tg(b).join(' ')).toLowerCase().includes(x))),rows=base.filter(b=>hit(b,flt));
  const chip=(t,box,garde)=>{const on=flt.has(t),n=base.filter(b=>hit(b,new Set([...flt,t]))).length;if(!n&&!on&&!garde)return;const e=btn(t,()=>{on?flt.delete(t):flt.add(t);sel.clear();li.scrollTop=0;render()},'chip'+(on?' on':''));e.dataset.t=t;e.disabled=!n&&!on;if(n)e.append(el('i','',n));else e.title='Aucun résultat avec ce filtre';e.setAttribute('aria-pressed',on);box.append(e)};
  // les trois blocs de filtres : on garde les mêmes éléments pour que leur hauteur s'anime
  const fb=$('filtres');while(fb.children.length<C.tags.length){const d=el('div','b fil');d.style.setProperty('--i',3+fb.children.length);d.append(el('div','chips'),el('div','titre nom'));d.classList.add('g'+fb.children.length%3);fb.append(d)}
  C.tags.forEach(([t,ts],i)=>{const d=fb.children[i],c=d.firstChild;c.setAttribute('role','group');c.setAttribute('aria-label',t);c.replaceChildren();ts.forEach(x=>chip(x,c,true));d.lastChild.textContent=ts.filter(x=>flt.has(x)).join(' + ')||t});tailles();
  const rs=$('reste');rs.replaceChildren();chip(NONE,rs);chip(CLIP,rs);if(flt.size||w.length)rs.append(btn('Tout effacer',()=>{flt.clear();$('q').value='';li.scrollTop=0;render()},'chip'),btn('Enregistrer ce filtre',saveCombo,'chip'));
  const f=F.find(f=>f.id===cur);$('nom').replaceChildren(f?f.n:'Tous',el('sup','',rows.length));$('vider').hidden=!$('q').value;croix();$('plus').classList.toggle('on',flt.has(NONE)||flt.has(CLIP));
  const A=$('actions');A.replaceChildren();if(f){A.append(btn('+ Dossier',()=>ask('Nouveau dossier','',async n=>{await chrome.bookmarks.create({parentId:f.id,title:n})}),'chip'));if(!f.root){A.append(btn('Renommer',()=>ask('Renommer',f.n,async n=>{await chrome.bookmarks.update(f.id,{title:n})}),'chip'));if(!cnt[f.id]&&!F.some(x=>x.p===f.id))A.append(btn('Supprimer',tryIt(()=>chrome.bookmarks.remove(f.id)),'chip'))}A.append(btn('✕ Quitter le dossier',()=>go('all'),'chip'))}
  $('vue').textContent=C.view==='grid'?'Liste':'Grille';$('mode').replaceChildren(el('b','','Images'),...[['auto','auto'],['og','share images'],['cap','captures'],['vid','vidéos']].map(([v,t])=>{const e=btn(t,()=>L.set({img:v}),'chip'+(C.img===v?' on':''));e.setAttribute('aria-pressed',C.img===v);return e}));$('avis').hidden=!C.tri||!!(C.applied||C.triLater);
  shown=rows.map(b=>b.id);sel=new Set([...sel].filter(i=>shown.includes(i)));const ids=new Set(B.map(b=>b.id));for(const i of cache.keys())if(!ids.has(i))cache.delete(i);
  const top=li.scrollTop;body.classList.toggle('accueil',cur==='all'&&!flt.size&&!w.length);grille.className=C.view==='grid'?'grid':'';grille.replaceChildren(...rows.map(carte));if(!rows.length){grille.className='';grille.append(el('div','vide',B.length?'Rien vu.':"Aucun bookmark pour l'instant."))}li.scrollTop=top;
  eye.suit();if(foc)[...document.querySelectorAll('[data-t]')].find(e=>e.dataset.t===foc)?.focus({preventScroll:true});
  paint();if(memeVue)joue(grille,avant,$('fantomes'),first?{retard:400,pas:60}:{});else $('fantomes').replaceChildren();vueAvant=C.view;first=false}
// hauteur utile de chaque bloc de filtres
function tailles(){document.querySelectorAll('.fil').forEach(d=>d.style.setProperty('--plein',d.firstChild.scrollHeight+'px'))}
new ResizeObserver(tailles).observe(haut);
function croix(){const o=$('oeil'),x=efface();o.classList.toggle('efface',x);o.setAttribute('aria-label',x?'Tout effacer':'Rechercher')}
function choisir(on=!choix){choix=on;if(!on)sel.clear();body.classList.toggle('choisir',on);$('choisir').classList.toggle('on',on);$('choisir').setAttribute('aria-pressed',on);paint()}
function options(on=!body.classList.contains('plus')){body.classList.toggle('plus',on);$('plus').setAttribute('aria-expanded',on);$('plus').setAttribute('aria-label',on?"Moins d'options":"Plus d'options")}
function paint(){li.classList.toggle('choix',sel.size>0);grille.querySelectorAll('article').forEach(e=>{const on=sel.has(e.dataset.id);e.classList.toggle('sel',on);e.querySelector('.ck').checked=on});
  const bar=$('barre');const la=!bar.hidden;bar.classList.toggle('pose',la&&bar.children.length>1);bar.hidden=!sel.size&&!choix;if(bar.hidden)return bar.replaceChildren();const bs=B.filter(b=>sel.has(b.id)),r=el('div','compte'+(la?' fixe':'')),v=el('div','vers'),rb=el('div','chips'),s=el('select'),t=el('div','tags');X.folderSelect(s,F);const o=el('option','','Déplacer dans…');o.value='';s.prepend(o);s.value='';s.setAttribute('aria-label','Déplacer la sélection');s.onchange=tryIt(()=>move([...sel],s.value));
  rb.append(btn('Tout sélectionner',()=>{sel=new Set(shown);paint()},'chip'),btn('Fermer',()=>choisir(false),'chip'));r.append(rb,el('b','',bs.length+(bs.length>1?' liens':' lien')));if(!bs.length)return bar.replaceChildren(r);v.append(s);const jeter=btn('Jeter',tryIt(()=>remove(bs)),'jeter');jeter.setAttribute('aria-label','Supprimer la sélection');
  X.tagPicker(t,C.tags,x=>{const n=bs.filter(b=>tg(b).includes(x)).length;return n===bs.length?1:n?.5:0},tryIt(async(x,on,gi)=>{const o={};bs.forEach(b=>{const k='m:'+norm(b.u);o[k]={...mt(b),g:X.setTag(tg(b),x,on,gi,C.tags)}});Object.assign(M,o);await L.set(o);paint()}));bar.replaceChildren(r,t,v,jeter)}
const put=async(b,to,index)=>{const n=(await chrome.bookmarks.getChildren(to)).length;await chrome.bookmarks.move(b,index==null?{parentId:to}:{parentId:to,index:Math.min(index,n)})};
async function move(ids,to){const old=[];for(const i of ids){const[n]=await chrome.bookmarks.get(i);old.push(n);if(n.parentId!==to)await put(i,to)}sel.clear();toast(ids.length+(ids.length>1?' liens déplacés':' lien déplacé')+' dans '+F.find(f=>f.id===to).n,tryIt(async()=>{for(const n of old.sort((a,b)=>a.index-b.index))await put(n.id,n.parentId,n.index)}))}
async function remove(bs){const old=[];for(const b of bs)old.push((await chrome.bookmarks.get(b.id))[0]);for(const b of bs){await chrome.bookmarks.remove(b.id);sel.delete(b.id)}toast(bs.length+(bs.length>1?' liens supprimés':' lien supprimé'),tryIt(async()=>{for(const n of old.sort((a,b)=>a.index-b.index)){const c=(await chrome.bookmarks.getChildren(n.parentId)).length;await chrome.bookmarks.create({parentId:n.parentId,title:n.title,url:n.url,index:Math.min(n.index,c)})}}))}

const dlg=$('dlg');dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function box(title,...kids){const[t,c='aide',large]=[].concat(title);dlg.className=large?'large':'';dlg.style.setProperty('--c',`var(--${c})`);dlg.replaceChildren();const f=el('form');f.append(...kids);f.lastChild.prepend(el('h2','',t));dlg.append(f);if(!dlg.open)dlg.showModal();return f}
const field=(n,i)=>{const l=el('label');l.append(el('span','',n),i);return l},bas=(...b)=>{const r=el('div','row bas');r.append(...b);return r};
const okb=t=>{const b=el('button','main',t);return b};
function ask(title,val,fn){const i=el('input');i.value=val;i.setAttribute('aria-label',title);const f=box([title,'liste'],i,bas(btn('Annuler',()=>dlg.close()),okb('Valider')));i.focus();i.select();f.onsubmit=tryIt(async e=>{e.preventDefault();const v=i.value.trim();if(!v)return;await fn(v);dlg.close()})}
function saveCombo(){ask('Nouveau filtre',[...flt,...words()].join(' + '),n=>L.set({combos:[...C.combos,{n,f:F.find(f=>f.id===cur)?.path.join('\n')||'',t:[...flt],q:$('q').value.trim()}]}))}
async function edit(b){let g=[...tg(b)],pref=mt(b).pref;const t=el('input'),u=el('input'),s=el('select'),tb=el('div','tags'),im=el('div','im'),ch=el('div','chips'),cl=el('div','clips'),st=el('span','muted');t.value=b.t;u.value=b.u;X.folderSelect(s,F,b.p);
  const dt=()=>X.tagPicker(tb,C.tags,x=>g.includes(x)?1:0,(x,on,gi)=>{g=X.setTag(g,x,on,gi,C.tags);dt()},{add:async(gi,x)=>{C.tags=await X.addTag(gi,x);g=X.setTag(g,x,true,gi,C.tags);dt()}});dt();
  const di=async()=>{const m=await X.meta(b.u),vs=m.vids||[];m.vid=vs.at(-1)?.poster;const k=pref&&m[pref]?pref:m.og?'og':m.cap?'cap':'vid',src=await X.imgSrc(m[k]);im.replaceChildren();if(src){const i=el('img');i.src=src;i.alt='';im.append(i)}else im.append(el('span','',"Pas encore d'image"));
    ch.replaceChildren(...[['og','Share image'],['cap','Capture'],['vid','Vidéo']].map(([x,n])=>{const e=btn(n,()=>{pref=x;di()},'chip'+(m[x]&&k===x?' on':''));e.disabled=!m[x];return e}));
    const re=btn("Refaire l'image",async()=>{re.disabled=true;st.textContent='Le site s\'ouvre un instant…';const r=await chrome.runtime.sendMessage({do:'refaire',u:b.u}).catch(()=>null);st.textContent=r?.cap||r?.og?'Image mise à jour':"Impossible de récupérer une image";di()},'chip');re.disabled=!isWeb(b.u);ch.append(re,st);
    cl.replaceChildren(...await Promise.all([...vs].reverse().map(async v=>{const d=el('div','pile'),x=el('video'),n=`${new Date(v.at).toLocaleDateString('fr')} · ${v.dur} s · ${v.w} × ${v.h}`;x.controls=x.muted=x.loop=x.playsInline=true;x.preload='metadata';x.src=await X.imgSrc(v.ref);const de=btn('Supprimer la vidéo',tryIt(async()=>{if(!de.dataset.sur){de.dataset.sur=1;de.textContent='Confirmer ?';return}await X.upd(b.u,{vids:(await X.meta(b.u)).vids.filter(y=>y.ref!==v.ref)});await X.delBlob(v.ref);await X.delBlob(v.poster);di()}),'chip danger');
      d.append(x,(()=>{const r=el('div','row');r.append(el('span','muted grow',n),btn('Télécharger',tryIt(async()=>{const f=await X.getBlob(v.ref);X.download((b.t||host(b.u)).replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,60)+(f.type.includes('mp4')?'.mp4':'.webm'),f,f.type)}),'chip'),de);return r})());return d})))};await di();
  const deux=el('div','deux'),ga=el('div'),dr=el('div');im.style.setProperty('--c',teinte(b.u));ga.append(im,ch,cl);dr.append(field('Titre',t),field('Adresse',u),field('Dossier',s),tb);deux.append(ga,dr);
  const f=box(['Modifier','liste',1],deux,bas(btn('Supprimer',tryIt(async()=>{dlg.close();await remove([b])}),'danger'),btn('Annuler',()=>dlg.close()),okb('Enregistrer')));if(!mt(b).vids?.length)t.focus();dlg.scrollTop=0;
  f.onsubmit=tryIt(async e=>{e.preventDefault();const nu=norm(u.value.trim()),m=await X.meta(b.u);await X.upd(nu,{...m,g,...(pref?{pref}:{})});await chrome.bookmarks.update(b.id,{title:t.value.trim(),url:nu});if(s.value!==b.p)await put(b.id,s.value);dlg.close()})}

async function plan(pasted,auto){
  const p=await X.makePlan(pasted),ul=el('div','pile'),li=t=>ul.append(el('p','',t));
  li(`${p.moved} liens changent de dossier, ${p.renamed} changent de titre, ${p.created} sont ajoutés.`);
  if(p.aside.length)li(`${p.aside.length} liens que tu avais supprimés pendant le tri vont dans « Écartés du tri » (Autres favoris). Rien n'est effacé.`);
  if(p.rest.length)li(`${p.rest.length} liens absents du tri restent dans leur dossier actuel.`);
  li('Les dossiers vidés par le rangement sont retirés. Une sauvegarde est téléchargée juste avant, et tu peux tout annuler dans les Réglages.');
  const ta=el('textarea');ta.rows=4;ta.placeholder='## Bookmarks Bar / …';const d=el('details');d.append(el('summary','','Utiliser une liste plus récente'),field('Colle ici la liste copiée depuis la page de tri',ta),btn('Recalculer',tryIt(async()=>{const l=X.parseList(ta.value);if(!l.length)return toast('Aucun lien trouvé dans cette liste');await plan(l)})));
  const go=async()=>{X.download('bookmarks-avant-tri.html',X.netscape(p.root),'text/html');try{await X.applyPlan(p)}finally{dlg.close();await load()}toast('Ton tri est appliqué',async()=>{await X.undoPlan();await load();toast('Ancien rangement remis')})};if(auto)return go();
  const f=box([pasted?`Liste collée (${pasted.length})`:'Nouveau tri','dossiers'],ul,d,bas(btn('Annuler',()=>dlg.close()),okb('Sauvegarder et appliquer')));
  f.onsubmit=tryIt(async e=>{e.preventDefault();const b=f.querySelector('.main');b.disabled=true;b.textContent='Rangement en cours…';await go()})}
async function missing(){if(job)return;const l=B.filter(b=>isWeb(b.u)&&!mt(b).og&&!mt(b).cap),q=[...l];let n=0,ok=0;job='…';await Promise.all(Array.from({length:6},async()=>{while(q.length){const b=q.shift();if(await X.autoOg(b.u))ok++;toast(`Images : ${++n} / ${l.length}`)}}));job='';toast(`${ok} images trouvées sur ${l.length}`)}
const b64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function exporter(){const o=[],refs=new Set(),part=[],R=new Map(F.filter(f=>f.root).map(f=>[f.n,X.genre(f)]));let vol=0,sans=0;for(const b of B){const m=mt(b);o.push({t:b.t,u:b.u,p:b.path,r:R.get(b.path[0]),m});[m.og,m.cap,...(m.vids||[]).flatMap(v=>[v.poster,v.ref])].forEach(r=>r&&refs.add(r))}
  for(const r of refs){const x=await X.getBlob(r)||(r.startsWith('seed/')?await fetch(r).then(q=>q.blob()).catch(()=>0):0);if(!x)continue;if(r.startsWith('vid:')&&(vol+=x.size)>250e6){sans++;continue}part.push((part.length?',':'')+JSON.stringify(r)+':'+JSON.stringify(await b64(x)))}
  X.download('bookmarks-sauvegarde.json',new Blob([JSON.stringify({v:1,tags:C.tags,combos:C.combos,liens:o}).slice(0,-1),',"images":{',...part,'}}']),'application/json');toast(o.length+' liens sauvegardés'+(sans?`, mais ${sans} vidéos sont trop lourdes : télécharge-les une par une`:''))}
async function importer(file){const d=JSON.parse(await file.text());if(!Array.isArray(d.liens)||!Array.isArray(d.tags))throw Error("ce fichier n'est pas une sauvegarde");for(const[k,v]of Object.entries(d.images||{}))await X.putBlob(k,await(await fetch(v)).blob());
  const o={tags:d.tags,combos:d.combos||[]};d.liens.forEach(l=>{if(l.m)o['m:'+norm(l.u)]=l.m});await L.set(o);toast('Tags et images restaurés pour '+d.liens.length+' liens');
  const ici=new Set((await X.readTree()).B.map(b=>norm(b.u))),abs=d.liens.filter(l=>l.p&&!ici.has(norm(l.u)));if(!abs.length)return dlg.close();
  box(['Liens absents','dossiers'],el('p','',abs.length+(abs.length>1?' liens de cette sauvegarde ne sont pas dans ce navigateur.':" lien de cette sauvegarde n'est pas dans ce navigateur.")),bas(btn('Laisser de côté',()=>dlg.close()),okb('Les ajouter'))).onsubmit=tryIt(async e=>{e.preventDefault();dlg.querySelector('.main').disabled=true;const n=await X.ajoute(abs);dlg.close();await load();toast(n+(n>1?' liens ajoutés':' lien ajouté'))})}
function settings(){const fi=el('input');fi.type='file';fi.accept='.json';fi.hidden=true;fi.onchange=tryIt(async()=>{if(fi.files[0]){await importer(fi.files[0])}});const no=B.filter(b=>isWeb(b.u)&&!mt(b).og&&!mt(b).cap).length,tl=el('div','tags');
  C.tags.forEach(([n,ts],gi)=>{const d=el('div','chips');d.append(el('b','',n));ts.forEach(t=>{const e=btn(t+' ✕',tryIt(async()=>{if(!e.dataset.sur){e.dataset.sur=1;e.textContent=`Retirer ${t} partout ?`;return}const o={tags:C.tags.map(([a,x])=>[a,x.filter(y=>y!==t)])};for(const[k,m]of Object.entries(M))if(k.startsWith('m:')&&m.g?.includes(t))o[k]={...m,g:m.g.filter(y=>y!==t)};await L.set(o);await load();settings()}),'chip');d.append(e)});tl.append(d)});
  const tri=C.applied?btn('Annuler le rangement du '+new Date(C.applied).toLocaleDateString('fr'),tryIt(async()=>{dlg.close();await X.undoPlan();await load();toast('Ancien rangement remis')}),'danger'):btn('Appliquer le nouveau tri',tryIt(()=>plan()));
  box(['Réglages','dossiers'],el('span','lab','Sauvegarde des liens, tags et images'),bas(btn('Exporter',tryIt(exporter)),btn('Importer une sauvegarde',()=>fi.click()),fi),el('span','lab','Images'),bas(btn(no>1?`Chercher les ${no} images manquantes`:no?'Chercher l’image manquante':'Aucune image ne manque',()=>{dlg.close();tryIt(missing)()})),...(C.tri||C.applied?[el('span','lab','Rangement des dossiers'),bas(tri)]:[]),el('span','lab','Tags (clique pour en retirer un)'),tl,bas(btn('Fermer',()=>dlg.close())))}

function aide(){const d=el('dl');for(const[a,b]of[['/','Chercher'],['D','Ouvrir ou fermer les dossiers'],['L','Passer en liste ou en grille'],['Échap','Vider la recherche, ou quitter la sélection'],['S','Sélectionner des cartes'],['Maj + clic','Cocher plusieurs cartes d\'un coup'],['Glisser','Une carte vers un dossier pour la ranger'],['Alt Maj B','Ajouter le site ouvert, avec ses tags'],['Alt Maj G','Ouvrir cette page']])d.append(el('dt','',a),el('dd','',b));
  box('Aide',d,el('p','','Les tags se combinent : web + studio + weird montre ce qui a les trois. Clique sur un tag d\'une carte pour filtrer.'),el('p','',"Pour filmer une interaction : icône de l'extension, puis « Filmer une zone »."),bas(btn('Réglages',settings),btn('Fermer',()=>dlg.close(),'main')))}
const cote=on=>{body.classList.toggle('ouvert',on);$('cote').setAttribute('aria-expanded',body.classList.contains('ouvert'));if(!body.classList.contains('ouvert')&&$('panneau').contains(document.activeElement))$('cote').focus({preventScroll:true});$('panneau').inert=!body.classList.contains('ouvert')};
$('cote').onclick=()=>cote();$('plus').onclick=()=>options();$('choisir').onclick=()=>choisir();$('aide').onclick=aide;$('reglages').onclick=settings;
// un clic hors du panneau le ferme (glisser une carte vers un dossier n'est pas un clic)
addEventListener('click',e=>{if(body.classList.contains('ouvert')&&!dlg.open&&!e.composedPath().some(x=>x===$('panneau')||x===$('cote')))cote(false)},true);
const vue=()=>L.set({view:C.view==='grid'?'list':'grid'});$('vue').onclick=vue;$('tard').onclick=()=>L.set({triLater:1});$('voir').onclick=tryIt(()=>plan());
// recherche : l'œil ne bouge que si le champ est vide
const q=$('q'),chercher=()=>{sel.clear();li.scrollTop=0;render()};
q.oninput=()=>{$('vider').hidden=!q.value;croix();eye.suit();clearTimeout(limit);limit=setTimeout(chercher,140)};
q.onfocus=()=>body.classList.add('cherche');q.onblur=()=>body.classList.remove('cherche');
$('vider').onclick=()=>{q.value='';q.focus();chercher()};// l'œil : ouvre la recherche, ou efface tout s'il y a un filtre ou une recherche
$('oeil').onclick=()=>{if(efface()){flt.clear();q.value='';return chercher()}eye.cligne();q.focus();q.select()};
// les blocs remontent quand on défile, et redescendent quand on passe dessus
let mt2;const plein=on=>{clearTimeout(mt2);mt2=setTimeout(()=>haut.classList.toggle('plein',on),on?60:220)};
li.addEventListener('scroll',()=>{const m=li.scrollTop>140;if(m!==mini)body.classList.toggle('mini',mini=m)},{passive:true});
haut.addEventListener('pointerover',()=>plein(true));haut.addEventListener('pointerleave',()=>plein(false));haut.addEventListener('focusin',e=>{if(e.target.matches('.chip:focus-visible'))plein(true)});haut.addEventListener('focusout',()=>{if(!haut.matches(':hover'))plein(false)});
addEventListener('keydown',e=>{if(dlg.open)return;if(e.key==='Escape'){if($('barre').querySelector('select:open'))return;if(e.target===q){if(q.value){q.value='';chercher()}else q.blur()}else if(sel.size||choix)choisir(false);else if(body.classList.contains('ouvert'))cote(false);else options(false);return}
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('input:not([type=checkbox]),textarea,select'))return;const k=e.key.toLowerCase();if(k==='/'){e.preventDefault();q.focus();q.select()}else if(k==='d')cote();else if(k==='l')vue();else if(k==='s')choisir();else if(k==='?')aide()});
await load();
const Q=new URLSearchParams(location.search);history.replaceState(null,'',location.pathname);
if(Q.has('appliquer')&&!C.applied&&!C.triAnnule)await tryIt(()=>plan(null,true))();
if(Q.get('lien')){const b=B.find(b=>norm(b.u)===norm(Q.get('lien')));if(b)await edit(b)}
document.body.dataset.pret=1;setTimeout(()=>body.classList.remove('intro'),2600);
