// Le lecteur vidéo de Refmarqueur, le même dans l'extension et sur le site.
// lecteur(video,{duree,langue}) remplace les commandes du navigateur et rend le cadre à poser dans la page.
const MOTS={fr:{lire:'Lire',pause:'Pause',plein:'Plein écran',fin:'Réduire',temps:'Avancement',allure:'Vitesse'},en:{lire:'Play',pause:'Pause',plein:'Full screen',fin:'Exit',temps:'Progress',allure:'Speed'}};
const VITESSES=[1,.5,.25],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==='button')e.type='button';return e};
export const minute=s=>{s=Math.max(0,s||0);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
// un filet qui suit la vidéo, pour les cartes de la galerie
export function filet(v,duree,surTemps){const f=el('span','filet');(function pas(){if(!v.isConnected&&f.isConnected)return f.remove();const d=isFinite(v.duration)&&v.duration||duree||0;f.style.setProperty('--p',d?Math.min(1,v.currentTime/d):0);surTemps?.(v.currentTime);if(v.isConnected||!pas.vu)requestAnimationFrame(pas);pas.vu||=v.isConnected})();return f}
export function lecteur(v,{duree=0,langue=()=>document.documentElement.lang}={}){
  const m=()=>MOTS[langue()==='fr'?'fr':'en'],cadre=el('div','lecteur'),barre=el('div','commandes'),lire=el('button','lire'),temps=el('div','temps'),t1=el('span'),t2=el('span'),allure=el('button','allure','1×'),plein=el('button','plein');
  t2.setAttribute('aria-hidden','true');temps.append(t1,t2);temps.tabIndex=0;temps.setAttribute('role','slider');temps.setAttribute('aria-valuemin',0);
  v.controls=false;v.playsInline=true;v.replaceWith(cadre);barre.append(lire,temps,allure,plein);cadre.append(v,el('span','filet'),barre);
  const D=()=>isFinite(v.duration)&&v.duration||duree||0,ici=()=>document.fullscreenElement===cadre;let boucle=0,dodo=0,tire=false,rejoue=false;
  const peint=()=>{const d=D(),t=Math.min(v.currentTime,d||1/0),a=minute(t)+' / '+minute(Math.round(d));cadre.style.setProperty('--p',d?t/d:0);if(t1.textContent!==a){t1.textContent=t2.textContent=a;temps.setAttribute('aria-valuetext',a)}temps.setAttribute('aria-valuenow',t.toFixed(1));temps.setAttribute('aria-valuemax',d.toFixed(1))};
  const suit=()=>{boucle=0;if(!cadre.isConnected)return;peint();if(!v.paused)boucle=requestAnimationFrame(suit)};
  const etat=()=>{const on=!v.paused||rejoue;lire.textContent=on?m().pause:m().lire;if(!v.paused&&!boucle)boucle=requestAnimationFrame(suit);on?montre():(clearTimeout(dodo),cadre.classList.remove('cache'))};
  const dit=()=>{plein.textContent=ici()?m().fin:m().plein;temps.setAttribute('aria-label',m().temps);allure.setAttribute('aria-label',m().allure+' '+allure.textContent);etat();peint()};
  // les blocs se cachent pendant la lecture, dès que la souris sort ou ne bouge plus
  const cache=()=>{if(!v.paused&&!tire&&!barre.querySelector(':focus-visible')&&!(barre.matches(':hover')&&matchMedia('(hover:hover)').matches))cadre.classList.add('cache')};
  const montre=(ms=2000)=>{cadre.classList.remove('cache');clearTimeout(dodo);dodo=setTimeout(cache,ms)};
  const bascule=()=>v.paused?v.play().catch(()=>{}):v.pause();
  const va=t=>{v.currentTime=Math.max(0,Math.min(D()-.01,t));peint()};
  const ecran=()=>{if(ici())document.exitFullscreen();else if(cadre.requestFullscreen)cadre.requestFullscreen().catch(()=>{});else v.webkitEnterFullscreen?.()};
  const vitesse=()=>{const n=VITESSES[(VITESSES.indexOf(v.playbackRate)+1)%VITESSES.length];v.defaultPlaybackRate=v.playbackRate=n;allure.textContent=(langue()==='fr'?String(n).replace('.',','):n)+'×';dit()};
  lire.onclick=bascule;allure.onclick=vitesse;plein.onclick=ecran;plein.hidden=!(document.fullscreenEnabled||v.webkitEnterFullscreen);
  // souris : un clic sur l'image lit ou met en pause, deux passent en plein écran. Au doigt, le premier appui montre les blocs
  let doigt=false;v.addEventListener('pointerdown',e=>doigt=e.pointerType==='touch');v.addEventListener('click',()=>{if(doigt&&cadre.classList.contains('cache'))return montre(3000);bascule()});v.addEventListener('dblclick',()=>doigt||ecran());
  cadre.addEventListener('pointermove',e=>e.pointerType!=='touch'&&montre());cadre.addEventListener('pointerleave',e=>e.pointerType!=='touch'&&!v.paused&&montre(250));cadre.addEventListener('focusin',()=>montre());
  const vise=e=>{const r=temps.getBoundingClientRect();va((e.clientX-r.left)/r.width*D())};
  temps.onpointerdown=e=>{if(e.button)return;e.preventDefault();temps.focus({focusVisible:false});tire=true;rejoue=!v.paused;v.pause();temps.classList.add('tire');temps.setPointerCapture(e.pointerId);vise(e)};
  temps.onpointermove=e=>tire&&vise(e);temps.onpointerup=temps.onpointercancel=()=>{if(!tire)return;tire=false;temps.classList.remove('tire');if(rejoue){rejoue=false;v.play().catch(()=>{}).then(etat)}};
  // clavier : espace, flèches (image par image avec Maj), F
  cadre.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key,b=e.target.closest('button');if(k===' '&&!b||k==='k')bascule();else if(k==='ArrowRight'||k==='ArrowLeft'){const s=k==='ArrowRight'?1:-1;if(e.shiftKey){v.pause();va(v.currentTime+s/30)}else va(v.currentTime+s*Math.max(.1,D()/20))}else if(k==='Home')va(0);else if(k==='End')va(D());else if(k==='f')ecran();else return;e.preventDefault();e.stopPropagation();montre()});
  for(const n of['play','pause','ended'])v.addEventListener(n,etat);for(const n of['loadedmetadata','durationchange','seeked','emptied'])v.addEventListener(n,peint);
  cadre.addEventListener('fullscreenchange',()=>{cadre.classList.toggle('plein',ici());dit()});
  dit();return{cadre,dit}}
