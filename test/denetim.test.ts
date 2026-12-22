import assert from 'node:assert/strict';
import { test } from 'node:test';
import { denetimDurumu, denetimiUygula, hizala, kadro, kartOzeti, tanimsizAdlar } from '../src/denetim.ts';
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
  const t = { ozet: kartOzeti(kart), tarih: '2026-12-22' };
  const ses = { model: 'x', duyulan: '', farklar: [] as string[] };
  const durum = (d?: object) => denetimDurumu(kart, 'Yargı', KARAKTERLER, d as never).durum;
  assert.equal(durum(), 'eksik');
  assert.equal(durum({ ...t, metin: null }), 'eksik');
  assert.equal(durum({ ...t, metin: null, ses }), 'gecti');
  assert.equal(durum({ ...t, metin: { guven: 40, soz: 'a', oneri: 'b' }, ses }), 'gecti');
  assert.equal(durum({ ...t, metin: { guven: 90, soz: 'a', oneri: 'b' }, ses }), 'supheli');
  assert.equal(durum({ ...t, metin: null, ses: { ...ses, farklar: ['aldı→almış'] } }), 'supheli');
  assert.equal(durum({ ...t, ozet: 'eski', metin: null, ses }), 'eksik');
  const uygulanan = denetimiUygula([yargi], KARAKTERLER, { [kart.id]: { ...t, metin: { guven: 90, soz: 'a', oneri: 'b' } } });
  assert.equal(uygulanan[0].kartlar[0].denetim, 'supheli');
});

test('insan onayı metne bağlıdır: metin değişince onay düşer', () => {
  const o = (ozet: string) => ({ [kart.id]: { onaylayan: 'A', tarih: '2027-01-10', ozet } });
  assert.equal(onaylariUygula([yargi], o(kartOzeti(kart)))[0].kartlar[0].dogrulandi, true);
  assert.equal(onaylariUygula([yargi], { [kart.id]: { onaylayan: 'A', tarih: '2027-01-10' } })[0].kartlar[0].dogrulandi, false);
  assert.equal(onaylariUygula([yargi], o('eski'))[0].kartlar[0].dogrulandi, false);
});
