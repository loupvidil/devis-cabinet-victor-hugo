// Règles communes : ce que chaque formulaire a le droit d'enregistrer. Utilisées par le serveur, qui fait foi.
export class Refus extends Error{constructor(m,code=400){super(m);this.code=code}}
const TYPES=['inter','ado','ado16','adulte'],APPS=['bagues','gout','quad','disj','tav','plaque'];
export const CLES_TARIF=['consult','bilan','bagues','quad','disj','tav','plaque','gout','goutA','pcon0','bC','tC','bB','tB','bS','tS','b1','t1','b2','t2'];
const nb=(v,min,max,nom,entier)=>{const n=typeof v=='string'&&v.trim()?Number(v):v;if(typeof n!='number'||!Number.isFinite(n)||n<min||n>max||entier&&!Number.isInteger(n))throw new Refus(`${nom} : valeur incorrecte.`);return n};
const choix=(v,l,nom)=>{if(!l.includes(v))throw new Refus(`${nom} : choix incorrect.`);return v};
const texte=(v,max,nom,vide)=>{const s=typeof v=='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').trim():'';if(!s&&!vide)throw new Refus(`${nom} : à remplir.`);if(s.length>max)throw new Refus(`${nom} : trop long.`);return s};
const jour=(v,nom)=>{if(!v)return'';const d=/^\d{4}-\d{2}-\d{2}$/.test(v)?new Date(v+'T00:00:00Z'):0;if(!d||isNaN(d)||d.toISOString().slice(0,10)!=v||v<'2000'||v>'2100')throw new Refus(`${nom} : date incorrecte.`);return v};
export function traitement(o={}){
 const type=choix(o.type,TYPES,'Type de traitement'),app=choix(o.app,APPS,'Appareil');
 if((type=='adulte'||type=='ado16')&&!['bagues','gout'].includes(app))throw new Refus('Appareil : choix incorrect pour cet âge.');
 const tar={};for(const k of CLES_TARIF)tar[k]=nb(o.tar?.[k],0,20000,'Tarif');
 return{nom:texte(o.nom,60,'Nom du patient'),type,app,sem:nb(o.sem,1,6,'Nombre de semestres',1),mens:nb(o.mens,1,60,'Nombre de mensualités',1),cont:type!='inter'&&o.cont===true,con:nb(o.con,1,2,'Durée de la contention',1),tar}}
export function mutuelle(o={}){
 const mt=choix(o.mt,['i','n','p','s','a'],'Remboursement'),v=/[psa]/.test(mt);
 return{mt,mv:v?nb(o.mv,mt=='p'?1:0,mt=='p'?2000:20000,'Remboursement'):0,plaf:/[ps]/.test(mt)&&o.plaf?nb(o.plaf,0,50000,'Plafond'):0,inc:o.inc!==false,cite:texte(o.cite,300,'Texte lu',1)}}
export function agenda(o={}){
 const e={};for(const[k,n]of[['consult','Première consultation'],['bilan','Bilan'],['plan','Explication du plan'],['pose',"Pose de l'appareil"],['prel','Premier prélèvement']])e[k]=jour(o.etapes?.[k],n);
 if(!Array.isArray(o.rdv)||o.rdv.length>100)throw new Refus('Rendez-vous : liste incorrecte.');
 const rdv=o.rdv.map(r=>{const d=jour(r?.d,'Rendez-vous');if(!d)throw new Refus('Rendez-vous : indiquez la date.');if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.h))throw new Refus("Rendez-vous : indiquez l'heure.");return{d,h:r.h,t:texte(r.t,80,'Motif du rendez-vous')}}).sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h));
 return{etapes:e,rdv}}
export function identifiants(id,mdp){
 id=typeof id=='string'?id.trim().toLowerCase():'';
 if(!/^[a-z0-9._@+-]{4,60}$/.test(id))throw new Refus("Identifiant : 4 caractères au moins, sans espace ni accent.");
 if(typeof mdp!='string'||mdp.length<12)throw new Refus('Mot de passe : 12 caractères au moins.');
 if(mdp.length>200)throw new Refus('Mot de passe : trop long.');
 const m=mdp.toLowerCase();if(m.includes(id)||new Set(m).size<6||/motdepasse|password|azerty|qwerty|123456789|victorhugo/.test(m))throw new Refus('Mot de passe trop facile à deviner. Essayez plusieurs mots sans lien entre eux.');
 return{id,mdp}}
