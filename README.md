# Explication devis cabinet Victor Hugo

Site du cabinet pour expliquer un devis d'orthodontie. Tout se calcule dans le navigateur : aucune donnée de patient n'est envoyée ni enregistrée. Seuls les tarifs modifiés sont gardés dans le navigateur.


## Comptes rendus de rendez-vous

`compte-rendu/` écoute un rendez-vous et en tire un compte rendu court (Rdv du jour, Prévu), puis les ordonnances et courriers demandés.

- `analyse.js` : reconnaît les termes d'orthodontie dans le texte. `node compte-rendu/essais.js` vérifie des phrases types.
- `page.js` : écoute, lignes modifiables, courriers.

La transcription utilise la reconnaissance vocale installée dans l'appareil (Chrome ou Edge 139 ou plus, sur ordinateur). Si elle manque, la page le dit et n'envoie pas le son ailleurs. Le texte est effacé à la fermeture de l'onglet.
