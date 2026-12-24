// Sur téléphone : ouvre le menu de partage avec la fiche déjà jointe.
// La fiche est préparée d'avance, car le téléphone n'ouvre ce menu que juste après l'appui.
{const $=i=>document.getElementById(i),MOBILE=/iPhone|iPad|iPod|Android/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let pret=null,de=null;
async function prepare(){const r=devis.r;if($('s3').hidden||de===r)return;de=r;pret=null;try{const b=await devis.fiche();if(de===r)pret=new File([b],'devis-orthodontie.pdf',{type:'application/pdf'})}catch{if(de===r)de=null}}
if(MOBILE&&navigator.canShare){
 new MutationObserver(prepare).observe($('time'),{childList:true});prepare();
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('#aMail');if(!a?.hasAttribute('href'))return;
  if(!pret||de!==devis.r||!navigator.canShare({files:[pret]}))return; // repli : téléchargement
  e.preventDefault();e.stopImmediatePropagation();
  const m=devis.r.s.mail.trim();navigator.clipboard?.writeText(m).catch(()=>{});
  $('ms').textContent=`Choisissez Mail : la fiche est jointe. Collez l'adresse ${m} dans « À ».`;
  navigator.share({files:[pret],title:"Votre devis d'orthodontie - Cabinet Victor Hugo",text:devis.mot}).catch(x=>{$('ms').textContent=x.name==='AbortError'?'Annulé.':"Le menu ne s'est pas ouvert. Téléchargez le PDF, puis joignez-le à un e-mail."});
 },true)}}
