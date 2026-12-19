# Miaou Duel

Puzzle de chats en duel à distance : on joue une grille, l'autre reçoit une notification et joue exactement la même.

## Règles

- Un chat dans chaque zone de couleur.
- Un seul chat par ligne et par colonne.
- Les chats ne se touchent jamais, même en diagonale.
- 3 cœurs : un chat posé au mauvais endroit coûte un cœur. Chaque grille a une seule solution, trouvable par logique.

Grilles de 6×6 (Facile), 8×8 (Moyen) et 9×9 (Difficile), plus une grille du jour. Score = temps + 30 s par cœur perdu + 60 s par indice ; trois cœurs perdus = grille ratée.

- `index.html`, `style.css`, `app.js` : le jeu (s'installe sur l'écran d'accueil de l'iPhone).
- `config.js` : les réglages publics du mode duel.
- `sw.js`, `manifest.webmanifest`, `icons/` : installation, jeu hors ligne, notifications.
- `supabase/schema.sql` : la base de données des duels.
- `supabase/functions/notify/index.ts` : l'envoi des notifications.

La partie solo marche sans aucun réglage. Le mode duel a besoin d'un projet Supabase gratuit (10 minutes, une seule fois).

## 1. Créer le projet Supabase

1. Va sur supabase.com, crée un compte, puis **New project**. Prends l'offre gratuite. Choisis la région la plus proche (par ex. Paris).
2. Ouvre **SQL Editor** → **New query**, colle tout le contenu de `supabase/schema.sql`, puis **Run**. Tu dois voir « Success ».

## 2. Brancher la fonction des notifications

1. Ouvre **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Nomme-la exactement `notify`, remplace le code d'exemple par tout le contenu de `supabase/functions/notify/index.ts`, puis **Deploy**.
3. Dans les réglages de la fonction `notify`, **désactive « Verify JWT »** (parfois appelé « Enforce JWT verification »). La fonction fait ses propres vérifications.
4. Ouvre **Edge Functions** → **Secrets** et ajoute les trois secrets du fichier `CLES-SECRETES-vapid.txt` : `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` et `VAPID_SUBJECT` (mets ton adresse e-mail à la place de l'exemple).

`CLES-SECRETES-vapid.txt` ne doit jamais être mis sur GitHub (il est dans `.gitignore`).

## 3. Remplir `config.js`

Dans Supabase, ouvre **Project Settings** → **API Keys** (ou **API**) et récupère :

- l'**URL du projet** (`https://xxxx.supabase.co`) ;
- la **clé publique** : « publishable » (`sb_publishable_…`) ou, sur les anciens projets, « anon ».

Mets-les dans `config.js`. La clé VAPID publique y est déjà. Ne mets jamais la clé « service_role » / « secret » dans ce fichier : il est public.

## 4. Mettre le site en ligne (GitHub Pages)

Dans le dépôt GitHub : **Settings** → **Pages** → Source **Deploy from a branch**, branche `main`, dossier `/ (root)`. Le site est en ligne au bout d'une minute à l'adresse `https://<ton-compte>.github.io/<nom-du-dépôt>/`.

## 5. Jouer

1. Ouvre l'adresse du site dans **Safari** sur l'iPhone, touche **Partager** → **Sur l'écran d'accueil**.
2. Ouvre Miaou Duel **depuis l'icône**, écris ton prénom et touche **Créer un salon**.
3. Dans **Réglages**, touche **Activer les notifications**, puis **Copier l'invitation** et envoie-la à ton amie.
4. Ton amie fait pareil : Safari → écran d'accueil → ouvre l'icône → colle le code → **Rejoindre** → **Activer les notifications**.

Si vous changez de téléphone, rejoignez le salon avec le même code et touchez votre prénom dans « Qui es-tu ? » : tout l'historique revient.

## Bon à savoir

- Le code du salon sert de mot de passe : ne le donne qu'à ton amie.
- Sur l'offre gratuite, Supabase met le projet en pause après une semaine sans aucune partie. Il suffit alors de le relancer depuis le tableau de bord Supabase (bouton **Restore**) ; rien n'est perdu.
- Les notifications sur iPhone demandent iOS 16.4 ou plus récent et le jeu installé sur l'écran d'accueil.
