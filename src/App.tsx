import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Smartphone, 
  Database, 
  Terminal, 
  Activity, 
  Play, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Copy, 
  ExternalLink,
  ChevronRight,
  Phone,
  Server,
  Download,
  DollarSign,
  Heart,
  Send,
  Zap,
  Ticket
} from 'lucide-react';
import { WIFI_PASS_LIST, WiFiPass, RouterLog } from './types';
import PhpViewer from './components/PhpViewer';
import { indexPhpCode, dashboardPhpCode, paymentHandlerPhpCode, readmeCode } from './rawCodes';
import { createPayment } from './api/payments';

export default function App() {
  // Navigation inside simulated smartphone
  const [phoneScreen, setPhoneScreen] = useState<'portal' | 'paying' | 'dashboard'>('portal');
  
  // Simulated Client states
  const [selectedPass, setSelectedPass] = useState<WiFiPass>(WIFI_PASS_LIST[1]); // Default to JOURNALIER
  const [operator, setOperator] = useState<'orange' | 'mtn'>('orange');
  const [phoneNumber, setPhoneNumber] = useState('677894512');
  const [clientTicket, setClientTicket] = useState('YAMO-B82X');
  const [ticketRemainingSeconds, setTicketRemainingSeconds] = useState(86400); // 24 hours in seconds
  const [copiedLink, setCopiedLink] = useState(false);
  const [connectionActive, setConnectionActive] = useState(true);

  // Administrative telemetry
  const [activeUsersCount, setActiveUsersCount] = useState(14);
  const [totalRevenue, setTotalRevenue] = useState(132400); 
  const [bandwidthUsage, setBandwidthUsage] = useState({ down: 45.2, up: 18.7 });

  // Event Logs
  const [logs, setLogs] = useState<RouterLog[]>([
    { id: '1', timestamp: '14:30:12', type: 'info', message: 'Borne YamoWifi AP_Zone_03 en ligne, latence 2ms' },
    { id: '2', timestamp: '14:31:05', type: 'info', message: 'Service API Mikrotik démarré sur le port 8728' },
    { id: '3', timestamp: '14:35:44', type: 'success', message: 'Client MAC AA:BB:CC:11:22:33 connecté au portail' },
    { id: '4', timestamp: '14:38:22', type: 'info', message: 'Statistiques synchronisées avec le routeur central' }
  ]);

  // Handle ticking timer for WiFi pass
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (phoneScreen === 'dashboard' && ticketRemainingSeconds > 0) {
      interval = setInterval(() => {
        setTicketRemainingSeconds(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [phoneScreen, ticketRemainingSeconds]);

  // Dynamic system telemetry simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setBandwidthUsage({
        down: +(40 + Math.random() * 25).toFixed(1),
        up: +(12 + Math.random() * 10).toFixed(1)
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const addLog = (type: RouterLog['type'], message: string) => {
    const time = new Date().toLocaleTimeString('fr-FR', { hour12: false });
    const newLog: RouterLog = {
      id: Date.now().toString(),
      timestamp: time,
      type,
      message
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50 logs
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 9 || !phoneNumber.startsWith('6')) {
      alert("Veuillez saisir un numéro de téléphone valide au Cameroun (ex: 677894512).");
      return;
    }
    setPhoneScreen('paying');
    addLog('payment', `Initiation du paiement Mobile Money (${operator.toUpperCase()}) de ${selectedPass.price} FCFA pour le numéro +237 ${phoneNumber}...`);
    addLog('info', `Requête HTTPS envoyée à l'API de paiement ${operator === 'orange' ? 'Orange Money (Monetbil)' : 'MTN MoMo (Campay)'}`);
  };

  // Trigger payment result (success = true when user validated PIN)
  const triggerPaymentStatus = async (success: boolean) => {
    if (success) {
      // Generate a new ticket code
      const randChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = 'YAMO-';
      for (let i = 0; i < 4; i++) {
        code += randChars[Math.floor(Math.random() * randChars.length)];
      }
      setClientTicket(code);

      // Set ticket time in seconds
      let durationSeconds = 3600; // 1h
      if (selectedPass.id === 'journalier') durationSeconds = 86400; // 24h
      if (selectedPass.id === 'premium') durationSeconds = 604800; // 7d
      if (selectedPass.id === 'yamoopro') durationSeconds = 2592000; // 30d
      setTicketRemainingSeconds(durationSeconds);

      // Add to stats
      setTotalRevenue(prev => prev + selectedPass.price);
      setActiveUsersCount(prev => prev + 1);

      addLog('success', `[SUCCÈS] Paiement Orange/MTN validé de ${selectedPass.price} FCFA !`);
      // Enregistrez le paiement dans Supabase (ou fallback local si vous n'avez pas renseigné vos clés)
      // Remarque : mettez vos clés dans `.env` à la racine : VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY
      try {
        const res = await createPayment(phoneNumber, operator, selectedPass.id, selectedPass.price, code);
        if (res.ok) {
          addLog('info', `[SUPABASE] Paiement enregistré (id: ${res.data?.[0]?.id ?? res.data?.id ?? 'simulated'})`);
        } else {
          addLog('error', `[SUPABASE] Erreur enregistrement paiement: ${JSON.stringify(res.error)}`);
        }
      } catch (e) {
        addLog('error', `[SUPABASE] Exception lors de l'enregistrement: ${String(e)}`);
      }
      addLog('mikrotik', `Connexion à l'API du Routeur MikroTik (Host: 192.168.88.1)...`);
      addLog('mikrotik', `Création réussie de l'utilisateur de ticket "${code}" sur MikroTik ip hotspot user profil_yamo_${selectedPass.id}`);
      addLog('success', `Ticket activé : l'utilisateur est maintenant connecté à Internet`);
      
      setPhoneScreen('dashboard');
    } else {
      addLog('error', `[ÉCHEC] Transaction rejetée ou annulée par l'utilisateur (+237 ${phoneNumber})`);
      setPhoneScreen('portal');
    }
  };

  const handleRecharge = () => {
    setPhoneScreen('portal');
    addLog('info', 'L\'utilisateur a cliqué sur "Acheter plus" depuis son Dashboard mobile.');
  };

  const formatTime = (totalSeconds: number) => {
    if (totalSeconds <= 0) return 'Expiré';
    const d = Math.floor(totalSeconds / (3600 * 24));
    const h = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    let res = '';
    if (d > 0) res += `${d}j `;
    res += `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}min ${s.toString().padStart(2, '0')}s`;
    return res;
  };

  const copyRefLink = () => {
    navigator.clipboard.writeText(`https://yamowifi.local/invite?ref=${clientTicket.substring(5)}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 flex flex-col font-sans select-none antialiased relative overflow-hidden">
      
      {/* Background Atmosphere Blur Spots from Immersive UI */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-[#7ED957] rounded-full blur-[120px] opacity-[0.14] pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[400px] h-[400px] bg-[#00C2FF] rounded-full blur-[120px] opacity-[0.14] pointer-events-none"></div>
      <div className="absolute top-[35%] right-[20%] w-[350px] h-[350px] bg-[#00C2FF] rounded-full blur-[130px] opacity-[0.06] pointer-events-none"></div>

      {/* Dynamic Top Neon bar */}
      <div className="h-1 bg-gradient-to-r from-[#7ED957] via-[#00C2FF] to-[#38B6FF] animate-pulse w-full shrink-0 z-20" />

      {/* Main Admin / Workspace Header */}
      <header className="bg-black/40 backdrop-blur-md border-b border-white/5 py-5 px-6 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 z-20">
        <div className="flex items-center gap-4">
          {/* Logo SVG (Weed Leaf + WiFi Waves inspired by user upload) */}
          <div className="relative shrink-0">
            <svg className="w-11 h-11 drop-shadow-[0_0_10px_rgba(126,217,87,0.4)] animate-pulse" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 35C25 22 41 18 41 18M85 35C75 22 59 18 59 18" stroke="#00C2FF" strokeWidth="4" strokeLinecap="round"/>
              <path d="M22 47C30 37 41 34 41 34M78 47C70 37 59 34 59 34" stroke="#00C2FF" strokeWidth="3" strokeLinecap="round"/>
              <path d="M50 15C50 15 54 35 54 45C54 55 50 65 50 65C50 65 46 55 46 45C46 35 50 15 50 15Z" fill="#7ED957"/>
              <path d="M50 48C50 48 68 35 78 40C88 45 88 52 75 52C62 52 50 48 50 48Z" fill="#7ED957"/>
              <path d="M50 48C50 48 32 35 22 40C12 45 12 52 25 52C38 52 50 48 50 48Z" fill="#7ED957"/>
              <circle cx="50" cy="50" r="4" fill="#050505" stroke="#00C2FF" strokeWidth="2"/>
            </svg>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-3xl font-black tracking-tighter italic leading-none">
                <span className="text-[#7ED957]">YAMOO</span><span className="text-[#00C2FF]">WIFI</span>
              </h1>
              <span className="text-[9px] bg-white/5 border border-white/10 rounded px-1.5 py-0.5 font-mono text-white/50 tracking-wider">PREACTIVE DEMO</span>
            </div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-white/50 mt-1.5 font-mono">Connectez-vous au monde • Cameroun</p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-3 w-full sm:w-auto">
          <div className="flex gap-2.5">
            <div className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10.5px] font-mono flex items-center gap-2">
              <span className="text-[#7ED957] animate-ping w-1.5 h-1.5 rounded-full inline-block bg-[#7ED957]"></span>
              <span className="text-gray-300">API MIKROTIK: CONNECTED</span>
            </div>
            <div className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10.5px] font-mono flex items-center gap-2">
              <span className="text-[#00C2FF] w-1.5 h-1.5 rounded-full inline-block bg-[#00C2FF]"></span>
              <span className="text-gray-300">PHP 8.2 ACTIVE</span>
            </div>
          </div>
          
          <div className="hidden md:block h-6 w-px bg-white/10 mx-1" />
          
          <a href="#php-view" className="bg-white/5 border border-white/10 text-[#00C2FF] hover:border-[#00C2FF]/50 hover:bg-[#00C2FF]/5 text-xs font-mono px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all">
            <Download size={13} />
            <span>Fichiers PHP</span>
          </a>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <div className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden z-10">
        
        {/* Left Side: System Metrics & MikroTik Simulated Console (Lg: 7/12) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 overflow-hidden">
          
          {/* Top Row Indicators */}
          <div className="grid grid-cols-3 gap-4">
            {/* Total Simulated Users */}
            <div className="glass-card p-4 rounded-2xl flex flex-col justify-between">
              <div className="text-xs text-gray-400 font-mono flex items-center gap-1.5">
                <Database size={13} className="text-brand-cyan" />
                CONNECTÉS ACTIFS
              </div>
              <div className="mt-2.5">
                <p className="text-2xl font-bold font-display text-white">{activeUsersCount}</p>
                <span className="text-[9.5px] font-mono text-brand-green">Total abonnés quartier</span>
              </div>
            </div>

            {/* Simulated Live Bandwidth */}
            <div className="glass-card p-4 rounded-2xl flex flex-col justify-between">
              <div className="text-xs text-gray-400 font-mono flex items-center gap-1.5">
                <Activity size={13} className="text-neon-green animate-pulse" />
                CONSO DEBIT AP
              </div>
              <div className="mt-2.5">
                <p className="text-2xl font-bold font-display text-white font-mono flex items-baseline gap-1">
                  {bandwidthUsage.down} <span className="text-[10px] text-gray-400 font-normal">Mb/s</span>
                </p>
                <div className="flex items-center gap-2 text-[9px] font-mono text-gray-400 mt-0.5">
                  <span className="text-neon-green">▼ Down</span>
                  <span>▲ {bandwidthUsage.up} Up</span>
                </div>
              </div>
            </div>

            {/* Total Revenue */}
            <div className="glass-card p-4 rounded-2xl flex flex-col justify-between">
              <div className="text-xs text-gray-400 font-mono flex items-center gap-1.5">
                <DollarSign size={13} className="text-purple-400" />
                CHIEF CAISSE SIMULÉE
              </div>
              <div className="mt-2.5">
                <p className="text-2xl font-bold font-display text-white font-mono">
                  {totalRevenue.toLocaleString('fr-Fr')} <span className="text-xs text-purple-400">FCFA</span>
                </p>
                <span className="text-[9.5px] font-mono text-purple-400">Paiement Campay</span>
              </div>
            </div>
          </div>

          {/* Quick Technical Architecture Explain */}
          <div className="glass-card p-5 rounded-2xl border-brand-cyan/20 bg-brand-cyan/5">
            <h3 className="text-xs font-bold uppercase font-mono text-white tracking-wider flex items-center gap-2">
              <Server size={14} className="text-brand-cyan" />
              <span>Comment fonctionne cette Démo en ligne ?</span>
            </h3>
            <p className="text-xs text-gray-400 mt-2 leading-relaxed">
              Le téléphone sur la droite simule la <span className="text-white font-semibold">Landing Page du Hotspot YamoWifi</span>. 
              Pour tester le système : choisissez un pass, entrez votre numéro de téléphone (Cameroun, ex: 677...) et cliquez sur payer. 
              Vous pourrez simuler le push USSD Mobile Money et voir en temps réel comment l'API MikroTik et la facturation sont générées et journalisées dans le tableau d'administration ci-dessous !
            </p>
          </div>

          {/* Routeur Live Console and Logs */}
          <div className="glass-card flex-1 min-h-[300px] rounded-2xl flex flex-col overflow-hidden">
            <div className="bg-[#0b0e15] px-4 py-3 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-neon-green" />
                <h3 className="text-xs font-bold font-mono tracking-wider text-gray-300">
                  MIKROTIK ROUTEROS API - JOURNAUX DIRECTS
                </h3>
              </div>
              <button 
                onClick={() => setLogs([])}
                className="text-[10px] text-gray-500 hover:text-white font-mono cursor-pointer transition-colors"
              >
                EFFACER
              </button>
            </div>

            {/* Log list */}
            <div className="flex-1 p-4 overflow-auto font-mono text-[11px] leading-relaxed select-text space-y-2 bg-black/50">
              {logs.length === 0 ? (
                <div className="text-gray-600 text-center py-12">Aucun événement de session récent</div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-2 border-b border-white/5 pb-1.5 last:border-0">
                    <span className="text-gray-600 shrink-0">[{log.timestamp}]</span>
                    {log.type === 'success' && <span className="text-[#88E91A] shrink-0 font-bold">[SUCCESS]</span>}
                    {log.type === 'error' && <span className="text-red-400 shrink-0 font-bold">[ERROR]</span>}
                    {log.type === 'payment' && <span className="text-[#FFCC00] shrink-0 font-bold">[PAYMENT_GATEWAY]</span>}
                    {log.type === 'mikrotik' && <span className="text-brand-cyan shrink-0 font-bold">[MIKROTIK_API]</span>}
                    {log.type === 'info' && <span className="text-gray-500 shrink-0 font-bold">[SYSTEM]</span>}
                    <span className="text-gray-300">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Smartphone Container Mimic (Lg: 5/12) */}
        <div className="lg:col-span-5 flex justify-center items-center">
          
          {/* Simulated Smartphone Shell */}
          <div className="relative w-full max-w-[380px] aspect-[9/19] rounded-[48px] bg-[#111111] border-[8px] border-[#1a1a1a] shadow-2xl shadow-[#00C2FF]/10 overflow-hidden flex flex-col">
            
            {/* Phone Camera Notch */}
            <div className="w-[120px] h-[22px] bg-[#1a1a1a] absolute top-0 left-1/2 -translate-x-1/2 rounded-b-2xl z-50"></div>

            {/* Smartphone screen wrapper */}
            <div className="flex-grow pt-7 overflow-y-auto flex flex-col justify-between bg-[#111111] font-sans scrollbar-none">
              
              {/* Active phone screen content */}
              <div className="flex-grow flex flex-col">
                
                {/* Screen Header */}
                <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 bg-[#090b11]">
                  <div className="flex items-center gap-1.5">
                    <div className="h-6 w-6 rounded-lg bg-[#7ED957]/10 border border-[#7ED957]/20 flex items-center justify-center font-bold text-[10px] text-[#7ED957] font-mono leading-none">
                      Y
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-none text-white font-display">YAMOO<span className="text-[#00C2FF]">WIFI</span></p>
                      <p className="text-[7.5px] text-gray-500 font-mono uppercase tracking-widest leading-none mt-0.5">Hotspot CM</p>
                    </div>
                  </div>
                  
                  {/* Borne active state */}
                  <span className="text-[8px] font-mono px-2 py-0.5 rounded-full bg-[#7ED957]/10 text-[#7ED957] border border-[#7ED957]/20 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7ED957] animate-ping" />
                    Borne Active
                  </span>
                </div>

                {/* ----------------- PORTAL SCREEN (index.php) ----------------- */}
                {phoneScreen === 'portal' && (
                  <div className="p-4 flex-1 flex flex-col gap-5 justify-center">
                    
                    {/* Welcome text */}
                    <div>
                      <p className="text-xs text-white/75 mb-0.5 font-mono uppercase tracking-wider">Bienvenue chez nous 👋</p>
                      <h2 className="text-xl font-bold text-white tracking-tight">Achetez un Pass WiFi</h2>
                    </div>

                    {/* Passes choice list form */}
                    <form onSubmit={handlePaySubmit} className="space-y-4">
                      
                      <div>
                        <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider font-semibold text-gray-400 mb-2">
                          <span>1. Choisis ton Pass :</span>
                          <span className="text-[#00C2FF] font-normal lowercase">vitesse max. sans limite</span>
                        </div>
                        
                        {/* Interactive Pass select list */}
                        <div className="grid grid-cols-2 gap-2">
                          {WIFI_PASS_LIST.map((pass) => {
                            const isSelected = selectedPass.id === pass.id;
                            const passColor = pass.color === 'green' ? '#7ED957' : pass.color === 'cyan' ? '#00C2FF' : pass.color === 'blue' ? '#38B6FF' : '#A855F7';
                            return (
                              <div 
                                key={pass.id}
                                onClick={() => setSelectedPass(pass)}
                                className={`p-3 rounded-r-xl border-l-[5px] cursor-pointer relative overflow-hidden transition-all duration-300 ${
                                  isSelected 
                                    ? 'bg-white/10 border-t border-r border-b border-white/10 scale-105 shadow-lg shadow-[#00C2FF]/10 z-10' 
                                    : 'bg-white/5 border-t border-r border-b border-white/5 hover:border-white/10 opacity-75'
                                }`}
                                style={{ borderLeftColor: passColor }}
                              >
                                {pass.id === 'journalier' && (
                                  <span className="absolute top-0 right-0 px-1 text-[7px] bg-[#7ED957] text-black font-extrabold rounded-none rounded-bl-md">POP</span>
                                )}
                                <p className="text-[10px] font-bold uppercase tracking-wider font-sans" style={{ color: passColor }}>{pass.name}</p>
                                <h4 className="text-base font-black font-sans text-white mt-1">
                                  {pass.price}<span className="text-[10px] font-normal opacity-60 ml-1">FCFA</span>
                                </h4>
                                <div className="mt-1.5 pt-1.5 border-t border-white/5 text-[8.5px] text-gray-300 space-y-0.5 leading-none font-sans">
                                  <div>⏱️ {pass.duration}</div>
                                  <div>⚡ {pass.speed}</div>
                                  <div>📡 {pass.devices}</div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Phone payment panel style */}
                      <div className="bg-[#121620]/60 border border-white/5 p-3 rounded-2xl space-y-3.5">
                        <h4 className="text-[9.5px] font-semibold uppercase tracking-wider text-gray-400 font-mono leading-none">
                          2. Informations de Paiement
                        </h4>

                        {/* Operateurs Choice */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] text-gray-400 font-mono">Opérateur Camerounais :</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setOperator('orange')}
                              className={`py-2 px-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                                operator === 'orange'
                                  ? 'border-[#FF6600] bg-[#FF6600]/5 text-white'
                                  : 'border-white/5 bg-black/20 text-gray-400 hover:bg-black/30'
                              }`}
                            >
                              <span className="text-[9px] font-extrabold font-mono text-[#FF6600]">OM</span>
                              <span className="text-[9px] font-sans font-medium">Orange</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setOperator('mtn')}
                              className={`py-2 px-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                                operator === 'mtn'
                                  ? 'border-[#FFCC00] bg-[#FFCC00]/5 text-white'
                                  : 'border-white/5 bg-black/20 text-gray-400 hover:bg-black/30'
                              }`}
                            >
                              <span className="text-[9px] font-extrabold font-mono text-[#FFCC00]">MoMo</span>
                              <span className="text-[9px] font-sans font-medium">MTN MoMo</span>
                            </button>
                          </div>
                        </div>

                        {/* Phone entering */}
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-gray-400 font-mono">Numéro de téléphone :</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs text-gray-500 font-mono font-bold">
                              +237
                            </span>
                            <input
                              type="text"
                              value={phoneNumber}
                              onChange={(e) => {
                                let v = e.target.value.replace(/\D/g, '');
                                if (v.length > 9) v = v.substring(0, 9);
                                if (v.length > 0 && v[0] !== '6') v = '';
                                setPhoneNumber(v);
                              }}
                              placeholder="6XXXXXXXX"
                              required
                              className="w-full pl-12 pr-3 py-2 bg-black/40 border border-white/5 rounded-xl text-xs text-white placeholder-gray-600 font-mono focus:outline-none focus:border-brand-cyan transition-all"
                            />
                          </div>
                        </div>

                        {/* Buy checkout trigger */}
                        <button
                          type="submit"
                          className="w-full bg-gradient-brand py-3 px-4 rounded-xl font-bold text-[10px] text-black tracking-widest uppercase transition-all duration-300 hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(136,233,26,0.15)]"
                        >
                          <span>Payer & Se connecter</span>
                          <span className="bg-black/10 px-1.5 py-0.5 rounded font-mono text-[9px] text-black">
                            {selectedPass.price} FCFA
                          </span>
                        </button>
                      </div>

                    </form>

                    {/* Local Sponsor Section */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] tracking-wider uppercase font-mono text-gray-500">
                        <span>⚡ Partenaires Locaux CM</span>
                        <span className="text-brand-cyan font-sans lowercase">-10% coupon</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 bg-[#121620]/60 border border-white/5 rounded-lg flex items-center gap-2 overflow-hidden">
                          <span className="text-base shrink-0">🍔</span>
                          <div className="truncate">
                            <p className="text-[8px] font-bold text-white truncate">Restaurant XYZ</p>
                            <p className="text-[7.5px] text-gray-500 truncate">1 Pass acheté = -10%</p>
                          </div>
                        </div>
                        <div className="p-2 bg-[#121620]/60 border border-white/5 rounded-lg flex items-center gap-2 overflow-hidden">
                          <span className="text-base shrink-0">🛍️</span>
                          <div className="truncate">
                            <p className="text-[8px] font-bold text-white truncate">Boutique ABC</p>
                            <p className="text-[7.5px] text-gray-500 truncate">Beignets & Boissons</p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* ----------------- PAYMENT SIMULATION MODAL (paying status) ----------------- */}
                {phoneScreen === 'paying' && (
                  <div className="p-5 flex-grow flex flex-col justify-between items-center bg-[#090b11]/95 z-50 text-center animate-fade-in">
                    
                    <div className="w-full space-y-4 my-auto">
                      {/* Operator Badge glowing */}
                      <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center font-bold font-mono text-xl shadow-lg border animate-bounce ${
                        operator === 'orange' 
                          ? 'bg-[#FF6600]/10 border-[#FF6600]/30 text-[#FF6600]' 
                          : 'bg-[#FFCC00]/10 border-[#FFCC00]/30 text-[#FFCC00]'
                      }`}>
                        {operator === 'orange' ? 'OM' : 'MoMo'}
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-white font-display">Demande Push USSD envoyée !</h3>
                        <p className="text-[10px] text-gray-400">Transaction en cours sur votre téléphone portable</p>
                        <p className="text-xs text-brand-cyan font-mono font-semibold">+237 {phoneNumber}</p>
                      </div>

                      <div className="bg-black/30 p-3.5 border border-white/5 rounded-xl space-y-2 text-left max-w-xs mx-auto">
                        <div className="text-[9.5px] font-mono text-gray-400 uppercase">Comment valider :</div>
                        <ol className="text-[10px] text-gray-300 space-y-1 font-sans list-decimal list-inside leading-relaxed">
                          <li>Un pop-up USSD s'affiche sur votre mobile Cameroun.</li>
                          <li>
                            Tapez votre code secret {operator === 'orange' ? 'OM' : 'MTN'} pour valider la somme de{' '}
                            <span className="text-neon-green font-bold text-xs">{selectedPass.price} FCFA</span>.
                          </li>
                          <li>Le routeur créera ensuite instantanément votre pass.</li>
                        </ol>
                      </div>

                      <div className="flex flex-col gap-2 max-w-xs mx-auto pt-4">
                        {/* Simulation Success action click */}
                        <button
                          onClick={() => triggerPaymentStatus(true)}
                          className="w-full bg-neon-green text-black font-extrabold font-sans text-[10px] py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                        >
                          <CheckCircle size={13} />
                          Simuler validation client PIN ✔️
                        </button>

                        {/* Simulation Error action click */}
                        <button
                          onClick={() => triggerPaymentStatus(false)}
                          className="w-full bg-red-400/10 border border-red-400/20 text-red-400 font-bold font-sans text-[10px] py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                        >
                          <XCircle size={13} />
                          Annuler / Échec de paiement ❌
                        </button>
                      </div>
                    </div>

                    <p className="text-[8.5px] text-gray-500 font-mono tracking-wider mt-auto">
                      Campay & Monetbil Push Server Simulator v1.2
                    </p>
                  </div>
                )}

                {/* ----------------- CUSTOMER DASHBOARD (dashboard.php) ----------------- */}
                {phoneScreen === 'dashboard' && (
                  <div className="p-4 flex-grow flex flex-col gap-4 animate-fade-in select-text">
                    
                    {/* Welcome box (Design Styled) */}
                    <div className="flex justify-between items-start">
                       <div>
                         <p className="text-xs text-white/75 font-sans leading-none">Bonjour 👋</p>
                         <h2 className="text-base font-bold text-white mt-1 leading-tight truncate max-w-[200px]">
                           +237 {phoneNumber || '677894512'}
                         </h2>
                       </div>
                       <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7ED957] to-[#00C2FF] border border-white/10 shrink-0"></div>
                    </div>

                    {/* STATUS CARD (Design Styled) */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-[#111c11]/80 to-[#111111]/80 border border-[#7ED957]/30 shadow-lg">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[8.5px] font-bold text-[#7ED957] bg-[#7ED957]/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          SESSION ACTIVE
                        </span>
                        <span className="text-[8.5px] font-mono text-white/50">IP: 192.168.88.24</span>
                      </div>
                      <div className="flex flex-col items-center py-1">
                        <p className="text-xl font-black font-mono tracking-wider text-[#7ED957]">
                          {formatTime(ticketRemainingSeconds)}
                        </p>
                        <p className="text-[8px] uppercase tracking-widest text-[#7ED957] mt-1 font-mono">Temps Restant</p>
                      </div>
                      
                      {/* Sub ticket code badge */}
                      <div className="mt-2 pt-2 border-t border-white/5 flex justify-between items-center text-[8px] font-mono text-white/40">
                        <span>CODE TICKET: <strong className="text-[#00C2FF] font-black">{clientTicket}</strong></span>
                        <span>OFFRE: <strong className="text-white font-black">{selectedPass.name}</strong></span>
                      </div>
                    </div>

                    {/* STATS GRID (Design Styled) */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <p className="text-[8px] uppercase text-white/40 mb-1 font-mono">Débit Actuel</p>
                        <p className="text-sm font-bold text-[#00C2FF] font-mono">{selectedPass.speed || '20 Mbps'}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <p className="text-[8px] uppercase text-[#00C2FF] mb-1 font-mono">Data Utilisée</p>
                        <p className="text-sm font-bold text-white font-mono">1.2 Go</p>
                      </div>
                    </div>

                    {/* Recharge pass box action */}
                    <button
                      onClick={handleRecharge}
                      className="w-full bg-gradient-brand py-3 px-4 rounded-xl font-bold text-[10px] text-black tracking-widest uppercase transition-all duration-300 hover:brightness-110 text-center block shadow-[0_0_12px_rgba(0,194,255,0.15)] cursor-pointer"
                    >
                      Acheter PLUS / RECHARGER ➕
                    </button>

                    {/* Parrainage Box */}
                    <div className="p-3 bg-brand-cyan/5 border border-brand-cyan/20 rounded-xl relative overflow-hidden">
                      <span className="absolute top-0 right-0 py-0.5 px-2 bg-brand-cyan text-black font-extrabold text-[7.5px] uppercase tracking-widest rounded-bl-lg font-mono">Bénéfice</span>
                      <h4 className="text-[10px] font-bold text-white flex items-center gap-1">
                        🎁 Parraine tes potes du Cameroun !
                      </h4>
                      <p className="text-[8.5px] text-gray-400 mt-1 leading-normal">
                        Partage ton lien de parrainage et gagne <span className="text-neon-green font-semibold">1 Jour Gratuit</span> pour chaque nouvel ami inscrit !
                      </p>
                      
                      <div className="mt-2.5 flex gap-1.5">
                        <input
                          type="text"
                          readOnly
                          value={`https://yamowifi.local/invite?ref=${clientTicket.substring(5)}`}
                          className="flex-grow px-2 py-1.5 bg-black/40 border border-white/5 rounded-lg text-[8.5px] text-gray-500 font-mono focus:outline-none"
                        />
                        <button
                          onClick={copyRefLink}
                          className="px-2.5 py-1.5 bg-brand-cyan text-black rounded-lg text-[8.5px] font-bold font-mono tracking-wider transition-all active:scale-95 cursor-pointer hover:brightness-110 whitespace-nowrap"
                        >
                          {copiedLink ? 'COPIÉ !' : 'COPIER'}
                        </button>
                      </div>
                    </div>

                    {/* Gaming / Tournois Locals list */}
                    <div className="space-y-1.5">
                      <h4 className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest font-mono">
                        🔥 Vie de la Zone & Events locales
                      </h4>
                      
                      <div className="space-y-1.5">
                        {/* FIFA tournament announcement */}
                        <div className="p-2.5 bg-black/25 border border-white/5 rounded-xl flex items-center justify-between gap-2 overflow-hidden">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm shrink-0">🎮</span>
                            <div className="min-w-0">
                              <p className="text-[9px] font-bold text-white truncate">Tournoi EA Sports FC 26</p>
                              <p className="text-[8px] text-gray-500 truncate">Samedi 16h chez "Le Grand Bill"</p>
                            </div>
                          </div>
                          <span className="px-1.5 py-0.5 rounded text-[7.5px] font-mono text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/20 font-bold whitespace-nowrap">2K CASH CM</span>
                        </div>

                        {/* Lions Match announcement */}
                        <div className="p-2.5 bg-black/25 border border-white/5 rounded-xl flex items-center justify-between gap-2 overflow-hidden">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm shrink-0">⚽</span>
                            <div className="min-w-0">
                              <p className="text-[9px] font-bold text-white truncate">Lions Indomptables live</p>
                              <p className="text-[8px] text-gray-500 truncate">Soirée spéciale écran géant, boissons froides</p>
                            </div>
                          </div>
                          <span className="px-1.5 py-0.5 rounded text-[7.5px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/20 font-bold whitespace-nowrap">ENTREE LIBRE</span>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

              </div>

              {/* Simulated Phone Bar Footer */}
              <div className="py-2.5 border-t border-white/5 bg-[#090b11] text-center text-[7.5px] font-mono text-gray-600 shrink-0">
                © 2026 YamoWifi Zone. MikroTik Hotspot Gate v6.48
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* Embedded PHP Production Files Tabbed Viewer section */}
      <section id="php-view" className="max-w-7xl w-full mx-auto p-4 sm:p-6 shrink-0 border-t border-white/5">
        <div className="mb-4">
          <h2 className="text-base font-bold font-display text-white flex items-center gap-2">
            <Ticket size={16} className="text-neon-green" />
            <span>Fichiers Source de Production PHP</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Ces scripts PHP contiennent le code exact que vous devez uploader sur votre routeur MikroTik ou serveur local d'après vos spécifications. Les variables d'API de paiement MTN MoMo/Orange Money (Campay, Monetbil) et du routeur y sont clairement annotées en français pour un déploiement instantané.
          </p>
        </div>

        <PhpViewer 
          indexPhpCode={indexPhpCode}
          dashboardPhpCode={dashboardPhpCode}
          paymentHandlerPhpCode={paymentHandlerPhpCode}
          readmeCode={readmeCode}
        />
      </section>

      {/* Main Page Footer */}
      <footer className="bg-card-dark/40 py-6 text-center text-xs text-gray-500 border-t border-white/5 shrink-0">
        <p>YamoWifi CM • Fabriqué avec passion pour la communauté de quartier Camerounaise 🇨🇲</p>
        <p className="mt-1 font-mono text-[10px] text-gray-600">Routeur passerelle MikroTik API Gateway • Intégrations push MTN Mobile Money & Orange Cash</p>
      </footer>

    </div>
  );
}
