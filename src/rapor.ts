// Öğretmen raporu: son haftaların özeti CSV olarak (saf: node testinde çalışır). Sunucu yok; öğrenci paylaşır.
import type { Olay } from './kayit';

const HAFTA = 7 * 24 * 3600_000;

/** Pazartesi 00:00 (yerel saat) */
function pazartesi(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

const hucre = (v: string | number) => {
  const m = String(v);
  return /[",;\n]/.test(m) ? `"${m.replace(/"/g, '""')}"` : m;
};

export const RAPOR_SUTUNLARI = [
  'sinif_kodu', 'ogrenci_id', 'hafta_basi', 'sahne_bitti', 'anlam_dogru', 'anlam_toplam',
  'ek_dinle_dogru', 'ek_dinle_toplam', 'sinav_tipi_dogru', 'sinav_tipi_toplam', 'kelime_eklenen', 'golgeleme_sayisi', 'soru_suresi_dk', 'ekler',
  // Kişiselleştirme: seçilen seviye ve sevilen türler (ses ya da serbest metin yok)
  'seviye', 'tur_secimi',
] as const;

/** Son `hafta` haftanın (bu hafta dahil) satırları; eskiden yeniye */
export function ogretmenRaporu(
  olaylar: Olay[], sinifKodu: string, ogrenciId: string, simdi: number, hafta = 4,
  profil?: { seviye?: string; sevdigiTurler?: string[] },
): string {
  const bas = pazartesi(simdi) - (hafta - 1) * HAFTA;
  const satirlar: string[] = [RAPOR_SUTUNLARI.join(',')];
  for (let h = 0; h < hafta; h++) {
    const b = bas + h * HAFTA;
    const son = b + HAFTA;
    const o = olaylar.filter((x) => x.zaman >= b && x.zaman < son);
    const say = (f: (x: Olay) => boolean) => o.filter(f).length;
    const ekler: Record<string, [number, number]> = {};
    for (const x of o) {
      if ((x.tip === 'cevap' || x.tip === 'ek_cevap') && x.ek) {
        const e = (ekler[x.ek] ??= [0, 0]);
        e[1]++;
        if (x.dogru) e[0]++;
      }
    }
    const sureMs = o.filter((x) => x.tip === 'cevap' || x.tip === 'ek_cevap' || x.tip === 'tys_cevap' || x.tip === 'emin_degilim')
      .reduce((t, x) => t + Math.min(x.sureMs ?? 0, 5 * 60_000), 0);
    const gun = new Date(b);
    const tarih = `${gun.getFullYear()}-${String(gun.getMonth() + 1).padStart(2, '0')}-${String(gun.getDate()).padStart(2, '0')}`;
    satirlar.push([
      sinifKodu, ogrenciId, tarih,
      say((x) => x.tip === 'sahne_bitti'),
      say((x) => x.tip === 'cevap' && !!x.dogru), say((x) => x.tip === 'cevap' || x.tip === 'emin_degilim'),
      say((x) => x.tip === 'ek_cevap' && !!x.dogru), say((x) => x.tip === 'ek_cevap'),
      say((x) => x.tip === 'tys_cevap' && !!x.dogru), say((x) => x.tip === 'tys_cevap'),
      say((x) => x.tip === 'kelime_ekle'),
      say((x) => x.tip === 'golgeleme' && x.deger === 'karsilastir'),
      Math.round(sureMs / 60_000),
      Object.entries(ekler).map(([ad, [d, t]]) => `${ad} ${d}/${t}`).join('; '),
      profil?.seviye ?? '', (profil?.sevdigiTurler ?? []).join('; '),
    ].map(hucre).join(','));
  }
  return satirlar.join('\n') + '\n';
}
