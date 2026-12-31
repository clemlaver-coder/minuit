# Minuit

Compte à rebours du Nouvel An et des moments qui comptent, à la seconde près.

Minuit est une application React empaquetée pour Android avec Capacitor. Elle affiche le temps restant avant le prochain Nouvel An et permet d'ajouter des anniversaires, des vacances ou d'autres moments avec une date et une heure précises (heures, minutes, secondes).

## Télécharger l'APK

- **Android 8 (API 26) ou plus récent** : [Télécharger Minuit.apk](https://github.com/clemlaver-coder/minuit/releases/latest/download/Minuit.apk)
- Toutes les versions : [Releases GitHub](https://github.com/clemlaver-coder/minuit/releases)

Sur le téléphone, ouvrez le fichier APK téléchargé, puis autorisez l'installation depuis cette source si Android le demande.

## Fonctionnalités

- **Nouvel An** : compte à rebours en direct pour le prochain 1er janvier à minuit (jours, heures, minutes, secondes).
- **Vos moments** : ajoutez un anniversaire, des vacances ou un autre moment avec un nom, une date et une heure précise `HH:MM:SS`.
- **Suivi en direct** : chaque moment affiche son propre compte à rebours ; le prochain moment est mis en avant.
- **Agenda** : filtres « À venir » et « Passés », modification et suppression avec confirmation.
- **Données locales** : les moments restent enregistrés sur l'appareil, sans compte ni inscription.
- **Mobile** : interface adaptée aux téléphones, avec prise en charge des encoches et des barres système Android.

## Développement

Prérequis : Node.js 24, JDK 21 et le SDK Android (plateforme 37.0, build-tools 37.0.0).

```bash
npm install
npm run dev        # application web de développement
npm run build      # vérification TypeScript + build web
npm run cap:sync   # build web + copie dans le projet Android
npm run assets     # régénère les icônes et les images sources de l'écran de démarrage
```

Pour construire l'APK signé :

```bash
cd android
./gradlew assembleRelease
```

L'APK est produit dans `android/app/build/outputs/apk/release/app-release.apk`.

Le workflow GitHub Actions `.github/workflows/android-release.yml` construit l'APK à chaque version publiée et l'ajoute à la release GitHub.

## Signature

L'APK de publication est signé avec la clé fixe `android/minuit-release.keystore` (alias `minuit`), partagée entre les builds locaux et GitHub Actions. Les nouvelles versions peuvent ainsi s'installer par-dessus une version déjà présente. Cette clé étant publique dans ce dépôt, elle ne convient pas à une application sensible.
