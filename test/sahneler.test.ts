// İçerik bütünlüğü: her kart sahnenin içinde, sırayla ve 3 şıklı.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aralik, SAHNELER } from '../src/sahneler.ts';

test('göreli kart zamanı mutlak saniyeye doğru çevrilir', () => {
  const s = SAHNELER[0];
  const k = s.kartlar[0];
  assert.deepEqual(aralik(s, k), { bas: s.kaynak.bas + k.basMs / 1000, son: s.kaynak.bas + k.sonMs / 1000 });
  assert.deepEqual(aralik(s), { bas: s.kaynak.bas, son: s.kaynak.son });
});

for (const s of SAHNELER) {
  test(`${s.id}: kartlar sahne içinde ve sıralı`, () => {
    const sure = (s.kaynak.son - s.kaynak.bas) * 1000;
    let onceki = -Infinity;
    for (const k of s.kartlar) {
      assert.ok(k.basMs >= -500 && k.sonMs <= sure + 500, `${k.id} sahne dışında`);
      assert.ok(k.sonMs > k.basMs, `${k.id} aralığı ters`);
      assert.ok(k.basMs >= onceki, `${k.id} sırası bozuk`);
      assert.equal(new Set(k.secenekler).size, 3, `${k.id} şıkları tekrarlı`);
      onceki = k.basMs;
    }
  });
}

for (const s of SAHNELER) {
  test(`${s.id}: "Ek dinle" kelimesi cümlede geçer, 3 farklı biçim, ilki doğru`, () => {
    for (const k of s.kartlar) {
      if (!k.ekDinle) continue;
      assert.ok(k.ek, `${k.id}: ek yok`);
      assert.ok(k.metin.includes(k.ekDinle.kelime), `${k.id}: kelime cümlede yok`);
      assert.equal(k.ekDinle.secenekler[0], k.ekDinle.kelime, `${k.id}: ilk şık kelimenin kendisi değil`);
      assert.equal(new Set(k.ekDinle.secenekler).size, 3, `${k.id}: biçimler tekrarlı`);
    }
  });
}
