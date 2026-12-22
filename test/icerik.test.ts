import assert from 'node:assert/strict';
import { test } from 'node:test';
import { icerikHatalari } from '../src/icerik-dogrula.ts';
import { kartOzeti } from '../src/denetim.ts';
import { KARAKTERLER, onaylariUygula, SAHNELER } from '../src/sahneler.ts';
import ONAYLAR from '../src/onaylar.json' with { type: 'json' };

test('içerik doğrulayıcı: mevcut bütün sahne ve kartlar geçer', () => {
  assert.deepEqual(icerikHatalari(SAHNELER, KARAKTERLER, ONAYLAR as never), []);
});

test('içerik doğrulayıcı: bozuk kartı reddeder', () => {
  const s = structuredClone(SAHNELER[0]);
  const k = s.kartlar[0];
  k.konusan = 'olmayan-kisi';
  k.sonMs = k.basMs;
  k.secenekler = ['a', 'a', ''];
  k.dogrulandi = true;
  k.onaylayan = undefined;
  s.kartlar.push({ ...s.kartlar[1] });
  const h = icerikHatalari([s], KARAKTERLER).join('\n');
  for (const beklenen of ['KARAKTERLER içinde yok', 'zaman aralığı', 'boş şık', 'farklı olmalı', 'onaylayan', 'tekrar ediyor']) {
    assert.ok(h.includes(beklenen), `${beklenen} bekleniyordu:\n${h}`);
  }
});

test('onaylar: onaylanan kart dogrulandi olur, onaylayan ve tarih işlenir; bilinmeyen kimlik yakalanır', () => {
  const id = SAHNELER[0].kartlar[0].id;
  const s = onaylariUygula(SAHNELER, { [id]: { onaylayan: 'Öğretmen A', tarih: '2027-01-10', ozet: kartOzeti(SAHNELER[0], SAHNELER[0].kartlar[0]) } });
  const k = s[0].kartlar[0];
  assert.equal(k.dogrulandi, true);
  assert.equal(k.onaylayan, 'Öğretmen A');
  assert.equal(k.onayTarihi, '2027-01-10');
  assert.equal(s[0].kartlar[1].dogrulandi, SAHNELER[0].kartlar[1].dogrulandi);
  assert.deepEqual(icerikHatalari(s, KARAKTERLER, { [id]: { onaylayan: 'Öğretmen A', tarih: '2027-01-10', ozet: kartOzeti(SAHNELER[0], SAHNELER[0].kartlar[0]) } }), []);
  assert.ok(icerikHatalari(SAHNELER, KARAKTERLER, { yok: { onaylayan: 'x', tarih: '10.01.2027' } }).length === 2);
});
