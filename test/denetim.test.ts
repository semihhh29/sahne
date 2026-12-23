import assert from 'node:assert/strict';
import { test } from 'node:test';
import { denetimDurumu, denetimiUygula, dokumSatirlari, hizala, kadro, kartOzeti, sesFarklari, tanimsizAdlar, zamanla } from '../src/denetim.ts';
import { KARAKTERLER, onaylariUygula, SAHNELER } from '../src/sahneler.ts';
import CEVIRILER from '../src/ceviriler.json' with { type: 'json' };

const yargi = SAHNELER.find((s) => s.id === 'yargi-sensin')!;
const kart = yargi.kartlar[0];
const ESKI = "Ortalığı karıştırdığımız için şu an bir Mehmet Kerim'i kaybettim.";

test('özel ad kuralı: "Mehmet Kerim" yakalanır, bugünkü kartların hiçbiri takılmaz', () => {
  assert.deepEqual(tanimsizAdlar(ESKI, kadro('Yargı', KARAKTERLER)), ['Mehmet', 'Kerim']);
  for (const s of SAHNELER) for (const k of s.kartlar) assert.deepEqual(tanimsizAdlar(k.metin, kadro(s.dizi, KARAKTERLER)), [], k.id);
});

test('yanlış ad kartta, çeviride ve yardımda kalmadı', () => {
  assert.ok(kart.metin.includes('müvekkilimi'));
  const hepsi = JSON.stringify([kart, CEVIRILER.kartlar['yargi-1'], CEVIRILER.yardim['yargi-1']]);
  assert.doesNotMatch(hepsi, /Mehmet|Мехмет|محمد كريم|محمد کریم/);
});

test('hizalama: aynı cümle fark vermez; ek ve kelime farkı görünür; dolgu ve noktalama sayılmaz', () => {
  const d = 'E, aslan oğlum doksan puan almış ya, bir sınav daha vermiş! Bu gidişle bitirecek okulu.';
  assert.deepEqual(hizala('Aslan oğlum doksan puan almış, bir sınav daha vermiş.', d).farklar, []);
  assert.deepEqual(hizala('Aslan oğlum doksan puan aldı, bir sınav daha vermiş.', d).farklar, ['aldı→almış']);
  assert.ok(hizala(ESKI, `Bak, ${kart.metin} Hâlâ bir savcı gibi.`).farklar.length > 0);
  assert.equal(hizala('Bir dua', '').farklar.length, 2);
  // Duyulamayan yer temiz sayılmaz
  assert.ok(hizala('Ben geldim', 'Ben [?] geldim').farklar.length > 0);
});

test('karar: tek itiraz yeter, iki denetim de yapılmadan "geçti" denmez, metin değişince denetim düşer', () => {
  const t = { ozet: kartOzeti(yargi, kart), tarih: '2026-12-22' };
  const ses = { a: [], b: [] };
  const fark = ['aldı→almış'];
  const durum = (d?: object) => denetimDurumu(yargi, kart, KARAKTERLER, d as never).durum;
  assert.equal(durum(), 'eksik');
  assert.equal(durum({ ...t, metin: null }), 'eksik');
  assert.equal(durum({ ...t, metin: null, ses }), 'gecti');
  assert.equal(durum({ ...t, metin: { guven: 40, soz: 'a', oneri: 'b' }, ses }), 'gecti');
  assert.equal(durum({ ...t, metin: { guven: 90, soz: 'a', oneri: 'b' }, ses }), 'supheli');
  assert.equal(durum({ ...t, metin: null, ses: { a: fark, b: fark } }), 'supheli');
  // Tek modelin sözü ne geçirir ne durdurur
  assert.equal(durum({ ...t, metin: null, ses: { a: [] } }), 'eksik');
  assert.equal(durum({ ...t, metin: null, ses: { a: [], b: fark } }), 'eksik');
  assert.equal(durum({ ...t, metin: null, ses: { a: [], b: fark, c: [] } }), 'gecti');
  assert.equal(durum({ ...t, ozet: 'eski', metin: null, ses }), 'eksik');
  // İnsan dinlediyse makinenin itirazı düşer; metin değişirse dinleme de geçersizleşir
  const itirazli = { ...t, metin: { guven: 90, soz: 'a', oneri: 'b' }, ses: { a: fark, b: fark }, kulak: '2026-12-23' };
  assert.equal(durum(itirazli), 'gecti');
  assert.equal(durum({ ...itirazli, ozet: 'eski' }), 'eksik');
  const uygulanan = denetimiUygula([yargi], KARAKTERLER, { [kart.id]: { ...t, metin: { guven: 90, soz: 'a', oneri: 'b' } } });
  assert.equal(uygulanan[0].kartlar[0].denetim, 'supheli');
});

test('insan onayı metne bağlıdır: metin değişince onay düşer', () => {
  const o = (ozet: string) => ({ [kart.id]: { onaylayan: 'A', tarih: '2027-01-10', ozet } });
  assert.equal(onaylariUygula([yargi], o(kartOzeti(yargi, kart)))[0].kartlar[0].dogrulandi, true);
  assert.equal(onaylariUygula([yargi], { [kart.id]: { onaylayan: 'A', tarih: '2027-01-10' } })[0].kartlar[0].dogrulandi, false);
  assert.equal(onaylariUygula([yargi], o('eski'))[0].kartlar[0].dogrulandi, false);
});

test('ses: döküm satırlara ayrılır, yalnızca kartın anına bakılır, rakam ve atlanan replik fark sayılmaz', () => {
  const d = dokumSatirlari("İşte döküm:\n[01:15] Aslan oğlum.\n[01:16] 90 puan almış.\n[01:22] Sağ ol.\n[01:26] Mühendis babası oluyorsun.\n[1:02:03] Puan aldı [?]");
  assert.deepEqual(d.map((x) => x.sn), [75, 76, 82, 86, 3723]);
  assert.equal(d[4].metin, 'Puan aldı [?]');
  assert.deepEqual(sesFarklari('Aslan oğlum doksan puan almış.', d, 75, 78), []);
  assert.deepEqual(sesFarklari('Aslan oğlum doksan puan aldı.', d, 75, 78), ['aldı→almış']);
  assert.deepEqual(sesFarklari('Doksan puan almış. — Mühendis babası oluyorsun.', d, 76, 88), []);
  // Doğru cümle yanlış zamandaysa geçmez
  assert.ok(sesFarklari('Aslan oğlum doksan puan almış.', d, 100, 104).length > 0);
  assert.ok(sesFarklari('Aslan oğlum.', d, 95, 97).length > 0, 'eski satır pencereye girmez');
  const g = dokumSatirlari('[00:10] Geldim. [00:11] Gittim. [00:12]');
  assert.equal(g.length, 2);
  assert.deepEqual(sesFarklari('Geldim. Gittim.', g, 10, 12), []);
  assert.ok(sesFarklari('Gittim. Geldim.', g, 10, 12).length > 0, 'sıra');
  assert.ok(sesFarklari('Geldim. Geldim.', g, 10, 12).length > 0, 'tekrar');
  assert.deepEqual(dokumSatirlari('zaman damgası yok'), []);
});

test('zamanla: kesitten sayılan zaman kaydırılır; belirsiz, tek satırlık ya da dışarıda kalan döküm reddedilir', () => {
  const d = (...sn: number[]) => sn.map((x) => ({ sn: x, metin: 'a' }));
  const sn = (...a: number[]) => zamanla(d(...a), 100, 130).map((x) => x.sn);
  assert.deepEqual(sn(101, 129), [101, 129]);
  assert.deepEqual(sn(2, 30), [101, 129]);
  assert.throws(() => sn(101));
  assert.throws(() => sn(2, 129));
  assert.throws(() => sn(200, 210));
  assert.throws(() => zamanla(d(22, 30), 21, 60), /belli değil/);
});
