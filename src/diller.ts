// Öğrencinin ana dili ve şıkların o dildeki metni.
import ceviriler from './ceviriler.json';
import { Kart } from './sahneler';

export type Dil = 'en' | 'ar' | 'ary' | 'fa' | 'ru';

export const DILLER: { kod: Dil; ad: string; sagdanSola: boolean }[] = [
  { kod: 'en', ad: 'English', sagdanSola: false },
  { kod: 'ar', ad: 'العربية', sagdanSola: true },
  { kod: 'ary', ad: 'الدارجة المغربية', sagdanSola: true },
  { kod: 'fa', ad: 'فارسی', sagdanSola: true },
  { kod: 'ru', ad: 'Русский', sagdanSola: false },
];

type Yardim = { kelimeler: Record<string, string>; aciklama?: string };
type Ceviriler = {
  kartlar: Record<string, Partial<Record<Dil | 'tr', string[]>>>;
  yardim?: Record<string, Partial<Record<Dil, Yardim>>>;
};
const C = ceviriler as unknown as Ceviriler;

/**
 * Kartın yardımları (kelime anlamları, ek açıklaması) öğrencinin dilinde; yoksa İngilizce kaynak.
 * Darija için Arapça (fuṣḥā) yardım gösterilir: DeepL'de Darija yok, elle yazılmış açıklama da yok (pilotta sınanacak).
 */
export function yardim(kart: Kart, dil: Dil): { kelimeler: Record<string, string>; aciklama?: string; dil: Dil } {
  const kaynak = { kelimeler: kart.kelimeler ?? {}, aciklama: kart.ek?.aciklama, dil: 'en' as Dil };
  if (dil === 'en') return kaynak;
  const d: Dil = dil === 'ary' ? 'ar' : dil;
  const y = C.yardim?.[kart.id]?.[d];
  if (!y) return kaynak;
  return { kelimeler: { ...kaynak.kelimeler, ...y.kelimeler }, aciklama: y.aciklama ?? kaynak.aciklama, dil: d };
}

/** Kartın 3 şıkkı öğrencinin dilinde; çeviri yoksa İngilizce. İlk şık doğrudur. */
export function siklar(kart: Kart, dil: Dil): { metinler: string[]; dil: Dil } {
  const c = C.kartlar[kart.id]?.[dil];
  if (dil !== 'en' && c && c.length === 3) return { metinler: c, dil };
  return { metinler: [...kart.secenekler], dil: 'en' };
}

/** Şıkların basit Türkçe karşılığı ("Türkçe göster" için); yoksa undefined. */
export function turkceSiklar(kart: Kart): string[] | undefined {
  const c = C.kartlar[kart.id]?.tr;
  return c && c.length === 3 ? c : undefined;
}

export const sagdanSola = (dil: Dil) => DILLER.find((d) => d.kod === dil)?.sagdanSola ?? false;
