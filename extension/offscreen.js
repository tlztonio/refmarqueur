// Reçoit l'image de l'onglet, garde seulement la zone choisie et en fait une vidéo
import{putBlob,T}from'./lib.js';
let stream,last,rec,gone;
const TYPES=['video/mp4;codecs=avc1.640033','video/mp4;codecs=avc1.4D0033','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
const wait=t=>new Promise(r=>setTimeout(r,t));
function push(){if(!rec||!last)return;const{ctx,cv,box:[x,y,w,h]}=rec,now=performance.now();ctx.drawImage(last,x,y,w,h,0,0,cv.width,cv.height);const f=new VideoFrame(cv,{timestamp:Math.round((now-rec.t0)*1000)});rec.at=now;rec.out.write(f).catch(()=>f.close())}
const A={
  async open({streamId,w,h}){A.close();const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{mandatory:{chromeMediaSource:'tab',chromeMediaSourceId:streamId,maxWidth:w,maxHeight:h,maxFrameRate:60}}});stream=s;
    const rd=new MediaStreamTrackProcessor({track:s.getVideoTracks()[0]}).readable.getReader();
    (async()=>{for(;;){const{value,done}=await rd.read();if(done||stream!==s){value?.close();break}last?.close();last=value;push()}})().catch(()=>{});return true},
  async start({rect,iw,ih}){for(let i=0;i<40&&!last;i++)await wait(50);if(!last)throw Error(T("l'onglet n'envoie pas d'image",'the tab sends no picture'));
    const vw=last.displayWidth,vh=last.displayHeight,k=Math.min(vw/iw,vh/ih),ox=(vw-iw*k)/2,oy=(vh-ih*k)/2;
    const box=[ox+rect.x*k,oy+rect.y*k,rect.w*k,rect.h*k],z=Math.min(1,1920/Math.max(box[2],box[3])),ev=n=>Math.max(2,Math.round(n*z/2)*2);
    const cv=new OffscreenCanvas(ev(box[2]),ev(box[3])),ctx=cv.getContext('2d',{alpha:false}),gen=new MediaStreamTrackGenerator({kind:'video'});ctx.imageSmoothingQuality='high';
    const type=TYPES.find(t=>MediaRecorder.isTypeSupported(t)),chunks=[],mr=new MediaRecorder(new MediaStream([gen]),{mimeType:type,videoBitsPerSecond:Math.min(16e6,Math.max(3e6,cv.width*cv.height*8))});
    mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);rec={cv,ctx,box,gen,out:gen.writable.getWriter(),mr,chunks,t0:performance.now(),at:0,type};mr.start(1000);push();
    const p=await createImageBitmap(cv);rec.poster=p;
    // page immobile : l'onglet n'envoie rien, on répète la dernière image pour garder la bonne durée
    rec.beat=setInterval(()=>performance.now()-rec.at>200&&push(),100);return true},
  async stop({url}){if(!rec)throw Error(T('aucun enregistrement en cours','no recording in progress'));const r=rec;push();clearInterval(r.beat);const dur=(performance.now()-r.t0)/1000;await wait(150);rec=null;
    const end=new Promise(a=>r.mr.onstop=a);r.mr.stop();await end;r.gen.stop();A.close();if(!r.chunks.length)throw Error(T('vidéo vide','empty video'));
    const id=Date.now()+':'+url,k=Math.min(1,720/r.cv.width),c=new OffscreenCanvas(Math.round(r.cv.width*k),Math.round(r.cv.height*k));c.getContext('2d').drawImage(r.poster,0,0,c.width,c.height);
    const b=new Blob(r.chunks,{type:r.type.split(';')[0]});await putBlob('vid:'+id,b);await putBlob('poster:'+id,await c.convertToBlob({type:'image/webp',quality:.85}));
    return{ref:'vid:'+id,poster:'poster:'+id,at:Date.now(),dur:Math.round(dur*10)/10,w:r.cv.width,h:r.cv.height,size:b.size}},
  close(){if(rec){clearInterval(rec.beat);try{rec.mr.stop()}catch{}rec=null}stream?.getTracks().forEach(t=>t.stop());stream=null;last?.close();last=null}};
chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m.to!=='off')return;Promise.resolve().then(()=>A[m.do](m)).then(v=>reply({v}),e=>reply({e:e.message}));return true});
