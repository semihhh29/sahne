// Arayüz metinlerini, bölüm kelimelerinin anlamlarını ve aydınlatma metnini DeepL ile ar/fa/ru'ya çevirir.
// Kullanım: npm run cevir:arayuz   (anahtar uygulama/.env içindeki DEEPL_API_KEY; ekrana yazılmaz)
// Darija (ary) DeepL'de yok; arayuz-ceviri.json içindeki ary girdilerine dokunulmaz.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { METIN } from '../src/arayuz-metin.ts';
import { TUM_BOLUMLER } from '../src/icerik.ts';
import { AYDINLATMA_EN } from '../src/metinler.ts';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const ciktiYolu = join(kok, 'src', 'arayuz-ceviri.json');
const envYolu = join(kok, '.env');
const satir = existsSync(envYolu) && readFileSync(envYolu, 'utf8').split('\n').find((l) => l.startsWith('DEEPL_API_KEY='));
const anahtar = satir ? satir.slice('DEEPL_API_KEY='.length).trim() : '';
if (!anahtar) {
  console.error('HATA: DeepL anahtarı bulunamadı (uygulama/.env içinde DEEPL_API_KEY=...).');
  process.exit(1);
}
const adres = anahtar.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';

async function cevir(metinler, hedef) {
  const sonuc = [];
  for (let i = 0; i < metinler.length; i += 50) {
    const r = await fetch(`${adres}/v2/translate`, {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${anahtar}`, 'Content-Type': 'application/json' },
      // {yer} gibi yer tutucular çevrilmesin diye XML etiketi olarak gönderilir, dönüşte geri çevrilir
      body: JSON.stringify({ text: metinler.slice(i, i + 50).map((m) => m.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\{(\w+)\}/g, '<ph id="$1"/>')), source_lang: 'EN', target_lang: hedef, tag_handling: 'xml' }),
    });
    if (!r.ok) throw new Error(`${hedef} çevirisi başarısız (HTTP ${r.status}): ${(await r.text()).slice(0, 200)}`);
    sonuc.push(...(await r.json()).translations.map((t) => t.text.replace(/<ph id="(\w+)"\s*\/>/g, '{$1}').replace(/&lt;/g, '<').replace(/&amp;/g, '&')));
  }
  return sonuc;
}

const anahtarlar = Object.keys(METIN);
const kelimeAnahtarlari = TUM_BOLUMLER.flatMap((b) => b.kelimeler.map((k) => `${b.id}:${k.tr}`));
const kelimeMetinleri = TUM_BOLUMLER.flatMap((b) => b.kelimeler.map((k) => k.en));
const veri = JSON.parse(readFileSync(ciktiYolu, 'utf8'));
for (const alan of ['diller', 'kelimeler', 'aydinlatma']) veri[alan] ??= {};

for (const [dil, hedef] of Object.entries({ ar: 'AR', fa: 'FA', ru: 'RU' })) {
  const hepsi = [...anahtarlar.map((a) => METIN[a].en), ...kelimeMetinleri, AYDINLATMA_EN];
  const c = await cevir(hepsi, hedef);
  const eksik = anahtarlar.filter((a, i) => (METIN[a].en.match(/\{\w+\}/g) ?? []).some((ph) => !c[i].includes(ph)));
  if (eksik.length) console.error(`UYARI ${dil}: yer tutucusu kaybolan metinler: ${eksik.join(', ')}`);
  veri.diller[dil] = Object.fromEntries(anahtarlar.map((a, i) => [a, c[i]]));
  veri.kelimeler[dil] = Object.fromEntries(kelimeAnahtarlari.map((a, i) => [a, c[anahtarlar.length + i]]));
  veri.aydinlatma[dil] = c[c.length - 1];
  console.log(`${dil}: ${anahtarlar.length} arayüz metni, ${kelimeAnahtarlari.length} kelime, aydınlatma metni çevrildi.`);
}
// Elle düzeltilenler (yer tutuculu metinler) DeepL sonucunun üstüne yazılır
const el = JSON.parse(readFileSync(join(kok, 'scripts', 'el-ceviri.json'), 'utf8'));
for (const dil of ['ar', 'fa', 'ru']) Object.assign(veri.diller[dil], el[dil] ?? {});
writeFileSync(ciktiYolu, JSON.stringify(veri, null, 2) + '\n');
console.log('Yazıldı: src/arayuz-ceviri.json');
