import { createClient } from '@supabase/supabase-js';

// IMPORTANT: Remplissez ces variables dans la racine du projet
// 1) Copiez `.env.example` → `.env`
// 2) Remplacez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` par vos valeurs Supabase
// Ces variables sont accessibles dans le code via `import.meta.env.VITE_SUPABASE_URL`.

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Message clair si l'utilisateur n'a pas renseigné les clés
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[Supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not set. Running in fallback/simulated mode.');
}

// Créez le client Supabase. Si les valeurs manquent, createClient acceptera des chaînes vides,
// mais toutes les requêtes échoueront côté réseau — le code appelle les helpers avec un
// fallback simulé lorsque nécessaire.
export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');

/* Où mettre vos clés :
 - Fichier : `.env` (à la racine du projet)
 - Variables :
    VITE_SUPABASE_URL=https://<project-ref>.supabase.co
    VITE_SUPABASE_ANON_KEY=<votre-anon-key>
 - Après modification : relancer le serveur de développement `npm run dev`.
*/
