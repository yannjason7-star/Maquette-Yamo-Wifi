import React, { useState } from 'react';
import { Copy, Check, FileCode, FileText, Download } from 'lucide-react';

interface PhpViewerProps {
  indexPhpCode: string;
  dashboardPhpCode: string;
  paymentHandlerPhpCode: string;
  readmeCode: string;
}

export default function PhpViewer({
  indexPhpCode,
  dashboardPhpCode,
  paymentHandlerPhpCode,
  readmeCode
}: PhpViewerProps) {
  const [activeTab, setActiveTab] = useState<'index' | 'dashboard' | 'handler' | 'readme'>('handler');
  const [copied, setCopied] = useState(false);

  const getCode = () => {
    switch (activeTab) {
      case 'index': return indexPhpCode;
      case 'dashboard': return dashboardPhpCode;
      case 'handler': return paymentHandlerPhpCode;
      case 'readme': return readmeCode;
    }
  };

  const getFilename = () => {
    switch (activeTab) {
      case 'index': return 'index.php';
      case 'dashboard': return 'dashboard.php';
      case 'handler': return 'payment_handler.php';
      case 'readme': return 'README.md';
    }
  };

  const getDescription = () => {
    switch (activeTab) {
      case 'index': 
        return 'Portail Captif principal (HTML5/Tailwind/JS). Gère l\'affichage de votre grille de pass wifi et le formulaire de commande Mobile Money.';
      case 'dashboard': 
        return 'Espace Client (Dashboard). S\'affiche une fois connecté pour montrer la vitesse de connexion, le temps de connexion restant et le lien de parrainage.';
      case 'handler': 
        return 'Contrôleur Backend de paiement et de connexion MikroTik. C\'est ici que s\'effectuent l\'appel API Mobile Money (Campay) et la création de l\'utilisateur Hotspot via l\'API RouterOS.';
      case 'readme': 
        return 'Documentation complète d\'intégration et de déploiement à présenter à votre responsable technique.';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d111a] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
      {/* Tab Navigation header */}
      <div className="flex flex-wrap items-center justify-between border-b border-white/5 bg-[#090c12] px-4 py-3 gap-2">
        <div className="flex items-center gap-2">
          <div className="w-3" />
          <h3 className="text-sm font-semibold font-display tracking-wide text-white">Fichiers de Production PHP & Doc</h3>
        </div>
        
        {/* Buttons */}
        <div className="flex bg-black/40 p-1 rounded-lg border border-white/5 flex-wrap">
          <button
            onClick={() => setActiveTab('handler')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'handler' 
                ? 'bg-brandCyan text-black font-semibold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileCode size={13} />
            payment_handler.php
          </button>
          <button
            onClick={() => setActiveTab('index')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'index' 
                ? 'bg-neon-green text-black font-semibold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileCode size={13} />
            index.php
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'dashboard' 
                ? 'bg-[#38B6FF] text-black font-semibold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileCode size={13} />
            dashboard.php
          </button>
          <button
            onClick={() => setActiveTab('readme')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'readme' 
                ? 'bg-purple-500 text-white font-semibold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileText size={13} />
            README.md
          </button>
        </div>
      </div>

      {/* Description Bar */}
      <div className="bg-black/25 px-5 py-3 border-b border-white/5 text-xs flex justify-between items-center gap-4">
        <p className="text-gray-400 leading-relaxed font-sans">{getDescription()}</p>
        <button
          onClick={handleCopy}
          className="shrink-0 flex items-center gap-2 px-3.5 py-1.5 bg-white/5 border border-white/10 hover:border-brandCyan/40 hover:bg-brandCyan/10 hover:text-brandCyan text-gray-300 font-mono text-xs rounded-lg transition-all cursor-pointer"
        >
          {copied ? <Check size={14} className="text-brandGreen" /> : <Copy size={14} />}
          {copied ? 'Copié !' : 'Copier'}
        </button>
      </div>

      {/* Code Editor Body */}
      <div className="flex-1 overflow-auto p-5 font-mono text-[12.5px] leading-relaxed select-text bg-[#090c12]/90">
        <pre className="text-gray-300 whitespace-pre scrollbar-thin scrollbar-thumb-white/10">
          <code>{getCode()}</code>
        </pre>
      </div>

      {/* Footer bar with details */}
      <div className="px-5 py-3 border-t border-white/5 bg-[#090c12] text-[11px] font-mono text-gray-500 flex justify-between items-center">
        <span>Prêt pour inclusion routeur</span>
        <span className="flex items-center gap-1 text-neon-green">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
          En-têtes validées
        </span>
      </div>
    </div>
  );
}
