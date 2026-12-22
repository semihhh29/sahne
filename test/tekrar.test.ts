// Leitner tekrar kuralları. Çalıştır: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bugunTazelenecek, cevapla } from '../src/tekrar.ts';

const GUN = 24 * 60 * 60 * 1000;
const T = 1_700_000_000_000;

test('ilk doğru cevap kartı 1. kutuya koyar, 1 gün sonra', () => {
  assert.deepEqual(cevapla(undefined, true, T), { kutu: 1, sonra: T + GUN });
});

test('art arda doğrular 1, 3, 7, 21 gün aralıkla ilerler ve 4. kutuda kalır', () => {
  let k = cevapla(undefined, true, T);
  const araliklar = [1];
  for (let i = 0; i < 4; i++) {
    k = cevapla(k, true, T);
    araliklar.push((k.sonra - T) / GUN);
  }
  assert.deepEqual(araliklar, [1, 3, 7, 21, 21]);
  assert.equal(k.kutu, 4);
});

test('yanlış ya da emin değilim kartı 1. kutuya döndürür, 10 dakika sonra', () => {
  const k = cevapla({ kutu: 3, sonra: T }, false, T);
  assert.deepEqual(k, { kutu: 1, sonra: T + 10 * 60 * 1000 });
});

test('bugün tazelenecekler yalnızca zamanı gelenler, en eskiden yeniye', () => {
  const kutular = { a: { kutu: 1, sonra: T - 10 }, b: { kutu: 2, sonra: T + 10 }, c: { kutu: 1, sonra: T - 100 } };
  assert.deepEqual(bugunTazelenecek(kutular, T), ['c', 'a']);
});
