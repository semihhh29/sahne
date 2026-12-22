// Kart yardımlarını (kelime anlamları ve ek açıklaması) DeepL ile Arapça, Farsça ve Rusçaya çevirir.
// Kullanım (uygulama klasöründe):  node --no-warnings scripts/cevir-yardim.mjs [--hepsi] [--kartlar id1,id2]
//   Varsayılan: yalnızca ceviriler.json > yardim içinde girdisi olmayan kartlar (eldeki düzeltmelere dokunmaz).
// Türkçe kelimeler (kartın metnindekiler ve anahtar kelimeler) <x> etiketiyle korunur; DeepL onları çevirmez.
// Darija DeepL'de yok: uygulama Darija için Arapça yardımı gösterir (pilotta Darija konuşanla sınanacak).
// Anahtar uygulama/.env dosyasındaki DEEPL_API_KEY satırından okunur; ekrana yazılmaz.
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
  console.error('HATA: DeepL anahtarı bulunamadı. uygulama/.env dosyasına DEEPL_API_KEY=... satırını ekle.');
  process.exit(1);
}
const adres = anahtar.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';
const basliklar = { Authorization: `DeepL-Auth-Key ${anahtar}`, 'Content-Type': 'application/json' };
const HEDEFLER = { ar: 'AR', fa: 'FA', ru: 'RU' };

async function cevir(metinler, hedef) {
  const sonuc = [];
  for (let i = 0; i < metinler.length; i += 50) {
    const r = await fetch(`${adres}/v2/translate`, {
      method: 'POST',
      headers: basliklar,
      body: JSON.stringify({ text: metinler.slice(i, i + 50), source_lang: 'EN', target_lang: hedef, tag_handling: 'xml', ignore_tags: ['x'] }),
    });
    if (!r.ok) throw new Error(`${hedef} çevirisi başarısız (HTTP ${r.status}): ${(await r.text()).slice(0, 200)}`);
    sonuc.push(...(await r.json()).translations.map((t) => t.text));
  }
  return sonuc;
}

const kacis = (m) => m.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const geriAc = (m) => m.replace(/<\/?x>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Açıklamadaki Türkçe kelimeleri ve ek biçimlerini (-(y)Ip gibi) <x> ile sarar */
function koru(metin, kart) {
  const turkce = new Set(
    [...kart.metin.split(/[\s,.!?…—"“”]+/), ...Object.keys(kart.kelimeler ?? {}).flatMap((k) => k.split(' '))]
      .map((w) => w.toLocaleLowerCase('tr').replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''))
      .filter((w) => w.length > 1),
  );
  return kacis(metin)
    .replace(/(^|[\s"(])(-[\p{L}()]+)/gu, (t, on, ek) => `${on}<x>${ek}</x>`)
    .replace(/[\p{L}çğıöşüâîû'’-]+/gu, (w) => (turkce.has(w.toLocaleLowerCase('tr').replace(/['’].*$/, '')) ? `<x>${w}</x>` : w))
    // Yan yana Türkçe kelimeler tek etikette: DeepL etiketler arasındaki boşluğu siliyordu
    .replace(/<\/x>(\s+)<x>/g, '$1');
}

const veri = JSON.parse(readFileSync(ciktiYolu, 'utf8'));
veri.yardim ??= {};
const hepsi = process.argv.includes('--hepsi');
const secim = process.argv.includes('--kartlar') ? new Set(process.argv[process.argv.indexOf('--kartlar') + 1].split(',')) : null;
const kartlar = SAHNELER.flatMap((s) => s.kartlar).filter((k) => (secim ? secim.has(k.id) : hepsi || !veri.yardim[k.id]));
if (!kartlar.length) {
  console.log('Çevrilecek yardım yok.');
  process.exit(0);
}

// Her kart için: önce kelime anlamları (anahtar sırasıyla), sonra varsa ek açıklaması
const parcalar = kartlar.map((k) => ({ kart: k, anahtarlar: Object.keys(k.kelimeler ?? {}), metinler: [...Object.values(k.kelimeler ?? {}).map((m) => koru(m, k)), ...(k.ek ? [koru(k.ek.aciklama, k)] : [])] }));
const duz = parcalar.flatMap((p) => p.metinler);

for (const [dil, hedef] of Object.entries(HEDEFLER)) {
  const ceviri = await cevir(duz, hedef);
  let i = 0;
  for (const p of parcalar) {
    const kelimeler = {};
    for (const a of p.anahtarlar) kelimeler[a] = geriAc(ceviri[i++]);
    const aciklama = p.kart.ek ? geriAc(ceviri[i++]) : undefined;
    veri.yardim[p.kart.id] ??= {};
    veri.yardim[p.kart.id][dil] = aciklama ? { kelimeler, aciklama } : { kelimeler };
  }
  console.log(`${dil}: ${parcalar.length} kartın yardımı çevrildi.`);
}
writeFileSync(ciktiYolu, JSON.stringify(veri, null, 2) + '\n');
console.log(`Yazıldı: src/ceviriler.json > yardim (${duz.length} metin/dil). Anadili konuşan kontrol etmeli.`);
