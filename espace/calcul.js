// Fabriqué par construire_espace.py à partir du site des devis
const TAR={consult:['Première consultation',23],bilan:['Bilan',350],bagues:['Semestre bagues',930],quad:['Semestre quad hélix',930],disj:['Semestre disjoncteur',930],tav:['Semestre Tavernier',930],plaque:['Semestre plaque palatine à vérin',930],gout:['Semestre gouttières, enfant ou ado',990],goutA:['Semestre gouttières, adulte',1752],pcon0:['Année de contention',720]
,bC:['Sécu, consultation : base',23],tC:['Sécu, consultation : taux (%)',60],bB:['Sécu, bilan : base',32.25],tB:['Sécu, bilan : taux (%)',60],bS:['Sécu, semestre : base',193.5],tS:['Sécu, semestre : taux (%)',100],b1:['Sécu, contention 1re année : base',161.25],t1:['Sécu, contention 1re année : taux (%)',100],b2:['Sécu, contention 2e année : base',107.5],t2:['Sécu, contention 2e année : taux (%)',60]};
const APP={bagues:'Bagues',gout:'Gouttières',quad:'Quad hélix',disj:'Disjoncteur',tav:'Tavernier',plaque:'Plaque palatine à vérin'};
const LST={inter:['quad','disj','tav','plaque','bagues','gout'],ado:['bagues','gout','quad','disj','tav','plaque'],ado16:['bagues','gout'],adulte:['bagues','gout']};
const TYP={inter:"Traitement d'interception",ado:'Enfant ou ado',ado16:'Ado de 16 ans ou plus',adulte:'Adulte'};
const D={nom:'',mail:'',type:'ado',app:'bagues',sem:'4',cont:false,con:'1',mens:'24',mt:'i',mv:'',plaf:'',inc:true};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const N=v=>Math.max(0,parseFloat(v)||0),r2=x=>Math.round(x*100)/100;
const eur=x=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(r2(x))?0:2}).format(r2(x));
function calcule(s,tar){
 const t=k=>N(tar[k]),kid=s.type=='inter'||s.type=='ado',ad=s.type=='adulte',n=+s.sem,ps=t(s.app=='gout'&&ad?'goutA':s.app),nc=s.type=='inter'||!s.cont?0:+s.con,pc=t('pcon0'),M=Math.max(1,Math.round(N(s.mens))||n*6);
 const L=[{k:'c',p:t('consult'),b:t('bC'),t:t('tC'),m:0},{k:'b',p:t('bilan'),b:t('bB'),t:t('tB'),m:0}];
 for(let i=0;i<n;i++)L.push({k:'s',p:ps,b:t('bS'),t:t('tS'),m:i*6});
 for(let y=1;y<=nc;y++)L.push({k:'r',p:pc,b:t('b'+y),t:t('t'+y),m:n*6+12*(y-1)});
 const used={},cap=s.mt=='a'?N(s.mv):N(s.plaf)||Infinity;
 for(const x of L){
  x.s=x.k=='c'||kid?Math.min(x.p,r2(x.b*x.t/100)):0;let u=0;const rest=x.p-x.s,y=Math.floor(x.m/12);
  if(x.k=='c')u=/[psa]/.test(s.mt)?x.b-x.s:0; // ticket modérateur
  else{
   if(s.mt=='p'&&(kid||x.k=='s'))u=x.b*N(s.mv)/100-(s.inc?x.s:0);
   if(s.mt=='s'&&x.k=='s')u=N(s.mv);
   if(s.mt=='a')u=rest;
   u=Math.min(u,cap-(used[y]||0));
  }
  x.u=r2(Math.min(rest,Math.max(0,u)));if(x.k!='c')used[y]=(used[y]||0)+x.u;
 }
 const S=k=>r2(L.reduce((a,x)=>a+x[k],0)),P=S('p'),Se=S('s'),Mu=S('u'),Re=r2(P-Se-Mu);
 // [étape, prix, unité, durée, détail]
 const sem=n*ps,ns=k=>`${k} semestre${k>1?'s':''}`,pay=[['Première consultation',eur(t('consult')),'','','à régler le jour même'],['Bilan',eur(t('bilan')),'','','à régler le jour même']];
 if(ad)pay.push(['Explication du plan de traitement',eur(ps),'','',"acompte : 1 semestre entier"]);
 const re=ad?sem-ps:sem;pay.push(re?["Pose de l'appareil",eur(re/M),'par mois',`pendant ${M} mois`,`${ns(ad?n-1:n)}, soit ${eur(re)}`]:["Pose de l'appareil",eur(0),'','',"déjà réglé par l'acompte"]);
 if(nc)pay.push(['Contention',eur(pc/12),'par mois',`pendant ${12*nc} mois`,`soit ${eur(pc*nc)}`]);
 // mensualités après remboursements : consultation, bilan et acompte se règlent à part
 const net=(k,d=0)=>r2(L.filter(x=>x.k==k).slice(d).reduce((a,x)=>a+x.p-x.s-x.u,0)),mm=[];
 if(re)mm.push({t:'Mensualités semestre',av:re/M,ap:net('s',ad?1:0)/M,m:M});
 if(nc)mm.push({t:'Mensualités contention',av:pc/12,ap:net('r')/(12*nc),m:12*nc});
 // les mêmes montants, avant et après, sont repris dans la chronologie
 const apres=s.mt=='i'?(kid?'après Sécurité sociale':''):'après remboursements';let q=0;if(apres)for(const e of pay)if(e[2])e[5]=eur(mm[q++].ap)+' '+apres;
 return{s,kid,ad,n,nc,pc,M,P,Se,Mu,Re,pay,unk:s.mt=='i',mm,
  ti:s.nom.trim()?'Devis de '+s.nom.trim():'Votre devis',
  des:[TYP[s.type],APP[s.app],`${n} semestre${n>1?'s':''}`,nc?`contention ${nc} an${nc>1?'s':''}`:'sans contention'].join(' · ')};
}
const CH=['#dcebf6','#fbe3e5','#fcf1c6','#fde3cc','#f3eadb'];
const W=[74,82,90,100,122,122,100,90,82,74];let xx=32;const T=W.map((w,i)=>{const k=(i-4.5)/4.5,o={x:xx,y:52-46*k*k,w,h:[92,102,122,112,132,132,112,122,102,92][i],c:xx+w/2};xx+=w;return o});
const TP=T.map(({x,y,w,h})=>`M${x+5} ${y+26}Q${x+7} ${y} ${x+w/2} ${y}T${x+w-5} ${y+26}L${x+w-2} ${y+h-20}Q${x+w-3} ${y+h} ${x+w-22} ${y+h}H${x+22}Q${x+3} ${y+h} ${x+2} ${y+h-20}Z`).join('');
function smile(r){
 const a=r.P?936*r.Se/r.P:0,b=r.P?936*r.Mu/r.P:0;
 return`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="195" viewBox="0 0 1000 195" role="img" aria-label="Sourire servant de jauge : Sécurité sociale en gris foncé, mutuelle en gris clair, reste à charge en blanc"><defs><clipPath id="cc"><path d="${TP}"/></clipPath></defs><g clip-path="url(#cc)"><rect width="1000" height="195" fill="#fff"/><rect x="32" width="${a}" height="195" fill="#8b8785"/><rect x="${32+a}" width="${b}" height="195" fill="#dedbd8"/></g><path d="${TP}" fill="none" stroke="#a5a09c" stroke-width="1.6"/><path d="M${T.map(q=>q.c+' '+(q.y+q.h*.5)).join('L')}" fill="none" stroke="#a5a09c" stroke-width="2.5"/>${T.map(q=>`<rect x="${q.c-13}" y="${q.y+q.h*.5-13}" width="26" height="26" rx="6" fill="#fff" stroke="#a5a09c" stroke-width="2"/><path d="M${q.c-13} ${q.y+q.h*.5}h26" stroke="#a5a09c" stroke-width="2.5"/>`).join('')}</svg>`}
const texts=r=>({kl:r.unk?'Reste à charge, avant mutuelle':'Reste à charge',
 kn:'Avant : ce que vous réglez au cabinet. '+(r.unk?(r.kid?'Après : une fois remboursé par la Sécurité sociale, mutuelle à confirmer. ':'Mutuelle à confirmer. '):'Après : une fois remboursé par '+(r.kid?'la Sécurité sociale et la mutuelle. ':'la mutuelle. '))+(r.ad?"La consultation, le bilan et l'acompte se règlent à part.":'La consultation et le bilan se règlent à part.'),
 leg:[['#8b8785','Sécurité sociale',eur(r.Se)],['#dedbd8','Mutuelle',r.unk?'À confirmer':eur(r.Mu)],['#ffffff','Reste à charge',eur(r.Re)]],
 warn:r.nc&&!r.pc?"Le prix de la contention n'est pas encore renseigné : il n'est pas compris dans ces montants.":'',
 note:'Les montants en grand sont à régler au cabinet, avant vos remboursements. '+(r.kid?"Attendez l'accord de votre caisse avant la pose. ":'')+"Estimation : seuls le devis signé et les réponses écrites de votre caisse et de votre mutuelle font foi."});
const cartes=r=>r.mm.map(o=>`<div class="mm"><span>${o.t}</span><p class="ar"><i>avant</i><b class="hl" style="--c:var(--jaune)">${eur(o.av)}</b>${r.unk&&!r.kid?'':`<svg viewBox="0 0 26 12" aria-hidden="true"><path d="M1 6H24M19 1.5L24 6L19 10.5" fill="none" stroke="#8d8884" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><i>après</i><b class="hl" style="--c:var(--bleu)">${eur(o.ap)}</b>`}</p><div><span class="pill">par mois, ${o.m} mois</span></div></div>`).join('');
const etapesPaiement=r=>r.pay.map(([a,b,u,w,c,ap],i)=>(i?`<li class="fl" aria-hidden="true"><svg viewBox="0 0 28 20"><path d="M2 10h22M16 3l8 7-8 7" fill="none" stroke="#a5968c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></li>`:'')+`<li class="st" style="--c:${CH[i]}"><span>${a}</span><b>${b}</b>${u?`<em>${u}</em>`:''}${ap?`<em class="ap">${ap}</em>`:''}${w?`<span class="pill">${w}</span>`:''}<small>${c}</small></li>`).join('');
export{TAR,APP,LST,TYP,N,eur,esc,calcule as calculer,smile,texts,cartes,etapesPaiement};
