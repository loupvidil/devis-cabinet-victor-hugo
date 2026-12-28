// Retrouve la garantie « orthodontie » dans les mots lus sur une grille de mutuelle.
// mots : [{t,x0,y0,x1,y1}]  kid : orthodontie remboursée par la Sécu (moins de 16 ans)
// Règle : en cas de doute, on propose un choix ou on demande la saisie, on ne devine pas.
self.lireGrille=(mots,kid)=>{
 const nu=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’`]/g,"'");
 mots=mots.filter(m=>m.t.trim()&&!/^[|_[\]{}—–=~'"«».,:;]+$/.test(m.t));
 if(!mots.length)return{trouve:false,remarque:"Aucun texte lisible sur l'image. Essayez une capture plus nette."};
 const hs=mots.map(m=>m.y1-m.y0).sort((a,b)=>a-b),H=hs[hs.length>>1];
 // lignes
 const L=[];
 for(const m of[...mots].sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1))){const c=(m.y0+m.y1)/2,l=L.findLast(l=>Math.abs(l.c-c)<H*.55);if(l){l.m.push(m);l.c+=(c-l.c)/l.m.length}else L.push({c,m:[m]})}
 for(const l of L){l.m.sort((a,b)=>a.x0-b.x0);l.cel=[];for(const m of l.m){const p=l.cel.at(-1);if(p&&m.x0-p.x1<H*1.3){p.t+=' '+m.t;p.x1=Math.max(p.x1,m.x1)}else l.cel.push({t:m.t,x0:m.x0,x1:m.x1,c:l.c})}l.t=l.cel.map(c=>c.t).join(' ')}
 const EUR='(?:€|£|euros?\\b|eur\\b|e\\b)',PCT=/(\d{2,4})\s*%/,FOR=new RegExp('(\\d{1,2}[ .]\\d{3}|\\d{2,4})(?:[.,]\\d{1,2})?\\s*'+EUR),RIEN=/neant|non couvert|non garanti|pas de prise en charge|aucun(e)? (prise|rembours|garantie)|^non pris(e)? en charge$/;
 const aVal=s=>{s=nu(s);return PCT.test(s)||FOR.test(s)||RIEN.test(s)};
 const ORT=/[o0]r[tlif]h[o0a]d[o0a]n/,AUTRE=/implant|parodont|prothes|couronne|inlay|onlay|bridge|optique|lunette|verre|monture|lentille|detartr|hospital|audio|chirurg|soins dentaires|consultation|pharmacie|orthoped|orthopt|cure|osteo|vaccin|forfait journalier/;
 const NON=/non[\s-]*(remb|pris|accep|rb)|refus|hors nomenclature|adulte|(plus|\+|>|apres|dela)\s*(de\s*|des\s*)?1[68]/,OUI=/rembours|accept|prise? en charge|(moins|-|<|avant|jusqu'a)\s*(de\s*|des\s*|ses\s*)?1[68]|enfant/;
 const genre=s=>{s=nu(s);const n=NON.test(s),o=OUI.test(s.replace(/non[\s-]*(remb|pris|accep|rb)\S*/g,''));return n&&o?(/\b(ou|et)\b|\//.test(s)?'2':'n'):n?'n':o?'o':'x'};
 // montant centré à côté d'un libellé sur deux lignes : on le rattache à la ligne juste au-dessus
 for(let i=1;i<L.length;i++){const l=L[i],p=L[i-1];if(l.cel.every(c=>aVal(c.t))&&l.c-p.c<H*1.3&&!p.cel.some(c=>aVal(c.t))&&p.cel.every(c=>c.x1<l.cel[0].x0)){p.cel.push(...l.cel);p.t+=' '+l.t;L.splice(i--,1)}}
 // lignes candidates : libellé + cellules de valeur
 const C=[];
 let cap=0;
 L.forEach((l,i)=>{if(!ORT.test(nu(l.t)))return;
  // ligne « Plafond de remboursement orthodontie, prothèses… » : un plafond, pas une garantie
  if(/plafon/.test(nu(l.t))||i&&/^plafon/.test(nu(L[i-1].t))&&l.c-L[i-1].c<H*2.2){const m=nu(l.t+' '+(L[i-1]?.t||'')).match(FOR);if(m)cap=+m[1].replace(/[ .]/g,'');return}
  const k=l.cel.findIndex(c=>ORT.test(nu(c.t))),lab=l.cel[k],bas=[];
  // suites du libellé sur les lignes voisines (même colonne, sans autre soin)
  const suite=j=>{const n=L[j];if(!n||Math.abs(n.c-l.c)>H*5||ORT.test(nu(n.t))||AUTRE.test(nu(n.t)))return null;return n};
  let vals=l.cel.slice(k).filter(c=>c!==lab||aVal(c.t)).filter(c=>aVal(c.t)),txt=lab.t;
  const prem=L.slice(i+1,i+6).findIndex(n=>ORT.test(nu(n.t))||AUTRE.test(nu(n.t))),fin=prem<0?5:prem;
  // titre « Orthodontie » suivi de sous-lignes « Remboursée… », « Non remboursée… »
  let sous=0;if(!vals.length)for(let j=1;j<=fin;j++){const n=L[i+j];if(!n||n.c-l.c>H*14)break;const a=n.cel[0],v=n.cel.filter(c=>aVal(c.t));if(v.length&&genre(a.t)!='x'&&!(v[0]===a&&n.cel.length==1&&!/[a-z]{6}/.test(nu(a.t)))){C.push({g:genre(lab.t+' '+a.t),lab:lab.t+' '+a.t,v,c:n.c});sous=1}}
  if(sous)return;
  for(let j=1;j<=Math.min(3,fin);j++){const n=suite(i+j);if(!n)break;const p=j==1?l:L[i+j-1];if(n.c-p.c>H*2.6)break;
   const a=n.cel.find(c=>c.x0<lab.x1&&c.x1>lab.x0&&!aVal(c.t));if(a&&genre(txt)=='o'&&genre(a.t)=='n')break; // ligne suivante dont le mot « orthodontie » a été mal lu
   if(a)txt+=' '+a.t;
   const v=n.cel.filter(c=>aVal(c.t));if(v.length&&!vals.length){vals=v}
   else if(vals.length)for(const c of n.cel){const h=vals.find(w=>c!==a&&c.x0<w.x1+H&&c.x1>w.x0-H);if(h)h.t+=' '+c.t}}
  // jamais le montant de la ligne du dessus : ce serait celui d'un autre soin
  if(vals.length)C.push({g:genre(txt),lab:txt,v:vals,c:l.c});else C.push({g:genre(txt),lab:txt,v:[],c:l.c})});
 if(!C.length)return{trouve:false,remarque:"La ligne « orthodontie » n'apparaît pas sur l'image. Cadrez cette ligne et recommencez."};
 const plein=C.filter(c=>c.v.length);
 if(!plein.length)return{trouve:false,remarque:"La ligne « orthodontie » est là, mais son montant n'est pas lisible. Essayez une capture plus nette."};
 let vise=plein.filter(c=>c.g==(kid?'o':'n'));if(!vise.length)vise=plein.filter(c=>c.g=='2');let R=vise.length?vise:plein.filter(c=>c.g=='x');
 if(!R.length)return{trouve:false,remarque:kid?"L'image ne montre que l'orthodontie non remboursée par la Sécurité sociale. Il manque la ligne « remboursée ».":"L'image ne montre que l'orthodontie remboursée par la Sécurité sociale. Il manque la ligne « non remboursée », pour un patient de 16 ans ou plus."};
 const flou=!vise.length&&!kid;
 // part de la Sécu comprise ou non, d'après les notes de la grille
 const tout=nu(L.map(l=>l.t).join(' ')),SS="(securite sociale|secu\\b|\\bss\\b|\\bro\\b|regime obligatoire|assurance maladie)";
 const inc=new RegExp("(y compris|inclu\\S*|integr\\S*|comprenn\\S*|compris\\S*)[^.]{0,60}"+SS+"|"+SS+"([^.]{0,20}(inclus|compris|integr|en integr)| ?\\+ ?(mutuelle|compl|amc))").test(tout),exc=new RegExp("(en complement|en plus|s'ajout\\S*|hors|en sus)[^.]{0,45}"+SS).test(tout.replace(/hors nomenclature[^.]{0,40}/g,''));
 const secu=inc==exc?null:inc;
 // titres de colonnes
 const titre=(v,y)=>{const o=[];for(const l of L){if(l.c>=y-H*.6)break;for(const c of l.cel)if(c.x0<v.x1&&c.x1>v.x0&&c.x1-c.x0<(v.x1-v.x0)*3+H*8&&!aVal(c.t)&&c.x0>v.min)o.push(c.t)}return o.find(t=>/niveau|formule|option|base|confort|total|mutuelle|compl|securite|regime|reseau|garantie|essentiel|premium|bronze|argent|\bor\b|eco|serenite/.test(nu(t)))||o[0]||''};
 const lit=(v,lab)=>{const s=nu(v.t),ctx=s+' '+nu(lab),p=s.match(PCT),e=s.match(FOR),nb=m=>+m[1].replace(/[ .]/g,''),per=/semestre|\bsem\b/.test(ctx)?'s':/\ban\b|annuel|annee|\/\s?an/.test(ctx)?'a':'';
  if(p&&(+p[1]<20||+p[1]>1000))return null;
  if(p&&e){const E=nb(e);if(!/\+/.test(s)&&Math.abs(E-p[1]*1.935)<3)return{type:'p',valeur:+p[1]}; // même garantie, convertie en euros par semestre
   if(/max|limit|plafon/.test(s))return{type:'p',valeur:+p[1],plafondAn:/semestre/.test(s)?null:E,ko:/semestre/.test(s)};
   if(+p[1]==100&&/\+/.test(s)&&per)return{type:per,valeur:E};return{ko:1}}
  if(p){const m=[...s.matchAll(/(\d{2,4})\s*%/g)];if(m.length>1)return{ko:1};return{type:'p',valeur:+p[1],secu:/(ss|rss|ro|mr|securite sociale)\s*\+/.test(s)?false:undefined}}
  if(e)return per?{type:per,valeur:nb(e)}:{ko:1,sans:nb(e)};
  return RIEN.test(s)?{type:'n',valeur:0}:null};
 const out=[];
 for(const r of R){const min=Math.min(...r.v.map(v=>v.x0))-H*6;
  let V=r.v.map(v=>({v,h:titre({...v,min:r.v.length>1?min:-1},r.c),x:lit(v,r.lab)})).filter(o=>o.x);
  const ro=o=>/securite|regime obl|\bss\b|\bamo\b|\bro\b/.test(nu(o.h))&&!/compl|mutuelle|total|\+/.test(nu(o.h));
  if(V.length>1&&V.some(ro)){V=V.filter(o=>!ro(o));const T=V.find(o=>/total/.test(nu(o.h)));if(T){T.x.secu=true;V=[T]}else V.forEach(o=>{if(o.x.secu===undefined&&/mutuelle|compl|amc/.test(nu(o.h)))o.x.secu=false})}
  for(const o of V)out.push({...o,lab:r.lab})}
 const bon=out.filter(o=>!o.x.ko),fmt=x=>x.type=='n'?'Pas de prise en charge':x.type=='p'?`${x.valeur} %`+(x.plafondAn?`, plafond ${x.plafondAn} € par an`:''):`${x.valeur} € par ${x.type=='s'?'semestre':'an'}`;
 const fin=o=>({trouve:true,type:o.x.type,valeur:o.x.valeur,secuIncluse:o.x.secu!==undefined?o.x.secu:secu,plafondAn:o.x.plafondAn||(o.x.type=='p'||o.x.type=='s'?cap:0)||null,citation:(o.lab.replace(o.v.t,'')+' : '+o.v.t).replace(/\s+/g,' ')});
 const sans=out.find(o=>o.x.sans);
 if(!bon.length)return{trouve:false,remarque:sans?`La ligne indique ${sans.x.sans} €, sans préciser si c'est par semestre ou par an. Choisissez ci-dessous.`:out.length?`La ligne combine plusieurs éléments (« ${out[0].v.t} »). Recopiez-la ci-dessous.`:"Le montant n'est pas lisible. Essayez une capture plus nette."};
 const vus=new Map();for(const o of bon)if(!vus.has(fmt(o.x)))vus.set(fmt(o.x),o);
 if(vus.size==1&&bon.length==out.length&&!flou)return fin(bon[0]);
 const choix=[...vus].map(([f,o])=>({...fin(o),nom:(o.h&&vus.size>1?o.h.slice(0,30)+' : ':'')+f}));
 return{trouve:false,choix,remarque:vus.size>1?'Plusieurs montants sont possibles. Touchez celui du contrat du patient.':flou?"La grille ne précise pas si cette ligne concerne l'orthodontie non remboursée par la Sécurité sociale. Touchez le montant s'il s'applique.":'Une partie de la ligne est illisible. Touchez le montant s\'il est exact.'}
};
