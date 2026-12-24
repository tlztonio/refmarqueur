import{oeil}from'./demo/anim.js';import{lecteur}from'./demo/lecteur.js';
const $=i=>document.getElementById(i),H=document.documentElement;
const eye=oeil($('oeil'));$('nom').onclick=()=>eye.cligne();
const film=lecteur($('film'));
// la langue choisit aussi celle de la galerie et du film
const large=matchMedia('(min-width:800px)');let dl='';
function langue(l){H.lang=l;$('mobile').href='demo/gallery.html?lang='+l;document.querySelector('.plafond a').href='demo/gallery.html?lang='+l;
  if(large.matches&&dl!==l){dl=l;$('demo').src='demo/gallery.html?lang='+l}
  const f=$('film');f.src=`ajout-${l}.mp4`;film.dit();if(vu&&!arret)f.play().catch(()=>{});
  document.title=l==='fr'?'Refmarqueur — tes favoris, en images':'Refmarqueur — your bookmarks, as pictures'}
// il se lance quand on arrive dessus, sauf si on l'a mis en pause soi-même
let vu=false,arret=false;const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;$('film').addEventListener('pause',()=>{if(vu)arret=true});$('film').addEventListener('play',()=>arret=false);
new IntersectionObserver(([e])=>{vu=e.isIntersecting&&!calme;vu?arret||$('film').play().catch(()=>{}):$('film').pause()},{threshold:.3}).observe($('film'));
langue(H.lang);large.addEventListener('change',()=>langue(H.lang));
$('langue').onclick=()=>{const l=H.lang==='fr'?'en':'fr';localStorage.lang=l;langue(l)};
// le dernier mot se retape au clavier : images, tags, vidéos, liens
if(!calme)for(const m of document.querySelectorAll('.mot')){const L=m.dataset.mots.split(' '),dors=t=>new Promise(r=>setTimeout(r,t)),ecrit=s=>m.textContent=s;
  (async()=>{for(let i=0;;){m.classList.add('attend');await dors(1900);m.classList.remove('attend');for(let n=L[i].length;n--;){ecrit(L[i].slice(0,n));await dors(45)}
    i=(i+1)%L.length;await dors(220);for(let n=1;n<=L[i].length;n++){ecrit(L[i].slice(0,n));await dors(70+Math.random()*60)}}})()}
// onglets d'installation
const O=['prompt','chrome','firefox'];O.forEach((o,i)=>{const b=$('o-'+o);b.onclick=()=>O.forEach(x=>{const on=x===o;$('o-'+x).classList.toggle('on',on);$('o-'+x).setAttribute('aria-selected',on);$('o-'+x).tabIndex=on?0:-1;$('v-'+x).hidden=!on});b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=$('o-'+O[(i+d+3)%3]);n.click();n.focus()}}});
let t;$('copier').onclick=async()=>{const s=$('copier').querySelector(`[lang=${H.lang}]`),avant=s.dataset.t??=s.textContent;try{await navigator.clipboard.writeText($('p-'+H.lang).textContent);s.textContent=H.lang==='fr'?'Copié':'Copied';s.classList.add('fait')}catch{getSelection().selectAllChildren($('p-'+H.lang));s.textContent=H.lang==='fr'?'Sélectionné : Cmd ou Ctrl + C':'Selected: Cmd or Ctrl + C'}clearTimeout(t);t=setTimeout(()=>{s.textContent=avant;s.classList.remove('fait')},2500)};
