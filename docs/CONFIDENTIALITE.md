# Politique de confidentialité d'Axis

*Dernière mise à jour : 28 novembre 2026 — version 0.1.0*

Axis est une application personnelle de Pilates et de suivi d'activité. Elle est conçue pour qu'aucune
donnée ne quitte votre téléphone.

## Données traitées

| Donnée | Pourquoi | Où |
|---|---|---|
| Niveau, objectif de pas | Adapter les suggestions et la progression | Téléphone, base chiffrée |
| Taille, poids (facultatifs) | Estimer distance et calories (à partir de 0.3.0) | Téléphone, base chiffrée |
| Date d'acceptation des précautions | Ne plus afficher l'écran d'accueil | Téléphone, base chiffrée |
| Nombre de pas (à partir de 0.3.0) | Afficher l'activité | Lu dans Health Connect, cumul quotidien dans la base chiffrée |

## Ce qu'Axis ne fait pas

- Pas de compte, pas de serveur, pas de synchronisation dans le cloud.
- Pas de publicité, pas de mesure d'audience, pas de traceur.
- Les versions installables (`preview`, `production`) n'ont **pas** la permission d'accéder à Internet.
- Pas de sauvegarde automatique Android (`allowBackup=false`).

## Sécurité

- Base SQLite chiffrée avec SQLCipher, clé aléatoire de 256 bits conservée dans le Keystore Android.
- Les saisies sont validées et bornées ; aucune donnée personnelle n'est écrite dans les journaux.

## Vos droits

Réglages › « Effacer toutes mes données » supprime vos données personnelles. Désinstaller l'application
supprime la base et sa clé.
