// Range des images VP8 déjà encodées dans un fichier WebM, avec durée et repères pour avancer dans la vidéo
const octets=n=>{const o=[];do{o.unshift(n%256);n=Math.floor(n/256)}while(n);return o};
const taille=n=>[1,...Array.from({length:7},(_,i)=>Math.floor(n/256**(6-i))%256)]; // longueur sur 8 octets
const el=(id,...x)=>{const parts=x.flat().map(p=>typeof p==='number'?Uint8Array.from(octets(p)):typeof p==='string'?new TextEncoder().encode(p):p),l=parts.reduce((a,p)=>a+(p.size??p.byteLength),0);return new Blob([Uint8Array.from([...octets(id),...taille(l)]),...parts])};
const reel=n=>{const d=new DataView(new ArrayBuffer(8));d.setFloat64(0,n);return new Uint8Array(d.buffer)};
export function webm(blocs,{w,h,ms}){
  const tete=el(0x1A45DFA3,el(0x4286,1),el(0x42F7,1),el(0x42F2,4),el(0x42F3,8),el(0x4282,'webm'),el(0x4287,2),el(0x4285,2));
  const info=el(0x1549A966,el(0x2AD7B1,1000000),el(0x4489,reel(ms)),el(0x4D80,'bookmarks'),el(0x5741,'bookmarks'));
  const piste=el(0x1654AE6B,el(0xAE,el(0xD7,1),el(0x73C5,1),el(0x83,1),el(0x9C,0),el(0x86,'V_VP8'),el(0xE0,el(0xB0,w),el(0xBA,h))));
  // un groupe par image clé
  const G=[];for(const b of blocs){if(b.cle||!G.length)G.push([]);G.at(-1).push(b)}
  let pos=info.size+piste.size;const reperes=[],groupes=G.map(g=>{const t0=g[0].t,c=el(0x1F43B675,el(0xE7,t0),...g.map(b=>{const d=b.t-t0;return el(0xA3,Uint8Array.from([0x81,d>>8&255,d&255,b.cle?0x80:0]),b.d)}));reperes.push(el(0xBB,el(0xB3,t0),el(0xB7,el(0xF7,1),el(0xF1,pos))));pos+=c.size;return c});
  return new Blob([tete,el(0x18538067,info,piste,...groupes,el(0x1C53BB6B,...reperes))],{type:'video/webm'})}
