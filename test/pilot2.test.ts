// Sentetik pilot düzeltmeleri: çoğul, cinsiyet, iki konuşan, öğrenci dilinde yardım, sıradaki tekrar.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { cogul } from '../src/cogul.ts';
import { KARAKTERLER, SAHNELER } from '../src/sahneler.ts';
import { kalanSure, siradakiTekrar } from '../src/tekrar.ts';

const kartCeviri = JSON.parse(readFileSync(new URL('../src/ceviriler.json', import.meta.url), 'utf8'));
const kartlar = SAHNELER.flatMap((s) => s.kartlar);

test('çoğul: CLDR kategorisine göre doğru parça', () => {
  assert.equal(cogul('one:{n} scene|other:{n} scenes', 1, 'en'), '{n} scene');
  assert.equal(cogul('one:{n} scene|other:{n} scenes', 3, 'en'), '{n} scenes');
  const ru = 'one:через {n} минуту|few:через {n} минуты|many:через {n} минут|other:через {n} минуты';
  assert.equal(cogul(ru, 21, 'ru'), 'через {n} минуту');
  assert.equal(cogul(ru, 3, 'ru'), 'через {n} минуты');
  assert.equal(cogul(ru, 5, 'ru'), 'через {n} минут');
  assert.equal(cogul('one:a|two:b|few:c|other:d', 2, 'ary'), 'b');
  assert.equal(cogul('düz metin', 2, 'en'), 'düz metin');
});

test('her karakterin cinsiyeti var; her konuşan tanımlı', () => {
  for (const k of KARAKTERLER) assert.ok(k.cinsiyet === 'e' || k.cinsiyet === 'k', k.id);
  for (const kart of kartlar) assert.ok(KARAKTERLER.some((k) => k.id === kart.konusan), kart.id);
});

test('iki konuşanlı replikler işaretli', () => {
  for (const kart of kartlar) if (kart.metin.includes(' — ')) assert.equal(kart.ikiKonusan, true, kart.id);
});

test('Ek dinle: goster varsa tek boşluk içerir', () => {
  for (const kart of kartlar) {
    const g = kart.ekDinle?.goster;
    if (g) assert.equal(g.split('_____').length, 2, kart.id);
  }
});

for (const dil of ['ar', 'fa', 'ru']) {
  test(`${dil}: her kartın yardımı (kelimeler ve ek açıklaması) çevrilmiş`, () => {
    for (const kart of kartlar) {
      const y = kartCeviri.yardim?.[kart.id]?.[dil];
      assert.ok(y, `${kart.id}: yardım yok`);
      for (const a of Object.keys(kart.kelimeler ?? {})) assert.ok(y.kelimeler?.[a], `${kart.id}: ${a} yok`);
      if (kart.ek) assert.ok(y.aciklama, `${kart.id}: açıklama yok`);
    }
  });
}

test('sıradaki tekrar ve kalan süre', () => {
  const T = 1_700_000_000_000;
  assert.equal(siradakiTekrar({}, T), null);
  assert.equal(siradakiTekrar({ a: { due: T - 1 }, b: { due: T + 5000 }, c: { due: T + 1000 } }, T), T + 1000);
  assert.deepEqual(kalanSure(8 * 60000), { anahtar: 'dakikaSonra', n: 8 });
  assert.deepEqual(kalanSure(3 * 3600000), { anahtar: 'saatSonra', n: 3 });
  assert.deepEqual(kalanSure(2 * 86400000), { anahtar: 'gunSonra', n: 2 });
});

// --- 3. konsey: sahnenin Ek dinle kartı hedef eki ölçer ---
import { ekDinleKarti } from '../src/sahneler.ts';
test('her sahnede Ek dinle kartı sahnenin hedef ekini soruyor', () => {
  for (const s of SAHNELER) {
    const k = ekDinleKarti(s, s.kartlar);
    assert.ok(k, s.id);
    const hedefler = s.hedef.split(',').map((t) => t.trim().toLocaleLowerCase('tr'));
    assert.ok(hedefler.some((h) => k!.ek!.ad.toLocaleLowerCase('tr').startsWith(h)), `${s.id}: ${k!.ek!.ad} ≠ ${s.hedef}`);
  }
});

// --- Bildirim saati: gece sabaha kayar ---
test('bildirim zamanı 09:00–21:00 aralığında', async () => {
  const { bildirimZamani } = await import('../src/bildirim-saat.ts');
  const gun = new Date(2026, 11, 22, 12, 0).getTime();
  const saat = (h: number, m = 0, g = 0) => new Date(2026, 11, 22 + g, h, m).getTime();
  assert.equal(bildirimZamani(saat(15), gun), saat(15));
  assert.equal(bildirimZamani(saat(23), gun), saat(9, 0, 1));
  assert.equal(bildirimZamani(saat(3, 0, 1), gun), saat(9, 0, 1));
});

// --- 7. tur: bitmiş bölüm baştan açılınca kartlar yeniden sorulur ---
test('yarım bölümde cevaplananlar atlanır, bitmiş bölümde hepsi sorulur', async () => {
  const { sahneKartlari } = await import('../src/oturum-kur.ts');
  const s = SAHNELER[0];
  const hafiza = Object.fromEntries(s.kartlar.map((k) => [k.id, {}]).concat(s.kartlar.map((k) => [`ek:${k.id}`, {}])));
  const yarim = sahneKartlari(s, s.kartlar, hafiza, true);
  assert.equal(yarim.kartlar.length, 0);
  assert.equal(yarim.ekKart, undefined);
  const bastan = sahneKartlari(s, s.kartlar, hafiza, false);
  assert.equal(bastan.kartlar.length, s.kartlar.length);
  assert.ok(bastan.ekKart);
});

// --- 7. tur: öğretmen raporu ve sınav tipi sorular ---
test('öğretmen raporu: başlık + 4 hafta, sayılar doğru, virgüllü hücre tırnaklı', async () => {
  const { ogretmenRaporu, RAPOR_SUTUNLARI } = await import('../src/rapor.ts');
  const simdi = new Date(2026, 11, 23, 12).getTime(); // Çarşamba
  const o = (tip: string, ek: Partial<Record<string, unknown>> = {}) => ({ id: 'x', ogrenciId: 'o1', zaman: simdi - 3600_000, tip, ...ek });
  const olaylar = [o('cevap', { dogru: true, ek: '-mIş', sureMs: 60_000 }), o('cevap', { dogru: false, ek: '-mIş', sureMs: 60_000 }), o('ek_cevap', { dogru: true, ek: 'Hâl ekleri' }), o('tys_cevap', { dogru: true }), o('sahne_bitti'), o('kelime_ekle'), o('golgeleme', { deger: 'karsilastir' }), o('golgeleme', { deger: 'kayit' })];
  const csv = ogretmenRaporu(olaylar as never, 'A,1', 'o1', simdi, 4, { seviye: 'B1', sevdigiTurler: ['aile', 'gerilim'] });
  const satir = csv.trim().split('\n');
  assert.equal(satir.length, 5);
  assert.equal(satir[0], RAPOR_SUTUNLARI.join(','));
  assert.ok(satir[4].startsWith('"A,1",o1,2026-12-21,1,1,2,1,1,1,1,1,1,2,'), satir[4]);
  assert.ok(satir[4].includes('-mIş 1/2'));
  assert.ok(satir[4].endsWith(',B1,"aile; gerilim"'), satir[4]);
});

test('sınav tipi sorular: 4 farklı Türkçe şık, benzersiz kimlik, yalnızca B1', () => {
  const idler = new Set<string>();
  for (const s of SAHNELER) for (const q of s.tys ?? []) {
    assert.equal(s.seviye, 'B1', q.id);
    assert.equal(new Set(q.secenekler).size, 4, q.id);
    assert.ok(!idler.has(q.id)); idler.add(q.id);
    assert.ok(q.aciklama.length > 10);
  }
  assert.ok(idler.size >= 2);
});

// --- 8. tur: "telefon ne anladı?" hizalaması (puansız) ---
test('normalize: Türkçe büyük/küçük harf, şapka, noktalama', async () => {
  const { normalize } = await import('../src/anlasilirlik.ts');
  assert.equal(normalize('İSTANBUL, Işık!'), 'istanbul ışık');
  assert.equal(normalize('Kâğıt — "lütfen."'), 'kağıt lütfen');
});

test('hizalama: tam, eksik kelime, ek farkı, fazla kelime', async () => {
  const { kelimeHizala } = await import('../src/anlasilirlik.ts');
  const durum = (h: string, d: string) => kelimeHizala(h, d).map((k) => k.durum);
  assert.deepEqual(durum('Sonuçta siz ödediniz.', 'sonuçta siz ödediniz'), ['anlasildi', 'anlasildi', 'anlasildi']);
  assert.deepEqual(durum('Sonuçta siz ödediniz.', 'sonuçta ödediniz'), ['anlasildi', 'yakalanmadi', 'anlasildi']);
  assert.deepEqual(durum('Sonuçta siz ödediniz.', 'sonuçta siz ödedin'), ['anlasildi', 'anlasildi', 'yakin']);
  assert.deepEqual(durum('Buyurun lütfen.', 'şey buyurun yani lütfen'), ['anlasildi', 'anlasildi']);
  assert.deepEqual(durum('Buyurun lütfen.', ''), ['yakalanmadi', 'yakalanmadi']);
  // özgün yazım korunur (gösterim için)
  assert.equal(kelimeHizala('Sonuçta siz.', 'sonuçta')[1].kelime, 'siz.');
});
