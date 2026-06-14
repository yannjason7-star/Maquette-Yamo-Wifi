<?php
/**
 * YamoWifi - Tableau de Bord Utilisateur (User Dashboard)
 * 
 * Ce fichier s'affiche une fois que l'utilisateur est authentifié avec succès sur le routeur.
 * Il affiche les statistiques en temps réel (débit, consommation, temps de pass restant),
 * permet d'initier un nouvel achat ("Acheter plus"), et intègre un système de parrainage
 * local pour fidéliser les clients du quartier.
 */

session_start();

// Données fictives issues de la session ou de MikroTik (à connecter avec votre API MikroTik).
$phone = isset($_SESSION['user_phone']) ? htmlspecialchars($_SESSION['user_phone']) : '677 XX XX XX';
$pass_name = isset($_SESSION['user_pass_name']) ? htmlspecialchars($_SESSION['user_pass_name']) : 'JOURNALIER';
$ticket_code = isset($_SESSION['ticket_code']) ? htmlspecialchars($_SESSION['ticket_code']) : 'YAMO-WIFI-A78G';
$duration_left = isset($_SESSION['duration_left']) ? htmlspecialchars($_SESSION['duration_left']) : '23h 59min';

// Dans une vraie installation, vous feriez une requête RouterOS API ou liriez les cookies
// pour connaître l'état réel de l'utilisateur.
?>
<!DOCTYPE html>
<html lang="fr" class="dark h-full">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>YamoWifi - Espace Personnel</title>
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
        .glow-green {
            box-shadow: 0 0 25px rgba(126, 217, 87, 0.2);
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
    <header class="w-full max-w-md mx-auto px-4 pt-6 pb-2 flex items-center justify-between">
        <div class="flex items-center gap-3">
            <svg class="w-10.5 h-10.5 drop-shadow-[0_0_8px_rgba(126,217,87,0.5)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 35C25 22 41 18 41 18M85 35C75 22 59 18 59 18" stroke="#00C2FF" stroke-width="4" stroke-linecap="round"/>
                <path d="M22 47C30 37 41 34 41 34M78 47C70 37 59 34 59 34" stroke="#00C2FF" stroke-width="3" stroke-linecap="round"/>
                <path d="M50 15C50 15 54 35 54 45C54 55 50 65 50 65C50 65 46 55 46 45C46 35 50 15 50 15Z" fill="#88E91A"/>
                <path d="M50 48C50 48 68 35 78 40C88 45 88 52 75 52C62 52 50 48 50 48Z" fill="#7ED957"/>
                <path d="M50 48C50 48 32 35 22 40C12 45 12 52 25 52C38 52 50 48 50 48Z" fill="#7ED957"/>
                <path d="M35 72h30M38 75c8 3 16 3 24 0" stroke="#00C2FF" stroke-width="3" stroke-linecap="round"/>
                <circle cx="50" cy="50" r="4" fill="#080A0D" stroke="#00C2FF" stroke-width="2"/>
            </svg>
            <div>
                <span class="text-[9px] text-brandCyan font-mono tracking-widest uppercase">Espace Membre</span>
                <h1 class="text-xl font-bold font-display tracking-tight text-white flex items-center">
                    YAMOO<span class="text-[#88E91A] ml-0.5">WIFI</span>
                </h1>
            </div>
        </div>
        
        <!-- Badge Déconnexion -->
        <a href="index.php?error=Deconnecté" class="text-xs text-red-400 border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 transition-all font-semibold font-mono py-1.5 px-3 rounded-full flex items-center gap-1">
            Déconnexion 🔌
        </a>
    </header>

    <!-- Zone Contenu Espace Client -->
    <main class="w-full max-w-md mx-auto px-4 py-3 flex-grow flex flex-col gap-5 justify-center">
        
        <!-- Carte Accueil et Statut -->
        <div class="glass-card p-5 rounded-2xl relative overflow-hidden">
            <!-- Déco Onde lumineuse à gauche -->
            <div class="absolute -left-16 -top-16 w-32 h-32 rounded-full bg-brandGreen/5 blur-[50px]"></div>
            
            <div class="flex items-start justify-between">
                <div>
                    <h2 class="text-2xl font-bold font-display text-white tracking-tight">Bonjour 👋</h2>
                    <p class="text-xs text-gray-400 mt-1">Heureux de te revoir sur le réseau des Yamoers !</p>
                    <p class="text-[10px] text-gray-500 font-mono mt-1">Numéro : <?php echo $phone; ?></p>
                </div>
                
                <!-- Badge de connexion active (Le design vert canna magnifique) -->
                <div class="flex flex-col items-end">
                    <span class="px-3.5 py-1.5 rounded-full bg-neonGreen/10 border border-neonGreen/40 text-[11px] font-bold font-mono tracking-widest text-[#88E91A] glow-green flex items-center gap-1.5 animate-pulse">
                        <span class="w-2 h-2 rounded-full bg-neonGreen"></span>
                        ACTIVE
                    </span>
                    <span class="text-[9px] text-gray-500 font-mono mt-2 uppercase tracking-wide">IP: 192.168.88.254</span>
                </div>
            </div>

            <!-- Affichage du code ticket utilisateur -->
            <div class="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                <div>
                    <p class="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Ton Code Ticket WiFi :</p>
                    <p class="text-sm font-extrabold text-brandCyan font-mono tracking-widest mt-0.5"><?php echo $ticket_code; ?></p>
                </div>
                <div class="text-right">
                    <p class="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Type de Pass :</p>
                    <p class="text-xs font-bold text-gray-300 tracking-wider mt-0.5"><?php echo $pass_name; ?></p>
                </div>
            </div>
        </div>

        <!-- Grille de Statistiques -->
        <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2.5 ml-1 font-mono">
                📈 Tes Statistiques en Temps Réel
            </h3>
            <div class="grid grid-cols-3 gap-3">
                
                <!-- Temps Restant -->
                <div class="glass-card p-3 rounded-xl flex flex-col justify-between">
                    <div class="text-[10.5px] text-gray-400 font-mono flex items-center gap-1">
                        <span>⏳</span> Restant
                    </div>
                    <div class="mt-2">
                        <p class="text-base font-bold text-white font-mono leading-none tracking-tight"><?php echo $duration_left; ?></p>
                        <p class="text-[9px] text-brandCyan font-mono mt-1">Compte à rebours</p>
                    </div>
                </div>

                <!-- Débit Maximum -->
                <div class="glass-card p-3 rounded-xl flex flex-col justify-between">
                    <div class="text-[10.5px] text-gray-400 font-mono flex items-center gap-1">
                        <span>⚡</span> Débit
                    </div>
                    <div class="mt-2">
                        <p class="text-base font-bold text-neonGreen font-mono leading-none">20 <span class="text-[9.5px] text-gray-400">Mbps</span></p>
                        <p class="text-[9px] text-gray-400 font-mono mt-1">Vitesse Max</p>
                    </div>
                </div>

                <!-- Consommation de données -->
                <div class="glass-card p-3 rounded-xl flex flex-col justify-between">
                    <div class="text-[10.5px] text-gray-400 font-mono flex items-center gap-1">
                        <span>📡</span> Data
                    </div>
                    <div class="mt-2">
                        <p class="text-base font-bold text-white font-mono leading-none">1.2 <span class="text-[10px] text-gray-400">Go</span></p>
                        <p class="text-[9px] text-[#FFCC00] font-mono mt-1">Conso Session</p>
                    </div>
                </div>

            </div>
        </div>

        <!-- Action Bouton Acheter Plus / Recharger -->
        <a href="index.php" class="w-full bg-gradient-brand py-3.5 px-4 rounded-xl font-bold text-xs text-black tracking-widest uppercase transition-all duration-300 hover:brightness-110 active:scale-[0.98] text-center block shadow-[0_0_20px_rgba(0,194,255,0.25)]">
            Acheter un autre Pass / Recharger ➕
        </a>

        <!-- Section Parrainage -->
        <div class="glass-card p-4.5 rounded-2xl relative overflow-hidden bg-brandCyan/5 border-brandCyan/20">
            <span class="absolute top-0 right-0 py-1 px-3 bg-brandCyan text-black font-extrabold text-[9px] uppercase tracking-widest rounded-bl-xl font-mono">Bénéfice</span>
            <div class="flex items-center gap-3">
                <div class="text-3xl">🎁</div>
                <div>
                    <h4 class="text-sm font-bold text-white">Parraine tes potes du quartier !</h4>
                    <p class="text-xs text-gray-400">Pour chaque pote qui achète un pass via ton lien, gagne immédiatement <span class="text-neonGreen font-semibold">1 Jour de WiFi Gratuit</span> !</p>
                </div>
            </div>
            
            <div class="mt-3.5 flex gap-2">
                <input type="text" readonly id="referral-link" value="https://yamowifi.local/invite?ref=<?php echo substr($ticket_code, 5); ?>"
                       class="flex-grow px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-xs text-gray-400 font-mono focus:outline-none">
                <button onclick="copyRefLink()" id="copy-btn" class="px-3 py-2 bg-brandCyan text-black rounded-lg text-xs font-bold font-mono tracking-wider transition-transform active:scale-95 cursor-pointer">
                    COPIER
                </button>
            </div>
        </div>

        <!-- Section "Découvrez" (Événements locaux, gaming) -->
        <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2.5 ml-1 font-mono">
                🔥 Découvrez la vie locale de la Zone
            </h3>
            
            <div class="space-y-2.5">
                <!-- Tournoi Gaming -->
                <div class="glass-card p-3 rounded-xl flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <span class="text-2xl">🎮</span>
                        <div>
                            <h4 class="text-xs font-bold text-white">Tournoi EA Sports FC 26</h4>
                            <p class="text-[10px] text-gray-400">Samedi à 16h chez "Le Grand Bill" - Inscriptions ouvertes !</p>
                        </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-mono text-brandCyan bg-brandCyan/10 border border-brandCyan/20 font-bold whitespace-nowrap">2 000 Cash</span>
                </div>

                <!-- Session Cinéma / Match -->
                <div class="glass-card p-3 rounded-xl flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <span class="text-2xl">⚽</span>
                        <div>
                            <h4 class="text-xs font-bold text-white">Diffusion Match des Lions Indomptables</h4>
                            <p class="text-[10px] text-gray-400">Soirée spéciale écran géant, boissons glacées à gogo.</p>
                        </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-mono text-neonGreen bg-neonGreen/10 border border-neonGreen/20 font-bold whitespace-nowrap">Entrée Libre</span>
                </div>
            </div>
        </div>

    </main>

    <!-- Pied de page -->
    <footer class="w-full mt-6 py-4 border-t border-white/5 bg-[#0c1018]/40">
        <div class="max-w-md mx-auto px-4 flex justify-between items-center text-[10px] text-gray-500 font-mono">
            <span>© 2026 YamoWifi Network</span>
            <span>Unité client : ID_9488-MKT</span>
        </div>
    </footer>

    <!-- Alerte Toast de copie pour l'UX -->
    <div id="toast" class="hidden fixed bottom-6 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-neonGreen text-black text-xs font-mono font-bold rounded-lg shadow-lg">
        Lien de parrainage copié avec succès ! 🤩
    </div>

    <!-- Scripts pour interactivité -->
    <script>
        function copyRefLink() {
            const copyText = document.getElementById("referral-link");
            copyText.select();
            copyText.setSelectionRange(0, 99999); /* For mobile devices */
            
            // Copier dans le presse-papier
            navigator.clipboard.writeText(copyText.value).then(() => {
                const toast = document.getElementById("toast");
                toast.classList.remove("hidden");
                
                const btn = document.getElementById("copy-btn");
                btn.innerText = "COPIÉ !";
                
                setTimeout(() => {
                    toast.classList.add("hidden");
                    btn.innerText = "COPIER";
                }, 2000);
            });
        }
    </script>
</body>
</html>
