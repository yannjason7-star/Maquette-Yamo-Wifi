# 🌐 YamoWifi - Portail Captif MikroTik & Paiement Mobile Money Premium

**YamoWifi** est une solution logicielle innovante conçue pour les fournisseurs d'accès Internet de quartier (Wifi Zone) au Cameroun. Elle cible particulièrement les utilisateurs sur smartphone (Mobile-First) en alliant le confort d'un design rétro-chic / street sombre, la fluidité des paiements Mobile Money locaux (**Orange Money** et **MTN MoMo**), et le réseau de routeurs **MikroTik RouterOS**.

---

## 🎨 Charte Graphique & UI/UX Design

L'architecture est construite autour des besoins cruciaux du terrain camerounais :
- **Modern & Premium Dark Theme** : Couleurs de fond sombres et profondes ajustées pour économiser la batterie du smartphone lors des navigations extérieures.
- **Vert Néon & Bleu Cyan** : Inspiré de la nature et de la connectivité ("Yamo" signifiant aimer/apprécier localement).
- **Glassmorphism de haute qualité** : Des éléments translucides agrémentés de flou en arrière-plan pour un aspect résolument haut de gamme.

---

## 🏗️ Architecture Technique générale

Voici comment le serveur web se connecte au routeur MikroTik et aux API de paiement :

```
         +-------------------------------------------------------+
         |               Utilisateur (Smartphone)                |
         +-------------------------------------------+-----------+
                                                     |
                         1. Connexion au WiFi        |
                         & Redirection automatique   v
         +-------------------------------------------+-----------+
         |             Routeur MikroTik (Hotspot)                |
         +-------------------------------------------+-----------+
                                                     |
                         2. Chargement du Portail    |  4. Requête API RouterOS
                         (index.php) sur Serveur Web |  pour créer le ticket utilisateur
                         v                           v
         +-------------------+-----------------------+-----------+
         |                                                       |
         |                   SERVEUR WEB LOCAL (PHP)             |
         |         (index.php, dashboard.php, payment_handler)   |
         |                                                       |
         +-------------------+-----------------------------------+
                             |
         3. Déclenchement    |  5. Réponse de paiement
         de l'API OM / MoMo  |  USSD réussie 
         v                   v
+--------+-------------------+-----------------------------------+
|      APIs PAIEMENT TIERS (Campay ou Monetbil au Cameroun)       |
+----------------------------------------------------------------+
```

1. **Connexion du SmartPhone** : L'utilisateur se connecte au réseau Wifi YamoWifi Zone. Le routeur MikroTik intercepte la requête et le redirige automatiquement vers le serveur web du portail à l'adresse du script `index.php`.
2. **Achat du Pass** : L'utilisateur sélectionne son Pass (à partir de 200 FCFA), saisit son numéro de téléphone et choisit son opérateur (Orange ou MTN).
3. **Paiement Mobile Money** : Le script appelle l'API Mobile Money choisie (par ex. Campay) pour lancer une invite de saisie de code PIN (Push USSD) directement sur le téléphone du client.
4. **Provisioning MikroTik** : Une fois la confirmation reçue, le backend PHP communique par l'API RouterOS avec le MikroTik pour ajouter automatiquement l'utilisateur avec un pass de durée définie (ex: 1 Heure ou 24 Heures) et une bande passante pré-limitée.
5. **Connexion & Dashboard** : Le routeur valide la session, le smartphone de l'utilisateur est instantanément en ligne, et redirigé vers son espace client `dashboard.php` qui affiche le temps restant et ses statistiques!

---

## 📋 Prérequis de déploiement

Pour déployer cette solution dans des conditions réelles de production, vous avez besoin de :

1. **Un Serveur Web local ou distant** :
   - Un ordinateur local type Raspberry Pi, mini PC ou serveur VPS cloud avec **PHP 8.x + CURL activé**.
   - Un serveur web comme Apache ou Nginx.

2. **Un Routeur MikroTik (RouterOS)** :
   - Configuré avec un service Hotspot actif.
   - Le service API activé dans le menu MikroTik : `/ip service enable api` (port par défaut `8728`).

3. **Une Clé d'API de paiement Mobile Money** :
   - Un compte marchand chez **Campay** (https://www.campay.net/) ou **Monetbil** (https://www.monetbil.com/).

---

## ⚙️ Configuration du projet

Le projet est pré-configuré pour une exécution immédiate. Les étapes pour le connecter à votre routeur et à vos API réelles sont :

### Étape 1 : Configurer les identifiants
Ouvrez le fichier `payment_handler.php` et ajustez les constantes suivantes en haut du script :

```php
// 1. Choix du fournisseur de paiement (Campay ou Monetbil)
define('PAYMENT_API_PROVIDER', 'Campay');
define('PAYMENT_API_KEY', 'VOTRE_API_KEY_PUBLIQUE_ICI');
define('PAYMENT_API_SECRET', 'VOTRE_API_SECRET_SECURISÉ_ICI');

// 2. Coordonnées de votre MikroTik RouterOS
define('MIKROTIK_IP', '192.168.88.1');   // Adresse IP locale du routeur
define('MIKROTIK_USER', 'admin_wifi');   // Compte administrateur dédié à l'API
define('MIKROTIK_PASSWORD', 'mon_password_routeur');
```

### Étape 2 : Créer les profils utilisateurs dans le MikroTik
Pour que le script PHP puisse attribuer de la bande passante selon le pass acheté, vous devez créer des profils de bande passante dans votre routeur. Ouvrez la console ou Winbox de votre MikroTik, tapez par exemple :

```routeros
/ip hotspot user profile
add name=profil_yamo_express rate-limit=10M/10M
add name=profil_yamo_journalier rate-limit=15M/15M
add name=profil_yamo_premium rate-limit=20M/20M
add name=profil_yamo_pro rate-limit=30M/30M
```

---

## 🚀 Étapes de déploiement des fichiers

1. **Transférez les fichiers** `index.php`, `dashboard.php`, et `payment_handler.php` dans le répertoire root de votre serveur web (par exemple `/var/www/html/` ou `htdocs`).
2. **Pour l'API MikroTik**, téléchargez la class standard PHP `routeros_api.class.php` (disponible sur https://github.com/BenMenking/routeros-api) et collez-la dans le même dossier. Décommentez ensuite le bloc de connexion MikroTik dans `payment_handler.php` pour envoyer la commande de création d'utilisateurs en arrière-plan.
3. Configurez la page HTML `login.html` par défaut du hotspot de votre MikroTik pour effectuer une redirection automatique vers l'adresse d'hébergement de votre portail PHP avec les paramètres de variables standard :
   `http://votre-serveur-web/index.php?mac=$(mac)&ip=$(ip)&link-login=$(link-login)`

---

## 🔗 Utilisation avec Supabase (optionnel — sans XAMPP)

Si vous préférez utiliser Supabase pour stocker les sessions/utilisateurs et héberger des fonctions serveur plutôt que d'installer un stack PHP local, suivez ces étapes :

1. Créez un projet Supabase sur https://app.supabase.com et notez l'URL du projet (`<project>.supabase.co`) et la `anon` key.
2. Dans la racine du projet, copiez `.env.example` en `.env` et ajoutez vos valeurs :

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

3. Le frontend React contient un client Supabase prêt à l'emploi dans `src/lib/supabase.ts`. Vous pouvez l'utiliser pour :
   - Enregistrer les achats dans une table `payments` (créée depuis l'interface Supabase SQL).
   - Authentifier un administrateur (Supabase Auth) pour le dashboard.
   - Appeler des Edge Functions Supabase pour effectuer des actions serveur (par ex. webhook de paiement ou appel RouterOS si votre réseau le permet).

4. Exemple minimal de table SQL pour stocker un paiement (Supabase SQL Editor) :

```sql
create table payments (
  id uuid default gen_random_uuid() primary key,
  phone text,
  operator text,
  pass_id text,
  amount int,
  ticket_code text,
  created_at timestamptz default now()
);
```

5. Après avoir configuré `.env`, redémarrez le dev server :

```bash
npm run dev
```

Notes importantes :
- Supabase Edge Functions s'exécutent dans le cloud : si vous avez besoin d'accéder localement à un routeur MikroTik sur votre réseau LAN, il faudra soit exposer le routeur (risqué), soit exécuter un petit service local (node/php) qui fait le pont entre Supabase (webhooks) et votre MikroTik.
- La partie PHP fournie (`payment_handler.php`) reste utile si vous voulez garder la logique RouterOS côté LAN ; Supabase peut stocker les états et événements et le service local peut synchroniser les deux.


---

## 🎁 Fonctionnalités du Dashboard Intégrées

- **Temps Restant Dynamique** : Affiche un compte à rebours précis de la durée de connexion du pass acheté.
- **Grille de Statistiques Royale** : Suivi complet du volume consommé et de la vitesse de connexion.
- **Système de Parrainage ultra-simplifié** : Génère automatiquement un lien de parrainage copiable en 1 clic. Si un autre utilisateur l'utilise, le client gagne 1 jour de connexion gratuite supplémentaire (à lier à votre base SQL de clients réguliers).
- **Actualités de Quartier** : Une boîte de découverte listant les tournois locaux de gaming inter-quartiers (EA Sports FC) ou de co-viewing de football pour créer de la communauté et de la fidélisation !
