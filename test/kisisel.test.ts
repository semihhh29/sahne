// Kişiselleştirme: seviye ön ayarları, yerleştirme, seviye önerisi ve sıradaki bölüm önerisi.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seviyeAyari, seviyeOnerisi, yerlestirmeOnerisi } from '../src/seviye.ts';
import { diziSirasi, siradakiler, yaridaBirakildi, yetenek } from '../src/oneri.ts';
import { DIZILER, turIcerikVar } from '../src/icerik.ts';
import { bosElo } from '../src/ogrenme/elo.ts';

const bos = () => ({ biten: [] as string[], hafiza: {} as Record<string, any>, elo: bosElo(), takip: [] as string[], turDuzeltme: {} });
const profil = (o: Partial<{ seviye: any; izledigiDiziler: string[]; sevdigiTurler: any[] }> = {}) =>
  ({ seviye: 'A2', izledigiDiziler: [], sevdigiTurler: [], ...o }) as any;
const SIMDI = 1_800_000_000_000;

test('seviye ön ayarları: her seviye farklı destek', () => {
  const a1 = seviyeAyari('A1'), a2 = seviyeAyari('A2'), b1 = seviyeAyari('B1'), b2 = seviyeAyari('B2');
  assert.equal(a1.hiz, 0.75);
  assert.equal(a1.altyazi, 'acik');
  assert.equal(a1.enCokKart, 3);
  assert.equal(a1.ekDinle, 'yok');
  assert.equal(a2.altyazi, 'izleyince');
  assert.equal(b1.turkceSoru, true);
  assert.equal(b1.kelimeSayisi, 5);
  assert.equal(b2.altyazi, 'kapali');
  assert.equal(b2.kelimeSayisi, 0);
  assert.equal(a1.icerikNotu, 'zorlayici');
  assert.equal(b2.icerikNotu, 'meydanOkuma');
  assert.equal(a2.icerikNotu, null);
  assert.deepEqual(seviyeAyari(undefined), a2);
  // Dört seviyenin ayarları birbirinden farklı
  assert.equal(new Set([a1, a2, b1, b2].map((x) => JSON.stringify(x))).size, 4);
});

test('yerleştirme: deneme kartından önerilen seviye', () => {
  assert.equal(yerlestirmeOnerisi(true, null), 'B1');
  assert.equal(yerlestirmeOnerisi(false, true), 'A2');
  assert.equal(yerlestirmeOnerisi(false, false), 'A1');
  assert.equal(yerlestirmeOnerisi(false, null), 'A2');
  assert.equal(yerlestirmeOnerisi(null, null), null);
});

test('seviye önerisi: az veride yok; çok yüksekte bir üst, düşükte bir alt', () => {
  const c = (n: number, dogru: number) => Array.from({ length: n }, (_, i) => ({ sahneId: i % 2 ? 's1' : 's2', dogru: i < dogru }));
  assert.equal(seviyeOnerisi('A2', c(5, 5)), null);
  assert.equal(seviyeOnerisi('A2', c(10, 10)), 'B1');
  assert.equal(seviyeOnerisi('A2', c(10, 3)), 'A1');
  assert.equal(seviyeOnerisi('B2', c(10, 10)), null);
  assert.equal(seviyeOnerisi('A1', c(10, 0)), null);
  assert.equal(seviyeOnerisi('A2', c(10, 7)), null);
  // Tek sahne yetmez
  assert.equal(seviyeOnerisi('A2', Array.from({ length: 10 }, () => ({ sahneId: 's1', dogru: true }))), null);
});

test('öneri: boş profilde içerik sırası korunur, hepsine puan verilir', () => {
  const s = siradakiler(profil(), bos(), SIMDI);
  assert.equal(s.length, DIZILER.flatMap((d) => d.bolumler).length);
  for (const o of s) assert.ok(Number.isFinite(o.puan));
});

test('öneri: izlenen dizi öne çıkar ve gerekçesi yazılır (seviyesine uygunsa)', () => {
  const s = siradakiler(profil({ seviye: 'B1', izledigiDiziler: ['yargi'] }), bos(), SIMDI);
  assert.equal(s[0].bolum.diziId, 'yargi');
  assert.ok(s[0].gerekce.includes('izledigin'));
});

test('öneri: sevilen tür öne çıkar (seviyesine uygunsa)', () => {
  const s = siradakiler(profil({ seviye: 'B1', sevdigiTurler: ['polis_hukuk'] }), bos(), SIMDI);
  assert.equal(s[0].bolum.diziId, 'yargi');
  assert.ok(s[0].gerekce.includes('sevdiginTur'));
});

test('öneri (0.5): önce seviye, sonra tür; A1/A2 öğrencisine sevdiği B1 dizisinden önce A2 sahnesi gelir', () => {
  for (const seviye of ['A1', 'A2'] as const) {
    const s = siradakiler(profil({ seviye, sevdigiTurler: ['polis_hukuk'], izledigiDiziler: ['yargi'] }), bos(), SIMDI);
    assert.notEqual(s[0].bolum.diziId, 'yargi', seviye);
    // Yargı listeden düşmez, seviyesine uygun bölümlerden hemen sonra gelir
    const yargi = s.findIndex((o) => o.bolum.diziId === 'yargi');
    assert.ok(s.slice(yargi + 1).every((o) => o.bolum.diziId !== 'yargi' || o.puan <= s[yargi].puan));
  }
  // Seviye içinde tür yine sıralar: A2 + aşk → aşk içeren A2 dizisi ilk
  const a = siradakiler(profil({ seviye: 'A2', sevdigiTurler: ['ask'] }), bos(), SIMDI);
  assert.ok(a[0].gerekce.includes('sevdiginTur'));
});

test('öneri: yarım bölüm her şeyden önce gelir; biten bölüm sona düşer', () => {
  const i = bos();
  i.biten = ['ks-mis'];
  const s = siradakiler(profil({ izledigiDiziler: ['yargi'], sevdigiTurler: ['polis_hukuk'] }), i, SIMDI);
  assert.equal(s[0].bolum.id, 'ks-1');
  assert.ok(s[0].gerekce.includes('devam'));
  const i2 = bos();
  i2.biten = ['yargi-sensin'];
  const s2 = siradakiler(profil({ izledigiDiziler: ['yargi'] }), i2, SIMDI);
  assert.notEqual(s2[0].bolum.diziId, 'yargi');
  assert.equal(s2[s2.length - 1].bolum.diziId, 'yargi');
});

test('öneri: vadesi gelen tekrar gerekçesi', () => {
  const i = bos();
  i.hafiza['yargi-5'] = { due: SIMDI - 1000 } as any;
  const s = siradakiler(profil(), i, SIMDI);
  const y = s.find((o) => o.bolum.diziId === 'yargi')!;
  assert.ok(y.gerekce.includes('tekrarVakti'));
});

test('öneri: yarıda bırakılan tür ağırlığı düşer, sınırlıdır', () => {
  let d = yaridaBirakildi(undefined, ['ask']);
  d = yaridaBirakildi(d, ['ask']);
  assert.ok(Math.abs(d.ask + 0.1) < 1e-9);
  for (let n = 0; n < 20; n++) d = yaridaBirakildi(d, ['ask']);
  assert.equal(d.ask, -0.5);
});

test('yetenek: veri yokken seçilen seviye, veriyle Elo', () => {
  const i = bos();
  assert.ok(yetenek({ seviye: 'B1' }, i) > yetenek({ seviye: 'A1' }, i));
  i.elo.ogrenci['-mış'] = { teta: 2, n: 50 };
  assert.ok(yetenek({ seviye: 'A1' }, i) > 1);
});

test('öneri: seviye sıralamayı değiştirir (A2 → A2 sahne, B1/B2 → B1 sahne)', () => {
  const a2 = siradakiler(profil({ seviye: 'A2' }), bos(), SIMDI);
  const b2 = siradakiler(profil({ seviye: 'B2' }), bos(), SIMDI);
  assert.equal(a2[0].bolum.id, 'ks-1');
  assert.notEqual(b2[0].bolum.id, 'ks-1');
});

test('dizi sırası ve tür içeriği', () => {
  assert.equal(diziSirasi(profil({ seviye: 'B1', sevdigiTurler: ['polis_hukuk'] }), bos(), SIMDI)[0].id, 'yargi');
  assert.notEqual(diziSirasi(profil({ seviye: 'A2', sevdigiTurler: ['polis_hukuk'] }), bos(), SIMDI)[0].id, 'yargi');
  assert.equal(turIcerikVar('komedi'), false);
  assert.equal(turIcerikVar('ask'), true);
});

test('eski profil göçü: yeni alanlar boş varsayılanla dolar, hatırlatma sorulmamış kalır', async () => {
  const { profilGoc } = await import('../src/kayit.ts');
  const eski = { ogrenciId: 'o', dil: 'ar', seviye: 'A2', planYeri: 'Metrobüste', yas18: true, kvkkOnayi: true, arastirmaOnayi: false, kayitZamani: 1 };
  const p = profilGoc(eski as never)!;
  assert.deepEqual(p.izledigiDiziler, []);
  assert.deepEqual(p.sevdigiTurler, []);
  assert.equal(p.hicIzlemedim, false);
  assert.equal(p.hatirlatma, undefined);
  assert.equal(p.planYeri, 'Metrobüste');
});

test('seçilen saatte hatırlatma: vadeden sonraki ilk o saat; gece saati de olur (kaydırma yok)', async () => {
  const { seciliSaatteZaman } = await import('../src/bildirim-saat.ts');
  const simdi = new Date(2026, 11, 22, 10, 0).getTime();
  const vade = new Date(2026, 11, 22, 15, 0).getTime();
  const z1 = new Date(seciliSaatteZaman(vade, simdi, 20, 30));
  assert.deepEqual([z1.getDate(), z1.getHours(), z1.getMinutes()], [22, 20, 30]);
  const z2 = new Date(seciliSaatteZaman(vade, simdi, 7, 0));
  assert.deepEqual([z2.getDate(), z2.getHours()], [23, 7]);
  const z3 = new Date(seciliSaatteZaman(vade, simdi, 23, 45));
  assert.deepEqual([z3.getDate(), z3.getHours(), z3.getMinutes()], [22, 23, 45]);
  // Vadesi geçmiş: şimdiden sonraki ilk o saat
  const z4 = new Date(seciliSaatteZaman(simdi - 86_400_000, simdi, 9, 0));
  assert.deepEqual([z4.getDate(), z4.getHours()], [23, 9]);
});
