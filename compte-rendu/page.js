// Écoute du rendez-vous, puis compte rendu modifiable et courriers. Rien n'est envoyé.
{
const $ = i => document.getElementById(i), {analyser, ACTES, ELASTIQUES} = CR;
const BROUILLON = 'cr-brouillon', REGLAGES = 'cr-reglages-v1';
const lit = (s, k) => { try { return JSON.parse(s.getItem(k)) || {}; } catch { return {}; } };
const ecrit = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch {} };
let L = {jour: [], prevu: []}, reste = [], lettres = [], resume = false, modifie = false;

/* ---------- Réglages et brouillon ---------- */
const reg = {signe: 'Dr Vidil', entete: 'Cabinet Victor Hugo', elast: ELASTIQUES.join(', '), ...lit(localStorage, REGLAGES)};
for (const k of ['signe', 'entete', 'elast']) { $(k).value = reg[k]; $(k).addEventListener('change', () => { reg[k] = $(k).value; ecrit(localStorage, REGLAGES, reg); refaitLettres(); }); }
// sessionStorage : survit à un rechargement, disparaît avec l'onglet
const garde = () => ecrit(sessionStorage, BROUILLON, {texte: $('texte').value, type: $('type').value, nom: $('nom').value, L, reste, lettres, resume, modifie});

/* ---------- Écoute, dans l'appareil seulement ---------- */
const SR = self.SpeechRecognition;
const LOCAL = {langs: ['fr-FR'], processLocally: true};
const TERMES = ['niti', 'TMA', 'acier', 'arc', 'stripping', 'chaînette serrée', 'chaînette espacée', 'dérotation', 'recoller', 'médiale', 'distale', 'coil', 'taquet', 'chewies', 'gouttière', 'Tavernier', 'quad hélix', 'disjoncteur', 'vérin', 'surplomb', 'classe 2', 'classe 3', 'béance', 'trapèze antérieur', 'endoalvéolie', 'hypodivergent', 'hyperdivergent', 'freinectomie', 'avulsion', 'orthophoniste', '14 25', '16 25', '18 25', '19 25'];
let ecoute = null, veut = false, debut = 0, montre = 0, veille = null, avecTermes = true, echecs = 0;
const avis = t => { $('avis').textContent = t || ''; $('avis').hidden = !t; };
const SANS = "Ce navigateur ne sait pas transcrire le français sans l'envoyer sur internet. Ouvrez cette page dans Chrome ou Edge à jour, sur ordinateur. Sinon, touchez la zone de texte et dictez avec le micro du clavier : selon l'appareil, cette dictée peut passer par internet.";

async function pret() {
  if (!SR || !SR.available || !SR.install) { avis(SANS); return false; }
  let e = await SR.available(LOCAL);
  if (e === 'unavailable') { avis(SANS); return false; }
  if (e !== 'available') {
    $('etat').textContent = 'Installation du français, une seule fois…';
    if (!await SR.install(LOCAL)) { avis("Le français n'a pas pu s'installer. Vérifiez la connexion, puis réessayez."); return false; }
  }
  return true;
}
function lance() {
  const r = ecoute = new SR();
  r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true; r.processLocally = true;
  if (avecTermes && self.SpeechRecognitionPhrase && 'phrases' in r) try { r.phrases = [...TERMES, ...types()].map(t => new SpeechRecognitionPhrase(t, 3)); } catch {}
  r.onresult = e => {
    let vu = ''; echecs = 0;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript.trim();
      if (e.results[i].isFinal) { if (t) { const z = $('texte'); z.value += (z.value && !z.value.endsWith('\n') ? '\n' : '') + t; z.scrollTop = z.scrollHeight; garde(); } } else vu += t + ' ';
    }
    $('vu').textContent = vu;
  };
  r.onerror = e => {
    if (e.error === 'phrases-not-supported') { avecTermes = false; return; }
    if (e.error === 'no-speech' || e.error === 'aborted') return;
    if (e.error === 'not-allowed') { veut = false; avis("Le micro est bloqué. Autorisez-le dans la barre d'adresse, puis réessayez."); }
    else if (e.error === 'audio-capture') { veut = false; avis('Aucun micro trouvé.'); }
    else if (e.error === 'language-not-supported' || e.error === 'service-not-allowed') { veut = false; avis(SANS); }
    else if (++echecs > 3) { veut = false; avis("L'écoute s'est arrêtée. Le texte déjà entendu est gardé."); }
  };
  // le navigateur coupe après un silence : on relance tant que le rendez-vous dure
  r.onend = () => { $('vu').textContent = ''; if (veut) setTimeout(() => veut ? relance() : fini(), 150); else fini(); };
  r.start();
}
const relance = () => { try { lance(); } catch { veut = false; avis("L'écoute s'est arrêtée. Le texte déjà entendu est gardé."); fini(); } };
function fini() {
  if (!ecoute) return;
  ecoute = null; clearInterval(montre); veille?.release?.().catch(() => {}); veille = null;
  $('go').textContent = "Démarrer l'écoute"; $('go').classList.remove('on'); $('go').disabled = false; $('etat').textContent = '';
  if ($('texte').value.trim()) resumer();
}
const veiller = async () => { try { veille = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', () => { if (veut && document.visibilityState === 'visible') veiller(); });
$('go').onclick = async () => {
  if (veut) { veut = false; $('go').disabled = true; $('etat').textContent = 'Fin de la transcription…'; const r = ecoute; try { r?.stop(); } catch {} setTimeout(() => { if (ecoute && ecoute === r) { r.onend = null; try { r.abort(); } catch {} fini(); } }, 4000); return; }
  avis(''); $('go').disabled = true;
  try {
    if (!await pret()) { $('etat').textContent = ''; return; }
    veut = true; echecs = 0; lance(); veiller(); debut = Date.now();
    const h = () => { const s = Math.floor((Date.now() - debut) / 1000); $('etat').textContent = `J'écoute, ${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; };
    h(); montre = setInterval(h, 1000); $('go').textContent = 'Arrêter et résumer'; $('go').classList.add('on');
  } catch { veut = false; ecoute = null; $('etat').textContent = ''; avis(SANS); } finally { $('go').disabled = false; }
};

/* ---------- Compte rendu ---------- */
const types = () => reg.elast.split(',').map(s => s.trim()).filter(Boolean);
function resumer() {
  if (modifie && !confirm('Vos lignes modifiées à la main seront remplacées. Continuer ?')) return;
  const r = analyser($('texte').value, {type: $('type').value, elastiques: types()});
  L = {jour: r.jour.map(({t, src}) => ({t, src})), prevu: r.prevu.map(({t, src}) => ({t, src}))}; reste = r.reste; resume = true; modifie = false;
  // dégagement et mise en traction : un seul courrier. Un courrier retouché à la main est gardé.
  const main = lettres.filter(l => l.touche || l.ajout); lettres = main;
  let C = r.courriers; const d = C.find(c => c.acte === 'degagement'), t = C.find(c => c.acte === 'traction');
  if (d && t) { C = C.filter(c => c !== t); d.acte = 'degagement+traction'; d.dents = d.dents || t.dents; }
  for (const c of C) if (!main.some(l => l.acte === c.acte)) lettres.push(nouvelle(c.acte, c.dents));
  dessine(); garde();
}
function dessine() {
  $('res').hidden = !resume; $('vide').hidden = !!(L.jour.length || L.prevu.length);
  for (const k of ['jour', 'prevu']) {
    $(k).replaceChildren(...L[k].map(x => {
      const li = document.createElement('li'), z = document.createElement('textarea'), v = document.createElement('button'), s = document.createElement('button');
      z.rows = 1; z.value = x.t; z.setAttribute('aria-label', 'Ligne du compte rendu'); z.oninput = () => { x.t = z.value.replace(/\n/g, ' '); modifie = true; garde(); };
      z.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); z.blur(); } };
      const autre = k === 'jour' ? 'prevu' : 'jour';
      v.type = s.type = 'button'; v.textContent = k === 'jour' ? 'Prévu →' : '← Jour'; v.setAttribute('aria-label', (k === 'jour' ? 'Passer dans Prévu : ' : 'Passer dans Rdv du jour : ') + x.t);
      v.onclick = () => { L[k].splice(L[k].indexOf(x), 1); L[autre].push(x); modifie = true; dessine(); garde(); };
      s.textContent = '✕'; s.setAttribute('aria-label', 'Supprimer : ' + x.t); s.onclick = () => { L[k].splice(L[k].indexOf(x), 1); modifie = true; dessine(); garde(); };
      li.append(z, v, s);
      if (x.src) { const q = document.createElement('small'); q.textContent = `« ${x.src.length > 160 ? x.src.slice(0, 160) + '…' : x.src} »`; li.append(q); }
      return li;
    }));
  }
  $('dr').hidden = !reste.length; $('nr').textContent = reste.length;
  $('reste').replaceChildren(...reste.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
  dessineLettres();
}
const bloc = k => L[k].map(x => x.t.trim()).filter(Boolean).map(t => '- ' + t).join('\n');
const tout = () => [['jour', 'Rdv du jour :'], ['prevu', 'Prévu :']].filter(([k]) => bloc(k)).map(([k, h]) => h + '\n' + bloc(k)).join('\n\n');
async function copie(t, ou) {
  try { await navigator.clipboard.writeText(t); ou.textContent = 'Copié.'; } catch { ou.textContent = 'La copie est bloquée par le navigateur.'; }
  setTimeout(() => ou.textContent = '', 2500);
}
document.querySelectorAll('[data-copie]').forEach(b => b.onclick = () => copie(b.dataset.copie === 'tout' ? tout() : bloc(b.dataset.copie), $('fait')));
document.querySelectorAll('[data-plus]').forEach(b => b.onclick = () => { const k = b.dataset.plus; L[k].push({t: ''}); modifie = true; dessine(); $(k).lastElementChild.querySelector('textarea').focus(); });

/* ---------- Courriers ---------- */
const CONFRERE = 'Chère consœur, cher confrère,', MADAME = 'Madame, Monsieur,', AP = '[à préciser]';
const pluriel = d => /,|\bet\b|à/.test(d);
const des = d => !d ? 'de la dent ' + AP : pluriel(d) ? 'des dents ' + d.replace(/^de /, '') : 'de la dent ' + d;
const MODELES = {
  extraction: ['Extraction', CONFRERE, d => `l'extraction ${des(d)}`],
  dds: ['Avulsion des dents de sagesse', CONFRERE, d => d ? `l'avulsion des dents de sagesse (${d})` : "l'avulsion des dents de sagesse"],
  degagement: ["Dégagement d'une dent", CONFRERE, d => `le dégagement chirurgical ${des(d)}`],
  traction: ['Mise en traction', CONFRERE, d => `la mise en traction chirurgicale ${des(d)}`],
  'degagement+traction': ['Dégagement et mise en traction', CONFRERE, d => `le dégagement chirurgical et la mise en traction ${des(d)}`],
  frein: ['Freinectomie', CONFRERE, () => 'une freinectomie'],
  ortho: ['Orthophoniste', MADAME, () => 'un bilan orthophonique, suivi de séances de rééducation si nécessaire'],
  orl: ['Avis ORL', CONFRERE, () => 'un bilan ORL'],
  kine: ['Kinésithérapie maxillo-faciale', MADAME, () => 'un bilan et des séances de kinésithérapie maxillo-faciale'],
  detartrage: ['Détartrage', CONFRERE, () => "un détartrage et un contrôle de l'hygiène"]
};
$('acte').append(...Object.entries(MODELES).map(([k, m]) => new Option(m[0], k)));
const corps = l => {
  const m = MODELES[l.acte], n = $('nom').value.trim() || '[nom du patient]';
  return `Le ${new Date().toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'})}\n\nPatient : ${n}\n\n${m[1]}\n\nDans le cadre du traitement orthodontique de ${n}, je vous remercie de bien vouloir réaliser ${m[2](l.dents)}.\n\nJe reste à votre disposition pour tout renseignement complémentaire.\n\nBien confraternellement,\n\n${reg.signe}`
    .replace('Bien confraternellement', m[1] === MADAME ? 'Avec mes salutations distinguées' : 'Bien confraternellement');
};
const nouvelle = (acte, dents, ajout) => { const l = {acte, dents, ajout}; l.t = corps(l); return l; };
function refaitLettres() { lettres.forEach(l => { if (!l.touche) l.t = corps(l); }); dessineLettres(); garde(); }
function dessineLettres() {
  $('lettres').replaceChildren(...lettres.map(l => {
    const d = document.createElement('div'); d.className = 'lettre';
    const z = document.createElement('textarea'), e = document.createElement('p'), r = document.createElement('div'), m = document.createElement('span'), h = document.createElement('strong');
    h.textContent = MODELES[l.acte][0]; h.style.fontWeight = 500; z.value = l.t; z.rows = 16; z.setAttribute('aria-label', 'Courrier : ' + h.textContent); e.className = 'avis'; m.setAttribute('role', 'status'); r.className = 'row';
    const b = (t, f) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = f; r.append(x); return x; };
    const voit = () => { const q = /\[[^\]]+\]/.exec(l.t); e.hidden = !q; e.textContent = q ? `À compléter avant d'imprimer : ${q[0].slice(1, -1)}.` : ''; imp.disabled = !!q; };
    const imp = b('Imprimer', () => { $('papier').textContent = (reg.entete.trim() ? reg.entete.trim() + '\n\n\n' : '') + l.t; print(); });
    imp.className = 'main'; b('Copier', () => copie(l.t, m)); b('Supprimer', () => { lettres.splice(lettres.indexOf(l), 1); dessineLettres(); garde(); }); r.append(m);
    z.oninput = () => { l.t = z.value; l.touche = true; voit(); garde(); }; voit();
    d.append(h, e, z, r); return d;
  }));
}
$('acte').onchange = () => {
  const k = $('acte').value; $('acte').value = ''; if (!k) return;
  lettres.push(nouvelle(k, '', true)); const t = 'Ordonnance : ' + (k === 'degagement+traction' ? 'dégagement et mise en traction' : ACTES[k][0]);
  if (!L.jour.some(x => x.t.startsWith(t))) L.jour.push({t}); resume = true; dessine(); garde();
};
$('nom').oninput = refaitLettres;

/* ---------- Départ ---------- */
$('resume').onclick = resumer; $('type').onchange = () => { garde(); if (resume && !modifie && $('texte').value.trim()) resumer(); }; $('texte').oninput = garde;
$('neuf').onclick = () => {
  if (veut) { avis("Arrêtez d'abord l'écoute."); return; }
  if (($('texte').value.trim() || resume || lettres.length) && !confirm('Effacer ce rendez-vous ?')) return;
  $('texte').value = $('nom').value = $('type').value = $('papier').textContent = ''; L = {jour: [], prevu: []}; reste = []; lettres = []; resume = modifie = false; avis(''); dessine(); try { sessionStorage.removeItem(BROUILLON); } catch {}
};
const b = lit(sessionStorage, BROUILLON);
if (b.L) { $('texte').value = b.texte; $('type').value = b.type; $('nom').value = b.nom; ({L, reste, lettres, resume, modifie} = b); }
dessine();
}
