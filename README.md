# Prix Nike Suisse (outil perso pour Jordan Vault)

Petite page + une fonction Vercel qui lit les prix officiels en CHF sur nike.com/ch.

## Mise en ligne (sans rien installer sur ton ordinateur)
1. Crée un dépôt GitHub (privé) et envoie-y ces fichiers (bouton "Add file > Upload files" sur github.com).
2. Sur vercel.com : "Add New > Project", choisis ce dépôt, clique "Deploy". Aucun réglage nécessaire.
3. Ouvre l'adresse que Vercel te donne, tape un code ou un nom, regarde le prix.

## À savoir
- Source non officielle : Nike n'a pas d'API publique. Si Nike change son flux ou bloque Vercel, la page affichera une erreur (rien ne casse ailleurs).
- Ça donne les prix des modèles encore vendus par Nike Suisse, pas des anciennes paires.
- Le prix de sortie d'une ancienne paire reste à chercher à la main ou via une API de données (voir le comparatif dans le chat).
