// Ek (bilgi bileşeni) başına Elo: öğrenci yeteneği θ × madde zorluğu d (Pelánek 2016).
// 3 şıklı soruda şans düzeltmesi: P = 1/3 + 2/3·σ(θ − d).
// Yalnızca içeride kullanılır ve kaydedilir; öğrenciye yüzde ya da "ustalık" gösterilmez (konsey kararı).
// Yalnızca geçerli kanıtla güncellenir: "Ek dinle" kartları ve minimal çift (kanit: 'ek') kartlar.

export type EloDurum = {
  /** ek → öğrenci yeteneği ve deneme sayısı */
  ogrenci: Record<string, { teta: number; n: number }>;
  /** madde (kart/kart türü) → zorluk ve deneme sayısı */
  madde: Record<string, { d: number; n: number }>;
};

export const bosElo = (): EloDurum => ({ ogrenci: {}, madde: {} });

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const tahmin = (teta: number, d: number) => 1 / 3 + (2 / 3) * sigmoid(teta - d);

/** Azalan K (Pelánek): ilk 10 denemede iki katı */
const k = (n: number, ogrenciMi: boolean) => (0.4 / (1 + 0.05 * n)) * (ogrenciMi && n < 10 ? 2 : 1);

/** Başlangıç: kendi seçtiği seviye (A2 −0,3, B1 +0,3) ve sahne seviyesi (A2 0, B1 1) */
export const baslangicTeta = (seviye: string) => (seviye === 'B1' ? 0.3 : seviye === 'A1' ? -0.6 : -0.3);
export const baslangicZorluk = (seviye: string) => (seviye === 'B1' ? 1 : seviye === 'A1' ? -1 : 0);

export function eloGuncelle(
  durum: EloDurum,
  a: { ek: string; madde: string; dogru: boolean; ogrenciSeviye: string; maddeSeviye: string },
): { durum: EloDurum; onceTahmin: number } {
  const o = durum.ogrenci[a.ek] ?? { teta: baslangicTeta(a.ogrenciSeviye), n: 0 };
  const m = durum.madde[a.madde] ?? { d: baslangicZorluk(a.maddeSeviye), n: 0 };
  const p = tahmin(o.teta, m.d);
  const fark = (a.dogru ? 1 : 0) - p;
  return {
    onceTahmin: p,
    durum: {
      ogrenci: { ...durum.ogrenci, [a.ek]: { teta: o.teta + k(o.n, true) * fark, n: o.n + 1 } },
      madde: { ...durum.madde, [a.madde]: { d: m.d - k(m.n, false) * fark, n: m.n + 1 } },
    },
  };
}
