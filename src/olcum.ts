// Pilotun ölçüm tanımları (saf): bütün ekranlar ve raporlar aynı tanımı kullanır.
// "Anlaşılan cümle" = bir anlam kartına (Ek dinle ve sınav sorusu değil) doğru cevap. Aynı kart bir kez sayılır.

/** Oturum sayfasının cümle kartı olup olmadığı: sonuç ekranının paydası */
export const cumleKartiMi = (p: { tur: string; ekDinle?: boolean }) => p.tur === 'kart' && !p.ekDinle;

/** Oturum sonucu: cümle oranı ayrı, cevaplanan her kart (Ek dinle dahil) tekrar programında */
export function oturumSonucu(
  sayfalar: { tur: string; ekDinle?: boolean }[],
  cevaplar: Record<number, { dogru: boolean | null } | undefined>,
): { dogru: number; toplam: number; planlanan: number } {
  let dogru = 0, toplam = 0, planlanan = 0;
  sayfalar.forEach((p, i) => {
    if (p.tur !== 'kart') return;
    const c = cevaplar[i];
    if (c) planlanan++;
    if (!cumleKartiMi(p)) return;
    toplam++;
    if (c?.dogru) dogru++;
  });
  return { dogru, toplam, planlanan };
}

/** Ben sekmesi: şimdiye kadar anlaşılan farklı cümle sayısı (karakter başına tutulan kart kimlikleri) */
export const toplamAnlasilan = (karakterler: Record<string, string[]>) => new Set(Object.values(karakterler).flat()).size;

/** Olay kaydından aynı tanım: doğru "cevap" olayları (anlam kartı), kart başına bir kez */
export function anlasilanKartlar(olaylar: { tip: string; dogru?: boolean; kartId?: string; kanit?: string }[]): Set<string> {
  const s = new Set<string>();
  for (const o of olaylar) if (o.tip === 'cevap' && o.dogru && o.kartId && o.kanit !== 'ek_dinle') s.add(o.kartId);
  return s;
}

export type OturumDurumu = 'acik' | 'arkada' | 'bitti' | 'erken' | 'birakti';

/** Sonuç ve çıkış kalıcıdır. Arka planda kapanışta son konum zaten kaydedildi. */
export function oturumGecisi(durum: OturumDurumu, hedef: OturumDurumu) {
  if (durum === hedef || (durum !== 'acik' && durum !== 'arkada')) return;
  if (durum === 'arkada' && hedef === 'birakti') return;
  return hedef;
}
