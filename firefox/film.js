// Filme une zone dans Firefox : une capture de l'onglet par image, recadrée, puis encodée en vidéo.
// (MediaRecorder ne convient pas : Firefox cesse d'alimenter les canvas d'une page cachée.)
import{putBlob,T}from'./lib.js';
import{webm}from'./webm.js';
const IPS=30,wait=t=>new Promise(r=>setTimeout(r,t));
let tab=null,rec=null;
const image=async()=>createImageBitmap(await(await fetch(await chrome.tabs.captureTab(tab,{format:'jpeg',quality:92}))).blob());
// b absent : on répète la dernière image, pour garder la bonne durée
function pousse(r,b){
  if(b){const k=b.width/r.iw,[x,y,w,h]=[r.rect.x,r.rect.y,r.rect.w,r.rect.h].map(n=>n*k);r.ctx.drawImage(b,x,y,w,h,0,0,r.cv.width,r.cv.height);b.close()}
  if(r.enc.state!=='configured'||r.enc.encodeQueueSize>8)return;
  const t=Math.round((performance.now()-r.t0)*1000),keyFrame=t-r.cle>=2e6;if(keyFrame)r.cle=t;
  const f=new VideoFrame(r.cv,{timestamp:t});r.enc.encode(f,{keyFrame});f.close()}
globalThis.film={
  async open(m){film.close();tab=m.tab;return true},
  async start({rect,iw}){
    const b=await image(),k=b.width/iw,z=Math.min(1,1920/(Math.max(rect.w,rect.h)*k)),ev=n=>Math.max(2,Math.round(n*k*z/2)*2);
    const cv=new OffscreenCanvas(ev(rect.w),ev(rect.h)),ctx=cv.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';
    const r={rect,iw,cv,ctx,blocs:[],t0:performance.now(),cle:-Infinity,on:true};
    r.enc=new VideoEncoder({output:c=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);r.blocs.push({t:Math.round(c.timestamp/1000),cle:c.type==='key',d})},error:e=>r.err=e});
    r.enc.configure({codec:'vp8',width:cv.width,height:cv.height,framerate:IPS,bitrate:Math.min(16e6,Math.max(4e6,cv.width*cv.height*8)),latencyMode:'realtime'});
    pousse(r,b);r.poster=await createImageBitmap(cv);rec=r;
    r.boucle=(async()=>{while(r.on){const t=performance.now();try{const f=await image();if(r.on)pousse(r,f);else f.close()}catch{await wait(100)}await wait(Math.max(0,1000/IPS-(performance.now()-t)))}})();return true},
  async stop({url}){if(!rec)throw Error(T('aucun enregistrement en cours','no recording in progress'));const r=rec;rec=null;r.on=false;await r.boucle;pousse(r);const dur=(performance.now()-r.t0)/1000;
    if(r.enc.state==='configured'){await r.enc.flush();r.enc.close()}if(r.err)throw r.err;if(!r.blocs.length)throw Error(T('vidéo vide','empty video'));
    const id=Date.now()+':'+url,k=Math.min(1,720/r.cv.width),c=new OffscreenCanvas(Math.round(r.cv.width*k),Math.round(r.cv.height*k));c.getContext('2d').drawImage(r.poster,0,0,c.width,c.height);
    const b=webm(r.blocs,{w:r.cv.width,h:r.cv.height,ms:dur*1000});await putBlob('vid:'+id,b);await putBlob('poster:'+id,await c.convertToBlob({type:'image/webp',quality:.85}));
    return{ref:'vid:'+id,poster:'poster:'+id,at:Date.now(),dur:Math.round(dur*10)/10,w:r.cv.width,h:r.cv.height,size:b.size}},
  close(){if(rec){rec.on=false;if(rec.enc.state!=='closed')rec.enc.close();rec=null}}};
