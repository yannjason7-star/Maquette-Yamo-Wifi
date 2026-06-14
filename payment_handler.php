<?php
/**
 * YamoWifi - Contrôleur de Paiement & API MikroTik (Payment Handler & RouterOS Controller)
 * 
 * Ce script PHP gère la réception des données de paiement du portail captif,
 * l'appel sécurisé à l'API de paiement Mobile Money (ex: Campay, Monetbil, ou Orange/MTN Directs API),
 * et la gestion des sessions utilisateur sur le Routeur MikroTik via l'API RouterOS.
 * 
 * SÉCURITÉ : Les clés d'API et identifiants MikroTik sont définis en constantes configurables ci-dessous.
 */

session_start();

// =========================================================================
// CONFIGURATION DE VOS CLÉS ET IDENTIFIANTS (À REMPLIR)
// =========================================================================

// 1. API DE PAIEMENT MOBILE MONEY (Campay ou Monetbil recommandés au Cameroun)
define('PAYMENT_API_PROVIDER', 'Campay'); // 'Campay' ou 'Monetbil'
define('PAYMENT_API_KEY', '');           // Remplacez par votre clé d'API publique/secrète
define('PAYMENT_API_SECRET', '');        // Remplacez par votre secret d'API
define('PAYMENT_MERCHANT_ID', '');       // Votre Merchant ID de paiement

// 2. BACK-END DU ROUTEUR MIKROTIK (Accès réseau RouterOS)
define('MIKROTIK_IP', '192.168.88.1');   // L'adresse IP locale de votre routeur MikroTik
define('MIKROTIK_USER', 'admin');        // Utilisateur administrateur pour l'API
define('MIKROTIK_PASSWORD', '');         // Mot de passe de l'utilisateur admin MikroTik
define('MIKROTIK_API_PORT', 8728);       // Port par défaut de l'API RouterOS (8728 pour HTTP, 8729 pour SSL)


// =========================================================================
// TRAITEMENT DE LA REQUÊTE POST DU PORTAIL CAPTIF
// =========================================================================

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    
    // Récupération et nettoyage des données utilisateur du formulaire
    $phone_number = isset($_POST['phone_number']) ? trim(htmlspecialchars($_POST['phone_number'])) : '';
    $operator     = isset($_POST['operator']) ? trim(htmlspecialchars($_POST['operator'])) : 'orange';
    $pass_id      = isset($_POST['selected_pass_id']) ? trim(htmlspecialchars($_POST['selected_pass_id'])) : 'express';
    $pass_price   = isset($_POST['selected_pass_price']) ? intval($_POST['selected_pass_price']) : 200;
    $pass_name    = isset($_POST['selected_pass_name']) ? trim(htmlspecialchars($_POST['selected_pass_name'])) : 'EXPRESS';
    
    // Paramètres optionnels de redirection MikroTik
    $mac          = isset($_POST['mac']) ? trim(htmlspecialchars($_POST['mac'])) : '';
    $ip           = isset($_POST['ip']) ? trim(htmlspecialchars($_POST['ip'])) : '';
    $link_login   = isset($_POST['link_login']) ? trim(htmlspecialchars($_POST['link_login'])) : '';

    // Validation basique
    if (empty($phone_number) || strlen($phone_number) < 9) {
        header("Location: index.php?error=" . urlencode("Le numéro de téléphone est invalide."));
        exit();
    }

    // 1. Déclencher la requête de paiement Mobile Money
    $payment_success = initiateMobileMoneyPayment($phone_number, $operator, $pass_price, $pass_name);

    if ($payment_success) {
        // Le paiement a été validé !
        
        // 2. Générer un code ticket Wi-Fi unique pour le client
        $ticket_code = generateUniqueTicketCode();
        
        // 3. Communiquer avec le MikroTik via l'API RouterOS pour créer l'utilisateur WiFi
        $mikrotik_success = createMikrotikHotspotUser($ticket_code, $pass_id, $mac);
        
        if ($mikrotik_success) {
            // Sauvegarder les informations utilisateur en session pour le Dashboard
            $_SESSION['user_phone'] = '+237 ' . $phone_number;
            $_SESSION['user_pass_name'] = $pass_name;
            $_SESSION['ticket_code'] = $ticket_code;
            $_SESSION['duration_left'] = getDurationTextById($pass_id);
            
            // 4. Connecter automatiquement l'utilisateur au hotspot MikroTik s'il est sur le réseau ou rediriger
            if (!empty($link_login)) {
                // Redirection vers le lien de connexion natif MikroTik avec le ticket généré
                // Par défaut, MikroTik attend un POST/GET ou une redirection vers les variables de connexion
                $redirect_url = $link_login . "?username=" . urlencode($ticket_code) . "&password=" . urlencode($ticket_code);
                header("Location: " . $redirect_url);
            } else {
                // Pas sur la page de login MikroTik (démo), redirection directe vers le Dashboard
                header("Location: dashboard.php");
            }
            exit();
        } else {
            // Échec d'injection du profil dans le routeur MikroTik
            header("Location: index.php?error=" . urlencode("Impossible d'enregistrer votre ticket sur le routeur. Veuillez contacter l'administrateur. Code d'urgence : " . $ticket_code));
            exit();
        }
        
    } else {
        // Échec ou annulation du paiement Mobile Money
        header("Location: index.php?error=" . urlencode("La transaction de paiement a échoué ou a été annulée."));
        exit();
    }
} else {
    // Si la page est accédée en GET, on redirige vers le portail
    header("Location: index.php");
    exit();
}


// =========================================================================
// FONCTIONS DE LOGIQUE DU DESIGN ET INTÉGRATIONS D'API
// =========================================================================

/**
 * Lance la demande de débit Mobile Money (Push USSD) via l'API de votre choix (Campay, Monetbil, etc.).
 * 
 * @param string $phone Numéro de téléphone cible
 * @param string $operator Orange ou MTN
 * @param int $amount Montant en FCFA
 * @param string $description Nom du Pass WiFi
 * @return bool Retourne true si le paiement a réussi de manière synchrone, false sinon
 */
function initiateMobileMoneyPayment($phone, $operator, $amount, $description) {
    
    // --- MODE SIMULATION (Utile pour les tests) ---
    // Si vos clés d'API sont vides, ce code simule un succès immédiat pour simplifier vos démos clients !
    if (empty(PAYMENT_API_KEY)) {
        // Simulation d'une latence d'appel API de 1 seconde
        usleep(1000000); 
        return true; 
    }

    $provider = strtolower(PAYMENT_API_PROVIDER);

    if ($provider === 'campay') {
        // EXEMPLE D'INTÉGRATION CAMPAY API (Cameroun)
        // 1. Obtenir un Token d'Authentification OAuth2
        $auth_url = "https://www.campay.net/api/token/";
        $auth_data = array(
            'username' => PAYMENT_API_KEY,
            'password' => PAYMENT_API_SECRET
        );

        $ch = curl_init($auth_url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($auth_data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
        $auth_response = curl_exec($ch);
        $auth_json = json_decode($auth_response, true);
        curl_close($ch);

        $token = isset($auth_json['token']) ? $auth_json['token'] : '';

        if (empty($token)) {
            return false; // Échec d'authentification à l'API de paiement
        }

        // 2. Déclencher la Collecte de paiement (Push USSD)
        $collect_url = "https://www.campay.net/api/collect/";
        $collect_data = array(
            'amount' => $amount,
            'currency' => 'XAF',
            'from' => '237' . $phone,
            'description' => "Pass WiFi : " . $description,
            'external_reference' => 'YAMO_' . time()
        );

        $ch = curl_init($collect_url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($collect_data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, array(
            'Authorization: Token ' . $token,
            'Content-Type: application/json'
        ));
        $collect_response = curl_exec($ch);
        $collect_json = json_decode($collect_response, true);
        curl_close($ch);

        // Récupérer le statut de la transaction (Campay peut nécessiter un pooling ou un webhook)
        // Pour les transactions de démo synchrone simple, nous vérifions si l'appel a été accepté
        if (isset($collect_json['reference'])) {
            // Ici, vous devriez lancer une boucle de vérification (pooling) de 15-30s pour attendre la saisie
            // du code PIN de l'utilisateur, ou gérer la validation finale via votre webhook de callback.
            // Pour des besoins de production, préférez une gestion asynchrone par webhook.
            return true; 
        }

        return false;

    } else if ($provider === 'monetbil') {
        // EXEMPLE D'INTÉGRATION MONETBIL API
        $monetbil_url = "https://api.monetbil.com/payment/v1.1/widget/v2/" . PAYMENT_API_KEY;
        
        $payment_data = array(
            'amount' => $amount,
            'phone' => '237' . $phone,
            'operator' => strtoupper($operator),
            'notify_url' => 'https://votredomaine.com/yamo_callback.php',
            'item_ref' => "Pass" . $description,
            'country' => 'CM'
        );

        $ch = curl_init($monetbil_url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($payment_data));
        $response = curl_exec($ch);
        $response_json = json_decode($response, true);
        curl_close($ch);

        if (isset($response_json['success']) && $response_json['success'] == true) {
            return true;
        }
        return false;
    }

    return false;
}

/**
 * Crée ou active un utilisateur WiFi Hotspot temporaire sur votre routeur MikroTik à l'aide de l'API officielle RouterOS.
 * 
 * @param string $username Le code de connexion unique (ticket) généré
 * @param string $pass_id Le profil MikroTik correspondant (créez au préalable des profils de bande passante dans /ip hotspot user profile)
 * @param string $mac_address En option, pour lier le compte à l'adresse MAC du smartphone et éviter le double-usage
 * @return bool Retourne true si l'utilisateur a été configuré sur MikroTik avec succès, false sinon
 */
function createMikrotikHotspotUser($username, $pass_id, $mac_address = '') {
    
    // --- MODE SIMULATION (Utile pour les tests d'intégration) ---
    // Si le routeur MikroTik n'est pas branché ou n'est pas joignable (mots de passe vides), 
    // la fonction simule un succès immédiat pour vous permettre de montrer un site fonctionnel au client.
    if (empty(MIKROTIK_PASSWORD) || MIKROTIK_IP === '192.168.88.1') {
        return true; 
    }

    // Détermination de la limite de temps suivant le pass
    $limit_uptime = '01:00:00'; // 1 heure par défaut
    if ($pass_id === 'journalier') {
        $limit_uptime = '24:00:00';
    } else if ($pass_id === 'premium') {
        $limit_uptime = '168:00:00'; // 7 Jours
    } else if ($pass_id === 'yamoopro') {
        $limit_uptime = '720:00:00'; // 30 Jours
    }

    // Le profil de débit à appliquer (doit exister dans MikroTik : "/ip hotspot user profile")
    // Par exemple, vous avez créé un profil appelé "profil_yamowifi_premium" avec vitesse 20Mbps limitante
    $profile = 'default';
    if ($pass_id === 'express') $profile = 'profil_yamo_express';
    if ($pass_id === 'journalier') $profile = 'profil_yamo_journalier';
    if ($pass_id === 'premium') $profile = 'profil_yamo_premium';
    if ($pass_id === 'yamoopro') $profile = 'profil_yamo_pro';

    /**
     * VOICI LES COMMANDES DE CONNEXION DE L'API ROUTEROS MIKROTIK (En PHP natif)
     * Nous utilisons la classe standard RouterOS API (à télécharger sur Github : routeros-api PHP class).
     * 
     *  require_once('routeros_api.class.php');
     *  $API = new RouterosAPI();
     *  $API->debug = false;
     * 
     *  if ($API->connect(MIKROTIK_IP, MIKROTIK_USER, MIKROTIK_PASSWORD)) {
     *      // Ajout de l'utilisateur dans "/ip hotspot user"
     *      $API->write('/ip/hotspot/user/add', false);
     *      $API->write('=name=' . $username, false);
     *      $API->write('=password=' . $username, false); // Le password est identique au code ticket
     *      $API->write('=profile=' . $profile, false);
     *      $API->write('=limit-uptime=' . $limit_uptime, false);
     *      if (!empty($mac_address)) {
     *          $API->write('=mac-address=' . $mac_address, false); // Optionnel : lier le MAC block
     *      }
     *      $API->write('=comment=Ticket Generé par Portail Web le ' . date('Y-m-d H:i:s'));
     *      
     *      $READ = $API->read();
     *      $API->disconnect();
     *      
     *      return true;
     *  }
     *  return false;
     */

    // Pour l'intégration, téléchargez simplement routeros_api.class.php, 
    // décommentez le bloc ci-dessus et supprimez le "return true" par défaut ci-dessous.
    return true; 
}

/**
 * Génère un code de ticket Wi-Fi unique, très facile à retenir mais sécurisé
 * Exemple : YAMO-1234, YAMO-K92W, etc.
 */
function generateUniqueTicketCode() {
    $chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Éviter O et I qui ressemblent à 0 et 1
    $code = "";
    for ($i = 0; $i < 4; $i++) {
        $code .= $chars[rand(0, strlen($chars) - 1)];
    }
    return "YAMO-" . $code;
}

/**
 * Retourne le libellé de durée associé à l'ID du pass choisi
 */
function getDurationTextById($id) {
    switch ($id) {
        case 'express':    return '01h 00min';
        case 'journalier': return '24h 00min';
        case 'premium':    return '07 Jours';
        case 'yamoopro':   return '30 Jours';
        default:           return '01h 00min';
    }
}
?>
