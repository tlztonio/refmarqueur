// node build.mjs : prépare les deux versions dans dist/
//   dist/chrome, dist/firefox : dossiers à charger tels quels ; et une archive de chaque
import fs from'node:fs';import path from'node:path';import{execFileSync}from'node:child_process';
process.chdir(import.meta.dirname);
const v=JSON.parse(fs.readFileSync('extension/manifest.json')).version,vf=JSON.parse(fs.readFileSync('firefox/manifest.json')).version;
if(v!==vf)throw Error(`versions différentes : Chrome ${v}, Firefox ${vf}`);
fs.rmSync('dist',{recursive:true,force:true});const filter=f=>path.basename(f)!=='.DS_Store';
fs.cpSync('extension','dist/chrome',{recursive:true,filter});
fs.cpSync('extension','dist/firefox',{recursive:true,filter});
// l'enregistreur de Chrome ne sert pas dans Firefox, qui a le sien
for(const f of['offscreen.html','offscreen.js'])fs.rmSync('dist/firefox/'+f);
fs.cpSync('firefox','dist/firefox',{recursive:true,filter});
for(const[d,n]of[['chrome',`bookmarks-chrome-${v}.zip`],['firefox',`bookmarks-firefox-${v}.xpi`]]){execFileSync('zip',['-qrX','../'+n,'.'],{cwd:'dist/'+d});console.log('dist/'+n)}
