# Outils Kiné – BP Physio

Plateforme expérimentale de jeux et de feedbacks pour les outils de biofeedback BP Physio.

> Ce dépôt est indépendant du dépôt historique `biofeedback`. Aucun fichier de ce dernier n'est modifié.

## Objectifs

- Construire un moteur commun de feedback visuel, sonore et haptique.
- Séparer les mécanismes de feedback, les mesures et les jeux.
- Permettre au kinésithérapeute de régler les objectifs et les modalités.
- Garder les calculs de performance transparents et testables.
- Développer progressivement des jeux réutilisables pour MyoFeed, IsoFeed et Réaction.

## Structure

```text
/
├── index.html
├── styles.css
├── app.js
├── core/
│   ├── feedback.js
│   ├── audio.js
│   ├── haptics.js
│   ├── scoring.js
│   └── calibration.js
├── games/
│   └── myofeed/
│       └── hold-target.js
└── tests/
    └── core.test.js
```

## Démarrer

Ouvrir `index.html` dans un navigateur moderne. Aucun serveur ni dépendance externe n'est nécessaire pour cette première version.

La démonstration actuelle utilise un curseur pour simuler un signal d'entrée. Elle sert uniquement à tester le moteur et l'interface : elle n'est pas connectée à un capteur.

## Principes de conception

1. **Le jeu ne définit pas la prescription.** Les objectifs sont fournis par le professionnel.
2. **Pas de récompense trompeuse.** Les scores reposent sur les données reçues et des règles explicites.
3. **Feedbacks indépendants.** Chaque modalité peut être activée ou désactivée.
4. **Pas de données patient persistées.** Cette version ne stocke aucune donnée personnelle.
5. **Architecture progressive.** Les adaptateurs capteurs et les jeux supplémentaires seront ajoutés après validation du socle.

## État du projet

Socle initial : moteur de feedback, audio, haptique, calibration de référence, scoring et démonstrateur de maintien dans une zone cible.
