// Ekranlarda sabit Türkçe arayüz metni kalmasın: her metin arayuz-metin.ts anahtarından gelmeli.
// JSX metin düğümleri ve etiket/metin/placeholder/accessibilityLabel gibi string özellikler taranır.
// İzinli olanlar: içerik (diyalog, karakter, dizi adları) koddan değil veriden gelir; geliştirici ekranı muaf.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('../src/', import.meta.url));
const MUAF = ['app/zamanlama.tsx', 'app/kendi-dizi.tsx', 'arayuz-metin.ts', 'metinler.ts', 'sahneler.ts', 'icerik.ts'];
// Bilerek Türkçe bırakılanlar: marka adı, karşılamadaki çok dilli slogan ve "Türkçe" seçeneğinin kendi adı
const IZINLI = ['Sahne', 'Türk dizileriyle Türkçe.', 'Başla · Start', 'Türkçe', '— Kim ne dedi?', 'çay', 'misafir', 'kapı', 'abla', 'bir sahne izleyeceğim.', 'Zamanlama aracı (geliştirici)'];

function dosyalar(d: string): string[] {
  return readdirSync(d).flatMap((a) => {
    const p = join(d, a);
    return statSync(p).isDirectory() ? dosyalar(p) : /\.tsx$/.test(a) ? [p] : [];
  });
}

const TURKCE = /[ğüşıöçĞÜŞİÖÇ]|\b(ve|bir|bu|sahne|bölüm|cümle|kelime|dizi|tekrar|geç|devam)\b/i;

test('JSX içinde sabit Türkçe arayüz metni yok', () => {
  const bulunan: string[] = [];
  for (const p of dosyalar(KOK)) {
    const goreli = p.slice(KOK.length);
    if (MUAF.includes(goreli)) continue;
    const kod = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*.*?\*\/\}/g, '');
    // >metin< düğümleri
    for (const m of kod.matchAll(/>([^<>{}=;()]*[A-Za-zğüşıöçĞÜŞİÖÇ][^<>{}=;()]*)</g)) {
      const t = m[1].replace(/\s+/g, ' ').trim();
      if (t && TURKCE.test(t) && !IZINLI.some((i) => t.includes(i))) bulunan.push(`${goreli}: >${t}<`);
    }
    // string özellikler
    for (const m of kod.matchAll(/\b(etiket|metin|alt|baslik|placeholder|accessibilityLabel|accessibilityHint|title|erisim)="([^"]+)"/g)) {
      const t = m[2];
      if (TURKCE.test(t) && !IZINLI.includes(t)) bulunan.push(`${goreli}: ${m[1]}="${t}"`);
    }
  }
  assert.deepEqual(bulunan, []);
});
