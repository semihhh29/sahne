// Öğrencinin dilindeki arayüz metinleri için kısayol.
import ceviri from './arayuz-ceviri.json';
import { bicim, Degerler, MetinAnahtari, tr, yerel } from './arayuz';
import { Dil, sagdanSola } from './diller';
import { useDurum } from './durum';
import { AYDINLATMA_EN } from './metinler';

type Ek = { kelimeler: Partial<Record<Dil, Record<string, string>>>; aydinlatma: Partial<Record<Dil, string>> };
const C = ceviri as unknown as Ek;

/**
 * Arayüz dili kuralı (konsey kararı, 3 katman):
 * - a(): arayüz metni. Varsayılan öğrencinin dili; Ben > "Uygulamanın dili: Türkçe" seçiliyse Türkçe.
 * - g(): a() Türkçeyken altına küçük yazılan öğrenci dilindeki karşılık; aksi halde undefined.
 * - ar: a() metni sağdan sola mı; rtl: öğrenci dili (g() ve y()) sağdan sola mı.
 * Öğrenme içeriği (diyalog, karakter adı, bölüm adı ve bağlamı) her zaman Türkçe kalır.
 */
export function useYerel(dilOnce?: Dil) {
  const { profil } = useDurum();
  const dil: Dil = dilOnce ?? profil?.dil ?? 'en';
  const turkce = !dilOnce && profil?.arayuzDili === 'turkce';
  const rtl = sagdanSola(dil);
  const y = (k: MetinAnahtari, d?: Degerler) => bicim(yerel(k, dil), d, dil);
  return {
    dil,
    rtl,
    turkce,
    ar: turkce ? false : rtl,
    y,
    tr,
    a: (k: MetinAnahtari, d?: Degerler) => (turkce ? bicim(tr(k), d) : y(k, d)),
    g: (k: MetinAnahtari, d?: Degerler) => (turkce ? y(k, d) : undefined),
  };
}

/** Bölüm kelimesinin öğrencinin dilindeki anlamı (yoksa İngilizce) */
export function kelimeAnlami(bolumId: string, kelime: { tr: string; en: string }, dil: Dil): string {
  if (dil === 'en') return kelime.en;
  return C.kelimeler?.[dil]?.[`${bolumId}:${kelime.tr}`] ?? kelime.en;
}

export function aydinlatmaMetni(dil: Dil): string | undefined {
  if (dil === 'en') return AYDINLATMA_EN;
  return C.aydinlatma?.[dil];
}

/** Plan yerleri: profilde Türkçe metin saklanır (eski kayıtlarla uyumlu), ekranda anahtardan çevrilir. */
export const PLAN_ANAHTARLARI = ['yerMetrobus', 'yerOtobus', 'yerKahvalti', 'yerDers', 'yerYatmadan'] as const;

export function planAnahtari(planYeri?: string): (typeof PLAN_ANAHTARLARI)[number] | undefined {
  return PLAN_ANAHTARLARI.find((k) => tr(k) === planYeri);
}

/** "1. Bölüm" / "Episode 1": bölüm numarası arayüz dilinde */
export function bolumEtiketi(b: { no: number | null }, a: (k: MetinAnahtari, d?: Degerler) => string): string {
  return b.no === null ? a('secmeSahne') : a('bolumNo', { n: b.no });
}

const YEREL_KOD: Record<Dil, string> = { en: 'en-GB', ar: 'ar', ary: 'ar-MA', fa: 'fa-IR', ru: 'ru-RU' };

/** Bugünün tarihi arayüz dilinde: "22 Aralık Salı" */
export function tarihMetni(t: Date, dil: Dil, turkce: boolean): string {
  try {
    return t.toLocaleDateString(turkce ? 'tr-TR' : YEREL_KOD[dil], { day: 'numeric', month: 'long', weekday: 'long' });
  } catch {
    return t.toDateString();
  }
}
