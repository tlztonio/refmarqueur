// Choix de la zone puis commandes d'enregistrement, posés par-dessus la page
(async()=>{
  const api=globalThis.browser??chrome,{lang}=await api.storage.local.get('lang'),T=(fr,en)=>(lang||(/^fr/i.test(api.i18n.getUILanguage())?'fr':'en'))==='fr'?fr:en;
  window.__zoneVideo?.(); // ferme le message de la vidéo précédente
  const MAX=120,port=chrome.runtime.connect({name:'zone'}),host=document.createElement('div'),R=host.attachShadow({mode:'closed'});
  host.style.cssText='all:initial;position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;z-index:2147483647;overflow:hidden';
  R.innerHTML=`<style>*{box-sizing:border-box}#v{position:absolute;inset:0;cursor:crosshair;touch-action:none}#v.vide{background:#0007}#z{position:absolute;box-shadow:0 0 0 9999px #0007;outline:2px solid #f2f7f3;outline-offset:2px;pointer-events:none}#z.rec{box-shadow:none;outline-color:#000}#z.rec::after{content:'';position:absolute;inset:-6px;border:2px solid #f2f7f3}
#p{position:absolute;display:flex;gap:0;align-items:stretch;height:44px;background:#e2e2e2;color:#000;font:700 16px/1 'Helvetica Neue',Helvetica,Arial,sans-serif;letter-spacing:-.035em;white-space:nowrap;pointer-events:auto}#p span{padding:0 12px;display:flex;align-items:center}button{all:unset;padding:0 14px;background:#cecece;cursor:pointer;font:inherit;letter-spacing:inherit;color:#000}button+button{background:#b8b8b8}button.r{background:#000;color:#f2f7f3}button.r:hover{background:#989898!important;color:#000}button:hover{background:#000!important;color:#f2f7f3}button:focus-visible{outline:3px solid #000;outline-offset:-3px}.fait::after{content:'';display:inline-block;width:1em;height:.8em;margin:0 -.09em -.085em .15em;background:currentColor;clip-path:polygon(8.79% 50.00%,20.86% 34.91%,40.29% 59.19%,79.14% 10.63%,91.21% 25.72%,40.29% 89.38%)}[hidden]{display:none!important}</style><div id="v" class="vide"></div><div id="z" hidden></div><div id="p" role="status"></div>`;
  document.documentElement.append(host);try{host.popover='manual';host.showPopover()}catch{}
  const $=i=>R.getElementById(i),V=$('v'),Z=$('z'),P=$('p');let a=null,r=null,state='choix',t0,tm;
  const keep=setInterval(()=>{try{port.postMessage({do:'tic'})}catch{}},10000);
  const bye=()=>{clearInterval(keep);clearInterval(tm);removeEventListener('keydown',key,true);host.remove();delete window.__zoneVideo;try{port.disconnect()}catch{}};
  window.__zoneVideo=bye;
  const b=(t,f,c='')=>{const e=document.createElement('button');e.textContent=t;e.className=c;e.onclick=f;return e},s=t=>{const e=document.createElement('span');e.textContent=t;return e};
  const pill=(...k)=>{P.replaceChildren(...k);P.hidden=false;place()};
  // la barre reste hors de la zone filmée ; renvoie false si elle n'a pas de place
  function place(){const w=P.offsetWidth,h=P.offsetHeight,W=innerWidth,H=innerHeight;if(!r){P.style.left=(W-w)/2+'px';P.style.top='16px';return true}
    const cx=Math.max(8,Math.min(W-w-8,r.x+r.w/2-w/2)),cy=Math.max(8,Math.min(H-h-8,r.y+r.h/2-h/2)),o=[[cx,r.y+r.h+12,r.y+r.h+12+h<=H-4],[cx,r.y-h-12,r.y-h-12>=4],[r.x+r.w+12,cy,r.x+r.w+12+w<=W-4],[r.x-w-12,cy,r.x-w-12>=4]].find(x=>x[2]);
    const[x,y]=o||[cx,H-h-16];P.style.left=x+'px';P.style.top=y+'px';return!!o}
  const draw=()=>{Z.hidden=!r;V.className=r?'':'vide';if(r)Z.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`};
  const ask=()=>{state='choix';r=null;draw();V.hidden=false;pill(s(T('Dessine la zone à filmer, ou clique pour toute la page','Draw the area to record, or click for the whole page')),b(T('Annuler','Cancel'),cancel))};
  const cancel=()=>{port.postMessage({do:'cancel'});bye()};
  V.onpointerdown=e=>{if(state==='rec')return;V.setPointerCapture(e.pointerId);a=[e.clientX,e.clientY];P.hidden=true};
  V.onpointermove=e=>{if(!a)return;const x=Math.max(0,Math.min(a[0],e.clientX)),y=Math.max(0,Math.min(a[1],e.clientY));r={x,y,w:Math.min(innerWidth,Math.max(a[0],e.clientX))-x,h:Math.min(innerHeight,Math.max(a[1],e.clientY))-y};draw()};
  V.onpointerup=()=>{if(!a)return;a=null;if(!r||r.w<8&&r.h<8)r={x:0,y:0,w:innerWidth,h:innerHeight};if(r.w<40||r.h<40)return ask();draw();state='pret';pill(b(T('● Filmer','● Record'),go,'r'),s(Math.round(r.w)+' × '+Math.round(r.h)),b(T('Refaire la zone','Redraw'),ask),b(T('Annuler','Cancel'),cancel));if(!place())P.append(s(T("Pour arrêter : icône de l'extension",'To stop: the extension icon')))};
  async function go(){state='rec';V.hidden=true;P.hidden=true;host.style.pointerEvents='none';Z.className='rec';const full=r.x<4&&r.y<4&&r.w>innerWidth-8&&r.h>innerHeight-8;if(full)Z.hidden=true;
    await new Promise(q=>setTimeout(q,250));port.postMessage({do:'start',rect:r,iw:innerWidth,ih:innerHeight})}
  const stop=()=>{if(state!=='rec')return;state='fin';clearInterval(tm);port.postMessage({do:'stop'});r=null;Z.hidden=true;pill(s(T('Enregistrement de la vidéo…','Saving the video…')))};
  function key(e){if(e.key==='Escape'&&state!=='rec'&&state!=='fin'){e.preventDefault();e.stopImmediatePropagation();cancel()}}addEventListener('keydown',key,true);
  port.onMessage.addListener(m=>{
    if(m.do==='started'){t0=Date.now();const c=s('0:00');pill(b(T('■ Arrêter','■ Stop'),stop,'r'),c);if(!place())P.hidden=true;tm=setInterval(()=>{const n=Math.floor((Date.now()-t0)/1000);c.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n>=MAX)stop()},250)}
    if(m.do==='stop')stop();
    if(m.do==='saved'){const v=s(T('Vidéo enregistrée','Video saved'));v.className='fait';pill(v,b(T('Voir dans la galerie','See it in the gallery'),()=>{port.postMessage({do:'voir'});setTimeout(bye,50)}),b(T('Fermer','Close'),bye));setTimeout(bye,8000)}
    if(m.do==='error'){r=null;Z.hidden=V.hidden=true;host.style.pointerEvents='none';pill(s(T('La vidéo a échoué : ','The video failed: ')+m.e),b(T('Fermer','Close'),bye))}});
  port.onDisconnect.addListener(bye);ask();
})();
