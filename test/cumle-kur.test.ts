// "Cümleyi kur": parça birleştirme, kabul edilen sıralar ve içerik
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { birlestir, karisik, kurKarti, kurKontrol } from '../src/cumle-kur.ts';
import { icerikHatalari } from '../src/icerik-dogrula.ts';
import { ekSayilari, type Olay } from '../src/kayit.ts';
import { KARAKTERLER, SAHNELER } from '../src/sahneler.ts';

const kur = { parcalar: ['Gerçi', 'ben', 'anla-', '-malı-', '-ydım'], celdirici: '-dım', kabul: [['ben', 'Gerçi', 'anla-', '-malı-', '-ydım']] };

test('kelime içi parçalar bitişik yazılır', () => {
  assert.equal(birlestir(kur.parcalar), 'Gerçi ben anlamalıydım');
  assert.equal(birlestir(['ben', 'anla-', '-dım']), 'ben anladım');
});

test('dizideki sıra, kabul edilen başka sıra, yanlış ve eksik cümle ayrılır', () => {
  assert.deepEqual(kurKontrol(kur, kur.parcalar), { dogru: true, ayni: true, dogruBas: 5 });
  assert.deepEqual(kurKontrol(kur, kur.kabul[0]), { dogru: true, ayni: false, dogruBas: 5 });
  assert.deepEqual(kurKontrol(kur, ['Gerçi', 'ben', 'anla-', '-dım']), { dogru: false, ayni: false, dogruBas: 3 });
  assert.deepEqual(kurKontrol(kur, ['Gerçi', 'ben']), { dogru: false, ayni: false, dogruBas: 2 });
  assert.equal(kurKontrol(kur, [...kur.parcalar, '-dım']).dogru, false);
  assert.equal(kurKontrol(kur, []).dogru, false);
});

test('her sahnede sorulabilir (şüpheli olmayan) bir "Cümleyi kur" kartı var', () => {
  for (const s of SAHNELER) {
    const k = kurKarti(s.kartlar.filter((x) => x.denetim !== 'supheli'));
    assert.ok(k, s.id);
    const d = karisik(k.id, k.kur!);
    assert.deepEqual([...d].sort(), [...k.kur!.parcalar, k.kur!.celdirici].sort(), k.id);
  }
});

test('içerik denetimi: metni vermeyen parçalar yakalanır', () => {
  assert.deepEqual(icerikHatalari(SAHNELER, KARAKTERLER), []);
  const bozuk = SAHNELER.map((s) => ({ ...s, kartlar: s.kartlar.map((k) => (k.id === 'yargi-4' ? { ...k, kur: { ...k.kur!, parcalar: ['ben', 'anla-', '-dım'] } } : k)) }));
  assert.ok(icerikHatalari(bozuk, KARAKTERLER).some((h) => h.includes('metni vermiyor')));
});

test('yazısı görülmüş "Ek dinle" ek kanıtı sayılmaz', () => {
  const o = (x: Partial<Olay>) => ({ id: 'x', ogrenciId: 'o', zaman: 1, tip: 'ek_cevap', ek: '-mIş', kanit: 'ek_dinle', dogru: true, ...x }) as Olay;
  assert.deepEqual(ekSayilari([o({}), o({ metinGoruldu: true })]), [{ ek: '-mIş', deneme: 1, dogru: 1 }]);
});
