<?php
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
<body class="bg-depthBlack text-gray-200 min-h-screen flex flex-col justify-between font-sans selection:bg-brandCyan selection:text-black">

    <!-- En-tête / Header -->
    <header class="w-full max-w-4xl mx-auto px-4 pt-6 pb-2 flex items-center justify-between">
        <div class="flex items-center gap-3">
            <!-- Logo Custom en SVG (Gland de style YAMOO, Cannabis & WiFi combinés d'après image de référence) -->
            <svg class="w-12 h-12 drop-shadow-[0_0_8px_rgba(126,217,87,0.5)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Ondes Wi-Fi Droite et Gauche -->
                <path d="M15 35C25 22 41 18 41 18M85 35C75 22 59 18 59 18" stroke="#00C2FF" stroke-width="4" stroke-linecap="round"/>
                <path d="M22 47C30 37 41 34 41 34M78 47C70 37 59 34 59 34" stroke="#00C2FF" stroke-width="3" stroke-linecap="round"/>
                <!-- Feuille Centrale / Design Pin GPS & Cannabis -->
                <path d="M50 15C50 15 54 35 54 45C54 55 50 65 50 65C50 65 46 55 46 45C46 35 50 15 50 15Z" fill="#88E91A"/>
                <path d="M50 48C50 48 68 35 78 40C88 45 88 52 75 52C62 52 50 48 50 48Z" fill="#7ED957"/>
                <path d="M50 48C50 48 32 35 22 40C12 45 12 52 25 52C38 52 50 48 50 48Z" fill="#7ED957"/>
                <!-- Base Ville & Ville côtière -->
                <path d="M35 72h30M38 75c8 3 16 3 24 0" stroke="#00C2FF" stroke-width="3" stroke-linecap="round"/>
                <!-- Bouton pin central -->
                <circle cx="50" cy="50" r="4" fill="#080A0D" stroke="#00C2FF" stroke-width="2"/>
            </svg>
            <div>
                <h1 class="text-2xl font-bold font-display tracking-tight text-white flex items-center">
                    YAMOO<span class="text-brandCyan ml-1">WIFI</span>
                </h1>
                <p class="text-[10px] text-gray-400 font-mono tracking-widest uppercase">Cameroon Hotspot</p>
            </div>
        </div>
        <div class="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
            <span class="w-2 h-2 rounded-full bg-neonGreen animate-pulse"></span>
            <span class="text-xs text-brandGreen font-medium font-mono">Borne Active</span>
        </div>
    </header>

    <!-- Zone Principale (Mobile First Centered) -->
    <main class="w-full max-w-md mx-auto px-4 py-4 flex-grow flex flex-col justify-center gap-6">
        
        <!-- Accompagnement Intro -->
        <div class="text-center">
            <h2 class="text-2xl font-bold font-display text-white tracking-tight">Connecte-toi au monde entier ! 🚀</h2>
            <p class="text-xs text-gray-400 mt-1.5">Profite du WiFi haut débit de quartier le plus stable et rapide à partir de 200 FCFA seulement.</p>
        </div>

        <?php if (!empty($error)): ?>
            <!-- Affichage des alertes d'erreur MikroTik -->
            <div class="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center text-xs font-mono">
                ⚠️ Erreur : <?php echo $error; ?>
            </div>
        <?php endif; ?>

        <!-- Formulaire de soumission -->
        <form action="payment_handler.php" method="POST" id="wifi-pass-form" class="space-y-6">
            <!-- Inputs cachés requis pour MikroTik si nécessaire -->
            <input type="hidden" name="mac" value="<?php echo $mac; ?>">
            <input type="hidden" name="ip" value="<?php echo $ip; ?>">
            <input type="hidden" name="link_login" value="<?php echo $link_login; ?>">
            <input type="hidden" name="selected_pass_id" id="selected-pass-id" value="express">
            <input type="hidden" name="selected_pass_price" id="selected-pass-price" value="200">
            <input type="hidden" name="selected_pass_name" id="selected-pass-name" value="EXPRESS">

            <!-- 1. Sélection du Pass -->
            <div>
                <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 ml-1 font-mono flex items-center justify-between">
                    <span>1. Choisis ton Pass WiFi</span>
                    <span class="text-brandCyan text-[11px] font-normal lowercase">vitesse max. sans limite</span>
                </h3>

                <!-- Grille des cartes de pass -->
                <div class="grid grid-cols-2 gap-3" id="passes-grid">
                    
                    <!-- EXPRESS (200 FCFA / 1h) -->
                    <div class="glass-card p-4 rounded-xl cursor-pointer pass-card-selected relative overflow-hidden" 
                         onclick="selectPass('express', 200, 'EXPRESS', this)">
                        <div class="absolute top-0 right-0 h-10 w-10 bg-brandCyan/10 rounded-bl-full flex items-center justify-center">
                            <span class="text-[10px] text-brandCyan font-bold -mt-2 -mr-2">1H</span>
                        </div>
                        <p class="text-[11px] font-mono text-brandCyan font-bold tracking-widest">EXPRESS</p>
                        <h4 class="text-xl font-bold font-display text-white mt-1">200 <span class="text-xs text-gray-300">FCFA</span></h4>
                        <div class="mt-2.5 pt-2 border-t border-white/5 flex flex-col gap-1 text-[10px] text-gray-400">
                            <span>⏱️ Durée : 1 Heure</span>
                            <span>⚡ Débit jusqu'à 20 Mbps</span>
                            <span>📡 1 Équipement</span>
                        </div>
                    </div>

                    <!-- JOURNALIER (500 FCFA / 24h) -->
                    <div class="glass-card p-4 rounded-xl cursor-pointer relative overflow-hidden" 
                         onclick="selectPass('journalier', 500, 'JOURNALIER', this)">
                        <span class="absolute -top-1 px-2 py-0.5 left-0 rounded-br-lg text-[9px] bg-neonGreen text-black font-extrabold tracking-wider">POPULAIRE</span>
                        <div class="absolute top-0 right-0 h-10 w-10 bg-neonGreen/10 rounded-bl-full flex items-center justify-center">
                            <span class="text-[10px] text-neonGreen font-bold -mt-2 -mr-2">24H</span>
                        </div>
                        <p class="text-[11px] font-mono text-neonGreen font-bold tracking-widest mt-1">JOURNALIER</p>
                        <h4 class="text-xl font-bold font-display text-white mt-1">500 <span class="text-xs text-gray-300">FCFA</span></h4>
                        <div class="mt-2.5 pt-2 border-t border-white/5 flex flex-col gap-1 text-[10px] text-gray-400">
                            <span>⏱️ Durée : 24 Heures</span>
                            <span>⚡ Débit stable & garanti</span>
                            <span>📡 1 Équipement</span>
                        </div>
                    </div>

                    <!-- PREMIUM (1500 FCFA / 7j) -->
                    <div class="glass-card p-4 rounded-xl cursor-pointer relative overflow-hidden" 
                         onclick="selectPass('premium', 1500, 'PREMIUM', this)">
                        <div class="absolute top-0 right-0 h-10 w-10 bg-brandBlue/10 rounded-bl-full flex items-center justify-center">
                            <span class="text-[10px] text-brandBlue font-bold -mt-2 -mr-2">7J</span>
                        </div>
                        <p class="text-[11px] font-mono text-brandBlue font-bold tracking-widest">PREMIUM</p>
                        <h4 class="text-xl font-bold font-display text-white mt-1">1 500 <span class="text-xs text-gray-300">FCFA</span></h4>
                        <div class="mt-2.5 pt-2 border-t border-white/5 flex flex-col gap-1 text-[10px] text-gray-400">
                            <span>⏱️ Durée : 7 Jours</span>
                            <span>⚡ Streaming Ultra Fluid</span>
                            <span>📡 jusqu'à 2 Équipements</span>
                        </div>
                    </div>

                    <!-- YAMOO PRO (5000 FCFA / 30j) -->
                    <div class="glass-card p-4 rounded-xl cursor-pointer relative overflow-hidden" 
                         onclick="selectPass('yamoopro', 5000, 'YAMOO PRO', this)">
                        <div class="absolute top-0 right-0 h-10 w-10 bg-purple-500/10 rounded-bl-full flex items-center justify-center">
                            <span class="text-[10px] text-purple-400 font-bold -mt-2 -mr-2">30D</span>
                        </div>
                        <p class="text-[11px] font-mono text-purple-400 font-bold tracking-widest">YAMOO PRO</p>
                        <h4 class="text-xl font-bold font-display text-white mt-1">5 000 <span class="text-xs text-gray-300">FCFA</span></h4>
                        <div class="mt-2.5 pt-2 border-t border-white/5 flex flex-col gap-1 text-[10px] text-gray-400">
                            <span>⏱️ Durée : 30 Jours</span>
                            <span>🏢 Idéal Télétravail & Djs</span>
                            <span>📡 Multi-équipements</span>
                        </div>
                    </div>

                </div>
            </div>

            <!-- 2. Section de Paiement -->
            <div class="glass-card p-5 rounded-2xl border-white/10">
                <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4 font-mono">
                    2. Renseigne tes informations
                </h3>

                <!-- Opérateur -->
                <div class="mb-4">
                    <label class="block text-xs text-gray-400 mb-2 font-mono">Choisis ton opérateur de paiement :</label>
                    <div class="grid grid-cols-2 gap-3">
                        
                        <!-- Orange Money -->
                        <label class="relative flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 cursor-pointer hover:bg-white/10 transition-all">
                            <input type="radio" name="operator" value="orange" checked class="accent-orange-500 text-orange-500 focus:ring-0">
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 rounded-lg bg-[#FF6600]/10 border border-[#FF6600]/20 flex items-center justify-center font-bold text-xs text-[#FF6600] font-mono">OM</span>
                                <span class="text-xs text-white font-semibold">Orange Money</span>
                            </div>
                        </label>
                        
                        <!-- MTN MoMo -->
                        <label class="relative flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 cursor-pointer hover:bg-white/10 transition-all">
                            <input type="radio" name="operator" value="mtn" class="accent-yellow-500 text-yellow-500 focus:ring-0">
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 rounded-lg bg-[#FFCC00]/10 border border-[#FFCC00]/20 flex items-center justify-center font-bold text-xs text-[#FFCC00] font-mono">MoMo</span>
                                <span class="text-xs text-white font-semibold">MTN MoMo</span>
                            </div>
                        </label>
                        
                    </div>
                </div>

                <!-- Numéro de téléphone -->
                <div class="mb-4">
                    <label for="phone-number" class="block text-xs text-gray-400 mb-1.5 font-mono">N° de téléphone (Cameroun) :</label>
                    <div class="relative">
                        <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm text-gray-500 font-mono font-medium">+237</span>
                        <input type="tel" id="phone-number" name="phone_number" required placeholder="6XX XXX XXX" 
                               pattern="^(6[25789][0-9]{7})$" 
                               class="w-full pl-16 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 font-mono focus:outline-none focus:border-brandCyan transition-all">
                    </div>
                </div>

                <!-- Bouton Payer & Connecter -->
                <button type="submit" class="w-full bg-gradient-brand py-3.5 px-4 rounded-xl font-bold text-xs text-black tracking-widest uppercase transition-all duration-300 hover:brightness-110 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(126,217,87,0.3)]">
                    <span>Payer & Se connecter</span>
                    <span id="payout-sum" class="bg-black/10 px-2 py-0.5 rounded font-mono font-extrabold text-[11px] text-black">200 FCFA</span>
                </button>
            </div>
        </form>

        <!-- Section Offre / Partenaires de Quartier -->
        <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 ml-1 font-mono flex items-center justify-between">
                <span>⚡ Nos Partenaires Locaux</span>
                <span class="text-brandCyan text-[10px]">Demandez votre code de réduction</span>
            </h3>
            
            <div class="grid grid-cols-2 gap-3">
                <div class="glass-card p-3 rounded-xl flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-brandCyan/10 border border-brandCyan/20 flex items-center justify-center text-lg">🍔</div>
                    <div class="overflow-hidden">
                        <h4 class="text-xs font-bold text-white truncate">Restaurant XYZ</h4>
                        <p class="text-[10px] text-gray-400 truncate">1 Pass acheté = -10% burger</p>
                    </div>
                </div>
                
                <div class="glass-card p-3 rounded-xl flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-neonGreen/10 border border-neonGreen/20 flex items-center justify-center text-lg">🛍️</div>
                    <div class="overflow-hidden">
                        <h4 class="text-xs font-bold text-white truncate">Boutique ABC</h4>
                        <p class="text-[10px] text-gray-400 truncate">Sodas frais & Beignets</p>
                    </div>
                </div>
            </div>
        </div>

    </main>

    <!-- Pied de Page / Footer -->
    <footer class="w-full mt-8 border-t border-white/5 py-6 bg-[#0c1018]/50">
        <div class="max-w-md mx-auto px-4 flex flex-col items-center gap-4 text-center">
            
            <!-- Liens de Contact & Communauté -->
            <div class="flex items-center gap-5 text-gray-400 text-xs">
                <a href="https://wa.me/237600000000" target="_blank" class="flex items-center gap-1 hover:text-[#25D366] transition-colors">
                    <svg class="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.805 1.453 5.483.002 9.944-4.461 9.947-9.95.002-2.66-1.033-5.159-2.908-7.038C16.617 1.741 14.12 1.7 12.012 1.7c-5.487 0-9.95 4.46-9.952 9.95-.001 2 .52 3.13 1.486 4.756L2.56 21.43l5.088-1.334zM18.006 14.77c-.33-.165-1.937-.957-2.236-1.066-.3-.11-.518-.165-.736.165-.218.33-.842 1.066-1.03 1.284-.19.217-.378.243-.707.078-.328-.165-1.386-.51-2.64-1.63-1.035-.92-1.733-2.06-1.937-2.4-.203-.34-.022-.523.143-.687.148-.148.33-.382.495-.574.165-.19.218-.329.328-.548.11-.219.055-.41-.027-.574-.082-.164-.736-1.777-1.01-2.436-.265-.638-.535-.55-.736-.56-.19-.01-.408-.012-.625-.012-.218 0-.573.082-.872.41-.3.33-1.144 1.118-1.144 2.73 0 1.61 1.17 3.17 1.332 3.39.163.22 2.302 3.518 5.577 4.93.778.337 1.386.538 1.86.688.783.249 1.496.214 2.06.129.627-.095 1.936-.79 2.21-1.554.275-.765.275-1.422.193-1.554-.082-.132-.3-.213-.63-.377z" fill="#25D366"/>
                    </svg>
                    <span>Support WhatsApp</span>
                </a>
                <span class="text-gray-700">|</span>
                <a href="#events" class="hover:text-white transition-colors">🔥 Tournois & Events</a>
                <span class="text-gray-700">|</span>
                <a href="#commu" class="hover:text-white transition-colors">💬 Communauté</a>
            </div>

            <div class="text-[10px] text-gray-500 font-mono">
                <p>© 2026 YamoWifi Zone. Tous droits réservés.</p>
                <p class="mt-1">Propulsé par MikroTik RouterOS & Mobile Money APIs.</p>
            </div>
            
        </div>
    </footer>

    <!-- Scripts pour l'interactivité UX -->
    <script>
        function selectPass(passId, price, name, element) {
            // Retirer la classe de sélection sur toutes les cartes
            const cards = document.getElementById('passes-grid').children;
            for (let card of cards) {
                card.classList.remove('pass-card-selected');
                // Enlever l'ombre néon / verte
                card.classList.remove('border-neonGreen');
            }
            
            // Sélectionner la carte cliquée
            element.classList.add('pass-card-selected');
            
            // Mettre à jour les champs cachés
            document.getElementById('selected-pass-id').value = passId;
            document.getElementById('selected-pass-price').value = price;
            document.getElementById('selected-pass-name').value = name;
            
            // Mettre à jour l'affichage de la somme sur le bouton
            document.getElementById('payout-sum').innerText = price + " FCFA";
        }

        // Pour l'esthétique, on formate l'entrée de l'utilisateur sur le numéro de téléphone au fur et à mesure
        const phoneInput = document.getElementById('phone-number');
        phoneInput.addEventListener('input', function(e) {
            let val = e.target.value.replace(/\D/g, ''); // enlever tout sauf chiffres
            if (val.length > 9) {
                val = val.substring(0, 9);
            }
            // Commencer impérativement par 6
            if (val.length > 0 && val[0] !== '6') {
                val = '';
            }
            e.target.value = val;
        });
    </script>
</body>
</html>
