{const $=i=>document.getElementById(i),J=864e5,eur=x=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(Math.round(x*100)/100)?0:2}).format(x);
const plusMois=(d,n)=>{const r=new Date(d);r.setDate(1);r.setMonth(r.getMonth()+n);r.setDate(Math.min(d.getDate(),new Date(r.getFullYear(),r.getMonth()+1,0).getDate()));return r},plusJours=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const F=(d,o)=>d.toLocaleDateString('fr-FR',o).replace(/(^| )1 (?=[a-zéû])/,'$11er '),jour=d=>F(d,{day:'numeric',month:'long',year:'numeric'}),s=(n,m)=>`${n} ${m}${n>1?'s':''}`;
const ouvre=d=>plusJours(d,{0:1,6:2}[d.getDay()]||0),t0=new Date();t0.setHours(0,0,0,0);
let P,page='suivi',quelle='';
// Tout se déduit de la date de pose, de la durée et des paiements prévus
function etat(){
 const auj=plusMois(t0,+$('temps').value),pose=ouvre(plusJours(plusMois(t0,-P.depuis),-9)),n=P.n,finS=plusMois(pose,6*n),mois=Math.min(6*n+12*P.nc,Math.max(0,(()=>{let k=0;while(k<200&&plusMois(pose,k+1)<=auj)k++;return k})()));
 const prel=[];for(let k=0;k<P.M;k++)prel.push({d:new Date(pose.getFullYear(),pose.getMonth()+1+k,5),m:P.mens,t:'s'});
 for(let k=0;k<12*P.nc;k++)prel.push({d:new Date(finS.getFullYear(),finS.getMonth()+1+k,5),m:P.menc,t:'c'});
 const dates={consult:ouvre(plusJours(pose,-80)),bilan:ouvre(plusJours(pose,-52)),plan:ouvre(plusJours(pose,-24))};
 const comptant=[{d:dates.consult,m:P.consult},{d:dates.bilan,m:P.bilan},...(P.acompte?[{d:dates.plan,m:P.acompte}]:[])];
 const tout=[...comptant,...prel],regle=tout.filter(x=>x.d<=auj).reduce((a,x)=>a+x.m,0),total=tout.reduce((a,x)=>a+x.m,0),reste=prel.filter(x=>x.d>auj);
 const rdv=[];for(let k=1;;k++){const d=ouvre(plusJours(pose,42*k));if(d>=plusJours(finS,-20))break;rdv.push({d,t:'Rendez-vous de contrôle',h:k%2?'16 h 30':'10 h 15'})}
 rdv.push({d:ouvre(finS),t:P.nc?"Retrait de l'appareil et contention":"Fin du traitement",h:'14 h 00'});for(let k=1;k<=2*P.nc;k++)rdv.push({d:ouvre(plusMois(finS,6*k)),t:'Contrôle de la contention',h:'9 h 30'});
 return{auj,pose,finS,mois,prel,dates,regle,total,reste,rdv:rdv.filter(x=>x.d>auj)}
}
const dent=(plein,fil)=>`<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M5 12Q6 2 20 2T35 12L37 36Q36 44 28 44H12Q4 44 3 36Z" fill="${plein==2?'#fde0c6':plein?'#d3e6f4':'#fff'}" stroke="#a5a09c" stroke-width="1.4"/><path d="M0 23H40" stroke="#a5a09c" stroke-width="1.8"/>${fil?'':'<rect x="14" y="17" width="12" height="12" rx="3" fill="#fff" stroke="#a5a09c" stroke-width="1.6"/>'}</svg>`;
function suivi(){
 const e=etat(),n=P.n,sem=Math.floor(e.mois/6),nr=e.reste.length,fini=e.auj>=(P.nc?plusMois(e.finS,12*P.nc):e.finS),r=e.rdv[0];
 $('bj').textContent='Bonjour '+P.nom;$('des').textContent=$('des2').textContent=P.des;
 $('lt').textContent=$('temps').value=='0'?"Avancer dans le temps : aujourd'hui":`Avancer dans le temps : ${jour(e.auj)}`;
 $('trio').innerHTML=[['#f3bf95','#fff7f0','Prochain rendez-vous',r?F(r.d,{weekday:'long',day:'numeric',month:'long'}):'Aucun',r?`à ${r.h}, ${r.t.toLowerCase()}`:'Votre suivi est terminé'],['#ecdc98','#fffbec','Reste à payer',eur(e.total-e.regle),`sur ${eur(e.total)}`],['#b5d0e4','#f5fafd','Prélèvements restants',nr,nr?`prochain le ${F(e.reste[0].d,{day:'numeric',month:'long'})}`:'tout est réglé']].map(([b,f,a,v,c])=>`<div style="--b:${b};--f:${f}"><span>${a}</span><b>${v}</b><span class="small soft">${c}</span></div>`).join('');
 const L=[['Première consultation','ok',jour(e.dates.consult)],['Bilan','ok',jour(e.dates.bilan)]];if(P.acompte)L.push(['Explication du plan de traitement','ok',jour(e.dates.plan)]);L.push(["Pose de l'appareil",'ok',jour(e.pose)]);
 const bloc=(nom,deb,nb,fil)=>{const f=e.mois-deb,st=f>=nb?'ok':f>=0&&!fini?'ici':'av',d=plusMois(e.pose,deb),z=plusMois(e.pose,deb+nb);
  L.push([nom,st,st=='ici'?`Vous êtes ici : mois ${f+1} sur ${nb}. Jusqu'au ${jour(z)}.`:st=='ok'?`Terminé le ${jour(z)}`:`À partir du ${jour(d)}`,`<div class="dents ${nb>6?'douze':''}" role="img" aria-label="${Math.max(0,Math.min(nb,f))} mois passés sur ${nb}">${Array.from({length:nb},(_,i)=>dent(i<f?1:i==f&&st=='ici'?2:0,fil)).join('')}</div>`])};
 for(let i=0;i<n;i++)bloc(`Semestre ${i+1} sur ${n}`,6*i,6);
 for(let i=0;i<P.nc;i++)bloc(P.nc>1?`Contention, année ${i+1}`:'Contention',6*n+12*i,12,1);
 L.push(['Fin du suivi',fini?'ok':'av','']);
 $('frise').innerHTML=L.map(([a,st,c,d=''],i)=>`<li class="${st}"${st=='ici'?' aria-current="step"':''}><span class="rond">${st=='ok'?'✓':i+1}</span><div><h3>${a}</h3><p>${c}</p>${d}</div></li>`).join('');
 $('rdv').innerHTML=e.rdv.slice(0,3).map(x=>`<li><span class="date"><b>${x.d.getDate()}</b>${F(x.d,{month:'short'})}</span><span>${F(x.d,{weekday:'long'})} à ${x.h}<br><span class="soft">${x.t}</span></span></li>`).join('')||'<li>Aucun rendez-vous prévu.</li>';
 const rs=e.reste.filter(x=>x.t=='s').length,rc=nr-rs,pc=Math.round(100*e.regle/e.total);
 $('paie').innerHTML=`<div class="barre" role="img" aria-label="${pc} % du traitement réglé"><i style="width:${pc}%"></i></div><dl class="lignes">${[['Déjà réglé',eur(e.regle)],['Reste à payer',eur(e.total-e.regle)],...(rs?[[`Semestres : ${s(rs,'prélèvement')}`,`${eur(P.mens)} par mois`]]:[]),...(rc?[[`Contention : ${s(rc,'prélèvement')}`,`${eur(P.menc)} par mois`]]:[]),...(nr?[['Prochain prélèvement',jour(e.reste[0].d)]]:[])].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="small soft">Montants réglés au cabinet, avant vos remboursements.</p>`;
}
async function fiche(){
 const L=[[P.fiche,'Mon appareil : '+P.app],...(P.nc?[['contention','La contention, après le traitement']]:[])];if(!L.some(x=>x[0]==quelle))quelle=L[0][0];const q=quelle;
 $('choixf').innerHTML=L.map(([k,l])=>`<button type="button" data-f="${k}" aria-pressed="${k==q}">${l}</button>`).join('');
 $('corps').className='fiche'+(/goutA|contention/.test(q)?' adulte':'');
 try{const r=await fetch(`fiches/${q}.html`);if(!r.ok)throw 0;const h=await r.text();if(q==quelle)$('corps').innerHTML=h}catch{$('corps').textContent="La fiche n'a pas pu s'ouvrir. Vérifiez la connexion, puis réessayez."}
}
function dessine(){for(const p of['suivi','devis','fiche'])$(p).hidden=p!=page;document.querySelectorAll('[data-p]').forEach(b=>b.dataset.p==page?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));suivi();for(const k of['keys','kn','smile','leg','time','note'])$(k).innerHTML=P.vue[k];if(page=='fiche')fiche()}
function choisit(){P=PATIENTS[$('qui').value];$('temps').value=0;$('temps').max=6*P.n+12*P.nc-P.depuis+1;quelle='';$('corps').textContent='';dessine()}
$('qui').innerHTML=PATIENTS.map((p,i)=>`<option value="${i}">${p.qui}</option>`).join('');
$('qui').onchange=choisit;$('temps').oninput=suivi;
document.addEventListener('click',e=>{const a=e.target.closest('[data-p]'),b=e.target.closest('[data-f]');if(a){page=a.dataset.p;dessine();scrollTo(0,0)}if(b){quelle=b.dataset.f;fiche()}});
choisit()}
