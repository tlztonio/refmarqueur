import{T,parle,FF,icone,racine,norm,meta,upd,conf,readTree,folderSelect,tagPicker,setTag,addTag,saveImg,saveLink,fetchImg,thumb,imgSrc,isWeb,seedOnce}from'./lib.js';
import{oeil}from'./anim.js';
const $=i=>document.getElementById(i),L=chrome.storage.local;
await parle();
const wanted=+new URLSearchParams(location.search).get('tab');
const tab=wanted?await chrome.tabs.get(wanted):(await chrome.tabs.query({active:true,currentWindow:true}))[0];
const url=tab?.url||'';let img={},pick=null,touched=false,g=[],node=null;
const eye=oeil($('oeil'));setTimeout(()=>eye.cligne(),500);
const say=(m,fait=false)=>{$('msg').textContent=m;$('msg').classList.toggle('fait',fait);$('msg').hidden=!m};
$('galerie').onclick=()=>chrome.tabs.create({url:'gallery.html'}).then(()=>window.close());

const{film}=await chrome.storage.session.get('film');
if(film?.on){document.body.replaceChildren(Object.assign(document.createElement('button'),{className:'main',id:'arreter',textContent:T("■ Arrêter l'enregistrement",'■ Stop recording'),onclick:()=>chrome.runtime.sendMessage({do:'film-stop'}).then(()=>window.close())}));document.body.style.padding='12px';document.body.dataset.pret=1;await new Promise(()=>{})}

// la capture part tout de suite, pendant que la page est à l'écran
const cap=chrome.tabs.captureVisibleTab(tab.windowId,{format:'jpeg',quality:90}).then(async d=>thumb(await(await fetch(d)).blob())).catch(()=>null);
const og=!isWeb(url)?Promise.resolve(null):chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{const g=s=>document.querySelector(s)?.getAttribute('content'),o=g('meta[property="og:image:secure_url"]')||g('meta[property="og:image"]')||g('meta[name="og:image"]')||g('meta[name="twitter:image"]')||g('meta[name="twitter:image:src"]');try{return o?new URL(o,location.href).href:''}catch{return''}}}).then(async([r])=>r.result?fetchImg(r.result):null).catch(()=>null);

await seedOnce();
let{tags:groups,last}=await conf();const{F,root}=await readTree();
node=(await chrome.bookmarks.search({url}).catch(()=>[]))[0]||null;
const m=await meta(url);g=m.g;
const def=F.find(f=>f.path.slice(-2).join('/')==='refs/tout')||racine(root,'bar');
$('titre').value=node?node.title:tab?.title||url;
folderSelect($('dossier'),F,node?.parentId||(F.some(f=>f.id===last)?last:def.id));
const deja=()=>{$('etat').textContent=T('Déjà vu','Saved');$('etat').classList.add('fait')};
if(node){deja();$('ok').textContent=T('Mettre à jour','Update');$('suppr').hidden=false}
const drawTags=()=>tagPicker($('tags'),groups,t=>g.includes(t)?1:0,(t,on,gi)=>{g=setTag(g,t,on,gi,groups);drawTags()},{add:async(gi,t)=>{groups=await addTag(gi,t);g=setTag(g,t,true,gi,groups);drawTags()}});
drawTags();$('titre').focus();$('titre').select();

const src={};
function show(){const on=pick&&src[pick];$('img').hidden=!on;if(on)$('img').src=src[pick];$('vide').hidden=!!on;
  for(const[b,k]of[['bOg','og'],['bCap','cap'],['bVid','vid']]){$(b).disabled=!src[k];$(b).classList.toggle('on',pick===k);$(b).setAttribute('aria-pressed',pick===k)}}
const choose=k=>{pick=k;touched=true;show()};$('bOg').onclick=()=>choose('og');$('bCap').onclick=()=>choose('cap');$('bVid').onclick=()=>choose('vid');
if(node){for(const k of['og','cap'])if(m[k])src[k]=await imgSrc(m[k]);if(m.vids?.length){src.vid=await imgSrc(m.vids.at(-1).poster);$('bVid').hidden=false}pick=m.pref&&src[m.pref]?m.pref:src.og?'og':src.cap?'cap':null}
show();
const got=(k,b)=>{if(!b)return;img[k]=b;src[k]=URL.createObjectURL(b);if(!touched&&!(node&&m.pref))pick=src.og?'og':'cap';show()};
const imgs=Promise.all([og.then(b=>got('og',b)),cap.then(b=>got('cap',b))]).then(()=>{if(!pick)$('vide').textContent=T("Pas d'image disponible pour cette page",'No image available for this page')});

async function gather(){await Promise.race([imgs,new Promise(r=>setTimeout(r,4000))]);
  const title=$('titre').value.trim()||url,parentId=$('dossier').value;let p={g};
  for(const k of['og','cap'])if(img[k])p={...p,...await saveImg(url,k,img[k])};
  if(FF&&tab.favIconUrl?.startsWith('data:'))p.ico=await icone(tab.favIconUrl).catch(()=>m.ico);
  if(touched&&pick)p.pref=pick;return{title,parentId,p}}
if(!isWeb(url))$('filmer').disabled=true;
$('filmer').onclick=async()=>{$('filmer').disabled=true;say(T('Préparation…','Getting ready…'));try{
  const draft=await gather(),[{result:[w,h]}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>[Math.round(innerWidth*devicePixelRatio),Math.round(innerHeight*devicePixelRatio)]});
  const streamId=FF?null:await chrome.tabCapture.getMediaStreamId({targetTabId:tab.id}),r=await chrome.runtime.sendMessage({do:'film',streamId,tab:tab.id,url,w,h,draft});if(r?.e)throw Error(r.e);window.close()
}catch(x){say(T('Impossible de filmer cette page : ',"This page can't be recorded: ")+x.message);$('filmer').disabled=false}};
$('form').onsubmit=async e=>{e.preventDefault();$('ok').disabled=true;say(T('Enregistrement…','Saving…'));
  try{node=await saveLink(url,await gather());say(T('Enregistré','Saved'),true);eye.cligne();deja();setTimeout(()=>window.close(),700)
  }catch(x){say(T("L'enregistrement a échoué : ","Couldn't save: ")+x.message);$('ok').disabled=false}};
$('suppr').onclick=async()=>{if($('suppr').dataset.sur){await chrome.bookmarks.remove(node.id);say(T('Supprimé','Deleted'));setTimeout(()=>window.close(),600)}else{$('suppr').dataset.sur=1;$('suppr').textContent=T('Confirmer ?','Sure?')}};
if(!url){$('ok').disabled=true;say(T('Cette page ne peut pas être enregistrée.',"This page can't be saved."))}
document.body.dataset.pret=1;
