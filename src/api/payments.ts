import { supabase } from '../lib/supabase';

/**
 * createPayment
 * - Enregistre un paiement dans la table `payments` de Supabase.
 * - Si Supabase n'est pas configuré (variables d'env manquantes), renvoie un objet simulé.
 *
 * @param phone string numéro sans indicatif (ex: '677894512')
 * @param operator 'orange' | 'mtn'
 * @param passId string identifiant du pass
 * @param amount number montant en FCFA
 * @param ticketCode string code ticket généré côté client
 * @returns Promise<{ ok: boolean, data?: any, error?: any }>
 */
export async function createPayment(phone: string, operator: string, passId: string, amount: number, ticketCode: string) {
  // Si supabase non initialisé proprement, supabase.url ou key sera vide et la requête échouera.
  if (!supabase || !supabase['url'] || !supabase['key']) {
    // fallback simulé pour le développement local sans clés
    return {
      ok: true,
      data: {
        id: 'local-simulated-' + Date.now(),
        phone,
        operator,
        pass_id: passId,
        amount,
        ticket_code: ticketCode,
        created_at: new Date().toISOString(),
        simulated: true
      }
    };
  }

  try {
    const payload = {
      phone,
      operator,
      pass_id: passId,
      amount,
      ticket_code: ticketCode
    };
    const { data, error } = await supabase.from('payments').insert(payload).select();
    if (error) return { ok: false, error };
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err };
  }
}
