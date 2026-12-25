// node compte-rendu/essais.js : phrases types et compte rendu attendu.
const {analyser} = require('./analyse.js');
const E = [
['exemple du cabinet', '', `Rdv du jour:
- recoller 33 plus médiale
- - stripping de 33 à 43
- 14w25 sup et inf
- Chaînette serrée inf de 43 à 33
Et ce qui est prévu :
- 18w25 niti sup et inf
- Tim cl2 gauche bélier 24h/24
- T'il cl2 droite ourson Nuit`,
 ['Recoller 33 plus médiale','Stripping de 33 à 43','14x25 sup et inf','Chaînette serrée inf de 43 à 33'], ['18x25 niti sup et inf','TIM cl2 gauche bélier 24h/24','TIM cl2 droite ourson nuit']],
['tout en lettres', '', `on a recollé la trente-trois plus médiale, stripping de trente-trois à quarante-trois trois dixièmes, quatorze vingt-cinq niti en haut et en bas, la prochaine fois dix-huit vingt-cinq TMA en haut`,
 ['Recoller 33 plus médiale','Stripping de 33 à 43 (0,3 mm)','14x25 niti sup et inf'], ['18x25 TMA sup']],
['conversation', '', `Bonjour, installe-toi. Alors l'hygiène n'est pas très bonne, les gencives sont un peu gonflées. Il faut bien brosser matin et soir. Est-ce que tu portes tes élastiques ? Tu les oublies parfois les élastiques.
La dernière fois on avait mis un 0,14 niti. Aujourd'hui en haut on met un 16x25 niti et en bas un 0,18 acier. Le fil est sorti de la 17. On ne fait pas de stripping. On active le coil entre 13 et 15.
La prochaine fois on posera une chaînette espacée en haut de 16 à 26. On se revoit dans 6 semaines rendez-vous dans 6 semaines.`,
 ['Hygiène : insuffisante, gingivite, conseils de brossage','Port des élastiques : irrégulier','16x25 niti sup','18 acier inf','Fil sorti de la bague 17','Activation du coil entre 13 et 15'], ['Chaînette espacée sup de 16 à 26','RDV dans 6 semaines']],
['élastiques', 'bagues', `élastiques classe 2 à gauche en bélier jour et nuit et classe 3 à droite en ourson la nuit. élastiques trapèze antérieur kangourou nocturne. élastiques en M écureuil des deux côtés 24 heures sur 24. élastiques de recentrage des milieux Road Runner la nuit. élastiques de béance caille. élastiques verticaux triangle à droite ourson`,
 ['TIM cl2 gauche bélier 24h/24','TIM cl3 droite ourson nuit','Élastiques trapèze antérieur kangourou nuit','Élastiques en M droite et gauche écureuil 24h/24','Élastiques de recentrage des milieux Road Runner nuit','Élastiques béance caille','Élastiques verticaux triangle droite ourson'], []],
['arcs ronds', '', `arc 0,12 niti sup. fil de 14 en bas. 0.13 niti en haut. dix-neuf vingt-cinq acier inf. chaînette de dérotation sur la 14 et la 24`,
 ['12 niti sup','14 inf','13 niti sup','19x25 acier inf','Chaînette de dérotation 14 et 24'], []],
['gouttières', '', `Hygiène très bonne. On en est à la gouttière numéro 12 sur 24. Les gouttières ne sont pas bien adaptées sur la 12 et la 22, il faut mâchouiller des chewies. On repose le taquet sur la 13. On change de gouttières tous les dix jours. Stripping entre 33 et 34 de 0,2 mm`,
 ['Hygiène : très bonne','Gouttière n° 12/24','Inadaptation gouttière sur 12 et 22','Mâchouiller des chewies sur 12 et 22','Repose taquet 13','Changer de gouttières tous les 10 jours','Stripping entre 33 et 34 (0,2 mm)'], []],
['tavernier', '', `Le Tavernier est bien porté toutes les nuits. Le surplomb est à cinq millimètres et demi. Prochaine fois Tavernier port 12 heures`,
 ['Surplomb : 5,5 mm','Tavernier : port nocturne, assiduité bonne'], ['Tavernier : port 12h']],
['quad', '', `quad hélix retouche et expansion. Prochain rendez-vous dépose du quad hélix`, ['Quad hélix : retouche, expansion'], ['Quad hélix : dépose']],
['disjoncteur', '', `On continue l'activation du disjoncteur un tour par jour. La prochaine fois on arrête l'activation du disjoncteur`, ["Disjoncteur : continuer l'activation, 1 tour par jour"], ["Disjoncteur : arrêt de l'activation"]],
['disjoncteur non renommé', 'disj', `on continue deux tours par jour`, ["Disjoncteur : continuer l'activation, 2 tours par jour"], []],
['plaque', '', `plaque palatine à vérin, un tour par jour`, ['Plaque palatine à vérin : 1 tour par jour'], []],
['ordonnances', 'bagues', `Fais une ordonnance d'extraction de 14 et 24. Il faut une ordonnance pour l'avulsion des dents de sagesse. Fais-moi un courrier pour le dégagement et la mise en traction de la 23. Ordonnance pour une freinectomie. Et un courrier pour l'orthophoniste`,
 ['Ordonnance : extraction 14 et 24','Ordonnance : avulsion des dents de sagesse','Ordonnance : dégagement','Ordonnance : mise en traction 23','Ordonnance : freinectomie',"Ordonnance : séances chez l'orthophoniste"], [], ['extraction','dds','degagement','traction','frein','ortho']],
['pas de demande, pas de courrier', 'bagues', `la prochaine fois extraction de la 14`, [], ['Extraction 14'], []],
['première consultation', 'consult', `Envoyé par le dentiste. Classe 2 division 2 squelettique, endoalvéolie maxillaire, denture mixte, hypodivergent, respiration buccale. Disjoncteur un semestre puis Tavernier un semestre suivi de séances chez l'orthophoniste`,
 ['Motif de consultation : envoyé par dentiste','Cl2.2 squelettique / endoalvéolie max / denture mixte / hypodivergent / respiration buccale'], ["Disjoncteur 1 semestre puis Tavernier 1 semestre, suivi de séances chez l'orthophoniste"], []],
['consultation, exemple écrit', '', `- Motif de consultation : envoyé par dentiste
- Cl2.2 squelettique / endoalveolie max /denture mixte / hypodivergent/ respiration buccal
- Un semestre de disjoncteur puis 2 semestres de bagues`,
 ['Motif de consultation : envoyé par dentiste','Cl2.2 squelettique / endoalvéolie max / denture mixte / hypodivergent / respiration buccale'], ['Disjoncteur 1 semestre puis bagues 2 semestres']],
['phrase coupée par l\'écoute', '', `chaînette serrée en bas\nde 43 à 33\non met un 16 25 niti\nen haut`, ['Chaînette serrée inf de 43 à 33','16x25 niti sup'], []],
['changement d\'élastique', '', `les élastiques sont bien portés, classe 2 gauche on passe de ourson à bélier. le stripping n'a pas été fait`, ['Port des élastiques : bon','TIM cl2 gauche bélier'], []],
['bavardage', '', `C'est cool, tu as passé de bonnes vacances ? Tu as 14 ans maintenant. Tu es en classe de 3e ?`, [], []]
];
let ko = 0;
for (const [nom, type, texte, j, p, c] of E) {
  const r = analyser(texte, {type}), a = JSON.stringify([r.jour.map(x => x.t), r.prevu.map(x => x.t), ...(c ? [r.courriers.map(x => x.acte)] : [])]), b = JSON.stringify([j, p, ...(c ? [c] : [])]);
  if (a !== b) { ko++; console.log(`RATÉ ${nom}\n  obtenu  ${a}\n  attendu ${b}`); }
}
console.log(`${E.length - ko}/${E.length} essais réussis`);
process.exitCode = ko ? 1 : 0;
