// Seviye ön ayarları (saf: node testinde çalışır).
// Konsey kararı: 6 sahneyle seviyeye özel içerik olmaz; seviye aynı sahnenin desteğini değiştirir.
// A1 ve B2 için içerik yok: dürüstçe "zorlayıcı" ve "B1+ meydan okuma" denir.
import type { Seviye } from './kayit';

export type SeviyeAyari = {
  /** Oturum açılışındaki oynatma hızı */
  hiz: 0.75 | 1;
  /**
   * Altyazı: 'acik' = ilk izlemede açık; 'izleyince' = sahne sonuna kadar izlenince açılabilir (eski davranış);
   * 'kartSonra' = yalnızca cevaptan sonra; 'kapali' = cevaptan sonra da kendiliğinden açılmaz
   */
  altyazi: 'acik' | 'izleyince' | 'kartSonra' | 'kapali';
  /** Bölümden önce gösterilecek kelime sayısı (null = hepsi) */
  kelimeSayisi: number | null;
  /** Sorular önce Türkçe mi */
  turkceSoru: boolean;
  /** Sahne başına en çok anlam kartı (null = hepsi) */
  enCokKart: number | null;
  /** "Ek dinle" kartı sorulsun mu, ve anlam kartlarından önce mi */
  ekDinle: 'yok' | 'sonra' | 'once';
  /** Gölgeleme kutusu açık mı gelsin (false: "Şu an konuşamıyorum" öne çıkar) */
  golgelemeOner: boolean;
  /** İçerik bu seviyede değil: öğrenciye dürüst not */
  icerikNotu: 'zorlayici' | 'meydanOkuma' | null;
};

const AYARLAR: Record<Seviye, SeviyeAyari> = {
  A1: { hiz: 0.75, altyazi: 'acik', kelimeSayisi: null, turkceSoru: false, enCokKart: 3, ekDinle: 'yok', golgelemeOner: false, icerikNotu: 'zorlayici' },
  A2: { hiz: 1, altyazi: 'izleyince', kelimeSayisi: 10, turkceSoru: false, enCokKart: null, ekDinle: 'sonra', golgelemeOner: false, icerikNotu: null },
  B1: { hiz: 1, altyazi: 'kartSonra', kelimeSayisi: 5, turkceSoru: true, enCokKart: null, ekDinle: 'once', golgelemeOner: true, icerikNotu: null },
  B2: { hiz: 1, altyazi: 'kapali', kelimeSayisi: 0, turkceSoru: true, enCokKart: null, ekDinle: 'once', golgelemeOner: true, icerikNotu: 'meydanOkuma' },
};

export const seviyeAyari = (s: Seviye | undefined): SeviyeAyari => AYARLAR[s ?? 'A2'] ?? AYARLAR.A2;

export const SEVIYE_SIRASI: Seviye[] = ['A1', 'A2', 'B1', 'B2'];

/**
 * Kurulumdaki dinleme denemesinden öneri. normal: normal hızda doğru mu; yavas: yavaşta doğru mu (sorulmadıysa null).
 * Tek madde zayıf kanıttır: yalnızca önceden işaretler, öğrenci değiştirir.
 */
export function yerlestirmeOnerisi(normal: boolean | null, yavas: boolean | null): Seviye | null {
  if (normal === null) return null;
  if (normal) return 'B1';
  // Yavaş deneme yoksa (kurulumdaki deneme kartı okumadır) tek yanlış A1 demek için yetmez
  if (yavas === null) return 'A2';
  return yavas ? 'A2' : 'A1';
}

/**
 * Seviye önerisi: son cevaplardan (en az 2 sahne, 8 cevap) doğru oranı çok yüksek ya da düşükse bir üst/alt seviye.
 * Sessizce değiştirilmez; öğrenciye sorulur. "Emin değilim" yanlış sayılır.
 */
export function seviyeOnerisi(
  seviye: Seviye,
  cevaplar: { sahneId: string; dogru: boolean }[],
): Seviye | null {
  const son = cevaplar.slice(-12);
  if (son.length < 8 || new Set(son.map((c) => c.sahneId)).size < 2) return null;
  const oran = son.filter((c) => c.dogru).length / son.length;
  const i = SEVIYE_SIRASI.indexOf(seviye);
  if (oran >= 0.85 && i < SEVIYE_SIRASI.length - 1) return SEVIYE_SIRASI[i + 1];
  if (oran <= 0.5 && i > 0) return SEVIYE_SIRASI[i - 1];
  return null;
}
