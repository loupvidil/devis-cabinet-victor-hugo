// Remplace ce que claude.ai fournissait : le PDF s'enregistre depuis le navigateur,
// et la capture de la mutuelle est lue dans l'appareil (Tesseract), sans aucun envoi.
{const save=async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
const ici=f=>new URL('ocr/'+f,document.baseURI).href;let w=null;
const lecteur=()=>w??=Tesseract.createWorker('fra',1,{workerPath:ici('worker.min.js'),corePath:ici('').replace(/\/$/,''),langPath:ici('').replace(/\/$/,''),workerBlobURL:false,gzip:true}).catch(e=>{w=null;throw e});
// agrandit les petites captures, passe en gris, inverse les écrans sombres
async function prepare(f){const u=URL.createObjectURL(f),i=new Image();i.src=u;try{await i.decode()}catch{throw{code:'image_rejected'}}finally{URL.revokeObjectURL(u)}
 const W=i.naturalWidth,H=i.naturalHeight,k=Math.min(W<1300?2:1.5,Math.sqrt(9e6/(W*H)),8000/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);
 const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
 const d=g.getImageData(0,0,c.width,c.height),p=d.data;let s=0;for(let n=0;n<p.length;n+=4){const y=p[n]*.3+p[n+1]*.59+p[n+2]*.11;p[n]=p[n+1]=p[n+2]=y;s+=y}
 if(s/(p.length/4)<110)for(let n=0;n<p.length;n+=4)p[n]=p[n+1]=p[n+2]=255-p[n];g.putImageData(d,0,0);return c}
let file=Promise.resolve();
const json=(_,{images,signal})=>file=file.catch(()=>{}).then(async()=>{const stop=()=>{if(signal?.aborted)throw{code:'cancelled'}};stop();
 const c=await prepare(images),t=await lecteur();let best=null;
 for(const m of['11','6','4']){stop();await t.setParameters({tessedit_pageseg_mode:m,preserve_interword_spaces:'1'});
  const{data}=await t.recognize(c,{},{blocks:true,text:false}),mots=(data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words.map(x=>({t:x.text,...x.bbox})))));
  self.__mots=mots;const r=lireGrille(mots,devis.r.kid);if(r.trouve)return r;if(!best||r.choix&&!best.choix)best=r}
 return best});
self.claude={use:async n=>n==='downloads'?{save}:n==='sample'?{json,limits:async()=>({images:true})}:null};
addEventListener('click',e=>{if(e.target.closest?.('[data-go="2"]'))lecteur().catch(()=>{})})}
