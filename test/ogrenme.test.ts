// Öğrenme modülleri: not eşlemesi, FSRS sarmalayıcısı, Elo ve karıştırma. Çalıştır: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { notVer } from '../src/ogrenme/not.ts';
import { asama, hatirlama, leitnerdenGoc, tekrarla } from '../src/ogrenme/fsrs.ts';
import { bosElo, eloGuncelle, tahmin } from '../src/ogrenme/elo.ts';
import { karistir } from '../src/ogrenme/karistir.ts';

const T = 1_700_000_000_000;
const DK = 60 * 1000;

test('not: yanlış ve "emin değilim" Again, yardımlı doğru Hard, yardımsız doğru Good', () => {
  assert.equal(notVer({ dogru: false }), 'again');
  assert.equal(notVer({ dogru: null }), 'again');
  assert.equal(notVer({ dogru: true, altyazi: true }), 'again');
  assert.equal(notVer({ dogru: true, yavas: true }), 'hard');
  assert.equal(notVer({ dogru: true, tekrar: 2 }), 'hard');
  assert.equal(notVer({ dogru: true, tekrar: 0 }), 'good');
});

test('FSRS: yanlış 10 dk sonra, ilk doğru en az 1 gün sonra; doğrular aralığı uzatır', () => {
  assert.equal(tekrarla(undefined, 'again', T).due - T, 10 * DK);
  const h1 = tekrarla(undefined, 'good', T);
  assert.ok(h1.due - T >= 24 * 60 * DK);
  const h2 = tekrarla(h1, 'good', h1.due);
  assert.ok(h2.due - h1.due > h1.due - T);
  const r = hatirlama(h2, h2.due);
  assert.ok(r !== undefined && r > 0.85 && r < 0.95, `hatırlama ${r}`);
});

test('Leitner göçü: tarih korunur, aşama kutuya uygun', () => {
  assert.equal(leitnerdenGoc({ kutu: 3, sonra: T }).due, T);
  assert.equal(asama(leitnerdenGoc({ kutu: 0, sonra: T })), 'yeni');
  assert.equal(asama(leitnerdenGoc({ kutu: 2, sonra: T })), 'ogreniliyor');
  assert.equal(asama(leitnerdenGoc({ kutu: 4, sonra: T })), 'oturdu');
  // Göç edilmiş kart zamanlayıcıda hata vermeden ilerler
  assert.ok(tekrarla(leitnerdenGoc({ kutu: 2, sonra: T }), 'good', T).due > T);
});

test('Elo: şans tabanı 1/3, doğru yeteneği artırır ve maddeyi kolaylaştırır', () => {
  assert.ok(Math.abs(tahmin(-100, 0) - 1 / 3) < 1e-6);
  const a = { ek: '-mIş', madde: 'k1', ogrenciSeviye: 'A2', maddeSeviye: 'A2' };
  const d = eloGuncelle(bosElo(), { ...a, dogru: true });
  assert.ok(d.durum.ogrenci['-mIş'].teta > -0.3);
  assert.ok(d.durum.madde.k1.d < 0);
  const y = eloGuncelle(bosElo(), { ...a, dogru: false });
  assert.ok(y.durum.ogrenci['-mIş'].teta < -0.3);
  assert.equal(d.onceTahmin, y.onceTahmin);
});

test('karıştırma: aynı ek art arda gelmez (mümkünse), öğe kaybolmaz', () => {
  const l = ['a1', 'a2', 'a3', 'b1', 'b2', 'c1'];
  const k = karistir(l, (x) => x[0]);
  assert.deepEqual([...k].sort(), [...l].sort());
  for (let i = 1; i < 5; i++) assert.notEqual(k[i][0], k[i - 1][0], k.join(','));
});
