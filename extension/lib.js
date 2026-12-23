// Firefox : même code, avec ses propres noms (promesses sur « browser », bouton « browserAction »)
export const FF=typeof browser!=='undefined'&&!!browser.runtime?.getBrowserInfo;
if(FF)globalThis.chrome={__proto__:browser,action:browser.browserAction};
// Deux langues : T('français','anglais'). Celle du navigateur, sauf choix dans les Réglages
export let langue=/^fr/i.test(chrome.i18n?.getUILanguage?.()||'')?'fr':'en';
export const T=(fr,en)=>langue==='fr'?fr:en;
export async function parle(){const{lang}=await L.get('lang');if(lang)langue=lang;if(!globalThis.document)return;const d=document.documentElement;d.lang=langue;
  if(langue==='en')for(const e of document.querySelectorAll('[data-en],[data-en-aria-label],[data-en-placeholder]'))for(const[k,v]of Object.entries({...e.dataset}))if(k==='en')e.textContent=v;else if(k.startsWith('en'))e.setAttribute(k.slice(2).replace(/[A-Z]/g,(c,i)=>(i?'-':'')+c.toLowerCase()),v);
  d.classList.add('parle')}
export const norm=u=>{try{return new URL(u).href}catch{return u}};
export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')||u}catch{return u}};
export const isWeb=u=>/^https?:/i.test(u);
const L=chrome.storage?.local; // absent dans l'enregistreur vidéo

/* ---------- fiche d'un lien : {g:tags, og:image, cap:image, vids:[vidéos], pref:'og'|'cap'|'vid'} ---------- */
export const meta=async u=>(await L.get('m:'+norm(u)))['m:'+norm(u)]||{g:[]};
export const upd=async(u,p)=>{const m={...await meta(u),...p};await L.set({['m:'+norm(u)]:m});return m};
export const conf=async()=>({tags:[],combos:[],view:'grid',img:'auto',...await L.get(['tags','combos','view','img','last','applied','triLater'])});
export async function seedOnce(){
  if((await L.get('seeded')).seeded)return;
  const s=await seed(),all=await L.get(null),o={seeded:1,tri:s.items.length>0};
  if(!all.tags)o.tags=T(s.tags,s.tags_en||s.tags);
  s.items.forEach(b=>{const k='m:'+norm(b.u);if(!all[k])o[k]={g:b.g,...(b.og?{og:'seed/og/'+b.n+'.webp'}:{}),...(b.cap?{cap:'seed/cap/'+b.n+'.webp'}:{}),...(b.pref?{pref:b.pref}:{})}});
  await L.set(o);
}
export const seed=async()=>(await fetch(chrome.runtime.getURL('seed/seed.json'))).json();

/* ---------- images : IndexedDB pour les nouvelles, fichiers pour celles de départ ---------- */
let dbp;const db=()=>dbp??=new Promise((a,b)=>{const r=indexedDB.open('images',1);r.onupgradeneeded=()=>r.result.createObjectStore('i');r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const tx=async(mode,f)=>{const d=await db();return new Promise((a,b)=>{const t=d.transaction('i',mode),r=f(t.objectStore('i'));t.oncomplete=()=>a(r.result);t.onerror=t.onabort=()=>b(t.error)})};
export const getBlob=k=>tx('readonly',s=>s.get(k));
export const putBlob=(k,b)=>tx('readwrite',s=>s.put(b,k));
export const delBlob=k=>tx('readwrite',s=>s.delete(k));
const urls=new Map();
export async function imgSrc(ref){if(!ref)return'';if(!urls.has(ref)){const b=await getBlob(ref).catch(()=>0);urls.set(ref,b?URL.createObjectURL(b):ref.startsWith('seed/')?ref:'')}return urls.get(ref)}
export async function thumb(blob){
  const b=await createImageBitmap(blob);if(b.width<120||b.height<60)throw Error(T('image trop petite','image too small'));
  const w=Math.min(1116,b.width),h=Math.min(2232,Math.round(b.height*w/b.width)),c=new OffscreenCanvas(w,h);
  c.getContext('2d').drawImage(b,0,0,w,w*b.height/b.width);b.close();return c.convertToBlob({type:'image/webp',quality:.82})}
export async function saveImg(u,kind,blob){const ref=kind+':'+Date.now()+':'+norm(u);await putBlob(ref,blob);return{[kind]:ref}}
export async function fetchImg(src){const r=await fetch(src,{credentials:'omit',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status);return thumb(await r.blob())}
const dec=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&#x27;/gi,"'").replace(/&#x2F;/gi,'/');
export function findOg(html,base){
  const f={};for(const m of html.match(/<meta\b[^>]*>/gi)||[]){const a={};for(const x of m.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))a[x[1].toLowerCase()]=x[2]??x[3]??x[4];const k=(a.property||a.name||'').toLowerCase();if(a.content&&!f[k])f[k]=dec(a.content)}
  const o=f['og:image:secure_url']||f['og:image']||f['twitter:image']||f['twitter:image:src'];try{return o?new URL(o,base).href:''}catch{return''}}
// Firefox ne donne pas les icônes des sites : on garde une petite copie de chacune
export async function icone(src){const i=new Image();i.src=src;await i.decode();const c=el('canvas');c.width=c.height=32;c.getContext('2d').drawImage(i,0,0,32,32);return c.toDataURL('image/webp',.9)}
async function siteIcone(u,html,base){
  const l=(html.match(/<link\b[^>]*>/gi)||[]).find(x=>/\brel\s*=\s*["']?(?:shortcut )?icon\b/i.test(x)),h=l?.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const b=await(await fetch(new URL(dec(h?.[1]??h?.[2]??h?.[3]??'/favicon.ico'),base),{credentials:'omit',signal:AbortSignal.timeout(8000)})).blob(),s=URL.createObjectURL(b);try{await upd(u,{ico:await icone(s)})}finally{URL.revokeObjectURL(s)}}
export async function autoOg(u){
  if(!isWeb(u))return false;
  try{const r=await fetch(u,{credentials:'omit',signal:AbortSignal.timeout(12000)});if(!(r.headers.get('content-type')||'').includes('html'))return false;
    const h=await r.text();if(FF)await siteIcone(u,h,r.url).catch(()=>{});const o=findOg(h,r.url);if(!o)return false;await upd(u,await saveImg(u,'og',await fetchImg(o)));return true}catch{return false}}

/* ---------- enregistrer un lien : fiche d'abord, puis bookmark ---------- */
export async function saveLink(url,{title,parentId,p}){
  await upd(url,p);let n=(await chrome.bookmarks.search({url}).catch(()=>[]))[0];
  if(!n)n=await chrome.bookmarks.create({parentId,title,url});else{if(n.title!==title)await chrome.bookmarks.update(n.id,{title});if(n.parentId!==parentId)await chrome.bookmarks.move(n.id,{parentId})}
  await L.set({last:parentId});return n}

/* ---------- arbre des bookmarks ---------- */
// les dossiers de base n'ont ni le même nom ni le même numéro d'un navigateur à l'autre
const GENRES={'bookmarks-bar':'bar',other:'other',mobile:'mobile',1:'bar',2:'other',3:'mobile',toolbar_____:'bar',unfiled_____:'other',menu________:'menu',mobile______:'mobile'};
export const genre=n=>GENRES[n.folderType]||GENRES[n.id];
export const racine=(root,g)=>root.children.find(c=>genre(c)===g)||root.children.find(c=>genre(c)==='bar')||root.children[0];
const lien=c=>c.url&&c.type!=='separator'&&!c.url.startsWith('place:');
export async function readTree(){
  const[root]=await chrome.bookmarks.getTree(),F=[],B=[];
  const w=(n,path,depth)=>{for(const c of n.children||[]){if(c.url||c.type==='separator'){if(lien(c))B.push({id:c.id,t:c.title,u:c.url,p:n.id,path,at:c.dateAdded||0})}else if(c.folderType!=='managed'){const q=[...path,c.title];F.push({id:c.id,n:c.title,p:n.id,path:q,depth,root:n===root});w(c,q,depth+1)}}};
  w(root,[],0);return{F,B,root}}
export function folderSelect(sel,F,value){sel.replaceChildren(...F.map(f=>{const o=el('option','','\u00a0\u00a0'.repeat(f.depth)+f.n);o.value=f.id;return o}));if(value&&F.some(f=>f.id===value))sel.value=value}
export function tagPicker(box,groups,state,toggle,{add}={}){
  box.replaceChildren(...groups.map(([n,ts],gi)=>{const d=el('div','chips');d.append(el('b','',n));ts.forEach(t=>{const s=state(t),e=el('button','chip '+(s===1?'on':s?'some':''),t);e.type='button';e.setAttribute('aria-pressed',s===1?'true':s?'mixed':'false');e.onclick=()=>toggle(t,s!==1,gi);d.append(e)});
    if(add){const p=el('button','chip','+');p.type='button';p.title=T('Nouveau tag','New tag');p.setAttribute('aria-label',T('Nouveau tag dans ','New tag in ')+n);p.onclick=()=>{const i=el('input');i.placeholder=T('nom du tag','tag name');i.style.width='110px';i.setAttribute('aria-label',T('Nom du nouveau tag','Name of the new tag'));const end=ok=>{const v=i.value.trim().replace(/[#|]/g,'').replace(/\s+/g,'-');i.onblur=null;ok&&v?add(gi,v):i.replaceWith(p)};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();end(1)}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(0)}};i.onblur=()=>end(1);p.replaceWith(i);i.focus()};d.append(p)}
    return d}))}
// Tous les tags se cumulent, dans tous les groupes
export const setTag=(g,t,on,gi,groups)=>{const o=groups.flatMap(x=>x[1]),r=g.filter(x=>x!==t);if(on)r.push(t);return r.sort((a,b)=>o.indexOf(a)-o.indexOf(b))};
export async function addTag(gi,t){const{tags}=await conf();if(!tags.some(g=>g[1].includes(t))){tags[gi][1].push(t);await L.set({tags})}return tags}

/* ---------- appliquer le tri, avec retour arrière ---------- */
export function parseList(txt){
  const items=[];let p=null;for(const l of txt.split(/\r?\n/)){if(l.startsWith('## ')){p=l.slice(3).trim().split(' / ');continue}if(!l.startsWith('- ')||!p)continue;
    let s=l.slice(2),g=[];const m=s.match(/ \| ((?:#[^\s|]+ ?)+)$/);if(m){g=m[1].trim().split(' ').map(x=>x.slice(1));s=s.slice(0,m.index)}
    const i=s.lastIndexOf(' | ');if(i>0)items.push({t:s.slice(0,i),u:s.slice(i+3).trim(),p,g})}
  return items}
export async function makePlan(pasted){
  const s=await seed(),items=pasted||s.items,{F,B,root}=await readTree();
  const folders=pasted?[...new Map(items.flatMap(b=>b.p.map((_,i)=>b.p.slice(0,i+1))).map(p=>[p.join('\n'),p])).values()]:s.folders;
  const by=new Map();B.forEach(b=>{const k=norm(b.u);by.has(k)?by.get(k).push(b):by.set(k,[b])});
  const used=new Set(),links=items.map(it=>{const c=(by.get(norm(it.u))||[]).filter(b=>!used.has(b.id)),b=c.find(b=>b.t===it.t)||c[0];if(b)used.add(b.id);return{...it,from:b||null}});
  // fichier local remplacé par sa version en ligne pendant le tri : c'est le même bookmark
  links.forEach(l=>{if(l.from)return;const b=B.find(b=>b.id===l.n&&!used.has(b.id)&&b.u.startsWith('file:'));if(b){used.add(b.id);l.from=b}});
  const known=new Set([...s.trash,...s.items].map(b=>norm(b.u)));
  const aside=B.filter(b=>!used.has(b.id)&&known.has(norm(b.u))),rest=B.filter(b=>!used.has(b.id)&&!known.has(norm(b.u)));
  const bar=racine(root,'bar'),same=(b,p)=>b.path.slice(1).join('\n')===p.slice(1).join('\n')&&b.path[0]===bar.title;
  return{pasted:!!pasted,links,folders,aside,rest,F,B,root,bar,moved:links.filter(l=>l.from&&!same(l.from,l.p)).length,renamed:links.filter(l=>l.from&&l.from.t!==l.t).length,created:links.filter(l=>!l.from).length}}
const busy=async f=>{await chrome.storage.session.set({busy:Date.now()});try{return await f()}finally{await new Promise(r=>setTimeout(r,300));await chrome.storage.session.remove('busy')}};
export const applyPlan=pl=>busy(async()=>{
  const bm=chrome.bookmarks,made=[];await L.set({snapshot:pl.root,made,applied:Date.now()});
  const mk=async o=>{const n=await bm.create(o);made.push(n.id);await L.set({made});return n};
  const ids=new Map([['',pl.bar.id]]),key=p=>p.slice(1).join('\n');
  for(const p of pl.folders){if(p.length<2||ids.has(key(p)))continue;const par=ids.get(key(p.slice(0,-1))),n=p.at(-1);const c=(await bm.getChildren(par)).find(x=>!x.url&&x.title===n)||await mk({parentId:par,title:n});ids.set(key(p),c.id)}
  const per=new Map();pl.links.forEach(l=>{const f=ids.get(key(l.p));per.has(f)?per.get(f).push(l):per.set(f,[l])});
  for(const[f,ls]of per){const now=(await bm.getChildren(f)).filter(c=>c.url).map(c=>c.id),want=ls.map(l=>l.from?.id);
    const ok=want.every(Boolean)&&now.filter(i=>want.includes(i)).join()===want.join();
    for(const l of ls){if(!l.from)await mk({parentId:f,title:l.t,url:l.u});else{if(!ok)await bm.move(l.from.id,{parentId:f});if(l.from.t!==l.t||norm(l.from.u)!==norm(l.u))await bm.update(l.from.id,{title:l.t,url:l.u})}}}
  if(pl.aside.length){const o=racine(pl.root,'other');const a=await mk({parentId:o.id,title:T('Écartés du tri','Set aside')});for(const b of pl.aside)await bm.move(b.id,{parentId:a.id})}
  // retire seulement les anciens dossiers que ce rangement vient de vider
  const keep=new Set(ids.values()),had=new Set();pl.B.forEach(b=>{let f=pl.F.find(x=>x.id===b.p);while(f){had.add(f.id);f=pl.F.find(x=>x.id===f.p)}});
  for(const f of [...pl.F].reverse())if(!f.root&&had.has(f.id)&&!keep.has(f.id)&&!(await bm.getChildren(f.id)).length)await bm.remove(f.id);
  // sans liste collée, les tags déjà modifiés dans la galerie restent
  const o={};for(const l of pl.links){const k='m:'+norm(l.u),m=(await L.get(k))[k];if(!m||pl.pasted)o[k]={...(l.og?{og:'seed/og/'+l.n+'.webp'}:{}),...(l.cap?{cap:'seed/cap/'+l.n+'.webp'}:{}),...m,g:l.g}}await L.set(o)});
export const undoPlan=()=>busy(async()=>{
  const bm=chrome.bookmarks,{snapshot,made=[]}=await L.get(['snapshot','made']);if(!snapshot)return;
  const alive=async id=>(await bm.get(id).catch(()=>[]))[0],mine=new Set(made);
  const w=async(n,id)=>{const order=[];for(const c of n.children||[]){let x=await alive(c.id);if(x)await bm.move(x.id,{parentId:id});else if(c.url)continue;else x=await bm.create({parentId:id,title:c.title});
      if(x.title!==c.title||x.url!==c.url)await bm.update(x.id,c.url?{title:c.title,url:c.url}:{title:c.title});order.push(x.id);if(!c.url)await w(c,x.id)}
    for(const c of await bm.getChildren(id))if(!order.includes(c.id)&&!mine.has(c.id)&&!snapHas.has(c.id))await bm.move(c.id,{parentId:id})};
  const snapHas=new Set();(function s(n){snapHas.add(n.id);n.children?.forEach(s)})(snapshot);
  for(const r of snapshot.children)await w(r,r.id);
  // retire ce que le rangement avait créé ; un dossier où tu as ajouté des liens reste
  for(const id of [...made].reverse()){const n=await alive(id);if(!n)continue;if(n.url||!(await bm.getChildren(id)).length)await bm.remove(id)}
  await L.set({triAnnule:1});await L.remove(['applied','snapshot','made'])});
// recrée les liens d'une sauvegarde venue d'un autre navigateur, dans les mêmes dossiers
export const ajoute=liens=>busy(async()=>{const bm=chrome.bookmarks,[root]=await bm.getTree(),ids=new Map();let n=0;
  for(const l of liens){const g=l.r||(/bar|barre/i.test(l.p[0])?'bar':'other');let id=racine(root,g).id,k=g;
    for(const t of l.p.slice(1)){k+='\n'+t;if(!ids.has(k))ids.set(k,((await bm.getChildren(id)).find(c=>!c.url&&c.type!=='separator'&&c.title===t)||await bm.create({parentId:id,title:t})).id);id=ids.get(k)}
    try{await bm.create({parentId:id,title:l.t,url:l.u});n++}catch(e){console.warn(l.u,e)}}
  return n});
export function netscape(root){const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const w=(n,i)=>{const s='    '.repeat(i);return(n.children||[]).filter(c=>lien(c)||!c.url&&c.type!=='separator').map(c=>c.url?`${s}<DT><A HREF="${e(c.url)}" ADD_DATE="${Math.floor((c.dateAdded||0)/1000)}">${e(c.title)}</A>\n`:`${s}<DT><H3>${e(c.title)}</H3>\n${s}<DL><p>\n${w(c,i+1)}${s}</DL><p>\n`).join('')};
  return'<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Bookmarks</TITLE>\n<H1>Bookmarks</H1>\n<DL><p>\n'+w(root,1)+'</DL><p>\n'}
export function download(name,data,type){const a=el('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
