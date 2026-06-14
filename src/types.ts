export interface WiFiPass {
  id: string;
  name: string;
  price: number;
  duration: string;
  speed: string;
  devices: string;
  desc: string;
  color: 'cyan' | 'green' | 'blue' | 'purple';
}

export interface RouterLog {
  id: string;
  timestamp: string;
  type: 'info' | 'payment' | 'mikrotik' | 'success' | 'error';
  message: string;
}

export const WIFI_PASS_LIST: WiFiPass[] = [
  {
    id: 'express',
    name: 'EXPRESS',
    price: 200,
    duration: '1 Heure',
    speed: '20 Mbps',
    devices: '1 Équipement',
    desc: 'Idéal pour consulter ses messages ou envoyer un mail rapide dans la rue.',
    color: 'cyan'
  },
  {
    id: 'journalier',
    name: 'JOURNALIER',
    price: 500,
    duration: '24 Heures',
    speed: 'Vitesse Stable',
    devices: '1 Équipement',
    desc: 'Notre best-seller. Reste connecté toute la journée et regarde tes vidéos sans interruption.',
    color: 'green'
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    price: 1500,
    duration: '7 Jours',
    speed: 'Streaming Ultra',
    devices: 'Jusqu\'à 2 Équipements',
    desc: 'Pour une semaine tranquille de téléchargements lourds et d\'appels visio fluides.',
    color: 'blue'
  },
  {
    id: 'yamoopro',
    name: 'YAMOO PRO',
    price: 5000,
    duration: '30 Jours',
    speed: 'Débit Gamer & Pro',
    devices: 'Multi-Équipements',
    desc: 'Le pass ultime pour le télétravail, le gaming lourd et le partage familial de quartier.',
    color: 'purple'
  }
];
