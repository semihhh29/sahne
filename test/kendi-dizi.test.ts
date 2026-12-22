import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aralikUygun, baglantiCoz, cozulenler, dokumOku, sikSirasi, sorulariOku, uzlasanlar, zamanCoz } from '../src/kendi-dizi';

test('bağlantı: YouTube biçimleri okunur, başka siteler reddedilir', () => {
  const id = 'fVNzewv_2oU';
  assert.deepEqual(baglantiCoz(`https://www.youtube.com/watch?v=${id}&t=1m14s`), { videoId: id, sn: 74 });
  assert.deepEqual(baglantiCoz(`youtu.be/${id}?si=abc&t=74`), { videoId: id, sn: 74 });
  assert.deepEqual(baglantiCoz(`https://m.youtube.com/shorts/${id}`), { videoId: id, sn: null });
  for (const k of ['', 'kara sevda', `https://youtube.com.kotu.site/watch?v=${id}`, 'https://youtu.be/kisa', 'https://www.youtube.com/@kanal'])
    assert.equal(baglantiCoz(k), null, k);
});

test('zaman ve kesit sınırları', () => {
  assert.equal(zamanCoz('1:14'), 74);
  assert.equal(zamanCoz('1:02:03'), 3723);
  assert.equal(zamanCoz('1:75'), null);
  assert.equal(zamanCoz('bir'), null);
  assert.ok(aralikUygun(0, 30) && aralikUygun(10, 100));
  assert.ok(!aralikUygun(0, 29) && !aralikUygun(0, 91) && !aralikUygun(-1, 40) && !aralikUygun(NaN, 40));
});

test('döküm: kesitin dışına taşan ya da bozuk yanıt geçersiz', () => {
  assert.deepEqual(dokumOku([{ zaman: '1:15', metin: ' Aslan oğlum benim. ' }], 74, 104), [{ sn: 75, metin: 'Aslan oğlum benim.' }]);
  assert.equal(dokumOku([{ zaman: '0:02', metin: 'Aslan oğlum benim.' }], 74, 104), null);
  assert.equal(dokumOku([{ zaman: '1:20', metin: 'a' }, { zaman: '1:15', metin: 'b' }], 74, 104), null);
  assert.equal(dokumOku([{ metin: 'a' }], 74, 104), null);
  assert.equal(dokumOku([], 74, 104), null);
});

const A = [{ sn: 10, metin: 'Yarın okula gideceğim.' }, { sn: 14, metin: 'Doksan puan almış.' }, { sn: 18, metin: 'Tamam.' }, { sn: 25, metin: 'Bunu [?] görmedim ben.' }];

test('yalnızca iki dökümün de aynı duyduğu cümle kalır', () => {
  const b = [{ sn: 11, metin: 'Yarın okula gideceğim!' }, { sn: 14, metin: '90 puan aldı.' }, { sn: 18, metin: 'Tamam.' }, { sn: 25, metin: 'Bunu [?] görmedim ben.' }];
  assert.deepEqual(uzlasanlar(A, b, 10, 40), [{ sn: 10, metin: 'Yarın okula gideceğim.', son: 15 }]);
  assert.deepEqual(uzlasanlar(A, [{ sn: 30, metin: 'Yarın okula gideceğim.' }], 10, 40), []);
});

test('soru: uydurma cümle numarası, boş ve tekrar eden şık atılır', () => {
  const c = [{ sn: 10, metin: 'Yarın okula gideceğim.', son: 15 }];
  const iyi = { no: 1, dogru: 'I will go', yanlis1: 'I went', yanlis2: 'I will not go' };
  assert.deepEqual(sorulariOku([iyi, iyi, { ...iyi, no: 2 }], c, 10), [{ bas: 10, son: 15, metin: c[0].metin, secenekler: ['I will go', 'I went', 'I will not go'] }]);
  assert.deepEqual(sorulariOku([{ ...iyi, yanlis1: 'i will go' }], c, 10), []);
  assert.deepEqual(sorulariOku([{ ...iyi, yanlis2: ' ' }], c, 10), []);
  assert.deepEqual(sorulariOku('bozuk', c, 10), []);
});

test('ikinci modelin çözemediği soru sorulmaz', () => {
  const soru = (metin: string) => ({ bas: 0, son: 5, metin, secenekler: ['d', 'y', 'z'] as [string, string, string] });
  const s = [soru('Bir cümle bu.'), soru('Başka cümle bu.')];
  const dogruYer = (m: string) => sikSirasi(m).indexOf(0) + 1;
  const yanlisYer = (m: string) => sikSirasi(m).indexOf(1) + 1;
  assert.deepEqual(cozulenler(s, [{ no: 1, secim: dogruYer(s[0].metin) }, { no: 2, secim: yanlisYer(s[1].metin) }]), [s[0]]);
  assert.deepEqual(cozulenler(s, [{ no: 1, secim: 0 }]), []);
  assert.deepEqual(cozulenler(s, null), []);
});
