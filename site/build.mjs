// node site/build.mjs : assemble le site dans dist/site (la page, et la vraie galerie avec de faux favoris)
import fs from'node:fs';import path from'node:path';
process.chdir(path.join(import.meta.dirname,'..'));const O='dist/site',filter=f=>!/\.DS_Store$|Dockerfile$|build\.mjs$/.test(f);
fs.rmSync(O,{recursive:true,force:true});fs.cpSync('site',O,{recursive:true,filter});
for(const f of['anim.js','gallery.css','gallery.html','gallery.js','lecteur.css','lecteur.js','lib.js','theme.css','icons'])fs.cpSync('extension/'+f,O+'/demo/'+f,{recursive:true});
const h=fs.readFileSync(O+'/demo/gallery.html','utf8'),n=h.replace('<link rel="stylesheet" href="theme.css">','<meta name="robots" content="noindex"><script src="navigateur.js"></script><link rel="stylesheet" href="theme.css">');
if(n===h)throw Error('gallery.html a changé : navigateur.js pas inséré');fs.writeFileSync(O+'/demo/gallery.html',n);console.log(O);
