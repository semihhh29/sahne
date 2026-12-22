// Bildirim saati hesabı (saf, expo'suz: node testinde çalışır)
const SABAH = 9;
const AKSAM = 21;

/** Bildirim saatini 09:00–21:00 aralığına çeker (saf fonksiyon, test edilir) */
export function bildirimZamani(hedef: number, simdi: number): number {
  const z = new Date(Math.max(hedef, simdi + 60_000));
  const saat = z.getHours();
  if (saat >= AKSAM) {
    z.setDate(z.getDate() + 1);
    z.setHours(SABAH, 0, 0, 0);
  } else if (saat < SABAH) {
    z.setHours(SABAH, 0, 0, 0);
  }
  return z.getTime();
}

/**
 * Öğrencinin seçtiği saatte hatırlatma: hedeften (vade) sonraki ilk "saat:dakika".
 * Kaydırma yok: saati öğrenci seçti.
 */
export function seciliSaatteZaman(hedef: number, simdi: number, saat: number, dakika: number): number {
  const taban = Math.max(hedef, simdi + 60_000);
  const z = new Date(taban);
  z.setHours(saat, dakika, 0, 0);
  if (z.getTime() < taban) z.setDate(z.getDate() + 1);
  return z.getTime();
}
