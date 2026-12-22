// İçerik doğrulayıcı (saf): yeni sahne eklenince `npm run kontrol` bozuk kartı yakalar.
// Sahne şablonu ve kurallar: belgeler/sahne-ekleme.md
import { birlestir, sadeCumle } from './cumle-kur';
import type { Karakter, Onay, Sahne } from './sahneler';

const TARIH = /^\d{4}-\d{2}-\d{2}$/;

export function icerikHatalari(sahneler: Sahne[], karakterler: Karakter[], onaylar: Record<string, Onay> = {}): string[] {
  const h: string[] = [];
  const kimlikler = new Set<string>();
  const kisiler = new Set(karakterler.map((k) => k.id));
  const tekil = (id: string, yer: string) => {
    if (!id.trim()) h.push(`${yer}: kimlik boş`);
    else if (kimlikler.has(id)) h.push(`${yer}: kimlik tekrar ediyor (${id})`);
    kimlikler.add(id);
  };

  for (const s of sahneler) {
    const y = `sahne ${s.id}`;
    tekil(s.id, y);
    if (!['A2', 'B1'].includes(s.seviye)) h.push(`${y}: seviye A2 ya da B1 olmalı`);
    for (const alan of ['baslik', 'baglam', 'merak', 'yapabilirim', 'hedef'] as const) if (!s[alan]?.trim()) h.push(`${y}: ${alan} boş`);
    const sure = (s.kaynak.son - s.kaynak.bas) * 1000;
    if (!(sure > 0)) h.push(`${y}: kaynak.son, kaynak.bas'tan büyük olmalı`);
    if (s.kaynak.tur === 'youtube' && !/^[\w-]{11}$/.test(s.kaynak.videoId)) h.push(`${y}: YouTube videoId 11 karakter olmalı`);
    if (s.kartlar.length === 0) h.push(`${y}: kart yok`);

    for (const k of s.kartlar) {
      const ky = `${y} / kart ${k.id}`;
      tekil(k.id, ky);
      if (!k.metin.trim()) h.push(`${ky}: metin boş`);
      if (!kisiler.has(k.konusan)) h.push(`${ky}: konuşan "${k.konusan}" KARAKTERLER içinde yok`);
      if (!(k.basMs >= 0 && k.sonMs > k.basMs)) h.push(`${ky}: zaman aralığı geçersiz (basMs < sonMs olmalı)`);
      else if (sure > 0 && k.sonMs > sure + 500) h.push(`${ky}: kart sahnenin dışına taşıyor`);
      const sik = k.secenekler.map((x) => x.trim());
      if (sik.some((x) => !x)) h.push(`${ky}: boş şık var`);
      if (new Set(sik).size !== sik.length) h.push(`${ky}: şıklar birbirinden farklı olmalı`);
      if (k.ekDinle) {
        const e = k.ekDinle.secenekler.map((x) => x.trim());
        if (new Set(e).size !== 3 || e.some((x) => !x)) h.push(`${ky}: Ek dinle şıkları 3 farklı ve dolu olmalı`);
        if (e[0] !== k.ekDinle.kelime.trim()) h.push(`${ky}: Ek dinle ilk şıkkı hedef kelime olmalı`);
        if (!k.ekDinle.goster && !k.metin.includes(k.ekDinle.kelime)) h.push(`${ky}: Ek dinle kelimesi metinde yok`);
      }
      if (k.kur) {
        const { parcalar, celdirici } = k.kur;
        const kume = (d: string[]) => [...d].sort().join('|');
        if (new Set([...parcalar, celdirici]).size !== parcalar.length + 1) h.push(`${ky}: Cümleyi kur parçaları ve çeldirici birbirinden farklı olmalı`);
        if (sadeCumle(birlestir(parcalar)) !== sadeCumle(k.metin)) h.push(`${ky}: Cümleyi kur parçaları metni vermiyor (${birlestir(parcalar)})`);
        if ((k.kur.kabul ?? []).some((x) => kume(x) !== kume(parcalar))) h.push(`${ky}: Cümleyi kur "kabul" sırası aynı parçalardan oluşmalı`);
      }
      if (k.dogrulandi && (!k.onaylayan?.trim() || !k.onayTarihi || !TARIH.test(k.onayTarihi))) h.push(`${ky}: onaylı kartta onaylayan ve YYYY-AA-GG tarih olmalı`);
    }
    if (s.kartlar.filter((k) => k.kur).length > 1) h.push(`${y}: Cümleyi kur en çok bir kartta olmalı`);
    for (const q of s.tys ?? []) {
      const qy = `${y} / soru ${q.id}`;
      tekil(q.id, qy);
      if (s.seviye !== 'B1') h.push(`${qy}: sınav tipi soru yalnızca B1 sahnede`);
      if (new Set(q.secenekler.map((x) => x.trim())).size !== 4) h.push(`${qy}: 4 farklı şık olmalı`);
      if (!q.aciklama.trim()) h.push(`${qy}: açıklama boş`);
    }
  }

  for (const [id, o] of Object.entries(onaylar)) {
    if (!kimlikler.has(id)) h.push(`onaylar.json: "${id}" diye bir kart ya da soru yok`);
    if (!o.onaylayan?.trim() || !TARIH.test(o.tarih ?? '')) h.push(`onaylar.json: "${id}" için onaylayan ve YYYY-AA-GG tarih gerekli`);
  }
  return h;
}
