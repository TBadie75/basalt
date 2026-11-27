# Scénarios d’isolation du lot 0

`isolation-cases.ts` décrit les données fictives, les sessions et les résultats attendus par le brief. La commande `npm run test:isolation` vérifie l’intégrité et la couverture du catalogue. Les tests d’autorisation sur les routes et actions serveur seront écrits avant les fonctionnalités correspondantes.

Les mandats X et Y sont en ligne. L’investisseur A dispose par défaut d’un NDA signé et d’un accès accordé sur les deux. L’investisseur B a le même accès sur X seulement. Quand un scénario fournit `accessOverride: "nda_sent"`, A conserve la visibilité sur le mandat demandé, mais son NDA est non signé et son accès aux documents est en attente. Les clients X et Y sont rattachés à leurs mandats respectifs.

Pour chaque route ou action qui manipule un identifiant de ressource, exécuter d’abord le scénario valide, puis rejouer au même endroit un identifiant valide d’une ressource hors périmètre. Les cas `replayedId` illustrent la substitution dans une lecture et dans une écriture. Couvrir les paramètres de chemin, de requête, de corps et d’action serveur, selon l’interface. Pour une collection, placer une ressource étrangère dans les données sources et vérifier son absence du résultat et des métadonnées de pagination. Pour une mutation refusée, vérifier l’absence de modification métier et de tâche asynchrone déclenchée.

- `denied` impose l’absence du contenu, des métadonnées privées et des effets de bord métier. Les cas de rejeu conservent la même session et le même identifiant que leur scénario valide et font varier le mandat parent.
- `anonymized` impose la présence de la projection publique et l’absence de tous les champs privés et de leurs valeurs, y compris dans les données chargées côté navigateur.
- `allowed` est un contrôle positif avec une session, une ressource et un mandat compatibles.

En intégration continue, tout échec d’un test d’isolation bloque le déploiement.
