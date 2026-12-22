// Arayüz metinleri. İçerik Türkçe kalır; gezinme, hata ve onay metinleri öğrencinin dilinde de gösterilir
// (konsey kararı: A2 öğrencisi yalnızca Türkçe arayüzde kaybolur).
// İngilizce kaynak burada; ar/fa/ru çevirileri `npm run cevir` ile DeepL'den, Darija elle (arayuz-ceviri.json).
import ceviri from './arayuz-ceviri.json';
import { METIN } from './arayuz-metin';
import { COGUL, cogul } from './cogul';
import { Dil } from './diller';

export { cogul };

export { METIN };

export type MetinAnahtari = keyof typeof METIN;

type Ceviri = Partial<Record<Exclude<Dil, 'en'>, Partial<Record<MetinAnahtari, string>>>>;
const C = ceviri as unknown as { diller: Ceviri };

/** Öğrencinin dilindeki karşılık (yoksa İngilizce). */
export function yerel(anahtar: MetinAnahtari, dil: Dil): string {
  if (dil === 'en') return METIN[anahtar].en;
  return C.diller?.[dil]?.[anahtar] ?? METIN[anahtar].en;
}

export const tr = (anahtar: MetinAnahtari): string => METIN[anahtar].tr;

export type Degerler = Record<string, string | number>;

/** "{n} sahne" gibi metinlerdeki yer tutucuları doldurur (dil verilirse çoğul biçimini de seçer). */
export function bicim(metin: string, degerler?: Degerler, dil?: string): string {
  if (!degerler) return COGUL.test(metin) ? cogul(metin, 2, dil ?? 'en') : metin;
  if (COGUL.test(metin) && typeof degerler.n === 'number') metin = cogul(metin, degerler.n, dil ?? 'en');
  return metin.replace(/\{(\w+)\}/g, (tam, ad) => (ad in degerler ? String(degerler[ad]) : tam));
}
