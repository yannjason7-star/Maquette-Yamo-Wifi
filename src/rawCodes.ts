export const indexPhpCode = `<?php
/**
 * YamoWifi - Portail Captif (MikroTik WiFi Hotspot Landing Page)
 * 
 * Ce fichier est la page d'accueil de votre portail captif. Il est conçu pour être
 * hébergé sur votre routeur MikroTik ou sur un serveur local lié au routeur.
 * Il contient la grille de sélection des Pass WiFi, le formulaire de paiement Mobile Money,
 * et s'intègre avec payment_handler.php pour la validation des paiements et la création de tickets.
 * 
 * Charte Graphique : Street-Premium Dark Mode, Vert Néon (#88E91A) & Bleu Cyan (#00C2FF).
 */

// Simulation d'une session ou récupération des paramètres MikroTik habituels (ex: mac, ip, link-login, error, etc.)
$mac = isset($_GET['mac']) ? htmlspecialchars($_GET['mac']) : '';
$ip = isset($_GET['ip']) ? htmlspecialchars($_GET['ip']) : '';
$link_login = isset($_GET['link-login']) ? htmlspecialchars($_GET['link-login']) : '';
$error = isset($_GET['error']) ? htmlspecialchars($_GET['error']) : '';
?>
<!DOCTYPE html>
<html lang="fr" class="dark h-full">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>YamoWifi - Portail Connexion Internet</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        neonGreen: '#88E91A',
                        brandGreen: '#7ED957',
                        brandCyan: '#00C2FF',
                        brandBlue: '#38B6FF',
                        depthBlack: '#080A0D',
                        cardDark: '#121620'
                    },
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        display: ['Space Grotesk', 'sans-serif'],
                        mono: ['JetBrains Mono', 'monospace']
                    }
                }
            }
        }
    </script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        .glass-card {
            background: rgba(18, 22, 32, 0.7);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .glass-card:hover {
            border-color: rgba(0, 194, 255, 0.3);
            box-shadow: 0 0 20px rgba(0, 194, 255, 0.1);
            transform: translateY(-2px);
        }
        .pass-card-selected {
            border-color: #88E91A !important;
            box-shadow: 0 0 25px rgba(136, 233, 26, 0.2) !important;
            background: rgba(136, 233, 26, 0.05) !important;
        }
        .text-gradient {
            background: linear-gradient(135deg, #88E91A 0%, #00C2FF 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
    </style>
</head>
<body class="bg-depthBlack text-gray-200 min-h-screen flex flex-col justify-between font-sans selection:bg-brandCyan">

    <!-- En-tête / Header -->
    <header class="w-full max-w-4xl mx-auto px-4 pt-6 pb-2 flex items-center justify-between">
        <div class="flex items-center gap-3">
            <!-- Logo Custom en SVG -->
            <svg class="w-12 h-12 drop-shadow-[0_0_8px_rgba(126,217,87,0.5)]" viewBox="0 0 100 100">
                <path d="M15 35C25 22 41 18 41 18M85 35C75 22 59 18 59 18" stroke="#00C2FF" stroke-width="4" stroke-linecap="round"/>
                <path d="M22 47C30 37 41 34 41 34M78 47C70 37 59 34 59 34" stroke="#00C2FF" stroke-width="3" stroke-linecap="round"/>
                <path d="M50 15C50 15 54 35 54 459M50 48C50 48 68 35 78 40..." fill="#88E91A"/>
            </svg>
            <div>
                <h1 class="text-2xl font-bold font-display tracking-tight text-white flex items-center">
                    YAMOO<span class="text-brandCyan ml-1">WIFI</span>
                </h1>
                <p class="text-[10px] text-gray-400 font-mono tracking-widest uppercase">Cameroon Hotspot</p>
            </div>
        </div>
    </header>
    ...
</body>
</html>`;

export const dashboardPhpCode = `<?php
/**
 * YamoWifi - Tableau de Bord Utilisateur (User Dashboard)
 * 
 * Ce fichier s'affiche une fois que l'utilisateur est authentifié avec succès sur le routeur.
 * Il affiche les statistiques en temps réel (débit, consommation, temps de pass restant).
 */

session_start();

$phone = isset($_SESSION['user_phone']) ? htmlspecialchars($_SESSION['user_phone']) : '677 XX XX XX';
$pass_name = isset($_SESSION['user_pass_name']) ? htmlspecialchars($_SESSION['user_pass_name']) : 'JOURNALIER';
$ticket_code = isset($_SESSION['ticket_code']) ? htmlspecialchars($_SESSION['ticket_code']) : 'YAMO-WIFI-A78G';
$duration_left = isset($_SESSION['duration_left']) ? htmlspecialchars($_SESSION['duration_left']) : '23h 59min';
?>
<!DOCTYPE html>
<html lang="fr" class="dark h-full">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>YamoWifi - Espace Personnel</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    ...
</head>
<body class="bg-depthBlack text-gray-200 min-h-screen flex flex-col justify-between font-sans">
    ...
    <main class="w-full max-w-md mx-auto px-4 py-3 flex-grow flex flex-col gap-5 justify-center">
         <h2>Bonjour 👋</h2>
         <span class="px-3.5 py-1.5 rounded-full bg-neonGreen/10 border border-neonGreen/40">ACTIVE</span>
         <p>Temps de connexion restant : <?php echo $duration_left; ?></p>
    </main>
</body>
</html>`;

export const paymentHandlerPhpCode = `<?php
/**
 * YamoWifi - Contrôleur de Paiement & API MikroTik (Payment Handler & RouterOS Controller)
 * 
 * Ce script PHP gère la réception des données de paiement du portail captif,
 * l'appel sécurisé à l'API de paiement Mobile Money,
 * et la gestion des sessions utilisateur sur le Routeur MikroTik via l'API RouterOS.
 */

session_start();

define('PAYMENT_API_PROVIDER', 'Campay');
define('PAYMENT_API_KEY', '');           // À Remplir par vos clés
define('PAYMENT_API_SECRET', '');        // À Remplir par vos clés
define('MIKROTIK_IP', '192.168.88.1');   // IP routeur
define('MIKROTIK_USER', 'admin');
define('MIKROTIK_PASSWORD', '');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $phone_number = isset($_POST['phone_number']) ? trim(htmlspecialchars($_POST['phone_number'])) : '';
    $operator     = isset($_POST['operator']) ? trim(htmlspecialchars($_POST['operator'])) : 'orange';
    $pass_id      = isset($_POST['selected_pass_id']) ? trim(htmlspecialchars($_POST['selected_pass_id'])) : 'express';
    ...
    $payment_success = initiateMobileMoneyPayment($phone_number, $operator, $pass_price, $pass_name);
    if ($payment_success) {
        $ticket_code = generateUniqueTicketCode();
        $mikrotik_success = createMikrotikHotspotUser($ticket_code, $pass_id, $mac);
        if ($mikrotik_success) {
             header("Location: dashboard.php");
             exit();
        }
    }
}
...
?>`;

export const readmeCode = `# 🌐 YamoWifi - Portail Captif MikroTik & Paiement Mobile Money Premium

**YamoWifi** est une solution logicielle innovante conçue pour les fournisseurs d'accès Internet de quartier (Wifi Zone) au Cameroun. Elle cible particulièrement les utilisateurs sur smartphone (Mobile-First) en alliant le confort d'un design rétro-chic / street sombre, la fluidité des paiements Mobile Money locaux (**Orange Money** et **MTN MoMo**), et le réseau de routeurs **MikroTik RouterOS**.

...`;
