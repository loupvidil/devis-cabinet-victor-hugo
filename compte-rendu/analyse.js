// Transforme ce qui a été dit pendant un rendez-vous en lignes courtes de compte rendu.
// Aucun envoi : tout est fait ici, par reconnaissance des termes d'orthodontie.
// analyser(texte, {type, elastiques}) -> {type, jour:[ligne], prevu:[ligne], courriers:[...], reste:[phrase]}
(function (racine) {
'use strict';

/* ---------- Mise à plat du texte ---------- */
const UNITES = {zero:0, deux:2, trois:3, quatre:4, cinq:5, six:6, sept:7, huit:8, neuf:9, dix:10, onze:11, douze:12, treize:13, quatorze:14, quinze:15, seize:16};
const DIZAINES = {vingt:20, vingts:20, trente:30, quarante:40, cinquante:50, soixante:60};

// « trente-trois » -> 33, « dix-huit vingt-cinq » -> 18 25. « un » reste un article.
function nombres(t) {
  const m = t.replace(/([a-z])-(?=[a-z])/g, '$1 ').split(/(\s+|[^a-z0-9]+)/), out = [];
  const mot = k => m[k * 2], vide = k => /^\s+$/.test(m[k * 2 - 1] || '');
  const n = Math.ceil(m.length / 2);
  for (let i = 0; i < n; i++) {
    let v = null, j = i;
    const w = mot(i);
    if (w === 'quatre' && vide(i + 1) && /^vingts?$/.test(mot(i + 1))) { v = 80; j = i + 1; }
    else if (w in DIZAINES) v = DIZAINES[w];
    if (v !== null) {
      const max = v === 60 || v === 80 ? 19 : 9;
      if (vide(j + 1) && mot(j + 1) === 'et' && vide(j + 2) && /^(un|une|onze)$/.test(mot(j + 2))) { v += mot(j + 2) === 'onze' ? 11 : 1; j += 2; }
      else if (vide(j + 1) && UNITES[mot(j + 1)] > 0 && UNITES[mot(j + 1)] <= max) {
        v += UNITES[mot(j + 1)]; j++;
        if (v % 10 === 0 && vide(j + 1) && UNITES[mot(j + 1)] >= 7 && UNITES[mot(j + 1)] <= 9) { v += UNITES[mot(j + 1)]; j++; }
      }
    } else if (w in UNITES) {
      v = UNITES[w];
      if (v === 10 && vide(j + 1) && UNITES[mot(j + 1)] >= 7 && UNITES[mot(j + 1)] <= 9) { v += UNITES[mot(j + 1)]; j++; }
    }
    out.push(v === null ? w : String(v), m[j * 2 + 1] || '');
    i = j;
  }
  return out.join('');
}

function plat(s) {
  let t = s.toLowerCase().replace(/[’`]/g, "'").replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  t = nombres(t);
  t = t.replace(/(\d)\s*(?:virgule|point)\s*(\d)/g, '$1,$2')
    .replace(/millimetres?/g, 'mm')
    .replace(/(\d+)\s*mm et demie?/g, '$1,5 mm').replace(/(\d+) et demie?\s*(?:mm)?/g, '$1,5 mm')
    .replace(/(\d)\s*dixiemes?(?: de mm)?/g, '0,$1 mm')
    .replace(/\b(?:un|1) demi[- ]mm\b/g, '0,5 mm')
    .replace(/\bni[- ]?ti\b|\bnitt?[iy]\b|\bnitinol\b|\bnickel[- ]titane?\b|\bn\.? ?i\.? ?t\.? ?i\b/g, 'niti')
    .replace(/\bt\.? m\.? a\b\.?|\bt\.m\.a\b\.?|\bbeta[- ]titane\b/g, 'tma').replace(/\binox\b/g, 'acier')
    .replace(/\bclasses?\s+(?:de\s+)?(iii|ii|i)\b/g, (_, r) => 'classe ' + r.length)
    .replace(/\bclasses?\s+(\d)/g, 'classe $1').replace(/\bcl\.?\s?([123])/g, 'classe $1').replace(/\bclasse une?\b/g, 'classe 1')
    .replace(/\bchain(?:e|es|ette|ettes)\b(?:\s+elastiques?)?|\bch[ae]i?nn?ettes?\b(?:\s+elastiques?)?/g, 'chainette')
    .replace(/\broa?de?[ -]?run+er?s?\b/g, 'road runner')
    .replace(/\bt\.i\.m\b\.?|\bt i m\b|\btims\b|\bt'il (?=classe)/g, 'tim ');
  // Arcs : tout devient « arc14x25 » ou « arc14 », pour ne jamais les confondre avec des dents
  const z = '(?:0[,.]\\s?|[,.]|0\\s?)?';
  t = t.replace(new RegExp(`(\\b[a-z']+\\s+)?${'(?<![\\d,.])'}${z}(14|16|17|18|19|21)(\\s*[x×w*]\\s*|\\s+(?:par|fois|sur)\\s+|\\s*[/.-]\\s*|\\s+|)${z}(22|25)\\b(?!\\s*(?:mm|jours|h\\b))`, 'g'),
    (tout, avant, a, sep, b) => {
      const sur = /[x×w*]|par|fois/.test(sep);
      if (!sur && /^(?:recoll\w*|dents?|bagues?|la|les|des|taquets?|extraction|avulsion|sur|et|entre)\s/.test(avant || '')) return tout;
      return (avant || '') + `arc${a}x${b}`;
    });
  const R = '(1[2-8]|20)', mat = '(?:niti|tma|acier|rond)';
  t = t.replace(new RegExp(`(?<![\\d,.])(?:0?[,.]0?|0\\s?)${R}\\b(?!\\s*mm|[,\\d])`, 'g'), 'arc$1')
    .replace(new RegExp(`(?<![\\da-z,.])${R}(?=\\s+(?:en\\s+)?${mat}\\b)`, 'g'), 'arc$1')
    .replace(new RegExp(`(\\b(?:arcs?|fils?|${mat})\\s+(?:(?:en|de|du|un|rond|niti|tma|acier|sup\\w*|inf\\w*|haut|bas)\\s+){0,4})${R}\\b(?!\\s*mm)`, 'g'), '$1arc$2');
  return t;
}

/* ---------- Petites lectures communes ---------- */
const vir = s => String(s).replace('.', ',');
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
const cherche = (t, table) => table.filter(([, re]) => re.test(t)).map(([n]) => n);

function arcade(t) {
  const s = /\bsup(?:erieure?s?)?\b|\bhaut\b|\bmaxillaires?\b|\bmax\b/.test(t), i = /\binf(?:erieure?s?)?\b|\bbas\b|\bmandib\w*/.test(t);
  if (s && i || /\b(?:2|deux) (?:arcades|arcs|machoires)\b|\bbimax/.test(t)) return 'sup et inf';
  return s ? 'sup' : i ? 'inf' : '';
}
function cote(t) {
  const g = /\bgauches?\b/.test(t), d = /\bdroite?s?\b/.test(t);
  if (g && d || /\b2 cotes\b|\bbilatera/.test(t)) return 'droite et gauche';
  return g ? 'gauche' : d ? 'droite' : '';
}
const D = '(?:[1-4][1-8]|[5-8][1-5])';
const sansDurees = t => t
  .replace(/\barc\d\d(?:x\d\d)?/g, ' ').replace(/\b24\s*h?(?:eures)?\s*(?:\/|sur)\s*24\s*h?(?:eures)?\b/g, ' ')
  .replace(/\d+(?:,\d+)?\s*(?:h\b|heures?|jours?|semaines?|mois|ans?\b|mm\b|tours?|semestres?|%)/g, ' ')
  .replace(/(?:gouttieres?|aligneurs?|numeros?|n°)\s*(?:n°|numero)?\s*\d+(?:\s*(?:sur|\/|a)\s*(?:la\s+)?\d+)?/g, ' ');
// « 33 plus médiale, 34 et de 43 à 33 »
function dents(t, detail) {
  const s = sansDurees(t), vus = [], re = new RegExp(`(?:\\b(entre)\\s+(?:la\\s+)?)?(?<![\\d,.])(${D})\\b(?!,\\d)(?:\\s*(a|-|jusqu'a|et)\\s*(?:la\\s+)?(${D})\\b)?(\\s+(?:un peu\\s+)?plus\\s+(?:en\\s+|vers\\s+(?:le\\s+|la\\s+)?)?[a-z]+)?`, 'g');
  let m;
  const q = x => detail && x ? ' ' + accents(x.trim()) : '';
  while (m = re.exec(s)) {
    if (m[4] && m[1]) vus.push(`entre ${m[2]} et ${m[4]}`);
    else if (m[4] && m[3] !== 'et') vus.push(`de ${m[2]} à ${m[4]}`);
    else if (m[4]) { vus.push(m[2]); re.lastIndex = m.index + m[0].length - (m[5] || '').length - m[4].length; }
    else vus.push(m[2] + q(m[5]));
  }
  if (!vus.length && (m = /\bde ([2-7]) a ([2-7])\b/.exec(s))) vus.push(`de ${m[1]} à ${m[2]}`);
  const u = [...new Set(vus)];
  return u.length > 1 ? u.slice(0, -1).join(', ') + ' et ' + u[u.length - 1] : u[0] || '';
}
function accents(s) {
  const T = {mediale:'médiale', medial:'médial', mesiale:'mésiale', mesial:'mésial', mesialee:'mésialée', distalee:'distalée'};
  return s.replace(/[a-z]+/g, w => T[w] || w);
}
const mm = t => { const m = /(\d+(?:[,.]\d+)?)\s*mm\b/.exec(t); return m ? vir(m[1]) + ' mm' : ''; };
function port(t) {
  if (/\b24\s*h?(?:eures)?\s*(?:\/|sur)\s*24|\bjour et (?:la )?nuit|\bnuit et (?:le )?jour|en permanence|tout le temps|journee et (?:la )?nuit/.test(t)) return '24h/24';
  const m = /\b(\d{1,2})\s*h(?:eures?)?\b/.exec(t);
  if (m) return m[1] + 'h';
  return /\bnuits?\b|\bnocturne|\bpour dormir/.test(t) ? 'nuit' : '';
}
const CONSIGNE = /\bfau(?:t|dra|drait)\b|\bfalloir\b|\bdoi[st]\b|\bdevr\w+|\bpens(?:e|es|er|ez)\b|\bessai\w*|\bcontinue[rz]?\b/;
function assiduite(t) {
  if (!/assidu|\bport|\bmis\b|\bmet\w*\b|oubli|regulier/.test(t)) return '';
  if (/\bpas (?:assez |trop |beaucoup |vraiment |du tout |tres |bien )?(?:porte|mis|assidu|regulier)|jamais|insuffisan|mauvais|\bpeu (?:assidu|porte)|\bne\b.{0,14}\b(?:porte|met)\w* (?:pas|plus)/.test(t)) return 'insuffisante';
  if (/\b(?:a|as|avez|sont|est) (?:tres )?bien (?:porte|mis)/.test(t)) return /tres bien/.test(t) ? 'très bonne' : 'bonne';
  if (/oubli|irregulier|parfois|de temps en temps|moyen|un jour sur/.test(t)) return /\bjamais oubli|pas oubli/.test(t) ? 'bonne' : 'irrégulière';
  if (CONSIGNE.test(t)) return '';
  if (/tres (?:bien|assidu|bonne)|parfait|excellent/.test(t)) return 'très bonne';
  return /assidu|\bbien (?:porte|mis)|\bport\w* (?:tres )?bien|\bregulier|tous les (?:jours|soirs)|toutes les nuits|\bbonne?\b/.test(t) ? 'bonne' : '';
}
const NEG = /\b(?:pas (?:de |d'|besoin (?:de |d')?|fait (?:de |d')?|mis (?:de |d')?|du |encore (?:de |d')?)?|sans |aucune? |ni )(?:le |la |les |un |une |des )?$/;

/* ---------- Appareils et leurs actions ---------- */
const APPAREILS = {
  quad: ['Quad hélix', /\bquad\b(?:[ -]?h?elix)?|\bquad?h?elix\b|\bcad[ -]?h?elix\b/g],
  disj: ['Disjoncteur', /\bdisjonct\w*/g],
  tav: ['Tavernier', /\btaverniers?\b/g],
  plaque: ['Plaque palatine à vérin', /\bplaques?\s+(?:palatine|a verin)(?:\s+a verin)?|\bverins?\b/g]
};
function actions(k, t) {
  const a = [], met = (re, s) => { if (re.test(t)) a.push(s); };
  const stop = /\b(?:stop\w*|arret\w*|fin)\b.{0,25}\b(?:activ|tour|vis|verin|disjonct)|\bactivation\w* (?:terminee?|finie?)|\bn'active\w* plus/.test(t);
  met(/\b(?:pose|poser|pos(?:e|ee|ons)|scell\w*|mise en place|on (?:a )?mis|on met)\b(?! d')/, 'pose');
  if (k === 'quad') { met(/retouch\w*|reactiv\w*/, 'retouche'); met(/expansion/, 'expansion'); met(/contraction/, 'contraction'); }
  if (k === 'disj' || k === 'plaque') {
    if (stop) a.push("arrêt de l'activation");
    else {
      const m = /\b(\d+|une?|un demi|demi)[ -]?(?:quarts? de )?tours?\b(?:.{0,12}?(par jour|\/ ?j(?:our)?|par semaine|tous les (\d+) jours|chaque jour))?/.exec(t);
      const n = m && (/^\d/.test(m[1]) ? +m[1] : /demi/.test(m[1]) ? '1/2' : 1);
      const tour = m ? `${n} ${/quart/.test(m[0]) ? 'quart de ' : ''}tour${n > 1 ? 's' : ''}` + (/semaine/.test(m[2] || '') ? ' par semaine' : m[3] ? ` tous les ${m[3]} jours` : ' par jour') : '';
      const act = /continu\w*|poursui\w*/.test(t) && (m || /activ/.test(t)) ? "continuer l'activation" : /activ/.test(t) ? 'activation' : '';
      if (act) a.push(act); if (tour) a.push(tour);
    }
  }
  if (k === 'tav') {
    const p = port(t), s = assiduite(t);
    if (p) a.push('port ' + (p === 'nuit' ? 'nocturne' : p)); if (s) a.push('assiduité ' + s);
  }
  met(/\bdepos\w*|\benlev\w*|\bretir\w*|\bdescell\w*/, 'dépose');
  return a;
}

/* ---------- Ce qui se demande par courrier ---------- */
const ACTES = {
  dds: ['avulsion des dents de sagesse', /\b(?:(?:avulsion|extraction)s?\s+(?:des\s+)?|(?:extraire|enlever|retirer|arracher)\s+(?:les\s+|ses\s+)?)?(?:\bdents? de sagesse\b|\bdds\b|\bd\.d\.s\b|\bd d s\b)/g],
  extraction: ['extraction', /\bextractions?\b|\bavulsions?\b|\bextraire\b|\barracher\b/g],
  traction: ['mise en traction', /\b(?:mise|mettre)\b.{0,16}\ben traction\b|\btraction (?:chirurgicale|de la)\b/g],
  degagement: ['dégagement', /\bdegage(?:ments?|r)\b/g],
  frein: ['freinectomie', /\bfr[ei]+n?ectomies?\b|\bsection du frein\b|\bfrein (?:lingual|labial)\b/g],
  ortho: ["séances chez l'orthophoniste", /\borthophoni\w*/g],
  orl: ['avis ORL', /\bo\.?r\.?l\b\.?/g],
  kine: ['kinésithérapie maxillo-faciale', /\bkine\w*/g],
  detartrage: ['détartrage', /\bdetartrage\w*/g]
};
const DEMANDE = /\bordonnances?\b|\bcourriers?\b|\blettres?\b|\bprescri\w*/;

/* ---------- Première consultation ---------- */
const DIAG = [
  ['endoalvéolie', /\bendo[ -]?alveol\w*/], ['endognathie', /\bendognath\w*/], ['exoalvéolie', /\bexo[ -]?alveol\w*/],
  ['proalvéolie', /\bpro[ -]?alveol\w*/], ['rétroalvéolie', /\bretro[ -]?alveol\w*/],
  ['rétromandibulie', /\bretro[ -]?mandibul\w*|\bretrognath\w*/], ['promandibulie', /\bpro[ -]?mandibul\w*|\bprognath\w*/],
  ['rétromaxillie', /\bretro[ -]?maxil\w*/], ['promaxillie', /\bpro[ -]?maxil\w*/],
  ['articulé inversé', /\b(?:articule|occlusion)\w* (?:inverse|croise)e?\w*/], ['supraclusion', /\bsupr[ae][ -]?c?clusion\b/], ['béance', /\bbeances?\b/],
  ['encombrement', /\bencombrement\w*|\bchevauchement\w*/], ['diastèmes', /\bdiastemes?\b/], ['déviation des milieux', /\bmilieux? .{0,14}(?:devi|decal)\w*|\bdeviation .{0,8}milieux?/],
  ['denture mixte', /\bdent\w+ mixte\w*/], ['denture lactéale', /\bdent\w+ (?:lacteale|temporaire|de lait)s?\b/], ['denture permanente', /\bdent\w+ (?:permanente|definitive|adulte)s?\b/],
  ['hypodivergent', /\bhypo[ -]?divergen\w*/], ['hyperdivergent', /\bhyper[ -]?divergen\w*/], ['normodivergent', /\bnormo[ -]?divergen\w*/],
  ['respiration buccale', /\brespir\w* .{0,12}(?:bucc?al|bouche)|\brespirateur buccal/], ['déglutition atypique', /\bdeglutition\w*/], ['succion du pouce', /\bpouce\b/], ['frein lingual court', /\bfrein (?:lingual )?court|\bankyloglossi\w*/]
];
const AVEC_ARCADE = /alvéolie|gnathie|encombrement|diastèmes/;
function diagnostic(t) {
  const out = [], m = /\bclasse ([123])(?:\s*(?:[.,]|division|div\.?|subdivision)?\s*([12])\b)?/.exec(t);
  if (m) {
    const q = [/squelet\w*/.test(t) && 'squelettique', /dento[ -]?alveol\w*|\bdentaire/.test(t) && 'dentaire', /\bclasse [123][^,;]{0,16}\bmolaire/.test(t) && 'molaire', /\bclasse [123][^,;]{0,16}\bcanine/.test(t) && 'canine'].filter(Boolean);
    out.push([m.index, ['Cl' + m[1] + (m[2] && m[1] === '2' ? '.' + m[2] : ''), ...q].join(' ')]);
  }
  for (const [nom, re] of DIAG) {
    const x = re.exec(t); if (!x || NEG.test(t.slice(0, x.index))) continue;
    const suite = t.slice(x.index + x[0].length).split(/[,;/]|\bet\b/)[0].slice(0, 28), a = AVEC_ARCADE.test(nom) ? arcade(suite) : '';
    let l = nom + (a ? ' ' + a.replace('sup', 'max').replace('inf', 'mand') : '');
    if (nom === 'béance' && /anterieur/.test(suite)) l += ' antérieure';
    if (nom === 'béance' && /lateral/.test(suite)) l += ' latérale';
    if (nom === 'articulé inversé' && cote(suite)) l += ' ' + cote(suite);
    out.push([x.index, l]);
  }
  for (const [nom, re] of [['agénésie', /\bagenesi\w*/], ['inclusion', /\binclu(?:s|se|ses|sion)\b/]]) {
    const x = re.exec(t); if (x) out.push([x.index, (nom + ' ' + dents(t.slice(Math.max(0, x.index - 14), x.index + 40))).trim()]);
  }
  const s = surplomb(t); if (s) out.push([t.indexOf('surplomb'), 'surplomb ' + s]);
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function surplomb(t) {
  const m = /surplomb\D{0,25}(\d+(?:[,.]\d+)?)/.exec(t) || /(\d+(?:[,.]\d+)?)\s*(?:mm)?\s*de surplomb/.exec(t);
  return m ? vir(m[1]) + ' mm' : '';
}
function plan(t) {
  const L = [], A = {...APPAREILS, bagues: ['Bagues', /\bbagues?\b|\bmulti[ -]?attaches?\b/g], gout: ['Gouttières', /\bgoutt?ieres?\b|\baligneurs?\b/g], cont: ['Contention', /\bcontentions?\b/g], bilan: ['Bilan', /\bbilan\b/g]};
  for (const [nom, re] of Object.values(A)) { re.lastIndex = 0; const m = re.exec(t); if (m) L.push({i: m.index, f: m.index + m[0].length, t: nom}); }
  for (const k in ACTES) { const re = ACTES[k][1]; re.lastIndex = 0; const m = re.exec(t); if (m) L.push({i: m.index, f: m.index + m[0].length, t: maj(ACTES[k][0]), k}); }
  L.sort((a, b) => a.i - b.i);
  const U = L.filter((x, n) => !n || x.i >= L[n - 1].f);
  const DUREE = /\b(\d+|une?)\s+(semestre|an|annee|mois)s?\b/, dit = d => { const n = /^\d/.test(d[1]) ? +d[1] : 1, u = d[2] === 'annee' ? 'an' : d[2]; return ` ${n} ${u}${n > 1 && u !== 'mois' ? 's' : ''}`; };
  // la durée se dit avant (« un semestre de disjoncteur ») ou après (« disjoncteur un semestre »)
  const avant = U[0] && DUREE.test(t.slice(0, U[0].i));
  U.forEach((x, n) => {
    const d = DUREE.exec(avant ? t.slice(n ? U[n - 1].f : 0, x.i) : t.slice(x.f, U[n + 1] ? U[n + 1].i : t.length));
    if (d && !x.k) x.t += dit(d);
    if (/extraction|degagement|traction/.test(x.k || '')) { const q = dents(t.slice(x.f, U[n + 1] ? U[n + 1].i : t.length)); if (q) x.t += ' ' + q; }
  });
  return U;
}
function motif(brut, t) {
  let m = /\b(?:envoye|adresse|oriente)\w*\s+par\s+(?:le\s+|la\s+|l'|son\s+|sa\s+|un\s+|une\s+)?(dentiste|orthophoniste|orl|pediatre|medecin(?: traitant)?|kine\w*|osteopathe|orthodontiste|docteur \w+|dr \w+)/.exec(t);
  if (m) return 'envoyé par ' + m[1].replace('pediatre', 'pédiatre').replace('medecin', 'médecin').replace('orl', 'ORL').replace('osteopathe', 'ostéopathe');
  m = /(?:motif(?:\s+de\s+(?:la\s+)?consultation)?\s*(?::|est|c'est)?\s*|(?:vien\w*|consulte\w*)\s+pour\s+)(.{3,90})/i.exec(brut);
  return m ? m[1].replace(/^[:\s]+/, '').trim() : '';
}

/* ---------- Déclencheurs d'un rendez-vous de suivi ---------- */
const FORMES = [
  ['cl2', /\bclasse 2\b/g], ['cl3', /\bclasse 3\b/g], ['verticaux triangle', /\bvertica\w*\s+(?:en\s+)?triangles?/g], ['trapèze antérieur', /\btrapezes?(?:\s+anterieurs?)?/g],
  ['triangle', /\btriangles?\b/g], ['verticaux', /\bvertica(?:l|ux)\b/g], ['béance', /\bbeances?\b/g], ['en M', /\ben m\b(?!')/g], ['en N', /\ben n\b(?!')/g],
  ['recentrage des milieux', /\brecentr\w*(?:\s+(?:des|les|du|le)\s+milieux?)?/g], ['croisés', /\belastiques? croises?\b/g]
];
const MOT_ELAST = /\belastiques?\b(?! (?:de |a )?separ)|\btim\b|\btractions? inter\w*(?: ?maxillaires?)?/g;

function declencheurs(t, ctx) {
  const L = [], add = (k, re, garde) => { re.lastIndex = 0; for (const m of t.matchAll(re)) if (!garde || garde(m)) L.push({k, i: m.index, f: m.index + m[0].length, m: m[0]}); };
  add('hygiene', /\bhygien\w*|\bbross(?:age|ages|e|es|er|ez|ettes?)\b|\bplaque dentaire\b|\btartre\b|\bgencives?\b|\bgingivit\w*|\bfil dentaire\b/g);
  add('arc', /\barc\d\d(?:x\d\d)?\b/g);
  add('garde', /\b(?:meme|garde\w*|laisse\w*|maintien\w*|conserv\w*)\b.{0,14}\b(?:arcs?|fils?)\b/g);
  add('sorti', /\b(?:fils?|arcs?)\b[^,;]{0,22}?\b(?:sort(?:i|ie|is|ait|ent)?|deloge\w*|echappe\w*|pique\w*)\b|\bsorti\w* d(?:e la|u|e) (?:bague|bracket|tube)/g);
  add('recolle', /\bre[ -]?coll\w*|\brepos\w*\s+(?:de\s+)?(?:la\s+|une\s+|des\s+|les\s+)?(?:bagues?|brackets?|attaches?)/g);
  add('decolle', /\bdecoll\w*|\b(?:bagues?|brackets?) (?:cassee?s?|tombee?s?)/g, () => !/gouttiere|aligneur|taquet/.test(t));
  add('stripping', /\bstrip\w*|\bstreap\w*|\bi\.?p\.?r\b|\breduction (?:inter)?[ -]?proximale/g);
  add('chainette', /\bchainettes?\b|\bderotations?\b/g);
  add('coil', /\bco[iï]ls?\b|\bkoils?\b|\bressorts?\b|\b(?:du|le|les|un|des|activ\w+|pos\w+) cools?\b/g);
  add('chewies', /\bmachouill\w*(?:\s+(?:de |des |les |tes |ses )?(?:t?che?w|shew|tchou|choui)\w*)?|\b(?:t?che?w|shew|tchou|choui)\w*/g);
  add('taquet', /\btaquets?\b|\battachements?\b/g);
  add('adaptation', /\b(?:in|mal |bien )?adapt\w*/g, () => /gouttiere|aligneur/.test(t) || ctx.type === 'gout');
  add('rythme', /\b(?:tou(?:s|tes) les|chaque) (?:\d+ )?(?:jours|semaines?)\b/g, m => /\d|semaine/.test(m[0]) && (/gouttiere|aligneur|chang/.test(t) && !/elastique/.test(t) || ctx.type === 'gout'));
  add('gouttiere', /\b(?:gouttieres?|goutieres?|aligneurs?)\s*(?:n°|numeros?|la|a la)?\s*\d+|\b(?:numero|n°)\s*\d+/g, m => /gout|align/.test(m[0]) || /gout|align/.test(t) || ctx.type === 'gout');
  add('surplomb', /\bsurplomb\b/g);
  add('separateurs', /\bseparateurs?\b|\belastiques? (?:de |a )?separ\w*/g);
  add('minivis', /\bmini[ -]?vis\b/g);
  add('empreinte', /\bempreintes?\b|\bscan(?:n|s)?(?:er|s)?\b/g);
  add('bagues', /\b(?:pos\w*|depos\w*|enlev\w*|retir\w*)\s+(?:de\s+|d'|toutes\s+|les\s+|des\s+|tes\s+|ses\s+|l'appareil\s+)*(?:bagues|multi[ -]?attaches?)\b|\bdebagu\w*/g);
  add('contention', /\bcontentions?\b/g);
  for (const k in ACTES) add('acte:' + k, ACTES[k][1]);
  for (const k in APPAREILS) add('app:' + k, APPAREILS[k][1]);
  // « on continue, un tour par jour » : l'appareil n'est pas renommé
  if (['quad', 'disj', 'plaque', 'tav'].includes(ctx.type) && !L.some(x => x.k.startsWith('app:'))) {
    const re = ctx.type === 'tav' ? /\bport\w*\b|\bassidu\w*/g : /\bactiv\w+|\btours?\b|\bdepos\w*|\bretouch\w*|\bexpansion\b|\bcontraction\b/g;
    const m = re.exec(t); if (m) L.push({k: 'app:' + ctx.type, i: m.index, f: m.index + m[0].length, m: m[0]});
  }
  // Élastiques : un nouvel ensemble commence quand une information déjà donnée est répétée
  const E = [];
  const chien = ctx.elastiques.map(n => [n, new RegExp('\\b' + plat(n).replace(/[^a-z0-9 ]/g, '') + 's?\\b', 'g')]);
  for (const m of t.matchAll(MOT_ELAST)) E.push({g: 'mot', i: m.index, f: m.index + m[0].length});
  for (const [n, re] of FORMES) for (const m of t.matchAll(re)) if (!E.some(e => e.g === 'forme' && m.index < e.f && m.index >= e.i)) E.push({g: 'forme', n, i: m.index, f: m.index + m[0].length});
  for (const [n, re] of chien) for (const m of t.matchAll(re)) E.push({g: 'sorte', n, i: m.index, f: m.index + m[0].length});
  // « on passe de ourson à bélier » : seul le nouveau compte
  E.sort((a, b) => a.i - b.i);
  for (let n = E.length - 2; n >= 0; n--) if (E[n].g === 'sorte' && E[n + 1].g === 'sorte' && /\b(?:de |du |d')$/.test(t.slice(0, E[n].i)) && /^ (?:a|au|en) (?:la |le |l')?$/.test(t.slice(E[n].f, E[n + 1].i))) E.splice(n, 1);
  if (E.some(e => e.g !== 'forme')) {
    let c = null;
    for (const e of E) { if (!c || c[e.g]) L.push(c = {k: 'elastique', i: e.i, f: e.f}); c[e.g] = e.n || true; c.f = Math.max(c.f, e.f); }
  }
  // un mot ne sert qu'une fois : le premier trouvé, puis le plus long
  L.sort((a, b) => a.i - b.i || b.f - a.f);
  const out = [];
  for (const x of L) { const p = out[out.length - 1]; if (!p || x.i >= p.f || x.k === 'elastique' && p.k === 'elastique') out.push(x); }
  return out;
}

function ligne(x, s, avant, phrase) {
  const a = arcade(s), d = dents(s), j = (...p) => p.filter(Boolean).join(' ');
  switch (x.k) {
    case 'arc': {
      const mat = /\bniti\b/.test(s) ? 'niti' : /\btma\b/.test(s) ? 'TMA' : /\bacier\b/.test(s) ? 'acier' : '', forme = /\bthermo\w*/.test(s) ? 'thermo' : '';
      return j(/\bdepos\w*|\benlev\w*|\bretir\w*/.test(avant) ? 'Dépose' : '', x.m.slice(3), mat, forme, a);
    }
    case 'garde': return j('Arcs maintenus', a);
    case 'sorti': return /pique/.test(x.m) ? j('Fil qui pique', a, cote(s)) : d ? 'Fil sorti de la bague ' + d : j('Fil sorti', a, cote(s));
    case 'recolle': return /taquet|attachement/.test(s) ? j('Repose taquet', d) : j('Recoller', dents(s, true) || j('bague', a, cote(s)));
    case 'decolle': return j('Bague décollée', d || j(a, cote(s)));
    case 'stripping': { const q = mm(s); return j('Stripping', a, d, q && `(${q})`); }
    case 'chainette': {
      const der = /derotation/.test(s), sorte = /\bserre/.test(s) ? 'serrée' : /\bespace/.test(s) ? 'espacée' : /\bferme/.test(s) ? 'fermée' : /\bouvert/.test(s) ? 'ouverte' : '';
      return j(/\bdepos\w*|\benlev\w*|\bretir\w*/.test(avant) ? 'Dépose chaînette' : 'Chaînette', der && 'de dérotation', sorte, a, d);
    }
    case 'coil': return j(/activ/.test(phrase) ? 'Activation du coil' : /\bdepos\w*|\benlev\w*|\bretir\w*/.test(avant) ? 'Dépose coil' : 'Coil', /\bouvert/.test(s) && 'ouvert', /\bferme/.test(s) && 'fermé', a, d);
    case 'elastique': {
      if (/\bstop\w*|\barret\w*|\bplus d'|\bplus besoin/.test(avant)) return j('Arrêt des élastiques', cote(s));
      if (!x.forme && !x.sorte) return port(s) && !assiduite(phrase) ? j('Élastiques', cote(s), port(s)) : '';
      const cl = /^cl/.test(x.forme || '');
      return j(cl ? 'TIM' : 'Élastiques', x.forme === 'recentrage des milieux' ? 'de recentrage des milieux' : x.forme, cote(s), typeof x.sorte === 'string' && x.sorte, port(s));
    }
    case 'gouttiere': { const m = /(\d+)(?:\s*(sur|\/|a|jusqu'a)\s*(?:la\s+)?(\d+))?/.exec(s.slice(s.indexOf(x.m)));
      return m[3] && /^(a|jusqu'a)$/.test(m[2]) ? j('Gouttières', m[1], 'à', m[3], a) : j('Gouttière n°', m[1] + (m[3] ? '/' + m[3] : ''), a); }
    case 'rythme': { const m = /(\d+)?\s*(jours|semaine)/.exec(x.m); return 'Changer de gouttières ' + (m[2] === 'jours' ? `tous les ${m[1]} jours` : m[1] ? `toutes les ${m[1]} semaines` : 'toutes les semaines'); }
    case 'adaptation': return /inadapt|mal adapt|\bpas\b|\bplus\b|sauf|decolle/.test(phrase) ? j('Inadaptation gouttière', d && 'sur ' + d, !d && a) : j('Gouttières bien adaptées', a);
    case 'chewies': return j('Mâchouiller des chewies', d || dents(phrase) ? 'sur ' + (d || dents(phrase)) : '');
    case 'taquet': return j(/\brepos\w*|\brecoll\w*/.test(phrase) ? 'Repose taquet' : /\bdepos\w*|\benlev\w*|\bretir\w*/.test(phrase) ? 'Dépose taquet' : /\bdecoll\w*|\btomb\w*|\bperdu/.test(phrase) ? 'Taquet décollé' : 'Pose taquet', d);
    case 'surplomb': return surplomb(phrase) ? 'Surplomb : ' + surplomb(phrase) : '';
    case 'separateurs': return j('Séparateurs', d);
    case 'minivis': return j('Mini-vis', d || a, cote(s));
    case 'empreinte': return j(/scan/.test(x.m) ? 'Empreinte numérique' : 'Empreinte', a);
    case 'bagues': return j(/^pos/.test(x.m) ? 'Pose des bagues' : 'Dépose des bagues', a);
    case 'contention': return j('Contention', a, /\bfil/.test(phrase) && 'fil collé', /\bgoutt/.test(phrase) && 'gouttière', port(s));
  }
  return '';
}

function hygiene(t) {
  const conseil = CONSIGNE.test(t);
  const note = /\bpas (?:tres |assez |vraiment |super )?(?:bon|bien|terrible|top|propre|suffisa)|insuffisan|mauvais|\bmal brosse|a ameliorer|catastroph/.test(t) ? 'insuffisante' : /moyen|\bbof\b|peut mieux/.test(t) ? 'moyenne'
    : /\bmieux\b|en progres|ameliore/.test(t) && !conseil ? 'en progrès' : conseil ? '' : /tres bon|tres bien|excellent|parfait|impeccable|nickel/.test(t) ? 'très bonne' : /\bbonne?\b|\bbien\b|correct/.test(t) ? 'bonne' : '';
  const plus = cherche(t, [['gingivite', /gingivit|gencives? .{0,22}(?:gonfl|saign|roug|inflam)/], ['plaque dentaire', /plaque dentaire/], ['tartre', /\btartre/], ['brossettes conseillées', /brossettes?/], ['fil dentaire conseillé', /fil dentaire/]])
    .filter(n => { const w = {gingivite: 'gingivit', 'plaque dentaire': 'plaque dentaire', tartre: 'tartre'}[n]; return !w || !NEG.test(t.slice(0, Math.max(0, t.indexOf(w)))); });
  if (conseil && /bross(?:age|er|ez|e|es)\b/.test(t)) plus.push('conseils de brossage');
  return {note, plus};
}

/* ---------- Découpage : aujourd'hui, la prochaine fois, la dernière fois ---------- */
const TEMPS = /(\b(?:(?:pour |a |au |lors du |et )?(?:la |le )?prochaine? (?:fois|rendez-vous|rendez vous|rdv|seance)|(?:pour )?la fois prochaine|(?<!comme )\bprevu\w*|\b(?:on |je |et ce qu'on )?prevoi\w*|\ba prevoir))|(\baujourd'hui|\bce jour\b|\b(?:rdv|rendez-vous|rendez vous) du jour|\bmaintenant\b|\bpour l'instant\b|\bla (?:on|je)\b)|(\bla derniere fois|\bla fois derniere|\b(?:au |le )?(?:dernier|precedent) (?:rdv|rendez-vous|rendez vous))/g;

function phrases(texte) {
  const brut = texte.replace(/\r/g, '').split(/(?<!\d)\.|\.(?!\d)|[!?;]+|\n+/).map(s => s.replace(/^[\s\-–•*]+/, '').trim()).filter(Boolean), out = [];
  for (const s of brut) {
    const t = plat(s);
    // l'écoute coupe parfois une phrase en deux : « chaînette serrée » / « de 43 à 33 »
    if (out.length && s.split(/\s+/).length < 9 && /^(?:de \d|a (?:gauche|droite)|en (?:haut|bas|niti|tma|acier|classe)|et \d|sur (?:la |les )?\d|sup\b|inf\b|gauche|droite|niti|tma|acier|plus |jour et nuit|la nuit|\d+ mm)/.test(t) && !/\n\s*[-•*]/.test(texte)) out[out.length - 1] += ' ' + s;
    else out.push(s);
  }
  return out;
}

function devineType(t) {
  const n = re => (t.match(re) || []).length;
  if (/\bpremiere consult\w*|\bmotif de consult\w*/.test(t)) return 'consult';
  const S = {gout: n(/\bgoutt?ieres?\b|\baligneurs?\b|\btaquets?\b/g), bagues: n(/\barc\d\d|\bbagues?\b|\bchainette\b|\brecoll\w*/g)};
  for (const k in APPAREILS) S[k] = n(APPAREILS[k][1]) * 1.5;
  const b = Object.entries(S).sort((a, b) => b[1] - a[1])[0];
  return b[1] ? b[0] : '';
}

function analyser(texte, opt = {}) {
  const elastiques = opt.elastiques && opt.elastiques.length ? opt.elastiques : ELASTIQUES, tout = plat(texte);
  const type = opt.type || devineType(tout), ctx = {type, elastiques};
  const jour = [], prevu = [], reste = [], courriers = [], hyg = {note: '', plus: new Set(), src: ''}, app = {};
  let futur = false;
  const met = (f, kind, t, src) => { if (t) { (f ? prevu : jour).push({kind, t, src}); return true; } return false; };
  const courrier = (k, d, src) => { const c = courriers.find(c => c.acte === k); if (c) { if (!c.dents) c.dents = d; } else courriers.push({acte: k, dents: d, src}); };
  const consult = {motif: '', diag: [], plan: [], src: {}};
  let demande = 0;

  for (const s of phrases(texte)) {
    const t = plat(s);
    if (DEMANDE.test(t)) demande = 2; else if (demande) demande--;

    if (type === 'consult') {
      let ok = false;
      const m = motif(s, t); if (m && !consult.motif) { consult.motif = m; consult.src.motif = s; ok = true; }
      const p = plan(m && /par/.test(m) ? t.replace(/(?:envoye|adresse|oriente)\w*\s+par\s+\S+\s*\S*/, ' ') : t);
      if (p.length) { for (const x of p) { if (!consult.plan.some(y => y.t === x.t)) consult.plan.push(x); if (x.k && DEMANDE.test(t)) courrier(x.k, dents(t.slice(x.i)), s); } consult.src.plan = (consult.src.plan ? consult.src.plan + ' … ' : '') + s; ok = true; }
      const d = diagnostic(t).filter(x => !consult.diag.includes(x)); if (d.length) { consult.diag.push(...d); consult.src.diag = (consult.src.diag ? consult.src.diag + ' … ' : '') + s; ok = true; }
      if (/hygien|bross|gingiv/.test(t)) { const h = hygiene(t); if (h.note) hyg.note = h.note; h.plus.forEach(x => hyg.plus.add(x)); hyg.src = s; ok = true; }
      if (!ok) reste.push(s);
      continue;
    }

    // coupe la phrase à chaque repère de temps
    const R = [...t.matchAll(TEMPS)].map(m => ({i: m.index, q: m[1] ? 'futur' : m[2] ? 'jour' : 'passe'})), M = [];
    if (!R.length || R[0].i > 0) M.push({t: t.slice(0, R.length ? R[0].i : t.length), q: ''});
    R.forEach((r, n) => M.push({t: t.slice(r.i, R[n + 1] ? R[n + 1].i : t.length), q: r.q}));
    M.forEach(p => p.n = declencheurs(p.t, ctx).length);
    // « on mettra du 18x25 la prochaine fois » : le repère de fin vaut pour ce qui précède
    for (let n = M.length - 1; n > 0; n--) if (!M[n].n && M[n - 1].n && !M[n - 1].q) { M[n - 1].q = M[n].q + ' fin'; M[n - 1].t += M[n].t; M.splice(n, 1); }
    let pris = false;

    for (const p of M) {
      if (p.q === 'futur') futur = true; else if (p.q === 'jour') futur = false;
      if (/^passe/.test(p.q)) continue;
      const f = p.q ? /^futur/.test(p.q) : futur, u = p.t, X = declencheurs(u, ctx);
      const delai = /\b(?:rdv|rendez[- ]vous|revoi\w*|revien\w*|revoir|revenir|retrouve\w*)\b.{0,30}?\bdans (\d+|une?) (jours|semaines?|mois)/.exec(u);
      if (delai) pris = met(true, 'delai', `RDV dans ${/^\d/.test(delai[1]) ? delai[1] : 1} ${delai[2]}`, s) || pris;

      const portE = /elastique|\btim\b/.test(u) ? 'élastiques' : /gouttiere|aligneur/.test(u) ? 'gouttières' : '';
      const as = portE && !f ? assiduite(u) : '';
      if (as) pris = met(false, 'assiduite', `Port des ${portE} : ${{'très bonne': 'très bon', bonne: 'bon', irrégulière: 'irrégulier', insuffisante: 'insuffisant'}[as]}`, s) || pris;
      if (X.some(x => x.k === 'hygiene')) {
        const h = hygiene(u);
        if (h.note) hyg.note = h.note; h.plus.forEach(x => hyg.plus.add(x));
        if (h.note || h.plus.length) { hyg.src = s; pris = true; }
      }
      const autres = X.filter(x => x.k !== 'hygiene');
      let reporte = '';
      autres.forEach((x, n) => {
        const deb = n ? autres[n - 1].f : 0, avant = u.slice(deb, x.i);
        let seg = (n ? reporte : avant) + u.slice(x.i, autres[n + 1] ? autres[n + 1].i : u.length);
        reporte = '';
        // « en haut 16x25 et en bas 18x25 » : la fin appartient à l'arc suivant
        const lieu = '(?:en (?:haut|bas)|(?:au )?(?:sup|inf)\\w*|a (?:gauche|droite)|gauche|droite|(?:la |sur la )\\d\\d)';
        if (autres[n + 1] && new RegExp(lieu + '\\W*(?:\\w+\\W+){0,3}$').test(n ? '' : avant) || x.herite) {
          const q = new RegExp(`(?:,|\\bet\\b|\\bpuis\\b)?\\s*(${lieu}\\W*(?:(?:du|un|une|on|met|mis|a|le|passe|en)\\W+){0,4})$`).exec(seg);
          if (q && autres[n + 1]) { reporte = q[1] + ' '; seg = seg.slice(0, q.index); autres[n + 1].herite = true; }
        }
        if (x.k !== 'adaptation' && (NEG.test(avant) || /^\s*(?:n'|ne )(?:a|est|sera|ont|sont)? ?pas\b/.test(seg.slice(seg.indexOf(u.slice(x.i, x.f)) + x.f - x.i)))) { pris = true; return; }
        if (x.k.startsWith('app:')) {
          const k = x.k.slice(4), A = actions(k, u), c = app[k + f] = app[k + f] || {nom: APPAREILS[k][0], f, a: [], src: s};
          A.forEach(y => c.a.includes(y) || c.a.push(y)); if (A.length) { c.src = s; pris = true; } return;
        }
        if (x.k.startsWith('acte:')) {
          const k = x.k.slice(5), d = dents(seg), dem = demande > 0;
          if (dem) courrier(k, d, s);
          pris = met(f && !dem, 'acte', (dem ? 'Ordonnance : ' + ACTES[k][0] : maj(ACTES[k][0])) + (d ? ' ' + d : ''), s) || pris; return;
        }
        pris = met(f, x.k, ligne(x, seg, n ? avant : u.slice(0, x.i), u), s) || pris;
      });
    }
    if (!pris) reste.push(s);
  }

  for (const c of Object.values(app)) if (c.a.length) met(c.f, 'appareil', c.nom + ' : ' + c.a.join(', '), c.src);
  if (type === 'consult') {
    met(false, 'motif', consult.motif && 'Motif de consultation : ' + consult.motif, consult.src.motif);
    met(false, 'diag', maj(consult.diag.join(' / ')), consult.src.diag);
    let p = consult.plan.filter(x => !x.k).map(x => x.t).join(' puis ').replace(/ puis ([A-Z])(?!avernier)/g, (_, c) => ' puis ' + c.toLowerCase());
    const actes = consult.plan.filter(x => x.k && x.k !== 'ortho').map(x => x.t.charAt(0).toLowerCase() + x.t.slice(1)).join(', ');
    p = p && actes ? `${p} + ${actes}` : p || maj(actes);
    if (consult.plan.some(x => x.k === 'ortho')) p = p ? `${p}, suivi de ${ACTES.ortho[0]}` : maj(ACTES.ortho[0]);
    met(true, 'plan', p, consult.src.plan);
    for (const c of courriers) met(false, 'acte', 'Ordonnance : ' + ACTES[c.acte][0] + (c.dents ? ' ' + c.dents : ''), c.src);
  }
  if (hyg.note || hyg.plus.size) {
    const l = {kind: 'hygiene', t: 'Hygiène : ' + [hyg.note, ...hyg.plus].filter(Boolean).join(', '), src: hyg.src};
    type === 'consult' ? jour.push(l) : jour.unshift(l);
  }
  return {type, jour: epure(jour), prevu: epure(prevu), courriers, reste};
}
// enlève une ligne dite deux fois, ou moins précise qu'une autre du même genre
function epure(L) {
  const mots = s => s.toLowerCase().split(/\s+/);
  const teeth = x => (x.t.match(/\b\d\d\b/g) || []);
  return L.filter((a, i) => !L.some((b, j) => i !== j && (
    a.kind === b.kind && mots(a.t).every(w => mots(b.t).includes(w)) && (mots(a.t).length < mots(b.t).length || j < i)
    || a.kind === 'decolle' && b.kind === 'recolle' && teeth(a).every(d => teeth(b).includes(d)))));
}

const ELASTIQUES = ['Road Runner', 'ourson', 'bélier', 'kangourou', 'caille', 'écureuil'];
const api = {analyser, plat, dents, ACTES, ELASTIQUES};
if (typeof module !== 'undefined') module.exports = api; else racine.CR = api;
})(typeof self !== 'undefined' ? self : this);
