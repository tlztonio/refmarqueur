// L'œil et les mouvements de cartes
export const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DOUX='cubic-bezier(.22,1,.36,1)';

// actif() dit si l'œil a le droit de bouger ; sinon il reste immobile, pupille au centre
export function oeil(root,actif=()=>true){
  const lid=root.firstElementChild,pup=lid.firstElementChild;let tx=0,ty=0,x=0,y=0,raf=0,mouse=null;
  const step=()=>{const k=calme?1:.2;x+=(tx-x)*k;y+=(ty-y)*k;if(Math.abs(tx-x)+Math.abs(ty-y)<.1){x=tx;y=ty;raf=0}else raf=requestAnimationFrame(step);pup.style.setProperty('--px',x.toFixed(2)+'px');pup.style.setProperty('--py',y.toFixed(2)+'px')};
  const suit=()=>{if(!actif()||!mouse)tx=ty=0;else{const[X,Y]=mouse,r=root.getBoundingClientRect(),dx=X-r.x-r.width/2,dy=Y-r.y-r.height/2,d=Math.hypot(dx,dy)||1,f=Math.min(1,d/260),w=root.offsetWidth,h=root.offsetHeight;tx=dx/d*f*(w-h*.762)*.34;ty=dy/d*f*h*.115}if(!raf&&(tx!==x||ty!==y))raf=requestAnimationFrame(step)};
  addEventListener('pointermove',e=>{mouse=[e.clientX,e.clientY];suit()},{passive:true});
  const cligne=()=>{if(calme||!actif())return;const h=getComputedStyle(lid).height;lid.animate([{height:h},{height:'3%',offset:.45},{height:h}],{duration:220,easing:'ease-in-out'})};
  (function dors(){setTimeout(()=>{if(!document.hidden)cligne();dors()},6000+Math.random()*8000)})();
  return{cligne,suit}}

// Les cartes glissent vers leur nouvelle place, tombent comme un rideau en arrivant et remontent en partant
const vu=r=>r.bottom>0&&r.top<innerHeight&&r.height>0;
export function photo(box){const m=new Map();for(const e of box.children){const r=e.getBoundingClientRect();if(r.top>=innerHeight)break;if(e.dataset.id&&vu(r))m.set(e.dataset.id,{e,r})}return m}
export function joue(box,avant,calque,{retard=0,pas=25}={}){
  if(calme||document.hidden)return;let n=0;const ici=new Set();calque.replaceChildren();
  const neufs=[];for(const e of box.children){const r=e.getBoundingClientRect();if(r.top>=innerHeight)break;if(!e.dataset.id||!vu(r))continue;ici.add(e.dataset.id);e.getAnimations().forEach(a=>a.id==='carte'&&a.cancel());const o=avant.get(e.dataset.id);
    if(o){const dx=o.r.x-r.x,dy=o.r.y-r.y;if(Math.abs(dx)+Math.abs(dy)>1)neufs.push([e,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:380,easing:DOUX}])}
    else neufs.push([e,[{clipPath:'inset(0 0 100% 0)',transform:'none'},{clipPath:'inset(0 0 -2% 0)',transform:'none'}],{duration:400,delay:retard+pas*n++,easing:DOUX,fill:'backwards'}])}
  neufs.forEach(([e,k,o])=>e.animate(k,{id:'carte',...o}));
  for(const[id,{e,r}]of avant){if(ici.has(id))continue;const g=e.cloneNode(true);g.style.cssText+=`;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`;calque.append(g);g.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:230,easing:'ease-in',fill:'forwards'}).finished.then(()=>g.remove(),()=>g.remove())}}
