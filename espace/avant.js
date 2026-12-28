// Remplace ce que claude.ai fournissait : le PDF s'enregistre depuis le navigateur,
// et la capture de la mutuelle est lue dans l'appareil (Tesseract), sans aucun envoi.
{const save=async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
const ici=f=>new URL('../ocr/'+f,document.baseURI).href;let w=null;
const lecteur=()=>w??=Tesseract.createWorker('fra',1,{workerPath:ici('worker.min.js'),corePath:ici('').replace(/\/$/,''),langPath:ici('').replace(/\/$/,''),workerBlobURL:false,gzip:true}).catch(e=>{w=null;throw e});
// agrandit les petites captures, passe en gris, inverse les écrans sombres
async function prepare(f){const u=URL.createObjectURL(f),i=new Image();i.src=u;try{await i.decode()}catch{throw{code:'image_rejected'}}finally{URL.revokeObjectURL(u)}
 const W=i.naturalWidth,H=i.naturalHeight,k=Math.min(W<1300?2:1.5,Math.sqrt(9e6/(W*H)),8000/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);
 const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
 const d=g.getImageData(0,0,c.width,c.height),p=d.data;let s=0;for(let n=0;n<p.length;n+=4){const y=p[n]*.3+p[n+1]*.59+p[n+2]*.11;p[n]=p[n+1]=p[n+2]=y;s+=y}
 if(s/(p.length/4)<110)for(let n=0;n<p.length;n+=4)p[n]=p[n+1]=p[n+2]=255-p[n];g.putImageData(d,0,0);c.k=k;return c}
// efface les traits du tableau : collés au texte, ils sont pris pour des lettres
function sansTraits(c,k){const W=c.width,H=c.height,g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,W,H),p=d.data,o=Math.max(3,Math.round(4*k)),y=new Uint8Array(W*H),z=new Uint8Array(W*H);
 for(let n=0;n<y.length;n++)y[n]=p[n*4];z.set(y);
 const passe=(A,B,da,db)=>{const min=90*k,trou=5*k,t=o*db;for(let b=o;b<B-o;b++){let deb=-1,der=-1,nb=0;const base=b*db;
  const clot=()=>{if(deb>=0&&der-deb>min&&nb>(der-deb)*.9)for(let a=deb;a<=der;a++){const n=base+a*da,m=Math.max(y[n-t],y[n+t]);if(z[n]<m)z[n]=m}deb=-1;nb=0};
  for(let a=0;a<A;a++){const n=base+a*da;if(y[n]+22<y[n-t]&&y[n]+22<y[n+t]){if(deb<0)deb=a;der=a;nb++}else if(deb>=0&&a-der>trou)clot()}clot()}};
 passe(W,H,1,W);passe(H,W,W,1);
 for(let n=0;n<y.length;n++)p[n*4]=p[n*4+1]=p[n*4+2]=z[n];g.putImageData(d,0,0);return c}
const ORT=/[o0]r[tlif]h[o0a]d[o0a]n/i;let file=Promise.resolve();
const json=(_,{images,signal})=>file=file.catch(()=>{}).then(async()=>{const stop=()=>{if(signal?.aborted)throw{code:'cancelled'}};stop();
 const c=await prepare(images),t=await lecteur(),brut=document.createElement('canvas');brut.width=c.width;brut.height=c.height;brut.getContext('2d').drawImage(c,0,0);sansTraits(c,c.k);
 const lis=async(im,m)=>{stop();await t.setParameters({tessedit_pageseg_mode:m,preserve_interword_spaces:'1'});const{data}=await t.recognize(im,{},{blocks:true,text:false});return(data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words.filter(x=>x.confidence>20).map(x=>({t:x.text,...x.bbox})))))};
 let best=null;const garde=r=>{if(!best||r.choix&&!best.choix)best=r;return r.trouve};
 for(const m of['11','3','6']){const mots=await lis(c,m);let r=lireGrille(mots,devis.r.kid);
  // relecture agrandie autour de la ligne trouvée
  const an=mots.filter(w=>ORT.test(w.t));if(an.length){const h=an.map(w=>w.y1-w.y0).sort((a,b)=>a-b)[an.length>>1],y0=Math.max(0,Math.round(Math.min(...an.map(w=>w.y0))-h*5)),y1=Math.min(c.height,Math.round(Math.max(...an.map(w=>w.y1))+h*7)),z=Math.max(1,Math.min(2.2,48/h,Math.sqrt(9e6/(c.width*(y1-y0))))),
   loupe=im=>{const q=document.createElement('canvas');q.width=Math.round(c.width*z);q.height=Math.round((y1-y0)*z);const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,y0,c.width,y1-y0,0,0,q.width,q.height);return q},
   relit=async(im,m2)=>{const zo=(await lis(im,m2)).map(w=>({t:w.t,x0:w.x0/z,x1:w.x1/z,y0:w.y0/z+y0,y1:w.y1/z+y0})),tous=[...mots.filter(w=>w.y1<y0+h||w.y0>y1-h),...zo.filter(w=>w.y1>=y0+h&&w.y0<=y1-h)];self.__mots=tous;return lireGrille(tous,devis.r.kid)},q=loupe(c),meme=(a,b)=>a.type==b.type&&a.valeur==b.valeur;
   for(const m2 of['6','11']){let r2=await relit(q,m2);
    // contre-lecture sur l'image d'origine
    const r3=r2.trouve&&r.trouve?await relit(loupe(brut),'6'):null,autre=[r,r3?.type==r2.type?r3:null].find(x=>x?.trouve&&r2.trouve&&!meme(x,r2));
    // deux lectures différentes : on demande plutôt que de choisir
    if(autre){const nom=x=>x.type=='n'?'Pas de prise en charge':x.valeur+(x.type=='p'?' %':x.type=='s'?' € par semestre':' € par an');return{trouve:false,remarque:'Le montant est difficile à lire. Touchez le bon.',choix:[r2,autre].map(x=>({...x,nom:nom(x)}))}}
    if(garde(r2))return r2}}
  if(garde(r))return r}
 return best});
self.claude={use:async n=>n==='downloads'?{save}:n==='sample'?{json,limits:async()=>({images:true})}:null};
addEventListener('click',e=>{if(e.target.closest?.('[data-go="2"]'))lecteur().catch(()=>{})})}
