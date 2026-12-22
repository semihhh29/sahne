// Kartların İngilizce şıklarını DeepL ile Arapça, Farsça, Rusça ve Türkçeye çevirir.
// Kullanım (uygulama klasöründe):  node scripts/cevir.mjs
//   --eksik : yalnızca ceviriler.json içinde hiç girdisi olmayan kartları çevirir (eldeki düzeltmelere dokunmaz)
//   --kartlar id1,id2 : yalnızca bu kartları yeniden çevirir (Darija girdisine dokunmaz)
// Anahtar uygulama/.env dosyasındaki DEEPL_API_KEY satırından okunur; ekrana yazılmaz.
// Darija (ary) DeepL'de yok; ceviriler.json içindeki ary girdilerine dokunulmaz.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAHNELER } from '../src/sahneler.ts';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const envYolu = join(kok, '.env');
const ciktiYolu = join(kok, 'src', 'ceviriler.json');

function anahtarOku() {
  if (!existsSync(envYolu)) return null;
  const satir = readFileSync(envYolu, 'utf8').split('\n').find((l) => l.trim().startsWith('DEEPL_API_KEY='));
  const deger = satir?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '');
  return deger || null;
}

const anahtar = anahtarOku();
if (!anahtar) {
  console.error('HATA: DeepL anahtarı bulunamadı. uygulama/.env dosyasına DEEPL_API_KEY=... satırını ekle (.env.example dosyasına bak).');
  process.exit(1);
}
const adres = anahtar.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';
const basliklar = { Authorization: `DeepL-Auth-Key ${anahtar}`, 'Content-Type': 'application/json' };

// Uygulama dil kodu → DeepL hedef dil kodu
const HEDEFLER = { ar: 'AR', fa: 'FA', ru: 'RU', tr: 'TR' };

async function destekliler() {
  const r = await fetch(`${adres}/v2/languages?type=target`, { headers: { Authorization: basliklar.Authorization } });
  if (!r.ok) throw new Error(`Dil listesi alınamadı (HTTP ${r.status}): ${(await r.text()).slice(0, 200)}`);
  return new Set((await r.json()).map((d) => d.language.toUpperCase()));
}

async function cevir(metinler, hedef) {
  const sonuc = [];
  for (let i = 0; i < metinler.length; i += 50) {
    const r = await fetch(`${adres}/v2/translate`, {
      method: 'POST',
      headers: basliklar,
      body: JSON.stringify({ text: metinler.slice(i, i + 50), source_lang: 'EN', target_lang: hedef }),
    });
    if (!r.ok) throw new Error(`${hedef} çevirisi başarısız (HTTP ${r.status}): ${(await r.text()).slice(0, 200)}`);
    sonuc.push(...(await r.json()).translations.map((t) => t.text));
  }
  return sonuc;
}

const veri = JSON.parse(readFileSync(ciktiYolu, 'utf8'));
veri.kartlar ??= {};
const eksik = process.argv.includes('--eksik');
const secim = process.argv.includes('--kartlar') ? new Set(process.argv[process.argv.indexOf('--kartlar') + 1].split(',')) : null;
const kartlar = SAHNELER.flatMap((s) => s.kartlar).filter((k) => (secim ? secim.has(k.id) : !eksik || !veri.kartlar[k.id]));
const metinler = kartlar.flatMap((k) => k.secenekler);
if (kartlar.length === 0) {
  console.log('Çevrilecek kart yok.');
  process.exit(0);
}

const destek = await destekliler();
let hataVar = false;
for (const [dil, hedef] of Object.entries(HEDEFLER)) {
  if (!destek.has(hedef)) {
    console.error(`UYARI: DeepL ${hedef} (${dil}) dilini bu hesapta desteklemiyor; atlandı.`);
    hataVar = true;
    continue;
  }
  try {
    const ceviri = await cevir(metinler, hedef);
    kartlar.forEach((k, i) => {
      veri.kartlar[k.id] ??= {};
      veri.kartlar[k.id][dil] = ceviri.slice(i * 3, i * 3 + 3);
    });
    if (!eksik && !secim) veri.diller[dil] = { dogrulandi: false };
    console.log(`${dil}: ${kartlar.length} kart çevrildi.`);
  } catch (e) {
    console.error(`HATA: ${e.message}`);
    hataVar = true;
  }
}
writeFileSync(ciktiYolu, JSON.stringify(veri, null, 2) + '\n');
console.log(`Yazıldı: src/ceviriler.json (${metinler.length} metin/dil). Çeviriler bir anadili konuşan tarafından kontrol edilene kadar dogrulandi: false.`);
process.exit(hataVar ? 1 : 0);
