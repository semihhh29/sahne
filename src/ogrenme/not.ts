// Cevap sinyallerinden tekrar notuna geçiş. Saf fonksiyon; ham sinyaller ayrıca olay kaydına yazılır.
// Varsayım (konsey kararı, 2026-12-22): tutucu eşleme. Easy kullanılmaz; veri gelince yeniden bakılacak.

export type Not = 'again' | 'hard' | 'good';

export type Sinyal = {
  /** true doğru, false yanlış, null "Emin değilim" */
  dogru: boolean | null;
  altyazi?: boolean;
  yavas?: boolean;
  /** Bu kartta tekrar oynatma sayısı */
  tekrar?: number;
};

export function notVer(s: Sinyal): Not {
  if (s.dogru !== true) return 'again';
  // Altyazı cevaptan önce açıldıysa cevap okuyarak verilmiş olabilir: dinleme başarısı sayılmaz (konsey)
  if (s.altyazi) return 'again';
  if (s.yavas || (s.tekrar ?? 0) > 0) return 'hard';
  return 'good';
}
