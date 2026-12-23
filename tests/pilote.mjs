// Pilote Firefox dans un profil jetable (protocole Marionette, sans dépendance)
import{spawn,execFileSync}from'node:child_process';import fs from'node:fs';import net from'node:net';import os from'node:os';import path from'node:path';
export const wait=t=>new Promise(r=>setTimeout(r,t));
const libre=()=>new Promise(r=>{const s=net.createServer().listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
export async function firefox({ext,id,taille=[1440,900],visible=false,prefs={}}){
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'ff-')),port=await libre(),uuid='11111111-2222-4333-8444-555555555555';
  const P={'marionette.port':port,'extensions.webextensions.uuids':JSON.stringify({[id]:uuid}),'browser.shell.checkDefaultBrowser':false,'browser.startup.homepage_override.mstone':'ignore','datareporting.policy.dataSubmissionEnabled':false,'toolkit.telemetry.enabled':false,'app.update.disabledForTesting':true,'browser.aboutwelcome.enabled':false,'browser.tabs.warnOnClose':false,...prefs};
  fs.writeFileSync(prof+'/user.js',Object.entries(P).map(([k,v])=>`user_pref(${JSON.stringify(k)},${JSON.stringify(v)});`).join('\n'));
  const p=spawn(process.env.FIREFOX||'/Applications/Firefox.app/Contents/MacOS/firefox',[...(visible?[]:['--headless']),'--no-remote','--profile',prof,'--marionette','-remote-allow-system-access',`--width=${taille[0]}`,`--height=${taille[1]}`,'about:blank'],{stdio:['ignore','ignore','pipe'],env:{...process.env,HOME:prof,CFFIXED_USER_HOME:prof}});
  let log='';p.stderr.on('data',d=>log+=d);
  const fin=async()=>{const mort=new Promise(r=>p.on('exit',r));p.kill('SIGKILL');await mort;try{execFileSync('chmod',['-R','-N',prof])}catch{}for(let i=0;i<10;i++){await wait(300);try{fs.rmSync(prof,{recursive:true,force:true});break}catch{}}};process.on('exit',()=>p.kill('SIGKILL'));
  let s;for(let i=0;i<60&&!s;i++){s=await new Promise(r=>{const c=net.connect(port,'127.0.0.1',()=>r(c));c.on('error',()=>r(null))});if(!s)await wait(200)}
  if(!s){await fin();throw Error('Firefox ne répond pas '+log.slice(-500))}
  let buf=Buffer.alloc(0),n=0;const att=new Map();let hello;const pret=new Promise(r=>hello=r);
  s.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){const i=buf.indexOf(58);if(i<0)return;const l=+buf.subarray(0,i);if(buf.length<i+1+l)return;const m=JSON.parse(buf.subarray(i+1,i+1+l));buf=buf.subarray(i+1+l);if(!Array.isArray(m)){hello();continue}const a=att.get(m[1]);att.delete(m[1]);m[2]?a[1](Error(m[2].message||m[2].error)):a[0](m[3])}});s.on('error',()=>{});
  await pret;const cmd=(c,a={})=>new Promise((r,x)=>{const i=++n,b=Buffer.from(JSON.stringify([0,i,c,a]));att.set(i,[r,x]);s.write(Buffer.concat([Buffer.from(b.length+':'),b]))});
  await cmd('WebDriver:NewSession',{capabilities:{alwaysMatch:{pageLoadStrategy:'none'}}});await cmd('WebDriver:SetTimeouts',{script:60000});
  const ctx=v=>cmd('Marionette:SetContext',{value:v});let ici='content';
  const js=async(x,args=[],c='content')=>{if(c!==ici){await ctx(c);ici=c}const r=await cmd('WebDriver:ExecuteAsyncScript',{script:`const fini=arguments[arguments.length-1],args=[...arguments].slice(0,-1);(async()=>{${x}})().then(v=>fini({v}),e=>fini({e:String(e)+' '+(e.stack||'')}))`,args,newSandbox:true,sandbox:c==='chrome'?'system':null});const o=r.value??r;if(o.e)throw Error(o.e);return o.v};
  if(ext)await cmd('Addon:Install',{path:path.resolve(ext),temporary:true});
  const base=`moz-extension://${uuid}`;
  const onglets=()=>js('',[]).then(()=>cmd('WebDriver:GetWindowHandles'));
  const vers=h=>cmd('WebDriver:SwitchToWindow',{handle:h,focus:true});
  const ouvre=async(url,pretX=`document.readyState==='complete'`)=>{await js('return 1');const h=(await cmd('WebDriver:NewWindow',{type:'tab',focus:true})).handle;await vers(h);
    // une page d'extension ne s'ouvre qu'avec les droits du navigateur
    await js(`const b=gBrowser.selectedBrowser;b.fixupAndLoadURIString(args[0],{triggeringPrincipal:Services.scriptSecurityManager.getSystemPrincipal()})`,[url],'chrome');
    for(let i=0;i<120;i++){if(await js(`return location.href!=='about:blank'&&${pretX}`).catch(()=>0))return h;await wait(100)}throw Error('page pas prête : '+url)};
  const photo=async f=>{await js('return 1');const r=await cmd('WebDriver:TakeScreenshot',{full:false});fs.writeFileSync(f,Buffer.from(r.value??r,'base64'))};
  return{cmd,js,base,onglets,vers,ouvre,photo,fin,log:()=>log,prof}}
