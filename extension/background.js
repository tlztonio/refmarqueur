import{FF,T,parle,norm,meta,upd,seedOnce,autoOg,saveImg,saveLink,thumb,isWeb,icone}from'./lib.js';
const L=chrome.storage.local;parle();chrome.storage.onChanged.addListener(c=>c.lang&&parle());
let q=Promise.resolve();const seq=f=>q=q.then(f).catch(e=>console.warn(e));
const isBusy=async()=>{const{busy}=await chrome.storage.session.get('busy');return busy&&Date.now()-busy<120000};
const reindex=()=>seq(async()=>{const ids={},[r]=await chrome.bookmarks.getTree();(function w(n){if(n.url)ids[n.id]=n.url;n.children?.forEach(w)})(r);await L.set({ids})});
chrome.runtime.onInstalled.addListener(()=>{seq(seedOnce);reindex()});
// première exécution d'une nouvelle version : la galerie applique le tri s'il ne l'a jamais été
seq(async()=>{const c=await L.get(['ver','lang','tri','applied','triAnnule']),v=chrome.runtime.getManifest().version;if(c.ver===v)return;await L.set({ver:v,...(c.ver&&!c.lang&&/^1\.[0-7]\./.test(c.ver)?{lang:'fr'}:{})}); /* avant 1.8, tout était en français */if(c.tri&&!c.applied&&!c.triAnnule)await chrome.tabs.create({url:'gallery.html?appliquer=1'})});
chrome.runtime.onStartup.addListener(reindex);
chrome.commands.onCommand.addListener(c=>{if(c==='galerie')chrome.tabs.create({url:'gallery.html'})});

const setId=(id,u)=>seq(async()=>{const{ids={}}=await L.get('ids');if(u)ids[id]=u;else delete ids[id];await L.set({ids})});
chrome.bookmarks.onCreated.addListener(async(id,n)=>{if(!n.url)return;setId(id,n.url);badgeAll();if(await isBusy())return;const m=await meta(n.url);if(!m.og&&!m.cap)autoOg(n.url)});
chrome.bookmarks.onRemoved.addListener((id,i)=>{setId(id);badgeAll()});
// adresse modifiée dans le navigateur : les tags et l'image suivent
chrome.bookmarks.onChanged.addListener((id,c)=>{if(!c.url)return;seq(async()=>{const{ids={}}=await L.get('ids'),old=ids[id];if(!old||norm(old)===norm(c.url))return;const a=await meta(old),b=await meta(c.url);if(!b.g.length&&!b.og&&!b.cap&&!b.vids)await L.set({['m:'+norm(c.url)]:a});ids[id]=c.url;await L.set({ids})})});

// coche sur l'icône quand la page est déjà enregistrée
async function badge(t){if(!t?.id)return;let on=false;if(isWeb(t.url||''))on=(await chrome.bookmarks.search({url:t.url}).catch(()=>[])).length>0;chrome.action.setBadgeText({tabId:t.id,text:on?'✓':''}).catch(()=>{});
  if(FF&&on&&t.favIconUrl?.startsWith('data:')&&!(await meta(t.url)).ico)icone(t.favIconUrl).then(ico=>upd(t.url,{ico})).catch(()=>{})}
let bt;const badgeAll=()=>{clearTimeout(bt);bt=setTimeout(async()=>(await chrome.tabs.query({active:true})).forEach(badge),300)};
chrome.tabs.onUpdated.addListener((id,c,t)=>{if(c.url||c.status==='complete'||FF&&c.favIconUrl)badge(t)});
chrome.tabs.onActivated.addListener(async({tabId})=>badge(await chrome.tabs.get(tabId).catch(()=>null)));

// refaire l'image d'un lien : share image, puis capture dans une petite fenêtre
async function shoot(u){
  const w=await chrome.windows.create({url:u,type:'popup',width:1280,height:860,focused:true}),t=w.tabs[0].id;
  try{const end=Date.now()+15000;while(Date.now()<end&&(await chrome.tabs.get(t)).status!=='complete')await new Promise(r=>setTimeout(r,250));
    await new Promise(r=>setTimeout(r,2500));
    const d=await chrome.tabs.captureVisibleTab(w.id,{format:'jpeg',quality:90});await upd(u,await saveImg(u,'cap',await thumb(await(await fetch(d)).blob())));return true}
  finally{chrome.windows.remove(w.id).catch(()=>{})}}
chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m.do!=='refaire'||!isWeb(m.u))return;(async()=>{const og=await autoOg(m.u),cap=await shoot(m.u).catch(()=>false);reply({og,cap})})();return true});

/* ---------- vidéo d'une zone ---------- */
const S=chrome.storage.session;let zone=null;
// Firefox filme depuis sa page de fond (film.js), Chrome depuis une page cachée (offscreen.js)
const off=async m=>{if(FF)return globalThis.film[m.do](m);const r=await chrome.runtime.sendMessage({to:'off',...m});if(!r||r.e)throw Error(r?.e||T('enregistreur absent','recorder not found'));return r.v};
async function offOpen(){if(!FF&&!(await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT']})).length)await chrome.offscreen.createDocument({url:'offscreen.html',reasons:['USER_MEDIA'],justification:"Record the selected area of the tab as a video"})}
const offClose=async()=>{await S.remove('film');if(FF)globalThis.film.close();else await chrome.offscreen.closeDocument().catch(()=>{})};
let ending=null;const finish=()=>ending??=(async()=>{const{film}=await S.get('film');if(!film)return;
  try{const v=await off({do:'stop',url:norm(film.url)}),m=await meta(film.url);await saveLink(film.url,{...film.draft,p:{...film.draft.p,vids:[...(m.vids||[]),v],pref:'vid'}});return v}finally{await offClose()}})().finally(()=>ending=null);
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  if(m.do==='film'){(async()=>{if((await S.get('film')).film)throw Error(T('un enregistrement est déjà en cours','a recording is already running'));
      try{await S.set({film:{url:m.url,tab:m.tab,draft:m.draft}});await offOpen();await off({do:'open',streamId:m.streamId,tab:m.tab,w:m.w,h:m.h});await chrome.scripting.executeScript({target:{tabId:m.tab},files:['zone.js']})}catch(e){await offClose();throw e}})().then(()=>reply({}),e=>reply({e:e.message}));return true}
  if(m.do==='film-stop'){if(zone)zone.postMessage({do:'stop'});else finish().catch(()=>{});reply({})}});
chrome.runtime.onConnect.addListener(p=>{if(p.name!=='zone')return;zone=p;const say=x=>{try{p.postMessage(x)}catch{}};
  p.onMessage.addListener(async m=>{const{film}=await S.get('film');try{
    if(m.do==='start'){await off(m);await S.set({film:{...film,on:Date.now()}});chrome.action.setBadgeText({tabId:film.tab,text:'REC'});say({do:'started'})}
    if(m.do==='stop'){p.fini=1;await finish();badgeAll();say({do:'saved'})}
    if(m.do==='cancel'){p.fini=1;await offClose()}
    if(m.do==='voir')chrome.tabs.create({url:'gallery.html?lien='+encodeURIComponent(p.sender.tab.url)});
  }catch(e){p.fini=1;await offClose();badgeAll();say({do:'error',e:e.message})}});
  // page quittée ou rechargée : on garde ce qui est déjà filmé
  p.onDisconnect.addListener(async()=>{if(zone===p)zone=null;if(p.fini)return;const{film}=await S.get('film');if(film?.tab!==p.sender.tab?.id)return;if(film?.on)await finish().catch(()=>{});else if(film)await offClose();badgeAll()})});
