// Démo du site : un faux navigateur, juste assez pour faire tourner la vraie galerie avec des favoris inventés
(()=>{
  const q=new URLSearchParams(location.search).get('lang');if(q)sessionStorage.lang=q;
  const lang=sessionStorage.lang||(/^fr/i.test(navigator.language)?'fr':'en'),en=lang==='en';
  const TAGS=en?[['Medium',['web','print','video','game','image','3D']],['Type',['portfolio','studio','experience','archive','e-commerce','tool','article']],['Style',['weird','brutalist','minimal','retro','type','interactive','colorful']]]
    :[['Médium',['web','print','vidéo','jeu','image','3D']],['Type',['portfolio','studio','expérience','archive','e-commerce','outil','article']],['Style',['weird','brutalist','minimal','rétro','typo','interactif','coloré']]];
  // titre, site, dossier, tags (médium, type, style…), image, vidéo
  const L=[['Soleil Studio','soleil',0,'0a 1b 6c'],['Trame','trame',0,'0a 2b 5c','trame'],['Fonderie du Quai','fonderie-du-quai',1,'0a 4b 4c'],['Diagonale','diagonale',0,'1a 0b 6c'],['Nuit claire','nuit-claire',0,'5a 2b 0c'],['Pile','pile',2,'4a 3b 3c'],['Onde','onde',2,'2a 5b 5c','onde'],['Son Brut','son-brut',0,'0a 1b 1c'],
    ['Demi-lune','demi-lune',0,'1a 1b 6c'],['Grand Arc','grand-arc',0,'4a 0b 3c'],['Numéro Neuf','numero-neuf',1,'0a 4b 4c'],['Tissage','tissage',2,'3a 5b 0c'],['Haute Vague','haute-vague',0,'4a 0b 2c'],['Formes simples','formes-simples',1,'1a 6b 2c'],['Code-barres','code-barres',2,'0a 2b 0c'],['Lire lentement','lire-lentement',1,'0a 6b 2c']];
  let n=100;const root={id:'0',title:'',children:[]},N=new Map([['0',root]]);
  const pose=(p,o,i)=>{const x={id:String(o.id||n++),parentId:p.id,title:o.title||'',dateAdded:Date.now(),...(o.url?{url:o.url}:{children:[]}),...(o.folderType?{folderType:o.folderType}:{})};p.children.splice(i??p.children.length,0,x);N.set(x.id,x);return x};
  const barre=pose(root,{id:'1',title:en?'Bookmarks bar':'Barre de favoris',folderType:'bookmarks-bar'});pose(root,{id:'2',title:en?'Other bookmarks':'Autres favoris',folderType:'other'});
  const refs=pose(barre,{title:'refs'}),D=[pose(refs,{title:en?'websites':'sites'}),pose(refs,{title:en?'type':'typo'}),pose(refs,{title:en?'motion':'mouvement'})];
  const S={seeded:1,lang,tags:TAGS,view:'grid',img:'auto'};
  L.forEach(([t,h,d,g,v],i)=>{const u=`https://${h}.example/`;pose(D[d],{title:t,url:u});const og=`img/${i}.webp`;
    S['m:'+u]={g:g.split(' ').map(x=>TAGS['abc'.indexOf(x[1])][1][+x[0]]),og:'seed/../'+og,...(v?{vids:[{ref:`seed/../img/${v}.webm`,poster:'seed/../'+og,at:Date.UTC(2026,11,20),dur:3,w:800,h:450}]}:{})}});
  const evt=()=>{const f=[];return{addListener:x=>f.push(x),dit:(...a)=>setTimeout(()=>f.forEach(x=>x(...a)))}},E={onCreated:evt(),onRemoved:evt(),onChanged:evt(),onMoved:evt()},copie=x=>structuredClone(x),as=f=>async(...a)=>f(...a);
  const noeud=id=>{const x=N.get(String(id));if(!x)throw Error('?');return x},plat=x=>{const p=N.get(x.parentId),{children,...r}=x;return copie({...r,index:p?p.children.indexOf(x):0})};
  const bookmarks={...E,getTree:as(()=>[copie(root)]),get:as(id=>[plat(noeud(id))]),getChildren:as(id=>noeud(id).children.map(plat)),
    search:as(o=>[...N.values()].filter(x=>x.url&&(o.url?x.url===o.url:x.title===o.title)).map(plat)),
    create:as(o=>{const x=pose(noeud(o.parentId||'1'),o,o.index);E.onCreated.dit(x.id,plat(x));return plat(x)}),
    update:as((id,o)=>{const x=noeud(id);Object.assign(x,o);E.onChanged.dit(id,o);return plat(x)}),
    move:as((id,o)=>{const x=noeud(id),a=N.get(x.parentId),b=noeud(o.parentId||x.parentId);a.children.splice(a.children.indexOf(x),1);b.children.splice(o.index??b.children.length,0,x);x.parentId=b.id;E.onMoved.dit(id,{});return plat(x)}),
    remove:as(id=>{const x=noeud(id),p=N.get(x.parentId);p.children.splice(p.children.indexOf(x),1);N.delete(x.id);E.onRemoved.dit(id,{})})};
  const change=evt(),boite=(o,nom)=>({get:as(k=>k==null?copie(o):Object.fromEntries([].concat(k).filter(x=>x in o).map(x=>[x,copie(o[x])]))),set:as(v=>{Object.assign(o,copie(v));if(v.lang)sessionStorage.lang=v.lang;change.dit(Object.fromEntries(Object.keys(v).map(k=>[k,{}])),nom)}),remove:as(k=>{[].concat(k).forEach(x=>delete o[x]);change.dit(Object.fromEntries([].concat(k).map(x=>[x,{}])),nom)})});
  const icone=u=>{const h=new URL(u).hostname;return'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M0 0h16v16H0z"/><text x="8" y="12.3" text-anchor="middle" font-family="Helvetica Neue,Helvetica,Arial" font-weight="700" font-size="12" fill="#f2f7f3">${h[0].toUpperCase()}</text></svg>`)};
  Object.defineProperty(window,'chrome',{configurable:true,value:{bookmarks,storage:{local:boite(S,'local'),session:boite({},'session'),onChanged:change},i18n:{getUILanguage:()=>lang},tabs:{},
    runtime:{getURL:p=>p.startsWith('/_favicon/')?icone(new URL(p,location).searchParams.get('pageUrl')):p,getManifest:()=>({version:'demo'}),sendMessage:async()=>null}}});
  // les sites n'existent pas : « Visiter » montre leur affiche
  const vrai=window.open.bind(window),voir=u=>{const i=L.findIndex(l=>u.includes(`//${l[1]}.example`));vrai(i<0?u:`img/${i}.webp`,'_blank','noopener')};window.open=voir;
  addEventListener('click',e=>{const a=e.target.closest?.('a[href*=".example"]');if(!a||document.body.classList.contains('choisir'))return;e.preventDefault();voir(a.href)});
})();
