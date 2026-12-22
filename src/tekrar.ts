// Basit Leitner kutuları (v3 ve öncesi). v4'ten beri zamanlama src/ogrenme/fsrs.ts; bunlar geri dönüş ve testler için duruyor.
// Doğru cevap kartı bir üst kutuya taşır, aralık uzar.
// Yanlış ya da "Emin değilim" kartı 1. kutuya döndürür; ceza yok.

export type Kutu = { kutu: number; sonra: number };

const GUN = 24 * 60 * 60 * 1000;
/** Kutu numarasına göre bir sonraki tekrar: 1 → 1 gün, 2 → 3 gün, 3 → 7 gün, 4 → 21 gün */
const ARALIK = [0, 1, 3, 7, 21];

export function cevapla(onceki: Kutu | undefined, dogru: boolean, simdi = Date.now()): Kutu {
  if (!dogru) return { kutu: 1, sonra: simdi + 10 * 60 * 1000 }; // aynı oturumda değil, biraz sonra
  const kutu = Math.min((onceki?.kutu ?? 0) + 1, ARALIK.length - 1);
  return { kutu, sonra: simdi + ARALIK[kutu] * GUN };
}

/** Bugün tazelenmesi gereken kart id'leri, en eskiden yeniye */
export function bugunTazelenecek(kutular: Record<string, Kutu>, simdi = Date.now()): string[] {
  return Object.entries(kutular)
    .filter(([, k]) => k.sonra <= simdi)
    .sort((a, b) => a[1].sonra - b[1].sonra)
    .map(([id]) => id);
}

/** FSRS kayıtlarından bugün vakti gelenler, en eskiden yeniye (v4'ten beri kullanılan) */
export function vaktiGelenler(hafiza: Record<string, { due: number }>, simdi = Date.now()): string[] {
  return Object.entries(hafiza)
    .filter(([, h]) => h.due <= simdi)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

/** Henüz vakti gelmemiş en yakın tekrarın zamanı (ms); yoksa null */
export function siradakiTekrar(hafiza: Record<string, { due: number }>, simdi = Date.now()): number | null {
  let en: number | null = null;
  for (const h of Object.values(hafiza)) if (h.due > simdi && (en === null || h.due < en)) en = h.due;
  return en;
}

/** Kalan süreyi çoğul anahtarına çevirir: 59 dk'ya kadar dakika, 47 saate kadar saat, sonra gün */
export function kalanSure(ms: number): { anahtar: 'dakikaSonra' | 'saatSonra' | 'gunSonra'; n: number } {
  const dk = Math.max(1, Math.ceil(ms / 60000));
  if (dk < 60) return { anahtar: 'dakikaSonra', n: dk };
  const sa = Math.round(dk / 60);
  if (sa < 48) return { anahtar: 'saatSonra', n: sa };
  return { anahtar: 'gunSonra', n: Math.round(sa / 24) };
}
