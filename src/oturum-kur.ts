// Bölüm oturumunda bir sahnenin hangi kartlarının sorulacağı (saf: node testinde çalışır)
import { ekDinleKarti, type Kart, type Sahne } from './sahneler';

/**
 * yarim: bölümde bitmemiş sahne kaldı mı. Yarım bölümde daha önce cevaplanmış kartlar atlanır
 * (çift kayıt FSRS/Elo'yu kirletiyordu; tekrar onları zamanında getirir). Bölüm baştan izleniyorsa hepsi sorulur.
 */
export function sahneKartlari<K extends Kart>(
  sahne: Pick<Sahne, 'hedef'>, tumKartlar: K[], hafiza: Record<string, unknown>, yarim: boolean,
): { kartlar: K[]; ekKart: K | undefined } {
  const kartlar = yarim ? tumKartlar.filter((k) => !hafiza[k.id]) : tumKartlar;
  const ek = ekDinleKarti(sahne, tumKartlar);
  const ekKart = ek && !(yarim && hafiza[`ek:${ek.id}`]) ? ek : undefined;
  return { kartlar, ekKart };
}
